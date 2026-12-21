import {screen,grounded,validCase} from './scope.mjs?v=study1';
import {createIndex} from './core.mjs';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const kb=await (await fetch('./knowledge.json')).json(),idx=createIndex(kb);
const sample=(f='5',liquid='水')=>'AI 伺服器液冷系統的彎管壓降過大，內徑 8 mm，使用'+liquid+'，共 4 個彎管，'+(f?'流量 '+f+' L/min，':'')+'可以參考哪個案例？';
const qs=['AI 伺服器的液冷管路壓降過大，要先確認什麼？',sample(),sample('5','乙二醇水溶液'),'固定流量時，縮小內徑對流速有什麼影響？'];
import {endpoint,reachable} from './host.mjs?v=live2';
let busy=false;
let memory={},last='';
const pretty=f=>[f.zone,f.diam&&'內徑 '+f.diam+' mm',f.flow&&'流量 '+f.flow+' L/min',f.fluid&&'使用'+f.fluid,f.count&&f.count+' 個彎管',f.length&&'長度 '+f.length+' m'].filter(Boolean).join('，');
function turn(raw){
 let q=raw.normalize('NFKC').replace(/壓力(下降|損失|差)|壓損/g,'壓降').replace(/每分鐘\s*([\d.]+)\s*公升/g,'$1 L/min').replace(/彎頭/g,'彎管').replace(/(流量(?:是|為)?)\s*([\d.]+)\s*公升(?!\/)/g,'$1$2 L/min');
 if(/^水[。！]?$/.test(q))q='使用水';
 const first=idx.check(q),prior=Object.keys(memory).length;
 const follow=prior&&(!/原理|定義|什麼是|影響|另一題/.test(q))&&(first.active||Object.keys(first.facts).length||/為什麼|那|改|原因|前面|剛才|流量未知|流量不明|不知道流量/.test(q));
 if(first.title==='請釐清查詢條件'&&!/^那?改[成為]\s*\d+\s*L\/min[呢?？。]?$/i.test(q))return {q,check:first};
 if(first.active||follow||(/彎管|直管|液冷管路|液冷系統|冷卻管路/.test(q)&&!/原理|定義|什麼是|影響|是什麼/.test(q))){
  const f={...(follow?memory:{}),...first.facts};
  if(f.zone==='直管')delete f.count;if(f.zone==='彎管')delete f.length;
  if(/不知道流量|流量不(知道|明)|流量未知/.test(q))delete f.flow;
  memory=f;
  if(pretty(f))q='管路壓降異常，'+pretty(f)+'。可以參考哪個案例？';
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
$('#new').onclick=()=>{all('.bubble').forEach(e=>e.remove());memory={};last='';box.value='';$('#context').textContent='';$('#welcome').hidden=false;$('.starters').hidden=false;box.rows=2;$('#welcome h2').textContent='想先查哪個問題？';$('#welcome p').textContent='選擇下方情境，或輸入你的工程條件。';box.focus()};
function ask(q){if(!busy){box.value=q;form.requestSubmit()}}
const start=[sample(''),sample('10'),sample('5','乙二醇水溶液').replace('可以參考哪個案例？','可沿用清水案例嗎？'),qs[3]];
all('.starters button').forEach((el,i)=>el.onclick=()=>{memory={};last='';ask(start[i])});
const trial=Number(new URLSearchParams(location.search).get('case'));
if(Number.isInteger(trial)&&trial>=1&&trial<=12){
 const {tests}=await import('./trials.mjs');
 box.value=tests[trial-1][1];
 $('#welcome h2').textContent='重測第 '+trial+' 題 · '+tests[trial-1][0];
 $('#welcome p').textContent='原題已帶入下方。按送出鍵，查看這次的判斷與引用。';
 $('.starters').hidden=true;
 box.rows=4;
}
const n=new URLSearchParams(location.search).get('example');
if(['0','1','2'].includes(n))box.value=sample(['5','10',''][n]);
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
 const {q,check}=turn(raw);
 if(check.active&&!check.match){
  if(check.title.startsWith('找不到')){
   if(check.facts.diam)make(card,'p','目前條件　'+pretty(check.facts),'evidence');
  }
  status.textContent='條件檢查 · 尚未呼叫 AI';
  make(card,'strong',check.info==='請補充流量 L/min。'?'這段管路每分鐘流過幾公升？':check.title);
  make(card,'p',check.info==='請補充流量 L/min。'&&memory.diam===8&&memory.count===4&&memory.fluid==='水'?'C1 和 C4 都符合目前條件，流量是區分兩者的關鍵。':check.info);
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
 if(check.match){
  make(card,'strong',check.match+' · '+idx.docs[check.match][0]);
  make(card,'p','條件相符　'+pretty(check.facts),'evidence');
  if(check.facts.fluid==='乙二醇水溶液'){
   make(card,'strong','不能直接沿用清水案例的壓降數值。');
   make(card,'p','文件依據 [D5]　'+idx.docs.D5[1],'evidence');
  }
 }
 const sources=()=>{
  const d=make(card,'details');make(d,'summary','查看來源　'+hits.map(h=>h.id).join(' · '));
  for(const {id} of hits)make(d,'p',id+'　'+idx.docs[id].join('\n'));
 };
 if(!online||!$('#ai').checked){
  status.textContent=!online?'Mac 尚未連線 · 僅顯示文件':'文件查詢 · AI 已關閉';

  make(card,'p','['+hits[0].id+'] '+idx.docs[hits[0].id][1]);sources();return
 }
 status.textContent='已找到文件，正在等待 Mac 生成回答…';down();
 try{
  const r=await fetch(endpoint+'/ask',{method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',body:JSON.stringify({q,raw}),signal:AbortSignal.timeout(55000)});
  if(!r.ok){
   status.textContent=({409:'模型引用未通過核對，已隱藏回答。',422:'沒有足夠依據，請補充工程條件。',429:'主機忙碌，請稍後再試。'})[r.status]||'Mac 模型暫時無法回答。';
   sources();return
  }
  const data=await r.json();
  if((check.facts.fluid==='乙二醇水溶液'&&/(?:可以|可直接|能直接)沿用清水/.test(data.answer)&&!/(?:不可|不能|無法|不應)/.test(data.answer))||data.model!=='gemma3:4b'||!Array.isArray(data.ids)||data.ids.join(',')!==hits.map(h=>h.id).join(',')||!validCase(data.answer,hits,check)){status.textContent='引用或數值未通過核對，請查看原文。';sources();return}
  status.textContent='AI 即時回答 · MacBook Air';
  make(card,'small','AI 依文件整理');make(card,'p',data.answer.replaceAll('**',''));sources();
  make(card,'small','已核對引用編號，建議仍須對照原文。');
  if(['C1','C4'].includes(check.match)){
   const next=check.match==='C1'?'10 L/min':'5 L/min',buttons=make(card,'div','','follow');
   make(buttons,'button','改成 '+next+' 再比對').onclick=()=>{memory={...check.facts};ask(next)};
   make(buttons,'button','如果流量未知？').onclick=()=>{memory={...check.facts};ask('流量未知')};
  }
 }catch{online=false;$('#ai').checked=false;retry.hidden=false;info();status.textContent='目前無法取得 Mac 回答，請重新連線。';sources()}
 }catch{make(card,'p','這次查詢未完成，請重新提問。')}
 finally{lock(false);down();box.focus({preventScroll:true})}
};
