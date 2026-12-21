import {endpoint} from './host.mjs?v=live2';
import {createIndex} from './core.mjs';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const version='fl-abc-live-1', methods=[
 ['A','基礎 RAG','檢索的文件 + 基本回答指示'],
 ['B','RAG + Prompt','A 組資料 + 核對、追問指示'],
 ['C','RAG + Prompt + Ontology','B 組資料 + 實際條件比對結果']
];
const scenarios={
 missing:'液冷管路壓降集中在彎管，內徑 8 mm，使用水，4 個彎管。流量還沒量。我該先檢查哪裡？',
 ten:'液冷管路壓降集中在彎管，內徑 8 mm，使用水，4 個彎管，流量 10 L/min。我該先檢查哪裡？',
 novel:'液冷管路壓降集中在彎管，內徑 8 mm，使用水，4 個彎管，流量 7.5 L/min。我能沿用舊案例的排查建議嗎？要先檢查什麼？'
};
const question=$('#question'),go=$('#submit'),status=$('#connection'),progress=$('#progress'),retry=$('#reconnect');
let busy=false,ready=false,idx=null,run=0;
const create=(p,tag,cls,txt='')=>{let el=document.createElement(tag);el.className=cls;el.textContent=txt;p.append(el);return el};
const cards=methods.map(([letter,title,desc],i)=>{
 const card=create($('#results'),'article','result'+(i===2?' c':''));
 const head=create(card,'div','resultHead');create(head,'span','group',letter+' 組');create(head,'h3','',title);create(head,'p','',desc);
 const body=create(card,'div','resultBody');const state=create(body,'span','pill','尚未送出');
 const check=create(body,'div','conditionBox');check.hidden=true;
 const answer=create(body,'p','answer','回答將在此顯示。');
 const meta=create(body,'div','meta');
 const details=create(body,'details','prompt');details.hidden=true;create(details,'summary','','查看實際送給模型的內容');const prompt=create(details,'pre','');
 return {state,check,answer,meta,details,prompt};
});
function setControls(){
 go.disabled=busy||!ready;
 question.disabled=busy;
 all('.scenarios button,#reset').forEach(b=>b.disabled=busy);
 retry.disabled=busy;
}
function select(name){
 question.value=scenarios[name];all('.scenarios button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.case===name)));
}
all('.scenarios button').forEach(b=>b.onclick=()=>select(b.dataset.case));
question.oninput=()=>all('.scenarios button').forEach(b=>b.setAttribute('aria-pressed',String(question.value===scenarios[b.dataset.case])));
function clear(){
 for(const c of cards){c.state.textContent='尚未送出';c.answer.textContent='回答將在此顯示。';c.meta.textContent='';c.check.hidden=true;c.details.hidden=true;c.details.open=false;c.prompt.textContent=''}
 $('#evidence').hidden=true;$('#sourceList').replaceChildren();
 progress.textContent='送出後將依序顯示模型回答。';
}
$('#reset').onclick=()=>{select('missing');clear();question.focus()};
async function connect(){
 ready=false;setControls();retry.hidden=true;
 status.textContent='正在確認 Mac 主機是否支援即時比較…';delete status.dataset.ok;
 try{
  const r=await fetch(endpoint+'/compare-status',{cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8000)});
  if(!r.ok){if(r.status===404)throw Error('old');throw Error('offline')}
  const data=await r.json();if(data.version!==version)throw Error('old');
  ready=true;status.textContent='Mac 已連線，可即時比較三組';status.dataset.ok='true';
 }catch(e){status.textContent=e.message==='old'?'Mac 主機需更新程式才能啟用三組比較；一般問答仍可使用。':'目前無法連線至 Mac 的比較服務。';status.dataset.ok='false';retry.hidden=false}
 setControls();
}
retry.onclick=connect;
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function ask(n,q){
 for(let attempt=0;attempt<5;attempt++){
  const res=await fetch(endpoint+'/compare/'+n,{method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',body:JSON.stringify({q,raw:q}),signal:AbortSignal.timeout(55000)});
  if(res.status===429&&attempt<4){await delay(1400);continue}
  if(!res.ok)throw Error(({404:'Mac 主機需要更新',413:'問題過長',422:'問題超出知識庫範圍，請改用液冷管路題目',429:'Mac 正忙，稍後可再送出',503:'Mac 模型未完成回答'})[res.status]||'未能取得模型回答');
  const data=await res.json();
  if(data.version!==version||data.group!==n||!data.answer?.trim()||!Array.isArray(data.ids)||!data.ids.length||data.ids.some(id=>!idx.docs[id])||typeof data.prompt!=='string'||!Number.isFinite(data.seconds))throw Error('回傳格式或來源不符');
  return data;
 }
}
function displaySources(ids){
 const p=$('#sourceList');p.replaceChildren();
 for(const id of ids){const d=create(p,'details','');create(d,'summary','',id+' · '+idx.docs[id][0]);create(d,'p','',idx.docs[id][1])}
 $('#evidence').hidden=false;
}
$('#compareForm').onsubmit=async e=>{
 e.preventDefault();if(!ready||busy||!idx)return;
 const q=question.value.trim();if(!q)return;
 clear();busy=true;setControls();const thisRun=++run;
 const ids=idx.find(q).map(h=>h.id);
 if(ids.length)displaySources(ids);
 let completed=0,first=null;
 try{
 for(let n=0;n<3;n++){
  if(thisRun!==run)break;
  const c=cards[n];progress.textContent='正在運算 '+methods[n][0]+' 組（'+(n+1)+'/3）…';c.state.textContent='等待 Mac 即時回答…';c.answer.textContent='生成中，請稍候。';
  try{
   const d=await ask(n,q);
   if(first&&first!==d.ids.join(','))throw Error('三組取得的檢索來源不同，這次不宜比較');
   first=d.ids.join(',');displaySources(d.ids);
   c.state.textContent='AI 即時生成';c.answer.textContent=d.answer;
   c.meta.textContent=d.seconds.toFixed(2)+' 秒 · '+(d.truncated?'已達生成長度上限':'模型原始回答');
   c.details.hidden=false;c.prompt.textContent=d.prompt;
   if(n===2){c.check.hidden=false;c.check.textContent=d.condition}
   completed++;
  }catch(err){c.state.textContent='未完成';c.answer.textContent=err.message||'無法讀取模型回覆';if(n===0&&/範圍|過長|更新/.test(c.answer.textContent)){for(let k=1;k<3;k++){cards[k].state.textContent='未執行';cards[k].answer.textContent='請先修正問題或主機連線。'}break}}
 }
 }finally{progress.textContent=completed===3?'三組即時生成完成。可以核對實際提示內容、文件來源，再補充條件重問。':'已完成 '+completed+'/3 組；未完成的回答不計入比較。';busy=false;setControls()}
};
select(new URLSearchParams(location.search).get('case') in scenarios?new URLSearchParams(location.search).get('case'):'missing');
try{idx=createIndex(await(await fetch('./knowledge.json')).json());await connect()}catch{status.textContent='知識庫載入失敗，請重新整理頁面。';status.dataset.ok='false'}
