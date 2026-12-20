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
