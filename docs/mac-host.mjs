// Node 20+, Ollama running locally with gemma3:4b. From the repository root:
// caffeinate -i node docs/mac-host.mjs
// Open http://127.0.0.1:8787/chat.html on your Mac. Optionally publish only port 8787.
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {createIndex} from './core.mjs';
import {examples} from './examples.mjs';
import {screen,grounded,cited} from './scope.mjs';
const read=file=>readFileSync(new URL('./'+file,import.meta.url));
const idx=createIndex(JSON.parse(read('knowledge.json')));
const allowed=new Set(['audit.js','audit.html','engine.mjs','field-set.mjs','field-snapshot.mjs','intent.mjs','round-data.mjs','round.html','round-view.js','study.js','trials.mjs','d-results.mjs','index.html','chat.html','records.html','guide.js','dialog.js','examples.mjs','core.mjs','scope.mjs','host.mjs','knowledge.json','style.css','tour.css','engineering.css']);
const mime={js:'text/javascript',mjs:'text/javascript',html:'text/html',css:'text/css',json:'application/json'};
const model='gemma3:4b';
let busy=false,next=0;
const server=createServer(async(req,res)=>{
 const path=req.url.split('?')[0],host=req.headers.host||'',origin=req.headers.origin;
 const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
 if(origin==='https://henryliu0614.github.io')headers['Access-Control-Allow-Origin']=origin;
 const send=(code,data={})=>{res.writeHead(code,{...headers,'Content-Type':'application/json'});res.end(JSON.stringify(data))};
 if(req.method==='GET'){
  const file=path==='/'?'index.html':path.slice(1);
  if(!allowed.has(file))return send(404);
  try{const b=read(file);res.writeHead(200,{...headers,'Content-Type':mime[file.split('.').pop()]+'; charset=utf-8'});return res.end(b)}catch{return send(404)}
 }
 if(req.method!=='POST'||!(origin==='https://henryliu0614.github.io'||origin==='https://'+host||origin==='http://127.0.0.1:8787'||origin==='http://localhost:8787'))return send(403);
 const demo=/^\/demo\/[012]$/.test(path);
 if(!demo&&path!=='/ask')return send(404);
 if(req.headers['transfer-encoding']||!/^\d+$/.test(req.headers['content-length']||'')||Number(req.headers['content-length'])>2200)return send(413);
 let q,raw;
 try{
  if(demo)raw=q=examples[Number(path.at(-1))][0];
  else{
   let buf=[];for await(const chunk of req)buf.push(chunk);
   ({q,raw}=JSON.parse(Buffer.concat(buf).toString()));
   if(typeof q!=='string'||typeof raw!=='string'||!q.trim()||!raw.trim()||q.length>400||raw.length>350||screen(q,{})||screen(raw,idx.check(q).facts))return send(422)
  }
 }catch{return send(400)}
 const check=idx.check(q);
 if(!demo&&check.active&&!check.match)return send(422);
 let hits=demo?idx.find(q):grounded(q,idx,idx.find(q)).filter(h=>h.id.startsWith('D'));
 if(!demo&&check.match)hits=[{id:check.match},...hits].slice(0,4);
 if(!hits.length)return send(422);
 if(busy||Date.now()<next)return send(429);
 busy=true;next=Date.now()+5000;
 try{
  const docs=hits.map(({id})=>'['+id+'] '+idx.docs[id][1]).join('\n');
  const rule=check.match?'僅引用相符案例 ['+check.match+']，說明理由和原文排查建議，不列出其他案例。':check.active?'只詢問缺少的流量，不選案例，不提出其他條件。':'引用相關筆記編號，例如 [D3]。';
  const prompt='只依以下液冷管路文件用繁體中文回答，限兩句。'+rule+'\n'+docs+'\n條件比對：'+check.title+'。'+check.info+'\n已整理的問題：'+q+'\n使用者問題：'+raw;
  const r=await fetch('http://127.0.0.1:11434/api/generate',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({model,stream:false,prompt,options:{temperature:0,num_predict:160}}),signal:AbortSignal.timeout(48000)});
  if(!r.ok)throw Error();
  const result=await r.json();
  if(result.model!==model||!result.done||!result.response?.trim())throw Error();
  const answer=result.response.trim();
  if(demo&&!check.match ? (!/流量/.test(answer)||/C\d/i.test(answer)) : !cited(answer,hits,check))return send(409);
  send(200,{answer,ids:hits.map(h=>h.id),model});
 }catch{send(503)}finally{busy=false}
});
server.on('error',e=>{
 console.error(e.code==='EADDRINUSE'?'8787 已被使用。請先關閉先前的 FlowLens，再重新啟動。':e.message);
 process.exitCode=1;
});
server.listen(8787,'127.0.0.1',async()=>{
 const origin='http://127.0.0.1:8787';
 console.log('FlowLens '+origin+'/chat.html');
 if(!process.argv.includes('--check'))return;
 console.log('正在檢索測試題並呼叫本機 Gemma 3 4B…');
 const q=examples[1][0];
 try{
  const r=await fetch(origin+'/ask',{method:'POST',headers:{Origin:origin},body:JSON.stringify({q,raw:q}),signal:AbortSignal.timeout(55000)});
  if(r.status===409)throw Error('模型回覆未通過引用檢查。請稍後在頁面重試。');
  if(!r.ok)throw Error('請確認 Ollama 已啟動且已下載 gemma3:4b。狀態碼 '+r.status);
  const data=await r.json();
  if(data.model!==model||!data.ids.includes('C4')||!/C4/i.test(data.answer))throw Error('模型或引用不符，請檢查。');
  console.log('自測通過 · '+data.model+' · C4 引用相符。請再核對內容。');
  console.log(data.answer);
 }catch(e){console.error('自測未通過。'+e.message)}
 console.log('請保持這個視窗開啟。停止服務請按 Control + C。');
});
