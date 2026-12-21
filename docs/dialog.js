import {createIndex} from './core.mjs';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const kb=await (await fetch('./knowledge.json')).json(),idx=createIndex(kb);
const sample=(f='5',liquid='水')=>'AI 伺服器液冷系統的彎管壓降過大，內徑 8 mm，使用'+liquid+'，共 4 個彎管，'+(f?'流量 '+f+' L/min，':'')+'可以參考哪個案例？';
const qs=['AI 伺服器的液冷管路壓降過大，要先確認什麼？',sample(),sample('5','乙二醇水溶液'),'固定流量時，縮小內徑對流速有什麼影響？'];
let chosen,engine,embed,cache,current,busy=false;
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
async function generate(status,answers){


 try{
  let cpu=$('#cpu').checked;
  if(!cpu)try{cpu=!navigator.gpu||!(await navigator.gpu.requestAdapter())}catch{cpu=true}
  if(cpu){$('#cpu').checked=true;status.textContent='使用 CPU 載入模型…'}
  if(!engine&&!cpu){
   status.textContent='正在檢查 WebGPU 支援…';
   
   const {CreateMLCEngine}=await import('./webllm.js');
   engine=await CreateMLCEngine('Qwen2.5-0.5B-Instruct-q4f32_1-MLC',{initProgressCallback:r=>status.textContent='載入模型中 · '+Math.round(r.progress*100)+'%　'+r.text});
   
  }
  for(const i of selected()){
   status.textContent=cpu?'正在使用 CPU 準備模型與資料…':'正在生成 '+'ABC'[i]+' 組回答…';
   const head=document.createElement('strong'),body=document.createElement('p');head.textContent=['A　文件問答','B　加入追問提示','C　加入條件檢查'][i];answers.append(head,body);
   if(cpu){body.textContent=await onCPU(prompts()[i],status);review(i,body);continue}
   const chunks=await engine.chat.completions.create({messages:[{role:'user',content:prompts()[i]}],temperature:0,max_tokens:220,stream:true});
   for await(const chunk of chunks)body.textContent+=chunk.choices[0]?.delta?.content||'';
   review(i,body);
  }
  status.textContent='即時生成完成 · Qwen2.5 0.5B · '+(cpu?'CPU':'WebGPU');
 }catch(e){
  status.textContent=e.message==='stopped'?'CPU 推論已停止。':'模型載入或生成未完成。請確認網路和 GPU 記憶體，仍可查詢文件或查看先前的模型回答。';
  $('#cpu').checked=true;const link=document.createElement('a');link.href='./records.html';link.textContent='查看實驗回放';status.append(' ',link);
 }finally{$('#cancel').hidden=true;lock(false)}
};

let memory={},last='';
const pretty=f=>[f.zone,f.diam&&'內徑 '+f.diam+' mm',f.flow&&'流量 '+f.flow+' L/min',f.fluid&&'使用'+f.fluid,f.count&&f.count+' 個彎管',f.length&&'長度 '+f.length+' m'].filter(Boolean).join('，');
function turn(raw){
 let q=raw.normalize('NFKC').replace(/每分鐘\s*([\d.]+)\s*公升/g,'$1 L/min').replace(/彎頭/g,'彎管').replace(/(流量(?:是|為)?)\s*([\d.]+)\s*公升(?!\/)/g,'$1$2 L/min');
 if(/^水[。！]?$/.test(q))q='使用水';
 const first=idx.check(q),prior=Object.keys(memory).length;
 const follow=prior&&(!/原理|定義|什麼是|影響|另一題/.test(q))&&(first.active||Object.keys(first.facts).length||/為什麼|那|改|原因|前面|剛才/.test(q));
 if(first.title==='請釐清查詢條件'&&!/^那?改[成為]\s*\d+\s*L\/min[呢?？。]?$/i.test(q))return {q,check:first};
 if(first.active||follow){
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
function lock(v){busy=v;all('button:not(#cancel),textarea,input,select').forEach(el=>el.disabled=v)}
function info(){
 $('#hint').textContent=($('#ai').checked?'每次送出會啟用本機 AI，首次需下載數百 MB。':'目前只查文件與核對條件，免下載生成模型。')+'請勿輸入機密。';
}
$('#ai').onchange=info;
$('#new').onclick=()=>{all('.bubble').forEach(e=>e.remove());memory={};last='';box.value='';$('#context').textContent='';$('#welcome').hidden=false;box.focus()};
function ask(q){if(!busy){box.value=q;form.requestSubmit()}}
const start=[sample(''),sample('10'),sample('5','乙二醇水溶液'),qs[3]];
all('.starters button').forEach((el,i)=>el.onclick=()=>{memory={};last='';ask(start[i])});
const n=new URLSearchParams(location.search).get('example');
if(['0','1','2'].includes(n))box.value=sample(['5','10',''][n]);
box.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'&&!e.shiftKey){e.preventDefault();form.requestSubmit()}};
form.onsubmit=async e=>{
 e.preventDefault();const raw=box.value.trim();if(busy||!raw)return;
 box.value='';$('#welcome').hidden=true;$('.opts details').open=false;
 make(thread,'div',raw,'bubble me');const card=make(thread,'article','','bubble bot'),status=make(card,'small','正在查詢…');
 lock(true);down();
 try{
 const {q,check}=turn(raw);
 $('#context').textContent=pretty(memory)?'沿用條件　'+pretty(memory):'';
 let scores,desc='字詞檢索';
 if($('#semantic').checked){
  status.textContent='正在載入語意模型…';let timer;
  try{scores=await Promise.race([similarity(q),new Promise((_,no)=>timer=setTimeout(no,60000))]);desc='語意與字詞檢索'}
  catch{desc='語意模型未載入，改用字詞檢索'}finally{clearTimeout(timer)}
 }
 let hits=idx.find(q,scores);
 if(check.match)hits=[{id:check.match},...hits.filter(h=>h.id!==check.match)].slice(0,4);
 const previous=last;last=raw;
 current={q:(previous&&pretty(memory)?'上一輪提問：'+previous+'\n':'')+raw+(q!==raw?'\n本輪核對條件：'+q:''),check,hits};
 status.textContent='FlowLens　/　'+desc+' · '+hits.length+' 筆來源';
 if(!hits.length){make(card,'p','找不到相關資料。試試「彎管壓降」或「管徑與流速」。');return}
 if(check.active){
  make(card,'strong',check.match?'可先參考 '+check.match+' · '+idx.docs[check.match][0]:check.title);
  make(card,'p',check.match?pretty(check.facts)+'，與這筆案例相符。'+kb.cases[check.match].at(-1):check.info);
  if(!check.match&&check.info.includes('流量')&&check.title.startsWith('還需要')){
   for(const f of ['5 L/min','10 L/min'])make(card,'button',f).onclick=()=>ask(f)
  }
 }else make(card,'p','最相關的文件 ['+hits[0].id+']　'+idx.docs[hits[0].id][1]);
 const d=make(card,'details');make(d,'summary','查看來源　'+hits.map(h=>h.id).join(' · '));
 for(const {id} of hits)make(d,'p',id+'　'+idx.docs[id].join('\n'));
 down();
 if(!$('#ai').checked){make(card,'small','文件檢索與條件比對 · 未使用生成模型');return}
 const detail=make(card,'details');make(detail,'summary','查看送給 AI 的內容');make(detail,'pre',selected().map(i=>prompts()[i]).join('\n\n'));
 const st=make(card,'small','準備本機 AI…'),answers=make(card,'div');down();await generate(st,answers)
 }catch{make(card,'p','這次查詢未完成，請重新提問。')}
 finally{lock(false);down();box.focus({preventScroll:true})}
};
