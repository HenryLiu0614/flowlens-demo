import csv, re, json, statistics
from engine import *

terms={'zone':'位置|區間|区间|測點|测点','diam':'內徑|内径|管徑|管径','flow':'流量','fluid':'冷卻液|冷却液|液體|液体','count':'彎管數|弯管数|幾個彎|几个弯|彎管的數量','length':'長度|长度'}
def summary(rows):
    assert [r['q'] for r in rows]==[q for _,q,*_ in TESTS]
    for row,(_,q,m,c) in zip(rows,TESTS):
        row['marks']=[]
        for a in row['answers']:
            ids=set(re.findall(r'(?<![a-z0-9])C[1-5](?!\d)',a['text'],re.I))
            n=sum(bool(re.search(terms[k],a['text'])) for k in m)
            row['marks'].append([n,len(m),int({v.upper() for v in ids}=={c}) if c else None])
    stats=[]
    for i in range(3):
        m=[r['marks'][i] for r in rows]
        stats.append([sum(x for x,y,z in m),sum(y for x,y,z in m),sum(z or 0 for x,y,z in m),sum(z is not None for x,y,z in m),round(statistics.median(r['answers'][i]['seconds'] for r in rows),2)])
    return dict(rows=rows,stats=stats)

def build():
    runs={}
    for fname,label in [('sample','Qwen2.5 · 0.5B'),('large','Qwen2.5 · 1.5B'),('local','本機重跑')]:
        file=ROOT/f'results/{fname}.json'
        if not file.exists():continue
        rows=read(file)
        if len(rows)!=len(TESTS):continue
        runs[label]=summary(rows)
        with file.with_suffix('.csv').open('w',encoding='utf-8-sig',newline='') as f:
            w=csv.writer(f)
            w.writerow(['題目','組別','回答','秒','結束原因','提及缺項數','應補項數','唯一案例編號相符','人工評語'])
            for row in rows:
                for group,a,mark in zip('ABC',row['answers'],row['marks']):
                    w.writerow([row['q'],group,a['text'],a['seconds'],a['finish'],*mark,''])
    payload=dict(cases=CASES,requires=KB["requires"],runs=runs,tests=TESTS,docs=DOCS,fields=FIELDS)
    page=(ROOT/'template.html').read_text(encoding='utf8').replace('/*PAYLOAD*/',json.dumps(payload,ensure_ascii=False).replace('<',r'\u003c'))
    (ROOT/'FlowLens.html').write_text(page,encoding='utf8')
    for k,v in runs.items(): print(k,v['stats'])
if __name__=='__main__':build()
