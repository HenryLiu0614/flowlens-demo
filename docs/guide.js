import {createIndex} from './core.mjs';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
 const io=new IntersectionObserver(items=>items.forEach(e=>{if(e.isIntersecting)e.target.classList.remove('waiting')}),{threshold:.05});
 all('.reveal').forEach(el=>{el.classList.add('waiting');io.observe(el)});
 addEventListener('scroll',()=>document.documentElement.style.setProperty('--offset',Math.min(scrollY*.06,35)+'px'),{passive:true})
}
const kb=await (await fetch('./knowledge.json')).json(),idx=createIndex(kb);
const sample=(f='5',liquid='水')=>'AI 伺服器液冷系統的彎管壓降過大，內徑 8 mm，使用'+liquid+'，共 4 個彎管，'+(f?'流量 '+f+' L/min，':'')+'可以參考哪個案例？';
const qs=['AI 伺服器的液冷管路壓降過大，要先確認什麼？',sample(),sample('5','乙二醇水溶液'),'固定流量時，縮小內徑對流速有什麼影響？'];
let chosen,engine,embed,cache,current,busy=false;
import {examples} from './examples.mjs';
import {endpoint,reachable} from './host.mjs?v=live2';
let connected=false,checking=true;
const run=$('#runMac'),state=$('#hostState');
let pending;
function draw(i,answer){
 const [q,oldIds,oldText]=examples[i],check=idx.check(q);
 const ids=answer?idx.find(q).map(x=>x.id):oldIds;
 $('#question').textContent=q;
 $('#found').textContent=(answer?'即時搜尋':'當時搜尋')+' 12 筆資料，取出 '+ids.join('、')+'。C1 和 C4 都在其中。';
 $('#decision').textContent=check.match?'流量符合 '+check.match+'，先核對這份案例。另一份的流量不同。':'還缺流量。先追問每分鐘幾公升，暫時不選案例。';
 $('#origin').textContent=answer?'Mac 即時生成 · Gemma 3 4B':'歷史回放 · Qwen2.5 1.5B · 原文節錄';
 $('#reply').textContent=answer||oldText.split('\n\n')[0]+(i===2?'\n'+oldText.split('\n\n')[1]:'');
 $('#verify').textContent=check.match?check.match+' 原文建議先'+kb.cases[check.match].at(-1).replace(/^先/,'')+'這只能作為排查起點。':'C1 是 5 L/min，C4 是 10 L/min。還缺流量，暫時無法判斷哪個案例相符。';
 $('#sources').replaceChildren(...ids.map(id=>{const p=document.createElement('p');p.textContent=id+' · '+idx.docs[id].join('\n');return p}));
 $('#resetDemo').hidden=!answer;
}
function flow(i){
 pending?.abort();pending=null;chosen=i;animate();
 all('[data-flow]').forEach((el,j)=>el.setAttribute('aria-pressed',String(j===i)));
 draw(i);run.hidden=!connected;run.disabled=false;
 state.textContent=checking?'正在確認 Mac 連線…':connected?'按下按鈕，讓 Gemma 3 4B 依照這組條件即時回答。':'無法連線到 Mac，目前顯示歷史回放。重新整理可再試一次。';
}
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
function animate(){
 const i=chosen;
 $('#speed').textContent=['5 L/min','10 L/min','流量待確認'][i];
 $('.rig').style.setProperty('--duration',i===1?'0.55s':'1.1s');
 $('.rig').style.setProperty('--play',i===2||paused?'paused':'running');
 $('#pause').disabled=i===2;
 $('#pause').textContent=i===2?'等待流量':paused?'播放動畫':'暫停動畫';
 $('#carry').href='chat.html?example='+i;
}
$('#pause').onclick=()=>{paused=!paused;animate()};
flow(1);all('[data-flow]').forEach((el,i)=>el.onclick=()=>flow(i));
$('#resetDemo').onclick=()=>flow(chosen);
reachable().then(ok=>{connected=ok;checking=false;flow(chosen)});
run.onclick=async()=>{
 if(!connected||pending)return;
 const ctrl=pending=new AbortController(),timer=setTimeout(()=>ctrl.abort(),55000);
 run.disabled=true;state.textContent='正在等候 Mac 回答，請稍候…';
 try{
  const res=await fetch(endpoint+'/demo/'+chosen,{method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:ctrl.signal});
  if(pending!==ctrl)return; if(res.status===429){state.textContent='主機忙碌中，請稍後再試。';return}
  if(!res.ok)throw Error();
  const {answer,model}=await res.json();
  if(model!=='gemma3:4b')throw Error();
  if(!answer?.trim())throw Error();
  if(pending===ctrl){draw(chosen,answer.slice(0,1000));state.textContent='回答由遠端主機產生，請核對原文。'}
 }catch{if(pending===ctrl){draw(chosen);state.textContent='目前無法取得 Mac 回答，已顯示歷史回放。請稍後重試。'}}
 finally{clearTimeout(timer);if(pending===ctrl){pending=null;run.disabled=false}}
};
