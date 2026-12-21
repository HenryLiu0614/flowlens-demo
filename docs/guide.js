import {createIndex} from './core.mjs';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
 const io=new IntersectionObserver(items=>items.forEach(e=>{if(e.isIntersecting)e.target.classList.remove('waiting')}),{threshold:.05});
 all('.reveal').forEach(el=>{el.classList.add('waiting');io.observe(el)});
 addEventListener('scroll',()=>document.documentElement.style.setProperty('--offset',Math.min(scrollY*.06,35)+'px'),{passive:true})
}
const kb=await (await fetch('./knowledge.json')).json(),idx=createIndex(kb);
import {examples} from './examples.mjs?v=field1';
import {endpoint,reachable} from './host.mjs?v=live2';
import {plausible} from './intent.mjs';
import {validCase,grounded} from './scope.mjs?v=study1';
let chosen,connected=false,checking=true,pending;
const run=$('#runMac'),state=$('#hostState');
function selected(q){
 const match=idx.check(q).match;
 return match?[{id:match},...grounded(q,idx,idx.find(q)).filter(h=>h.id.startsWith('D'))].slice(0,4):idx.find(q)
}
function draw(i,answer=''){
 const q=examples[i][0],check=idx.check(q),ids=idx.find(q).map(x=>x.id);
 $('#question').textContent=q;
 $('#found').textContent='從 12 筆資料找到 '+ids.join('、')+'。其中 C1 和 C4 的內徑、冷卻液與彎管數都相同。';
 $('#decision').textContent=check.match?'流量是 '+check.facts.flow+' L/min，符合 '+check.match+'。'+(i===0?'C4 的流量是 10 L/min。':'C1 的流量是 5 L/min。'):'C1 是 5 L/min，C4 是 10 L/min。少了流量，無法區分。';
 $('#stepTitle').textContent=check.match?'先查哪裡':'先補一個條件';
 $('#origin').textContent=answer?'即時生成 · MacBook Air':check.match?'文件建議 · 尚未生成':'系統追問 · 未呼叫 AI';
 $('#reply').textContent=answer||(check.match?kb.cases[check.match].at(-1):'這段管路每分鐘流過幾公升？請在上方選擇流量。');
 $('#verify').textContent=check.match?'模型可用的來源為 '+selected(q).map(x=>x.id).join('、')+'。案例只能作為排查起點，無法證明原因。':'資料尚未齊全，先保留兩份案例，不下結論。';
 $('#sources').replaceChildren(...ids.map(id=>{const p=document.createElement('p');p.textContent=id+' · '+idx.docs[id].join('\n');return p}));
 $('#resetDemo').hidden=!answer;
 run.hidden=!connected||i===2||Boolean(answer);
}
function flow(i){
 pending?.abort();pending=null;chosen=i;animate();
 all('[data-flow]').forEach((el,j)=>el.setAttribute('aria-pressed',String(j===i)));
 draw(i);run.disabled=false;
 state.textContent=i===2?'':checking?'正在確認主機連線…':connected?'由 MacBook Air 即時生成，訪客不需下載模型。':'主機目前無法連線，仍可查看比對結果與原文。重新整理可再試一次。';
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
  const q=examples[chosen][0];
  const res=await fetch(endpoint+'/ask',{method:'POST',body:JSON.stringify({q,raw:q}),credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:ctrl.signal});
  if(pending!==ctrl)return; if(res.status===429){state.textContent='主機忙碌中，請稍後再試。';return}
  if(!res.ok)throw Error();
  const {answer,model,ids}=await res.json();
  const hits=selected(q);
  if(!plausible(answer)||ids?.join()!==hits.map(h=>h.id).join()||!validCase(answer,hits,idx.check(q)))throw Error();
  if(model!=='gemma3:4b')throw Error();
  if(!answer?.trim())throw Error();
  if(pending===ctrl){draw(chosen,answer.slice(0,1000));state.textContent='已檢查案例編號，請對照下方原文。'}
 }catch{if(pending===ctrl){draw(chosen);state.textContent='未取得通過核對的回答，請先看下方原文。'}}
 finally{clearTimeout(timer);if(pending===ctrl){pending=null;run.disabled=false}}
};
