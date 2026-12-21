// Node 20+, Ollama running locally with qwen2.5:3b. From the repository root:
// caffeinate -i node docs/mac-host.mjs
// Open http://127.0.0.1:8787/chat.html on your Mac. Optionally publish only port 8787.
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {createIndex} from './core.mjs';
import {examples} from './examples.mjs';
import {screen,grounded,cited} from './scope.mjs';
const read=file=>readFileSync(new URL('./'+file,import.meta.url));
const idx=createIndex(JSON.parse(read('knowledge.json')));
const allowed=new Set(['index.html','chat.html','records.html','guide.js','dialog.js','examples.mjs','core.mjs','scope.mjs','host.mjs','knowledge.json','style.css','tour.css','engineering.css']);
const mime={js:'text/javascript',mjs:'text/javascript',html:'text/html',css:'text/css',json:'application/json'};
const model='qwen2.5:3b';
let busy=false,next=0;
createServer(async(req,res)=>{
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
  const prompt='只依以下液冷管路文件回答。以繁體中文說明根據和建議，必須引用方括號中的文件編號。缺流量先追問，不推測數字。\n'+docs+'\n條件比對：'+check.title+'。'+check.info+'\n使用者問題：'+raw;
  const r=await fetch('http://127.0.0.1:11434/api/generate',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({model,stream:false,prompt,options:{temperature:0,num_predict:160}}),signal:AbortSignal.timeout(48000)});
  if(!r.ok)throw Error();
  const answer=(await r.json()).response.trim();if(!answer)throw Error();
  if((!demo||check.match)&&!cited(answer,hits,check))return send(409);
  send(200,{answer,ids:hits.map(h=>h.id),model});
 }catch{send(503)}finally{busy=false}
}).listen(8787,'127.0.0.1',()=>console.log('FlowLens http://127.0.0.1:8787/chat.html'))
