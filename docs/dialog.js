import {screen,grounded,validCase} from './scope.mjs?v=study1';
import {createIndex} from './core.mjs';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const kb=await (await fetch('./knowledge.json')).json(),idx=createIndex(kb);
import {route,topicSearch,outline,plausible} from './intent.mjs';
import {examples} from './examples.mjs?v=field1';
const pump='換了泵浦之後，液冷管路壓降變大了。是彎管造成的嗎？我該先查哪裡？';
import {endpoint,reachable} from './host.mjs?v=live2';
let busy=false;
let memory={},last='';
const pretty=f=>[f.zone,f.diam&&'內徑 '+f.diam+' mm',f.flow&&'流量 '+f.flow+' L/min',f.fluid&&'使用'+f.fluid,f.count&&f.count+' 個彎管',f.length&&'長度 '+f.length+' m'].filter(Boolean).join('，');
function turn(raw){
 let q=raw.normalize('NFKC').replace(/壓力(下降|損失|差)|壓損/g,'壓降').replace(/每分鐘\s*([\d.]+)\s*公升/g,'$1 L/min').replace(/彎頭/g,'彎管').replace(/(流量(?:是|為)?)\s*([\d.]+)\s*公升(?!\/)/g,'$1$2 L/min');
 if(/^水[。！]?$/.test(q))q='使用水';
 if(!Object.keys(memory).length&&/^(?:流量(?:是|為)?)?\s*\d+(?:\.\d+)?\s*L\/min[。?]?$/i.test(q))q='管路壓降異常，'+q;
 const first=idx.check(q),prior=Object.keys(memory).length;
 const follow=prior&&(!/原理|定義|什麼是|影響|另一題/.test(q))&&(first.active||Object.keys(first.facts).length||/為什麼|那|改|原因|前面|剛才|流量未知|流量不明|不知道流量/.test(q));
 if(first.title==='請釐清查詢條件'&&!/^那?改[成為]\s*\d+\s*L\/min[呢?？。]?$/i.test(q))return {q,check:first};
 if(first.active||follow||(/彎管|直管|液冷管路|液冷系統|冷卻管路/.test(q)&&!/原理|定義|什麼是|影響|是什麼/.test(q))){
  const f={...(follow?memory:{}),...first.facts};
  if(f.zone==='直管')delete f.count;if(f.zone==='彎管')delete f.length;
  if(/不知道流量|流量不(知道|明)|流量未知/.test(q))delete f.flow;
  memory=f;
  if(pretty(f))q='管路壓降異常，'+pretty(f)+'。應該先檢查哪裡？';
 }else memory={};
 return {q,check:idx.check(q)}
}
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
 const blocked=screen(raw,memory);
 if(blocked){
  status.textContent='FlowLens　/　'+(blocked.startsWith('我只能')?'超出知識庫範圍':'資料不足');
  make(card,'p',blocked);return
 }
 const before=memory;
 const baseTurn=turn(raw);
 const topic=route(raw,baseTurn.check);
 const q=topic?topicSearch(topic):baseTurn.q,check=topic?idx.check(q):baseTurn.check;
 if(topic&&topic!=='start')memory={};
 if(topic==='start'&&baseTurn.check.title.startsWith('請釐清'))memory={};
 if(check.active&&!check.match){
 
  status.textContent='核對條件 · 未呼叫 AI';
  if(check.title.startsWith('還需要')||check.title.startsWith('找不到')){
   make(card,'strong',check.facts.zone==='彎管'?'先分段量測，確認各彎管前後的壓差。':'先確認壓差集中在哪一段。');
   if(!check.facts.zone)make(card,'p','分段量測，區分直管、彎管或其他元件的影響。','evidence');
   const d=make(card,'details');make(d,'summary','查看排查依據 · D7');make(d,'p',idx.docs.D7[1]);
  }
  make(card,'strong',check.info==='請補充流量 L/min。'?'接下來需要實測流量，每分鐘幾公升？':check.title);
  make(card,'p',check.info==='請補充流量 L/min。'&&memory.diam===8&&memory.count===4&&memory.fluid==='水'?'兩份紀錄的管徑、彎管數和冷卻液都一樣，但流量不同。請輸入實測值，或選一個示範值。':check.info);
  if(check.info.includes('流量')&&check.title.startsWith('還需要')&&Object.keys(memory).length){
   const base={...memory};for(const f of ['5 L/min','10 L/min'])make(card,'button',f).onclick=()=>{memory={...base};ask(f)}
  }
  $('#context').textContent=pretty(memory)?'沿用條件　'+pretty(memory):'';
  last=raw;return
 }
 $('#context').textContent=pretty(memory)?'沿用條件　'+pretty(memory):'';
 let hits=grounded(q,idx,idx.find(q)).filter(h=>h.id.startsWith('D'));
 if(check.match)hits=[{id:check.match},...hits.filter(h=>h.id!==check.match)].slice(0,4);
 if(!hits.length){
  memory=before;$('#context').textContent=pretty(memory)?'沿用條件　'+pretty(memory):'';status.textContent='FlowLens　/　資料不足';
  make(card,'p','沒有找到足以回答的工程資料。請補充條件，或試著問「固定流量時，縮小內徑對流速有什麼影響？」');return
 }
 $('#context').textContent=pretty(memory)?'沿用條件　'+pretty(memory):'';
 last=raw;
 const note=topic&&outline(topic,hits);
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
  if(topic==='start'&&baseTurn.check.active)make(card,'p','若要再比對過去紀錄，'+baseTurn.check.info);
 };
 if(!online||!$('#ai').checked){
  status.textContent=!online?'Mac 尚未連線 · 僅顯示文件':'文件查詢 · AI 已關閉';

  if(!note&&!check.match)make(card,'p',idx.docs[hits[0].id][1]);sources();return
 }
 status.textContent='已找到文件，正在等待 Mac 生成回答…';down();
 try{
  const r=await fetch(endpoint+'/ask',{method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',body:JSON.stringify({q,raw}),signal:AbortSignal.timeout(55000)});
  if(!r.ok){
   status.textContent=({409:'模型引用未通過核對，已隱藏回答。',422:'沒有足夠依據，請補充工程條件。',429:'主機忙碌，請稍後再試。'})[r.status]||'Mac 模型暫時無法回答。';
   sources();return
  }
  const data=await r.json();
  if(!plausible(data.answer)||(topic==='fluid'&&/(?:可直接|可以|能直接)沿用/.test(data.answer)&&!/(?:不可|不能|無法|不應)/.test(data.answer))||(check.facts.fluid==='乙二醇水溶液'&&/(?:可以|可直接|能直接)沿用清水/.test(data.answer)&&!/(?:不可|不能|無法|不應)/.test(data.answer))||data.model!=='gemma3:4b'||!Array.isArray(data.ids)||data.ids.join(',')!==hits.map(h=>h.id).join(',')||!validCase(data.answer,hits,check)){status.textContent='引用或數值未通過核對，請查看原文。';sources();return}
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
