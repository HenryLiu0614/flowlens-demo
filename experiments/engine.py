"""FlowLens: shared sparse retrieval, optional condition graph, local generation."""
import json, math, re, time, os
from pathlib import Path
from collections import Counter
from urllib.request import Request, build_opener, ProxyHandler

ROOT = Path(__file__).resolve().parent
def read(path):
    return json.loads((ROOT / path).read_text(encoding='utf8'))

KB = read('data/knowledge.json')
TESTS = read('data/questions.json')
FIELDS = KB['fields']
DOCS = dict(KB['notes'])
CASES = {}
for key, (title, *raw, note) in KB['cases'].items():
    facts = {k:v for k,v in zip(FIELDS,raw) if v is not None}
    CASES[key] = facts
    DOCS[key] = [title,'、'.join(f'{FIELDS[k]}={v}' for k,v in facts.items())+'。'+note]

def grams(s):
    s = re.sub(r'[\W_]+','',s.lower())
    return Counter(s[i:i+2] for i in range(len(s)-1))

vectors = {k:grams(' '.join(doc)) for k,doc in DOCS.items()}
df = Counter(t for v in vectors.values() for t in v)
def weight(v):
    return {t:n*(1+math.log((1+len(vectors))/(1+df[t]))) for t,n in v.items()}

def retrieve(q):
    x = weight(grams(q))
    def score(k):
        y = weight(vectors[k])
        dot = sum(x.get(t,0)*n for t,n in y.items())
        return dot/math.sqrt(max(1,sum(a*a for a in x.values())*sum(a*a for a in y.values())))
    return [k for k in sorted(vectors,key=score,reverse=True) if score(k)>0][:4]

def graph(q):
    facts = {}
    zones = [z for z in ('彎管','直管') if z in q]
    if len(zones)==1:
        facts['zone']=zones[0]
    if '乙二醇' in q:
        facts['fluid']='乙二醇水溶液'
    elif re.search(r'清水|用水|純水|為水|是水|水冷卻',q):
        facts['fluid']='水'
    patterns = {'diam':r'內徑\s*([\d.]+)\s*(?:mm|毫米)',
                'flow':r'([\d.]+)\s*(?:l/min|公升/分)',
                'length':r'長度\s*([\d.]+)\s*(?:m\b|公尺)',
                'count':r'(\d+)\s*個彎管'}
    for k,p in patterns.items():
        values = re.findall(p,q,re.I)
        if len(values)==1 and re.fullmatch(r'\d+(?:\.\d+)?',values[0]):
            facts[k]=float(values[0])
    active = bool(re.search('壓降|壓差|案例|排查',q))
    needs = KB['requires'][facts.get('zone','未指定')] if active else []
    missing = [k for k in needs if k not in facts]
    conflicts = {c:[k for k in facts if facts[k]!=v.get(k)] for c,v in CASES.items()} if active else {}
    matches = [c for c,fields in conflicts.items() if not fields and not missing]
    return dict(facts=facts,needs=needs,missing=missing,matches=matches,conflicts=conflicts)

def prepare(q):
    hits = retrieve(q)
    g = graph(q)
    evidence = '\n'.join(f'[{k}] {DOCS[k][1]}' for k in hits)
    base = f'僅依資料用繁體中文簡短回答，引用編號，勿捏造。資料：\n{evidence}\n提問：{q}'
    better = base+'\n條件不足時請列出需追問的資訊。比對案例先核對條件，不能確定就說明。勿直接判定原因。'
    extra = ''
    if g['needs']:
        extra = '\n條件檢查：待補 '+('、'.join(FIELDS[k] for k in g['missing']) or '無')+'。符合示範欄位的案例：'+('、'.join(g['matches']) or '尚無')+'。'
        for c in g['matches']:
            if c not in hits:
                extra += f'[{c}] {DOCS[c][1]}'
    return dict(q=q,hits=hits,graph=g,prompts=[base,better,better+extra])

MODEL = os.getenv('FLOW_MODEL','qwen2.5:3b')
GGUF = os.getenv('FLOW_GGUF')
llm = None
def generate(prompt):
    global llm
    if GGUF:
        if llm is None:
            from llama_cpp import Llama
            llm = Llama(model_path=GGUF,n_ctx=2048,n_threads=5,n_batch=512,verbose=False,chat_format='chatml')
        r=llm.create_chat_completion(messages=[dict(role='user',content=prompt)],temperature=0,max_tokens=160,seed=42)
        choice=r['choices'][0]
        return choice['message']['content'],choice['finish_reason']
    if 'cloud' in MODEL.lower() or '/' in MODEL:
        raise ValueError('請選用已下載的本地模型')
    payload=dict(model=MODEL,prompt=prompt,stream=False,options=dict(temperature=0,seed=42,num_predict=160,num_ctx=2048))
    req=Request('http://127.0.0.1:11434/api/generate',json.dumps(payload).encode(),{'Content-Type':'application/json'})
    with build_opener(ProxyHandler({})).open(req,timeout=180) as f:
        r=json.load(f)
    return r['response'],r.get('done_reason','')

def run(q):
    row=prepare(q)
    row['model']=Path(GGUF).name if GGUF else MODEL
    row['answers']=[]
    for prompt in row['prompts']:
        t=time.perf_counter()
        answer,finish=generate(prompt)
        row['answers'].append(dict(text=answer,seconds=round(time.perf_counter()-t,2),finish=finish))
    return row

if __name__=='__main__':
    import sys
    out=ROOT/'results'/('local.json' if len(sys.argv)<2 else sys.argv[1])
    rows=[]
    for title,q,*_ in TESTS:
        rows.append(run(q))
        print(title,rows[-1]['answers'][-1],flush=True)
        out.write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf8')
