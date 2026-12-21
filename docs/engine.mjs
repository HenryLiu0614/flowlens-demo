// Shared by the public chat, the engineering review and the regression tests.
// The original round32.mjs stays frozen. No expected test labels enter this module.
import {screen,grounded,validCase} from './scope.mjs?v=study1';
import {route,topicSearch,outline,plausible} from './intent.mjs?v=review2';
const digits='零一二三四五六七八九';
function integer(s){
 s=s.replaceAll('兩','二').replaceAll('〇','零');
 if(/^[一二三四五六七八九]?十[一二三四五六七八九]?$/.test(s)){
  const [a,b]=s.split('十');
  return String((a?digits.indexOf(a):1)*10+(b?digits.indexOf(b):0))
 }
 if(s.length===1&&digits.includes(s))return String(digits.indexOf(s));
 return s
}
export function normalize(raw){
 return raw.normalize('NFKC').trim()
  .replace(/壓力(下降|損失|差)|壓損/g,'壓降').replace(/彎頭/g,'彎管')
  .replace(/幫浦|水泵/g,'泵浦')
  .replace(/[零〇一二兩三四五六七八九十百千]+(?=\s*(?:[個處支道座]\s*彎管|毫米|公尺|公升|mm\b|L\s*\/\s*min\b))/gi,integer)
  .replace(/(\d+(?:\.\d+)?)\s*(?:mm|毫米)\s*(?:的)?\s*內徑/gi,'內徑 $1 mm')
  .replace(/每分鐘\s*(\d+(?:\.\d+)?)\s*公升/g,'$1 L/min')
  .replace(/(\d+(?:\.\d+)?)\s*公升\s*\/\s*分(?:鐘)?/g,'$1 L/min')
  .replace(/(\d+)\s*[道座支處個]\s*彎管/g,'$1 個彎管')
  .replace(/(\d+(?:\.\d+)?)\s*l\s*\/\s*min\b/gi,'$1 L/min')
  .replace(/(?:沒有|未)(?:寫|提供|標明|記錄|記載|量到|填寫|註明)(?=量測位置|流量|管徑|內徑|彎管數|管長|冷卻液)/g,'尚缺')
  .replace(/^清?水[。!]?$/,'使用水')
}
export const pretty=f=>[f.zone,f.diam&&'內徑 '+f.diam+' mm',f.flow&&'流量 '+f.flow+' L/min',f.fluid&&'使用'+f.fluid,f.count&&f.count+' 個彎管',f.length&&'長度 '+f.length+' m'].filter(Boolean).join('，');
const clarify=info=>({action:'釐清',memory:{},hits:[],check:{active:true,title:'請釐清查詢條件',info,facts:{}}});
const blocked=info=>({action:'範圍外',blocked:info,memory:{},hits:[]});
export function plan(raw,prior,idx){
 let s=normalize(raw);
 const short=/^(?:那|如果|流量|改成|改為|換成|是|為|\s)*\d+(?:\.\d+)?\s*L\/min[呢嗎?。!]*$/i.test(s);
 if(short&&!Object.keys(prior).length)s='流量 '+s;
 const deny=screen(s,prior);
 if(deny)return blocked(deny);
 if(/(?:[-−]\s*|(?<![\d.])0(?:\.0+)?\s*)(?:\d+(?:\.\d+)?\s*)?(?:L\/min|mm|毫米|個彎管|公尺|m\b)|\d+\.\d+\s*個彎管|[一二三四五六七八九十百千兩零〇]\s*個彎管/i.test(s))return clarify('請確認數值。流量與尺寸需為正數，彎管數請填正整數。');
 if(/(?:流量|內徑|管徑)(?:為|是)?\s*\d+(?:\.\d+)?\s*(?=[,。?]|$)/.test(s))return clarify('請補上數值單位，例如流量用 L/min、內徑用 mm。');
 const base=idx.check('管路壓降，'+s);
 const topic=route(s,base);
 const conflicts=base.title.startsWith('請釐清');
 const comparing=/比對案例|哪(?:一)?(?:個|份|筆)案例|完全相符|相同條件的案例|案例完全|要補哪|還缺|還少|還需要提供/.test(s)&&!/不用|不需要|只想|只解釋/.test(s);
 const collision=/多組/.test(base.info)||(/乙二醇/.test(s)&&/清水|使用水|冷卻液為水/.test(s)&&!/沿用|換成|改用|換了|套用/.test(s));
 if(collision)return clarify(base.info.includes('多組')?base.info:'冷卻液紀錄不一致，請確認使用的液體。');
 if(conflicts&&!short&&(!topic||comparing))return clarify(base.info);
 if(/(?:不是|並非|不含|沒有)\s*(?:使用|採用)?\s*(?:清水|水|乙二醇|彎管|直管|\d)/.test(s))return clarify('請只描述目前使用的條件，避免把否定的數值當成實測值。');
 const explanation=topic&&!comparing&&(!base.match||/為什麼|為何|影響|原理|歸因|沿用|造成|套用/.test(s));
 let q=s,memory={},intent=explanation?topic:null;
 if(intent){
  q=topicSearch(intent);
  if(intent==='start'&&!conflicts)memory=base.facts;
 }else{
  const follow=Object.keys(prior).length&&!/新問題|另一題|另一段|另一次|另一台|新的管路/.test(s)&&
   (short||/^(?:那|如果|改|使用|流量|內徑|冷卻液|管徑|管長|長度|共|還有|補充|為什麼|原因呢|不知道流量|彎管數)/.test(s)||(!/壓降|壓差|案例/.test(s)&&Object.keys(base.facts).length>0));
  const f={...(follow?prior:{}),...base.facts};
  if(f.zone==='直管')delete f.count;
  if(f.zone==='彎管')delete f.length;
  if(/不知道流量|流量(?:還)?不(?:知道|明|清楚|確定)|流量未知|流量還沒量|尚缺流量/.test(s))delete f.flow;
  const lookup=short||follow||comparing||/壓降|壓差|彎管|直管|案例|液冷管路|液冷系統|冷卻管路|排查|量測位置/.test(s);
  if(lookup&&!/什麼是|定義|原理|是什麼/.test(s)){
   memory=f;
   q='管路壓降異常，'+pretty(f)+'。應該先檢查哪裡？';
  }
 }
 const check=idx.check(q);
 if(check.active&&!check.match){
  const action=check.title.startsWith('還需要')?'追問':check.title.startsWith('請釐清')?'釐清':'無相符';
  return {action,check,memory,hits:[]}
 }
 let hits=grounded(q,idx,idx.find(q)).filter(h=>h.id.startsWith('D'));
 if(check.match)hits=[{id:check.match},...hits].slice(0,4);
 const note=intent&&outline(intent,hits);
 if(!hits.length||(intent&&!note))return blocked('沒有找到足以回答的文件，請補充工程情境。');
 return {action:check.match||'原理',q,raw,check,topic:intent,note,baseTurn:{check:base},memory,hits}
}
export function inspect(data,task){
 const {hits,check,topic}=task;
 if(!data||typeof data.answer!=='string'||data.model!=='gemma3:4b'||!Array.isArray(data.ids)||data.ids.join(',')!==hits.map(h=>h.id).join(','))return '來源清單不符';
 const s=normalize(data.answer);
 if(!validCase(s,hits,check))return '引用或工況數值不符';
 if(!plausible(s))return '出現文件未支持的數值或斷言';
 if((topic==='fluid'||topic==='cause'||check.facts.fluid==='乙二醇水溶液')&&/(?<![不沒無])(?:可(?:以)?|能|應)(?:直接)?(?:沿用|套用)/.test(s))return '冷卻液適用條件不符';
 if(check.match&&((check.facts.zone==='彎管'&&/量測位置為直管|位於直管/.test(s))||(check.facts.zone==='直管'&&/量測位置為彎管|位於彎管/.test(s))||(check.facts.fluid==='水'&&/使用乙二醇|冷卻液為乙二醇/.test(s))))return '管段或液體不符';
 return ''
}
export async function generate(task,endpoint,signal=AbortSignal.timeout(55000)){
 if(!task.q||!task.hits.length)throw Error('缺少來源');
 const {q,raw}=task;
 const format='\n請直接回答問題，僅根據以下實際提供的文件編號引用：'+task.hits.map(h=>'['+h.id+']').join('、')+'。每個建議要有對應原文依據，不確定就說明。';
 const request=raw.length+format.length<=350?raw+format:raw;
 const r=await fetch(endpoint+'/ask',{method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',body:JSON.stringify({q,raw:request}),signal});
 if(!r.ok)return {problem:({409:'模型引用未通過核對',422:'主機無法確認這次的條件',429:'主機忙碌，請稍後再試'})[r.status]||'主機暫時無法回答',status:r.status};
 const data=await r.json(),problem=inspect(data,task);
 return problem?{problem}:{answer:data.answer.trim(),ids:data.ids}
}
