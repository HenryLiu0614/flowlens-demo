// Node 20+ • Run locally from docs. Only three fixed questions can reach Ollama.
// Setup in separate terminals after installing Ollama and Tailscale CLI:
// ollama pull qwen2.5:3b
// caffeinate -i node docs/mac-host.mjs
// tailscale funnel 8787
// Open the Funnel root, then share the resulting GitHub Pages URL including ?mac= so replay works offline. Stop the foreground tunnel and server with Ctrl+C.
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {createIndex} from './core.mjs';
import {examples} from './examples.mjs';
const idx=createIndex(JSON.parse(readFileSync(new URL('./knowledge.json',import.meta.url))));
const origin='https://henryliu0614.github.io';
let busy=false, next=0;
createServer(async(req,res)=>{
 const send=(code,data={})=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store','Access-Control-Allow-Origin':origin,'X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data))};
 const host=(req.headers.host||'').split(':')[0];
 if(req.method==='GET'&&req.url==='/'&&/^[a-z0-9-]{1,63}\.[a-z0-9-]{1,63}\.ts\.net$/.test(host)){
  res.writeHead(302,{Location:origin+'/flowlens-demo/?mac='+host+'#lab','Cache-Control':'no-store'});return res.end()
 }
 if(req.method!=='POST'||req.headers.origin!==origin||!/^\/demo\/[012]$/.test(req.url)||req.headers['transfer-encoding']||Number(req.headers['content-length']||0)!==0)return send(403);
 if(busy||Date.now()<next)return send(429);
 busy=true;next=Date.now()+10000;
 try{
  const q=examples[Number(req.url.at(-1))][0],check=idx.check(q);
  const docs=idx.find(q).map(({id})=>'['+id+'] '+idx.docs[id][1]).join('\n');
  const prompt='只依資料，以繁體中文兩句話回答。若缺流量只追問流量，不選案。否則引用符合的案例編號和原文建議，不推斷故障原因。\n'+docs+'\n問題：'+q+'\n條件比對：'+check.title+'。'+check.info;
  const r=await fetch('http://127.0.0.1:11434/api/generate',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:'qwen2.5:3b',stream:false,prompt,options:{temperature:0,num_predict:150}}),signal:AbortSignal.timeout(48000)});
  if(!r.ok)throw Error();
  const answer=(await r.json()).response.trim();if(!answer)throw Error();
  send(200,{answer});
 }catch{send(503)}finally{busy=false}
}).listen(8787,'127.0.0.1',()=>console.log('FlowLens listening on 127.0.0.1:8787. Tunnel only this port.'))
