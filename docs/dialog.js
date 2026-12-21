import {plan,pretty,generate} from './engine.mjs?v=review1';
import {createIndex} from './core.mjs';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const kb=await (await fetch('./knowledge.json')).json(),idx=createIndex(kb);

import {examples} from './examples.mjs?v=field1';
const pump='換了泵浦之後，液冷管路壓降變大了。是彎管造成的嗎？我該先查哪裡？';
import {endpoint,reachable} from './host.mjs?v=live2';
let busy=false;
let memory={},last='';
const thread=$('#thread'),box=$('textarea'),form=$('form');
const make=(parent,tag,txt='',cls='')=>{let e=document.createElement(tag);e.textContent=txt;e.className=cls;parent.append(e);return e};
const down=()=>thread.scrollTop=thread.scrollHeight;
function lock(v){busy=v;all('button:not(#cancel),textarea,input,select').forEach(el=>el.disabled=v||(el.id==="ai"&&!online))}
function info(){
 $('#send').textContent=$('#ai').checked?'問 AI ↑':'查文件 ↑';
 $('#hint').textContent=(!online?'Mac 主機尚未連線，目前只能查文件。':$('#ai').checked?'問題會送至 Henry 的 MacBook Air。':'只搜尋文件，不生成回答。')+'請勿輸入機密。';
}
let online=false;
const retry=make($('.opts'),'button','重新連線');
retry.type='button';
async function connect(){
 retry.hidden=true;
 lock(true);
 $('#ai').checked=false;
 $('#send').textContent='連線中…';
 $('#hint').textContent='正在確認 Mac 主機連線，尚未傳送問題。';
 online=await reachable();
 $('#ai').checked=online;
 retry.hidden=online;
 lock(false);
 info();
}
retry.onclick=connect;
await connect();
$('#ai').onchange=info;
$('#new').onclick=()=>{all('.bubble').forEach(e=>e.remove());memory={};last='';box.value='';$('#context').textContent='';$('#welcome').hidden=false;$('.starters').hidden=false;box.rows=2;$('#welcome h2').textContent='現場遇到什麼狀況？';$('#welcome p').textContent='選擇下方情境，或輸入你的工程條件。';box.focus()};
function ask(q){if(!busy){box.value=q;form.requestSubmit()}}
const start=[pump,examples[2][0],'把清水換成乙二醇水溶液後，還能沿用之前的壓降數值嗎？','固定流量時，縮小內徑對流速有什麼影響？'];
all('.starters button').forEach((el,i)=>el.onclick=()=>{memory={};last='';ask(start[i])});
const trial=Number(new URLSearchParams(location.search).get('case'));
if(Number.isInteger(trial)&&trial>=1&&trial<=12){
 const {tests}=await import('./trials.mjs');
 box.value=tests[trial-1][1];
 $('#welcome h2').textContent='第一輪原題 '+trial+' 題 · '+tests[trial-1][0];
 $('#welcome p').textContent='原題已帶入下方。按送出鍵，查看新版問答的判斷與引用。';
 $('.starters').hidden=true;
 box.rows=4;
}
const field=Number(new URLSearchParams(location.search).get('field'));
if(Number.isInteger(field)&&field>0){
 const {scenarios}=await import('./field-set.mjs');
 if(scenarios[field-1]){
  box.value=scenarios[field-1][0];box.rows=4;
  $('#welcome h2').textContent='工程問答實測 · 第 '+field+' 題';
  $('#welcome p').textContent='送出下方的題目，或改成你想問的內容。';
  $('.starters').hidden=true;
 }
}
const n=new URLSearchParams(location.search).get('example');
if(['0','1','2'].includes(n))box.value=examples[n][0];
if(n==='pump')box.value=pump;
box.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'&&!e.shiftKey){e.preventDefault();form.requestSubmit()}};
form.onsubmit=async e=>{
 e.preventDefault();const raw=box.value.trim();if(busy||!raw)return;
 box.value='';$('#welcome').hidden=true;
 make(thread,'div',raw,'bubble me');const card=make(thread,'article','','bubble bot'),status=make(card,'small','正在查詢…');
 lock(true);down();
 try{
 const task=plan(raw,memory,idx);
 const {blocked,check,topic,baseTurn,hits,note}=task;
 if(blocked){
  status.textContent='FlowLens　/　'+(blocked.startsWith('我只能')?'超出知識庫範圍':'資料不足');
  make(card,'p',blocked);return
 }
 memory=task.memory;
 if(check.active&&!check.match){
 
  status.textContent='核對條件 · 未呼叫 AI';
  if(check.title.startsWith('還需要')||check.title.startsWith('找不到')){
   make(card,'strong',check.facts.zone==='彎管'?'先分段量測，確認壓差分布。':'先確認壓差集中在哪一段。');
   if(!check.facts.zone)make(card,'p','分段量測，區分直管、彎管或其他元件的影響。','evidence');
   const d=make(card,'details');make(d,'summary','查看排查依據 · D7');make(d,'p',idx.docs.D7[1]);
  }
  make(card,'strong',check.info==='請補充流量 L/min。'?'接下來需要實測流量，每分鐘幾公升？':check.title);
  make(card,'p',check.info==='請補充流量 L/min。'&&memory.diam===8&&memory.count===4&&memory.fluid==='水'?'兩份紀錄的管徑、彎管數和冷卻液都一樣，但流量不同。請輸入實測值，或選一個示範值。':check.info);
  if(check.info==='請補充流量 L/min。'&&check.title.startsWith('還需要')&&Object.keys(memory).length){
   const base={...memory};for(const f of ['5 L/min','10 L/min'])make(card,'button',f).onclick=()=>{memory={...base};ask(f)}
  }
  $('#context').textContent=pretty(memory)?'沿用條件　'+pretty(memory):'';
  last=raw;return
 }
 $('#context').textContent=pretty(memory)?'沿用條件　'+pretty(memory):'';
 last=raw;
 if(note||check.match)make(card,'small','文件重點','noteLabel');
 if(note){
  make(card,'strong',note.lead);
  make(card,'p',note.reason,'evidence');
  if(topic==='pump'&&hits.some(h=>h.id==='D1')&&hits.some(h=>h.id==='D7'))make(card,'p','確認兩次量測的起點和終點相同，再分段量測，找出壓差集中在哪裡。');
 }else if(check.match){
  make(card,'strong',kb.cases[check.match].at(-1));
  make(card,'p','這是相同條件下的排查起點，還不能據此認定原因。','evidence');
 }
 const sources=(answer='')=>{
  const d=make(card,'details');make(d,'summary','查看依據　'+hits.map(h=>h.id).join(' · '));
  const cited=new Set(answer.toUpperCase().match(/[CD][0-9]+/g)||[]);
  for(const {id} of hits)make(d,'p',id+'　'+(cited.has(id)?'模型引用 · ':'')+idx.docs[id].join('\n'));
  if(topic==='pump'){
   make(card,'button','下一步 · 帶入彎管段示範條件').onclick=()=>{memory={};ask(examples[2][0])};
  }
  if(topic==='start'&&baseTurn.check.title.startsWith('還需要'))make(card,'p','若要再比對過去紀錄，'+baseTurn.check.info);
 };
 if(!online||!$('#ai').checked){
  status.textContent=!online?'Mac 尚未連線 · 僅顯示文件':'文件查詢 · AI 已關閉';

  if(!note&&!check.match)make(card,'p',idx.docs[hits[0].id][1]);sources();return
 }
 status.textContent='已找到文件，正在等待 Mac 生成回答…';down();
 try{
  const data=await generate(task,endpoint);
  if(data.problem){
   status.textContent=data.problem+'。以下僅列文件依據，未採用模型回答。';
   if(!note&&!check.match)make(card,'p',idx.docs[hits[0].id][1]);
   sources();return
  }
  status.remove();
  make(card,'small','AI 即時回答 · MacBook Air','answerLabel');make(card,'p',data.answer.replaceAll('**','').replace(/\[([CD]\d+)\]/gi,(ref,id)=>idx.docs[id.toUpperCase()]?'〈'+idx.docs[id.toUpperCase()][0]+'〉':ref).trim());sources(data.answer);
  
  if(['C1','C4'].includes(check.match)){
   const next=check.match==='C1'?'10 L/min':'5 L/min',buttons=make(card,'div','','follow');
   make(buttons,'button','改成 '+next+' 要先查哪裡？').onclick=()=>{memory={...check.facts};ask(next)};
   make(buttons,'button','如果流量未知？').onclick=()=>{memory={...check.facts};ask('流量未知')};
  }
 }catch{online=false;$('#ai').checked=false;retry.hidden=false;info();status.textContent='目前無法取得 Mac 回答，請重新連線。';sources()}
 }catch{make(card,'p','這次查詢未完成，請重新提問。')}
 finally{lock(false);down();box.focus({preventScroll:true})}
};
