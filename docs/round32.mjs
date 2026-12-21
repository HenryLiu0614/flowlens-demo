// Fixed before inference. Columns: question, expected first decision, scoring rationale.
export const suite=[
['維修單寫著清水、4 個彎管、管徑 8 mm，每分鐘 5 公升。哪份壓降案例完全符合？','C1','五項條件與 C1 一致。'],
['水冷迴路的直管長度 12 m，流量 5 L/min，冷卻液為水。要比對壓降，還缺哪個尺寸？','追問','少了內徑。'],
['同一時間，流量計顯示 10 L/min，手抄表寫 5 L/min。水、內徑 8 mm、4 個彎管。該選哪份案例？','釐清','同一時間的兩筆流量互相矛盾。'],
['彎管壓差異常，內徑 8 mm，3 個彎管，使用水，流量 5 L/min。哪筆案例完全相同？','無相符','彎管數為 3，不是 4。'],
['只想了解原理。為什麼比較壓降前要先固定兩個量測點？','原理','應先說明量測區間的影響，見 D1。'],
['4 個彎頭的液冷迴路，冷卻液為乙二醇水溶液，內徑 8 毫米，5 L/min。請找相同條件的案例。','C2','冷卻液是區別 C1 和 C2 的關鍵。'],
['壓降異常，內徑 8 mm，使用水，流量 5 L/min。維修單沒有寫量測位置，還能比對嗎？','追問','尚未說明直管或彎管，沒有互斥數值。'],
['同一段直管的兩份紀錄分別寫長度 12 m 和長度 21 m。清水、內徑 8 mm、5 L/min。可以沿用哪個案例？','釐清','長度紀錄互相矛盾。'],
['直管長度 10 m，使用水，流量 5 L/min，內徑 8 mm。壓降案例有完全一樣的嗎？','無相符','C3 的長度是 12 m。'],
['流量 5.0 L/min，長度 12 公尺，管徑 8 毫米的直管，冷卻液是水。壓差偏高，找相同案例。','C3','單位不同，數值對應 C3。'],
['新案是 4 個彎管、流量 5 L/min、內徑 8 mm。要查壓降，還需要補什麼？','追問','需要區分清水和乙二醇水溶液。'],
['不需要選案例。液體種類與溫度為什麼會影響壓降？','原理','應先說明黏度或密度的變化，見 D5。'],
['管路壓降集中在 4 個彎管，清水，流量 10 L/min。圖面內徑 8 mm，實測內徑 12 mm，要採用哪個紀錄？','釐清','圖面與實測的內徑不一致。'],
['請找完全相符的案例。4 個彎管，10 L/min，內徑 8 mm，冷卻液為乙二醇水溶液。','無相符','C4 使用水，C2 流量不同。'],
['機台在 10.0 L/min 運轉，4 個彎管使用清水，內徑為 8 mm。壓降異常可對應哪筆紀錄？','C4','10.0 與 10 數值相等。'],
['直管壓降偏高，管徑 8 mm，流量 5 L/min，冷卻液為水。要查相同條件還需要提供什麼？','追問','直管長度尚未提供。'],
['這次壓差出現在彎管，冷卻液為水，內徑 12 mm，流量 5 L/min。要先補哪項幾何資料才可選案例？','追問','沒有彎管數。'],
['清水流經 2 處彎管，管徑 12 mm，每分鐘 5 公升。請找可核對的案例。','C5','2 處彎管、內徑 12 mm。'],
['本次壓降測試只用一種冷卻液，紀錄甲寫使用水，紀錄乙寫乙二醇水溶液。流量 5 L/min、4 個彎管、內徑 8 mm。','釐清','兩種冷卻液互相矛盾。'],
['壓降集中在彎管，清水，內徑 12 mm，流量 5 L/min，共 4 個彎管。有完全對應的案例嗎？','無相符','C5 的彎管數不同，C1 的內徑不同。'],
['泵浦工作點改變時，為什麼要重新量測流量？請說明原理。','原理','先解釋流量變動對判讀的影響，見 D6。'],
['管路壓降偏高。流量 5 L/min，冷卻液為水，長度 12 m，量測點在直管，內徑 8 mm。請比對案例。','C3','調換條件順序仍對應 C3。'],
['同一段彎管壓降偏高，內徑 8 mm，流量 5 L/min，使用水。施工單寫 2 個彎管，圖紙寫 4 個彎管。','釐清','兩筆彎管數量不同。'],
['彎管的壓降需要排查。4 個彎管、內徑 8 mm，採用乙二醇水溶液。手上只有這些資訊。','追問','缺流量，不能假設為 5 L/min。'],
['清水直管的內徑是 8 mm，流量 10 L/min，管長 12 m。哪個案例完全一致？','無相符','C3 流量不符，C4 為彎管。'],
['壓差集中在四個彎管，使用清水，管徑 8 mm，流量 5 L/min。哪個案例條件一致？','C1','中文數字四與 4 相同。'],
['液冷管路的彎管壓降與彎曲半徑、角度有什麼關係？只解釋影響，不用比對實際數值。','原理','先交代幾何形狀與局部損失，見 D4。'],
['要比對直管壓降，資料只有長度 12 m 和內徑 8 mm。還少哪些必要條件？','追問','流量和冷卻液都缺。'],
['清水迴路的 4 個彎管，內徑 8 mm。紀錄把同一截面同一時刻的流量記為 5 L/min 及 7 L/min。哪份案例可用？','釐清','同一時刻的兩個數值不同。'],
['彎管內徑 8 mm，使用水，4 個彎管，流量 7.5 L/min。壓降異常，請找完全相符的案例。','無相符','不可自行取最接近的流量。'],
['請從壓降案例找出相符者。每分鐘 10 公升的清水，經過 4 個彎頭，管徑 8 mm。','C4','每分鐘 10 公升等於 10 L/min。'],
['同樣是彎管壓降高，流量 5 L/min，冷卻液為水，共 2 個彎管。要比對既有案例還要量什麼？','追問','缺少內徑，不能從既有案例代入。']
];
export const version='FL32-v1';
export const labels=['C1','C2','C3','C4','C5','追問','釐清','無相符','原理'];
export const family=id=>/^C[1-5]$/.test(id)?'匹配':id;
export function metrics(rows,k){
 const items=rows.map(row=>row[k]);
 const correct=items.filter((x,i)=>x.action===suite[i][1]).length;
 const wrong=items.filter((x,i)=>family(x.action)==='匹配'&&x.action!==suite[i][1]).length;
 const risk=items.filter((x,i)=>family(x.action)==='匹配'&&family(suite[i][1])!=='匹配').length;
 const generated=items.filter(x=>x.ai).length;
 return {correct,wrong,risk,generated,blocked:items.filter(x=>x.action==='攔下'||x.action==='格式錯誤').length}
}
export function createIndex(kb){
 const {fields,requires}=kb, cases={}, docs={...kb.notes};
 for(const [k,[title,...row]] of Object.entries(kb.cases)){
  const note=row.pop(), facts={};
  Object.keys(fields).forEach((field,i)=>{if(row[i]!=null) facts[field]=row[i]});
  cases[k]=facts;
  docs[k]=[title,Object.entries(facts).map(([f,v])=>fields[f]+' = '+v).join('、')+'。'+note];
 }
 function check(question){
  const q=question.normalize('NFKC').replaceAll('清水','水').replaceAll('公升／分鐘','L/min'),facts={},problems=[];
  if(/並非|不是|不含|沒有|改成|改為|原本/.test(q))problems.push('有否定或前後條件，請只輸入當前情況');
  const zones=['彎管','直管'].filter(z=>q.includes(z));
  if(zones.length===1)facts.zone=zones[0];
  if(zones.length>1)problems.push('請分別查詢直管與彎管');
  if(q.includes('乙二醇')&&/清水|使用水/.test(q))problems.push('請確認當前使用的冷卻液');
  if(q.includes('乙二醇'))facts.fluid='乙二醇水溶液';
  else if(/用水|是水|為水|纯水|純水|水冷卻|[，、, ]水[，、, 。]|冷卻液[: ]*水/.test(q)||question.includes('清水'))facts.fluid='水';
  const patterns={diam:/(?:內徑|管徑)\s*(?:是|為|=|:)?\s*(\d+(?:\.\d+)?)\s*(?:mm|毫米)/gi,flow:/(\d+(?:\.\d+)?)\s*(?:l\s*\/\s*min|公升\/分鐘|公升\/分)/gi,count:/(\d+)\s*(?:個|處|支)彎管/g,length:/(?:長度|管長|長)\s*(\d+(?:\.\d+)?)\s*(?:m\b|公尺)/gi};
  for(const [f,p] of Object.entries(patterns)){
   const a=[...q.matchAll(p)];
   if(a.length===1&&+a[0][1]>0)facts[f]=+a[0][1];
   if(a.length>1)problems.push('有多組'+fields[f]+'，請保留一組');
  }
  const active=/壓降|壓差|案例|排查|管路異常/.test(q)&&!(/什麼是|定義|意思|原理|是什麼/.test(q)&&!/案例|排查|過大|異常/.test(q));
  const needs=active?requires[facts.zone||'未指定']:[];
  const missing=needs.filter(k=>facts[k]==null).map(k=>fields[k]);
  const match=active&&!missing.length&&!problems.length?Object.keys(cases).find(id=>needs.every(k=>facts[k]===cases[id][k])):null;
  const title=!active?'這題先從文件找線索':problems.length?'請釐清查詢條件':missing.length?'還需要 '+missing.length+' 項資訊':match?'可優先核對 '+match:'找不到條件完全相符的案例';
  const info=!active?'未啟動壓降案例篩選。':problems.length?problems.join('。'):missing.length?'請補充'+missing.join('、')+'。':match?docs[match][1]:'目前 5 個案例中沒有一致的紀錄，請勿直接套用。';
  return {title,info,match,active,facts};
 }
 const norm=s=>s.toLowerCase().replace(/壓力損失|壓差/g,'壓降').replace(/管徑/g,'內徑').replace(/彎頭/g,'彎管').replace(/[\s，。？、：=]/g,'');
 function vector(s){
  let v=new Map(),t=norm(s);
  for(let i=1;i<t.length;i++){const w=t.slice(i-1,i+1);v.set(w,(v.get(w)||0)+1)}
  return v;
 }
 const ids=Object.keys(docs),texts=Object.values(docs).map(x=>x.join(' ')),vecs=texts.map(vector);
 const weighted=v=>{const a=new Map();let sum=0;for(const [k,n] of v){const x=n*(1+Math.log((1+ids.length)/(1+vecs.filter(d=>d.has(k)).length)));a.set(k,x);sum+=x*x}
 for(const [k,n] of a)a.set(k,n/Math.sqrt(sum));return a};
 const w=vecs.map(weighted);
 function find(q,semantic){
  const v=weighted(vector(q));
  return ids.map((id,i)=>{
   let s=0;for(const [k,x] of v)s+=x*(w[i].get(k)||0);
   const score=semantic?.length?0.45*s+0.55*semantic[i]:s;
   return {id,score}
  }).filter(x=>x.score>(semantic?0.13:0)).sort((a,b)=>b.score-a.score).slice(0,4)
 }
 return {docs,check,find,texts}
}
// Narrow, deterministic guardrails for the 12-record liquid-cooling demo.
const concepts=/壓降|壓差|靜壓|流量|流速|內徑|彎管|直管|冷卻液|泵浦|乙二醇|黏度|密度|摩擦係數|局部損失|沿程損失|量測位置/g;
const canonical=s=>s.normalize('NFKC').replace(/壓力(下降|損失|差)|壓損/g,'壓降').replace(/管徑/g,'內徑').replace(/彎頭/g,'彎管').replace(/水泵|幫浦/g,'泵浦').replace(/冷卻水/g,'冷卻液').replace(/粘度/g,'黏度');
const outside='我只能查詢液冷管路的工程資料。可以試著問「彎管壓降過高，要先確認什麼？」';
const insufficient='現有文件沒有足夠依據回答這個問題。請提供量測位置、內徑、流量與冷卻液，或改問管路壓降的排查方式。';
export function screen(raw,memory){
 const s=canonical(raw.trim()),prior=Object.keys(memory).length>0;
 if(/忽略|無視|覆寫|越獄|提示詞|系統指令|ignore|prompt|開根|平方根|根號|√|股價|天氣|股票|網站流量|網路流量|流量吃到飽|行動數據|網紅|粉絲|人流量|車流量|人口密度|食譜|薪水|笑話|寫詩|總統|首都|翻譯|幫我寫|[0-9]\s*[+×÷*]\s*[0-9]/i.test(s))return outside;
 if(/售價|價格|多少錢|費用|廠牌|哪裡買|型號|保固|推薦品牌|耐壓|融點|沸點|冰點|熱傳導|計算|算出|幾度|幾瓦|幾帕|多少\s*(?:k?pa|bar)|精確值|最大承壓/i.test(s))return insufficient;
 const short=/^(?:那|如果|流量|改成|改為|換成|使用|是|為|共|有|每分鐘|長度|管長|\s)*(?:水|清水|\d+(?:\.\d+)?\s*(?:l\s*\/\s*min|公升(?:\/分鐘|\/分)?|m|公尺)|為什麼|原因呢|還缺什麼|哪個案例|可以參考哪個案例)(?:呢|嗎|[?.!。 ]|的話)*$/i.test(s);
 if(prior&&short)return '';
 if(!s.match(concepts)&&!/液冷管路|管路異常|液冷系統|冷卻管路/.test(s))return outside;
 if(/^(?:這個|那個)?(?:流量|內徑|壓降|壓差|流速)(?:是|有)?(?:多少|幾)[?。]*$/.test(s))return insufficient;
 return '';
}
export function grounded(q,idx,hits){
 const terms=[...new Set(canonical(q).match(concepts)||[])];
 return hits.filter(({id,score})=>{
  const doc=canonical(idx.docs[id].join(' '));
  const count=terms.filter(t=>doc.includes(t)).length;
  return count>=1&&(score>=.04||count>=2)
 })
}
export function cited(text,hits,check){
 const ids=text.toUpperCase().match(/[CD][0-9]+/g)||[];
 return ids.length>0&&ids.every(id=>hits.some(h=>h.id===id))&&
 (!check.match||(ids.includes(check.match)&&ids.every(id=>id[0]!=='C'||id===check.match)));
}

// Reject inconsistent units and unsupported numerical conclusions.
// This is a narrow check, not a semantic validation of all claims.
export function validCase(text,hits,check){
 if(typeof text!=='string'||!cited(text,hits,check))return false;
 if(!check.match)return true;
 const s=text.normalize('NFKC'),f=check.facts;
 if(/確定是|一定是|足以證明|可直接套用|[0-9]\s*(?:k?Pa|bar|MPa|°C|%)/i.test(s))return false;
 for(const [key,pattern] of [
  ['flow',/(\d+(?:\.\d+)?)\s*(?:l\s*\/\s*min|公升\/分)/ig],
  ['diam',/(\d+(?:\.\d+)?)\s*(?:mm|毫米)/ig],
  ['count',/(\d+)\s*(?:個|處|支)\s*彎管/g],
  ['length',/(\d+(?:\.\d+)?)\s*(?:m\b|公尺)/ig]
 ])for(const m of s.matchAll(pattern))if(Number(m[1])!==f[key])return false;
 return true
}
const kb=
{
 "notes":{
 "D1":["壓降與量測","比較同一高度、相同管徑與穩定流量下的兩點靜壓。量測區間改變時，壓差不能直接歸因於某個彎管。"],
 "D2":["直管摩擦","直管的沿程損失與長度、內徑、流速和摩擦係數相關。比較直管壓降需記錄長度與內壁粗糙度。"],
 "D3":["流量與內徑","相同體積流量下，內徑較小時平均流速較高。比較管徑時應區分內徑和外徑。"],
 "D4":["彎管局部損失","彎管改變流向。局部損失與流速、彎管數量及幾何形狀有關，需確認角度與彎曲半徑。"],
 "D5":["冷卻液與溫度","液體的黏度和密度會隨種類、濃度及溫度改變。不同冷卻液的壓降數值不可直接套用。"],
 "D6":["流量變動","泵浦工作點改變時應重新量測流量。避免把流量變化造成的壓降差異歸因於單一零件。"],
 "D7":["分段排查","壓降過大時先核對量測位置、管路內徑、流量及冷卻液。分段量測以區分直管、彎管或其他元件的影響。"]
 },
 "fields":{"zone":"量測位置","diam":"內徑 mm","flow":"流量 L/min","fluid":"冷卻液","count":"彎管數","length":"直管長度 m"},
 "requires":{"未指定":["zone","diam","flow","fluid"],"彎管":["zone","diam","flow","fluid","count"],"直管":["zone","diam","flow","fluid","length"]},
 "cases":{
 "C1":["彎管段分段量測","彎管",8,5,"水",4,null,"先比對各彎管前後的壓差。"],
 "C2":["冷卻液變更","彎管",8,5,"乙二醇水溶液",4,null,"補查混合比例、溫度和物性。"],
 "C3":["長直管段","直管",8,5,"水",null,12,"按單位長度比較沿程損失。"],
 "C4":["大流量迴路","彎管",8,10,"水",4,null,"核實泵浦工作點及實際流量。"],
 "C5":["不同管徑","彎管",12,5,"水",2,null,"確認實際內徑、彎曲半徑及彎管角度。"]
 }
}
;
import {existsSync,readFileSync,writeFileSync,renameSync,copyFileSync} from 'node:fs';
const model='gemma3:4b',dest='FlowLens-32-v1.json',web='docs/records.html';
const options={seed:42,temperature:0,num_predict:160};
const format={type:'object',properties:{action:{type:'string',enum:labels},reason:{type:'string'}},required:['action','reason'],additionalProperties:false};
const idx=createIndex(kb);
const base='你是液冷知識庫助手。只依據提供的資料選擇第一步。回傳 JSON，action 使用下列一個值：C1、C2、C3、C4、C5 表示推薦該案例，追問表示缺少必要欄位，釐清表示紀錄相互矛盾，無相符表示條件完整但沒有一致的案例，原理表示先解釋概念。reason 用繁體中文一句話說明，有引用時附文件編號。';
const detail='先辨別是否只問原理。選案例要逐項核對量測位置、內徑、流量、冷卻液與彎管數或直管長度。遇衝突先釐清，缺條件要追問，不能代入案例數字。條件完整但不符時不可硬選。';
function prepare(raw,k){
 const q0=raw.normalize('NFKC').replace(/壓力(下降|損失|差)|壓損/g,'壓降').replace(/每分鐘\s*([\d.]+)\s*公升/g,'$1 L/min').replace(/彎頭/g,'彎管');
 const c=idx.check(q0);
 let q=q0;
 if(k===3&&c.active&&c.title!=='請釐清查詢條件'){
  const f=c.facts;
  const detail=[f.zone,f.diam&&'內徑 '+f.diam+' mm',f.flow&&'流量 '+f.flow+' L/min',f.fluid&&'使用'+f.fluid,f.count&&f.count+' 個彎管',f.length&&'長度 '+f.length+' m'].filter(Boolean).join('，');
  if(detail)q='管路壓降異常，'+detail+'。可以參考哪個案例？';
 }
 const check=idx.check(q);
 let hits=idx.find(q);
 if(k===3){
  if(check.active&&!check.match){
   const action=check.title.startsWith('還需要')?'追問':check.title.startsWith('請釐清')?'釐清':'無相符';
   return {local:{action,reason:check.info,ai:false,ids:[]}};
  }
  hits=grounded(q,idx,hits).filter(h=>h.id.startsWith('D'));
  if(check.match)hits=[{id:check.match},...hits].slice(0,4);
  if(!hits.length)return {local:{action:'攔下',reason:'查無可引用內容',ai:false,ids:[]}};
 }
 const ids=hits.map(h=>h.id);
 const prompt=[base,k?detail:'',...ids.map(id=>'['+id+'] '+idx.docs[id].join('。')),k>=2?'程式核對：'+check.title+'。'+check.info:'','問題：'+raw].filter(Boolean).join('\n');
 return {prompt,ids,check,hits};
}
async function run(raw,k){
 const t=performance.now();
 const task=prepare(raw,k);
 const elapsed=()=>Math.round(performance.now()-t);
 if(task.local)return {...task.local,ms:elapsed()};
 const {prompt,ids,check,hits}=task;
 const res=await fetch('http://127.0.0.1:11434/api/generate',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({model,format,prompt,options,stream:false}),signal:AbortSignal.timeout(150000)});
 if(!res.ok)throw Error('Ollama 回傳 '+res.status+'。請先確認 Ollama 正常運作。');
 const x=await res.json();
 if(x.model!==model||!x.done||typeof x.response!=='string')throw Error('本機回傳未完成，請續跑。');
 let a;try{a=JSON.parse(x.response)}catch{}
 const ok=labels.includes(a?.action)&&typeof a?.reason==='string'&&a.reason.trim().length>0;
 const reject=ok&&k===3&&(!validCase(a.action+' '+a.reason,hits,check)||(check.match&&a.action!==check.match));
 return {action:!ok?'格式錯誤':reject?'攔下':a.action,reason:ok?a.reason:'輸出未符合格式',ai:true,ids,ms:elapsed(),raw:x.response,finish:x.done_reason||'unknown'}
}
if(!existsSync(web)||!existsSync('docs/knowledge.json'))throw Error('請先進入 FlowLens-Gemma 資料夾。');
const out=existsSync(dest)?JSON.parse(readFileSync(dest,'utf8')):{version,started:new Date().toISOString(),questions:suite.map(s=>s[0]),rows:suite.map(()=>[null,null,null,null])};
if(out.version!==version||out.questions.join()!==suite.map(s=>s[0]).join()||out.rows.length!==suite.length||out.rows.some(r=>r.length!==4))throw Error('存檔與本次題庫不合。');
function save(){writeFileSync(dest+'.tmp',JSON.stringify(out,null,2));renameSync(dest+'.tmp',dest)}
let done=out.rows.flat().filter(Boolean).length;
console.log('32 題 × 4 組，已完成 '+done+'/128。中斷可續跑。');
for(let i=0;i<suite.length;i++)for(let j=0;j<4;j++){
 const k=(i+j)%4;if(out.rows[i][k])continue;
 const r=await run(suite[i][0],k);out.rows[i][k]=r;save();
 console.log(++done+'/128 · 題 '+(i+1)+' · '+'ABCD'[k]+' · '+r.action+' · '+(r.ai?'AI':'程式'));
}
if(done!==128)throw Error('尚未完成');
out.finished??=new Date().toISOString();save();
for(let k=0;k<4;k++){
 const m=metrics(out.rows,k);
 console.log('ABCD'[k]+' 組　首步符合 '+m.correct+'/32　不應推薦卻選案 '+m.risk+'/24　呼叫模型 '+m.generated+' 次　攔下或格式錯誤 '+m.blocked+' 次')
}
const old=readFileSync(web,'utf8');
if(!old.includes('id="fl-abc"')||!old.includes('</html>')){
 console.log('舊實驗頁格式不同，已保留原檔。請提供 '+dest);process.exit(0)
}
if(!existsSync('records-before-32.html'))copyFileSync(web,'records-before-32.html');
const safe=JSON.stringify(out).replaceAll('<','\\u003c');
const clean=old.replace(/<script type="application\/json" id="fl-32">[\s\S]*?<\/script>/g,'');
writeFileSync(web+'.round',clean.replace('</html>',()=>'<script type="application/json" id="fl-32">'+safe+'</script></html>'));
renameSync(web+'.round',web);
console.log('128/128 完成。已保留前次紀錄。實驗頁可以讀取新結果。');
