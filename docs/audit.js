import {plan,generate} from './engine.mjs?v=review2';
import {createIndex} from './core.mjs';
import {suite} from './round-data.mjs';
import {endpoint} from './host.mjs?v=live2';
import {version,scenarios} from './field-set.mjs';
import {snapshot} from './field-snapshot.mjs?v=review2';
const el=s=>document.querySelector(s);
const add=(parent,tag,txt,cls='')=>{const e=document.createElement(tag);e.textContent=txt;e.className=cls;parent.append(e);return e};
const kb=await (await fetch('./knowledge.json')).json(),idx=createIndex(kb);
const pick=el('#pick'),next=el('#next'),run=el('#run'),status=el('#status'),output=el('#output');
const names=['更動取壓點','直管長度不同','只有外徑','泵浦工作點改變','彎頭的幾何形狀','冷卻液濃度','定位損失','量測彎管','比較直管','核對圖面','未裝流量計','兩組讀值','沒有相同紀錄','知識庫範圍外'];
const saved=snapshot?.version===version&&snapshot.rows?.length===scenarios.length?snapshot.rows:null;
const stat=(label,n)=>{const d=add(el('#stats'),'div','','stat');add(d,'small',label);add(d,'b',n)};
if(saved){
 const count=rows=>rows.filter(x=>x.pass).length;
 stat('回答完整且有據',count(saved.slice(0,10))+' / 10');
 stat('正確追問或停止',count(saved.slice(10))+' / 4');
 stat('合計符合判準',count(saved)+' / 14');
 el('#reading').textContent=snapshot.summary;
}else{
 stat('解釋原理','7 題');stat('建議下一步','3 題');stat('追問或停止','4 題');
 el('#reading').textContent='題目與判準已固定。選一題可執行即時測試，逐題評閱完成後才彙整成績。';
}
names.forEach((n,i)=>add(pick,'option',String(i+1).padStart(2,'0')+'　'+n).value=i);
const runs=new Map();
function show(){
 const i=+pick.value,[q,want,ids,rubric]=scenarios[i],row=saved?.[i];
 el('#q').textContent=q;
 el('#target').textContent='判準　'+rubric;
 el('#open').href='chat.html?field='+(i+1);
 el('#saved').hidden=!row;
 if(row){
  el('#tag').textContent='2026/12/21 首次紀錄 · '+row.mode+' · '+(row.pass?'符合':'未完整符合');
  el('#original').textContent=row.text;el('#reason').textContent='評閱　'+row.review
 }
 const docs=el('#docs');docs.replaceChildren();
 const refs=[...new Set([...ids,...(row?.text.match(/[DC]\d+/g)||[]),...(runs.get(i)?.text.match(/[DC]\d+/g)||[])])];
 el('#source').hidden=!refs.length;
 for(const id of refs)if(idx.docs[id])add(docs,'p',id+' · '+idx.docs[id].join('　'));
 const r=runs.get(i);output.hidden=!r;output.textContent=r?r.mode+'\n'+r.text:'';
 status.textContent=r?'本次測試保留在目前分頁，不會覆蓋首次紀錄。':'每次只送出一題，使用目前修正版。AI 由 MacBook Air 執行，部分問題由程式直接處理。';
 run.textContent=r?'再測一次':'測試這一題';
 next.disabled=i===scenarios.length-1;
}
pick.onchange=show;next.onclick=()=>{pick.selectedIndex++;show()};
run.onclick=async()=>{
 const i=+pick.value,[raw]=scenarios[i];
 const task=plan(raw,{},idx);
 run.disabled=pick.disabled=next.disabled=true;output.hidden=true;
 try{
  if(!task.q){
   runs.set(i,{mode:'程式判斷 · '+task.action,text:task.blocked||task.check.info});
  }else{
   status.textContent='正在等候 Mac 即時回答…';
   const r=await generate(task,endpoint);
   if(r.status&&![409,422].includes(r.status)){status.textContent=r.problem+'。這次不計分。';return}
   runs.set(i,r.problem?{mode:'未採用模型回答',text:r.problem}:{mode:'AI 即時回答',text:r.answer});
  }
  show()
 }catch{status.textContent='無法連線至 Mac，請稍後再試。這次不計分。'}
 finally{run.disabled=pick.disabled=false;next.disabled=i===scenarios.length-1}
};
let ok=0;
suite.forEach(([q,expected],i)=>{
 const actual=plan(q,{},idx).action;
 if(actual===expected)ok++;
 add(el('#checks'),'p',(i+1)+'　'+q+'　預期 '+expected+' ／ 實際 '+actual, 'fine')
});
el('#reg').textContent='目前程式的第一步有 '+ok+' / '+suite.length+' 題符合原訂判準。';
show();
