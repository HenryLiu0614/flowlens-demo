// Only the GitHub Pages copy calls the public FlowLens proxy.
// Local and Funnel-hosted copies stay on their own origin.
const pinned='https://macbook-air-5.taild8b910.ts.net';
const pages=location.hostname==='henryliu0614.github.io';
export const endpoint=pages?pinned:location.origin;

// A read-only check, without a question or a model invocation.
export async function reachable(){
 if(!pages)return true;
 try{
  const r=await fetch(endpoint+'/knowledge.json',{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(7000)});
  if(!r.ok)return false;
  const data=await r.json();
  return Boolean(data?.cases?.C1 && data?.cases?.C4 && data?.notes?.D1);
 }catch{return false}
}
