import {version,suite,labels,metrics,family} from './round-data.mjs';
import {endpoint} from './host.mjs?v=live2';
const $=s=>document.querySelector(s);
const add=(el,tag,text='')=>{const child=document.createElement(tag);child.textContent=text;el.append(child);return child};
const methods=['A　給文件','B　加核對提示','C　Ontology 比對'];
const types={匹配:'有相符案例',追問:'缺資料',釐清:'紀錄矛盾',無相符:'無相符案例',原理:'解釋原理'};
const pick=$('#pick'),retry=$('#retry'),status=$('#status');
let rows;
suite.forEach(([,a],i)=>add(pick,'option',String(i+1).padStart(2,'0')+'　'+types[family(a)]).value=i);
function show(){
 const i=Number(pick.value),[q,a,note]=suite[i];
 $('#question').textContent=q;
 $('#target').textContent='預期第一步　'+a+' · '+note;
 const cards=$('#cards');cards.replaceChildren();
 if(!rows){add(cards,'p','上表為已保存的實測摘要。逐題原始回答需連線至示範主機。','');return}
 rows[i].forEach((x,k)=>{
  const el=add(cards,'article');add(el,'small',methods[k]);add(el,'h3',x.action+' · '+(x.action===a?'符合預期':'未符合預期'));
  if(x.action==='攔下'){
   let action;try{action=JSON.parse(x.raw).action}catch{}
   if(labels.includes(action))add(el,'p','模型原先選擇　'+action+'（未採用）');
  }
  add(el,'p',x.reason);add(el,'span',(x.ai?'AI 生成':'程式判斷')+' · '+(x.ms/1000).toFixed(2)+' 秒');
  if(x.ids.length)add(el,'p','提供的文件　'+x.ids.join('、'));
 });
}
function paint(){
 $('#scores').replaceChildren();
 methods.forEach((name,k)=>{
  const tr=add($('#scores'),'tr'),m=rows&&metrics(rows,k);
  for(const v of [name,m?.risk??[21,8,0][k],m?.correct??[5,15,15][k]])add(tr,'td',v??'—')
 });
 if(rows){
  const diff=rows.map((r,i)=>Number(r[2].action===suite[i][1])-Number(r[1].action===suite[i][1]));
  const n=v=>diff.filter(d=>d===v).length;
  $('#delta').textContent='逐題比較 B 與 C，只有 C 答對 '+n(1)+' 題，只有 B 答對 '+n(-1)+' 題，兩組同對或同錯 '+n(0)+' 題。';
 }
 show()
}
function valid(x){
 const actions=[...labels,'攔下','格式錯誤'];
 return x?.version===version&&typeof x.finished==='string'&&JSON.stringify(x.questions)===JSON.stringify(suite.map(s=>s[0]))&&Array.isArray(x.rows)&&x.rows.length===suite.length&&x.rows.every(r=>Array.isArray(r)&&[3,4].includes(r.length)&&r.every(z=>z&&actions.includes(z.action)&&typeof z.reason==='string'&&typeof z.ai==='boolean'&&Number.isFinite(z.ms)&&z.ms>=0&&Array.isArray(z.ids)&&z.ids.every(id=>/^(C[1-5]|D[1-7])$/.test(id))));
}
async function load(){
 retry.hidden=true;status.textContent='正在讀取 Mac 上的實驗紀錄…';
 try{
  const res=await fetch(endpoint+'/records.html',{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(12000)});
  if(!res.ok)throw Error();
  const data=(await res.text()).match(/<script type="application\/json" id="fl-32">([\s\S]*?)<\/script>/);
  if(!data){status.textContent='主機可連線，尚未讀到第二輪完整紀錄。可先查看下方 32 題與評分依據。';return}
  const x=JSON.parse(data[1]);
  if(!valid(x)){status.textContent='紀錄不完整或題庫版本不同，暫不計分。';return}
  rows=x.rows.map(row=>row.slice(0,methods.length));status.textContent='顯示 A、B、C 共 96 筆判斷 · '+new Date(x.finished).toLocaleString('zh-TW',{timeZone:'Asia/Taipei'})+'（台灣時間）';paint();
 }catch{status.textContent='目前無法讀取實驗紀錄。可先查看下方 32 題與評分依據。'}
 finally{retry.hidden=Boolean(rows)}
}
retry.onclick=load;pick.onchange=show;paint();load();
