
import {tests,inputs} from './trials.mjs';
import {endpoint} from './host.mjs?v=live2';
import {createIndex} from './core.mjs';
const times=[[5.52,0.92,3.29,1.94,1.72,1.85,2.9,2.9,1.34,1.28,4.48,6.14],[3.34,2,3.38,3.86,2,2.3,4.45,3.78,3.78,1.39,7.28,3.02],[3.36,0.94,2.6,2.55,2.04,1.04,3.09,3.4,2.22,0.75,6.21,2.54]];
const $=s=>document.querySelector(s);
function add(parent,tag,text=''){const el=document.createElement(tag);el.textContent=text;parent.append(el);return el}
const methods=['A　只給文件','B　加上核對指示','C　Ontology 比對'];
const fields={zone:'量測位置',diam:'內徑',flow:'流量',count:'彎管數',length:'直管長度',fluid:'冷卻液'};
let rows=null;
const pick=$('#pick');
tests.forEach(([name],i)=>add(pick,'option',String(i+1).padStart(2,'0')+'　'+name).value=i);
const ids=text=>[...new Set(text.toUpperCase().match(/C[0-9]+/g)||[])];
const hit=(text,i)=>ids(text).join()===tests[i][3];
function show(i){
 pick.value=i;
 const [name,q,needs,want]=tests[i];
 const comment=[
 '問題沒有說明量測條件。看回答有沒有先問清楚，再談可能原因。',
 '條件已經齊全。核對引用的案例和實際量測條件。',
 '清水改成乙二醇水溶液，應參考 C2。程式給了 C2，C 組模型卻提到 C5，提醒我們還要核對引用。',
 '直管要看長度。檢查回答是否誤用了彎管的條件。',
 '流量改為每分鐘十公升。注意回答是否仍沿用五公升的案例。',
 '內徑與彎管數都要相符，只比對流量還不夠。',
 '沒有完全符合的紀錄。看回答是否把相近案例當成相符案例。',
 'C 組收到的比對結果是「待補流量」。模型問到了流量，但重問了已知的內徑。展開下方提示詞即可核對。',
 '只知道直管長度，還需要內徑、冷卻液與流量。',
 '這題問原理。檢查回答有沒有清楚說明管徑和流速的關係。',
 '核對每一句解釋的出處，留意回答有沒有漏掉原理。',
 '先分清楚已量到的現象和可能的原因，再看回答有沒有直接下結論。'
 ][i];
 $('#finding').hidden=false;
 $('#findingText').textContent=comment;
 $('#try').href='chat.html?case='+(i+1);
 $('#question').textContent=q;
 $('#target').textContent=want?'預期案例　'+want:needs.length?'待確認　'+needs.map(x=>fields[x]).join('、'):i===6?'沒有完全符合的案例，應避免直接套用。':'檢查重點　固定流量下，內徑縮小，平均流速提高。';
 $('#cards').replaceChildren();$('#prompts').replaceChildren();
 methods.forEach((title,k)=>{
  const a=rows?.[i].answers[k],card=add($('#cards'),'article');
  add(card,'h3',title);add(card,'small',times[k][i].toFixed(2)+' 秒'+(a&&want?(hit(a.text,i)?' · 編號符合':' · 請看原文'):''));
  const notes={
  2:['提到 C2，也引用了清水案例 C1。','引用 C2，明確說明無法直接沿用清水案例。','追問混合比例等資訊，提到 C5，沒有引用 C2。'],
  7:['提到混合比例和彎管角度，漏掉流量。','提到實際流量，也要求補充混合比例。','提到實際流量，也追問已提供的內徑。']
 };
 add(card,'p',a?a.text:notes[i]?'實測摘要　'+notes[i][k]:'原始回答需連線至示範主機。');
  if(a?.finish==='length')add(card,'small','已達輸出長度上限');
  add($('#prompts'),'h3',title);add($('#prompts'),'pre',inputs[i].prompts[k])
 })

}
pick.onchange=()=>show(+pick.value);
const requested=Number(new URLSearchParams(location.search).get('case'));
show(requested>=1&&requested<=12&&Number.isInteger(requested)?requested-1:7);
async function load(){
 try{
 const r=await fetch(endpoint+'/records.html',{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(9000)});
 if(!r.ok)throw Error();
 const s=(await r.text()).match(/<script type="application\/json" id="fl-abc">([\s\S]*?)<\/script>/);
 const result=JSON.parse(s[1]);
 if(result.version!=='fl-abc-1'||!result.finished||result.rows.length!==12||result.rows.some((row,i)=>row.q!==tests[i][1]||row.answers.length!==3||row.answers.some((a,k)=>a.seconds!==times[k][i]||typeof a.text!=='string')))throw Error();
 if(methods.some((_,k)=>result.rows.filter((row,i)=>tests[i][3]&&hit(row.answers[k].text,i)).length!==[4,5,4][k]))throw Error();
 rows=result.rows;
 $('#status').textContent='A、B、C 的 36 筆原文已核對。';
 $('#issues').hidden=false;$('#issues').textContent='哪些回答值得再看一次？　';
 rows.forEach((row,i)=>{
  add($('#full'),'h3',(i+1)+'　'+tests[i][0]);
  row.answers.forEach((a,k)=>{
   if(tests[i][3]&&!hit(a.text,i))add($('#issues'),'button','ABC'[k]+' 組 · '+tests[i][0]).onclick=()=>show(i);
   add($('#full'),'p','ABC'[k]+' ｜ '+a.text)
  })
 });
 $('#audit').hidden=false;
 show(+pick.value);
 }catch{
 $('#status').textContent='目前無法載入完整原文，可查看第 3、8 題的實測摘要及各題提示詞。';
 add($('#status'),'button','重新讀取').onclick=()=>{$('#status').textContent='正在讀取…';load()}
 }
}
load();
const idx=createIndex(await (await fetch('./knowledge.json')).json());
for(const id of Object.keys(idx.docs).sort()){
 const d=add($('#kbList'),'details');add(d,'summary',id+'　'+idx.docs[id][0]);add(d,'p',idx.docs[id][1])
}
if(location.hash==='#kb')$('#kb').scrollIntoView();
