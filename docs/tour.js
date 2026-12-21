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
const host=new URLSearchParams(location.search).get('mac')||'';
const connected=/^[a-z0-9-]{1,63}\.[a-z0-9-]{1,63}\.ts\.net$/.test(host);
const run=$('#runMac'),state=$('#hostState');
let pending;
function draw(i,answer){
 const [q,oldIds,oldText]=examples[i],check=idx.check(q);
 const ids=answer?idx.find(q).map(x=>x.id):oldIds;
 $('#question').textContent=q;
 $('#found').textContent=(answer?'即時搜尋':'當時搜尋')+' 12 筆資料，取出 '+ids.join('、')+'。C1 和 C4 都在其中。';
 $('#decision').textContent=check.match?'流量符合 '+check.match+'，先核對這份案例。另一份的流量不同。':'還缺流量。先追問每分鐘幾公升，暫時不選案例。';
 $('#origin').textContent=answer?'Mac 即時生成 · Qwen2.5 3B':'歷史回放 · 1.5B 模型 · 原文節錄';
 $('#reply').textContent=answer||oldText.split('\n\n')[0]+(i===2?'\n'+oldText.split('\n\n')[1]:'');
 $('#verify').textContent=check.match?check.match+' 原文建議先'+kb.cases[check.match].at(-1).replace(/^先/,'')+'這只能作為排查起點。':'C1 是 5 L/min，C4 是 10 L/min。這組規則只缺流量，模型額外提出的條件仍要核實。';
 $('#sources').replaceChildren(...ids.map(id=>{const p=document.createElement('p');p.textContent=id+' · '+idx.docs[id].join('\n');return p}));
 $('#resetDemo').hidden=!answer;
}
function flow(i){
 pending?.abort();pending=null;chosen=i;
 all('[data-flow]').forEach((el,j)=>el.setAttribute('aria-pressed',String(j===i)));
 draw(i);run.hidden=!connected;run.disabled=false;
 state.textContent=connected?'點擊才會連線至 '+host+'，只傳送選項編號。':'不需下載模型。想自己提問，可展開下方知識庫。';
}
flow(1);all('[data-flow]').forEach((el,i)=>el.onclick=()=>flow(i));
$('#resetDemo').onclick=()=>flow(chosen);
run.onclick=async()=>{
 if(!connected||pending)return;
 const ctrl=pending=new AbortController(),timer=setTimeout(()=>ctrl.abort(),55000);
 run.disabled=true;state.textContent='正在等候 Mac 回答，請稍候…';
 try{
  const res=await fetch('https://'+host+'/demo/'+chosen,{method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:ctrl.signal});
  if(pending!==ctrl)return; if(res.status===429){state.textContent='主機忙碌中，請稍後再試。';return}
  if(!res.ok)throw Error();
  const {answer}=await res.json();
  if(!answer?.trim())throw Error();
  if(pending===ctrl){draw(chosen,answer.slice(0,1000));state.textContent='回答由遠端主機產生，請核對原文。'}
 }catch{if(pending===ctrl){draw(chosen);state.textContent='目前無法取得 Mac 回答，已顯示歷史回放。請稍後重試。'}}
 finally{clearTimeout(timer);if(pending===ctrl){pending=null;run.disabled=false}}
};
function fill(q){if(busy)return;$('textarea').value=q;$('#result').hidden=true;$('#msg').textContent='';current=null}
fill(qs[0]);

all('.samples button').forEach((el,i)=>el.onclick=()=>{fill(qs[i]);if(!busy)$('form').requestSubmit()});
$('textarea').oninput=()=>{current=null;$('#result').hidden=true;$('#msg').textContent=''};
$('#semantic').onchange=()=>fill($('textarea').value);
function lock(v){busy=v;all('form button,form input,textarea,.samples button,#generate,#mode,#cpu').forEach(el=>el.disabled=v)}
async function similarity(q){
 if(!embed){
  const {pipeline,env}=await import('./transformers.min.js');
  env.allowLocalModels=false;env.backends.onnx.wasm.numThreads=1;
  embed=await pipeline('feature-extraction','Xenova/multilingual-e5-small',{dtype:'q8',device:'wasm'});
 }
 const options={pooling:'mean',normalize:true};
 cache??=(await embed(idx.texts.map(t=>'passage: '+t),options)).tolist();
 const v=(await embed('query: '+q,options)).data;
 return cache.map(a=>a.reduce((s,x,i)=>s+x*v[i],0));
}
function prompts(){
 const {q,hits,check}=current;
 const quote=id=>'['+id+'] '+idx.docs[id][1];
 const base='你是工程知識助理。只依下列資料回答，以繁體中文簡答並附文件編號。不確定時說明限制，勿自行補上數值。\n'+hits.map(h=>quote(h.id)).join('\n')+'\n問題：'+q;
 const b=base+'\n若缺條件，先追問。比對案例時核對所有條件。';
 const c=b+(check.active?'\n程式檢查結果：'+check.title+'。'+(check.match?'['+check.match+'] ':'')+check.info:'');
 return [base,b,c];
}
function selected(){return $('#mode').value==='3'?[0,1,2]:[+$('#mode').value]}
function update(){if(current)$('#prompt').textContent=selected().map(i=>'ABC'[i]+'\n'+prompts()[i]).join('\n\n')}
$('#mode').onchange=update;
$('form').onsubmit=async e=>{
 e.preventDefault();const q=$('textarea').value.trim();if(busy)return;if(!q){$('#msg').textContent='請先輸入問題。';return}
 lock(true);$('#result').hidden=true;$('#answers').replaceChildren();$('#status').textContent='';
 let scores,desc='字詞檢索';
 if($('#semantic').checked){
  $('#msg').textContent='載入多語言 E5 模型，首次約需 120 MB。';
  let timer;
  try{scores=await Promise.race([similarity(q),new Promise((_,no)=>timer=setTimeout(no,60000))]);desc='語意＋字詞檢索'}
  catch{desc='語意模型未能載入，已改用字詞檢索'}finally{clearTimeout(timer)}
 }
 const check=idx.check(q),hits=idx.find(q,scores);
 current={q,check,hits};lock(false);
 $('#msg').textContent=desc+' · '+hits.length+' 份相關資料';
 $('#result').hidden=false;
 $('#match').innerHTML='<small>條件檢查 · 程式比對</small><h3></h3><p></p>';
 $('#match h3').textContent=hits.length||check.match?check.title:'沒有找到相關文件';
 $('#match p').textContent=hits.length||check.match?check.info:'試試「流量」、「內徑」或「彎管壓降」。';
 $('#docs').innerHTML=hits.length?'<h3>找到的文件</h3>':'';
 hits.forEach(({id},i)=>{
  const [name,txt]=idx.docs[id],d=document.createElement('details');
  d.open=!i;d.innerHTML='<summary>'+id+'　'+name+'</summary><p>'+txt+'</p>';$('#docs').append(d)
 });
 $('.ai').hidden=!hits.length;update();
};
let worker;
function onCPU(prompt,status){
 worker??=new Worker('./cpu.js',{type:'module'});
 return new Promise((ok,no)=>{
  const stop=()=>{worker.terminate();worker=null;no(Error('stopped'))};
  $('#cancel').hidden=false;$('#cancel').onclick=stop;
  worker.onerror=()=>{stop()};
  worker.onmessage=({data})=>{
   if(data.status)status.textContent=data.status;
   else if(data.error)no(Error(data.error));
   else ok(data.answer);
  };
  worker.postMessage(prompt);
 });
}
function review(i,body){
 const {hits,check}=current;
 const source=i===2&&check.match?check.match:hits[0].id;
 const info=document.createElement('div');
 info.className='source';
 const label=document.createElement('strong');
 label.textContent='核對原文 · '+source+' '+idx.docs[source][0];
 info.append(label,idx.docs[source][1]);
 const ids=body.textContent.toUpperCase().match(/[CD][0-9]+/g)||[];
 const valid=ids.length&&ids.every(k=>hits.some(h=>h.id===k)||(i===2&&check.match===k));
 const note=document.createElement('div');
 note.className='warning';
 note.textContent=valid?'編號可對照本次資料，回答內容仍需人工確認。':'未找到有效的完整引用。請先看原文，避免採用缺乏依據的建議。';
 body.before(info,note);
 if(!valid){
  const d=document.createElement('details'),summary=document.createElement('summary');
  summary.textContent='展開未核實的模型原文';
  body.before(d);d.append(summary,body);
 }
}
$('#generate').onclick=async()=>{
 if(!current||busy)return;
 lock(true);const status=$('#status'),answers=$('#answers');answers.replaceChildren();
 try{
  let cpu=$('#cpu').checked;
  if(!cpu)try{cpu=!navigator.gpu||!(await navigator.gpu.requestAdapter())}catch{cpu=true}
  if(cpu){$('#cpu').checked=true;status.textContent='使用 CPU 載入模型…'}
  if(!engine&&!cpu){
   status.textContent='正在檢查 WebGPU 支援…';
   
   const {CreateMLCEngine}=await import('./webllm.js');
   engine=await CreateMLCEngine('Qwen2.5-0.5B-Instruct-q4f32_1-MLC',{initProgressCallback:r=>status.textContent='載入模型中 · '+Math.round(r.progress*100)+'%　'+r.text});
   $('#generate').textContent='生成回答';
  }
  for(const i of selected()){
   status.textContent=cpu?'正在使用 CPU 準備模型與資料…':'正在生成 '+'ABC'[i]+' 組回答…';
   const head=document.createElement('strong'),body=document.createElement('p');head.textContent=['A　文件問答','B　加入追問提示','C　加入條件檢查'][i];answers.append(head,body);
   if(cpu){body.textContent=await onCPU(prompts()[i],status);review(i,body);continue}
   const chunks=await engine.chat.completions.create({messages:[{role:'user',content:prompts()[i]}],temperature:0,max_tokens:220,stream:true});
   for await(const chunk of chunks)body.textContent+=chunk.choices[0]?.delta?.content||'';
   review(i,body);
  }
  $('#generate').textContent='生成回答';status.textContent='即時生成完成 · Qwen2.5 0.5B · '+(cpu?'CPU':'WebGPU');
 }catch(e){
  status.textContent=e.message==='stopped'?'CPU 推論已停止。':'模型載入或生成未完成。請確認網路和 GPU 記憶體，仍可查詢文件或查看先前的模型回答。';
  $('#cpu').checked=true;const link=document.createElement('a');link.href='./records.html';link.textContent='查看實驗回放';status.append(' ',link);
 }finally{$('#cancel').hidden=true;lock(false)}
};

