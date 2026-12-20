import {pipeline,env} from './transformers.min.js';
env.allowLocalModels=false;
env.backends.onnx.wasm.numThreads=1;
let model;
self.onmessage=async ({data})=>{
 try{
 model??=await pipeline('text-generation','onnx-community/Qwen2.5-0.5B-Instruct',{device:'wasm',dtype:'q4',progress_callback:r=>{if(r.status==='progress')postMessage({status:'下載 '+r.file+' · '+Math.round(r.progress)+'%'})}});
 postMessage({status:'CPU 正在整理文件，請稍候…'});
 const response=await model([{role:'user',content:data}],{max_new_tokens:140,do_sample:false,return_full_text:false});
 const x=response[0].generated_text;
 postMessage({answer:typeof x==='string'?x:x.at(-1).content});
 }catch(e){postMessage({error:e.message})}
}
