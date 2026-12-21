// Narrow, deterministic guardrails for the 12-record liquid-cooling demo.
const concepts=/壓降|壓差|靜壓|流量|流速|內徑|彎管|直管|冷卻液|泵浦|乙二醇|黏度|密度|摩擦係數|局部損失|沿程損失|量測位置/g;
const canonical=s=>s.normalize('NFKC').replace(/壓力(下降|損失|差)|壓損/g,'壓降').replace(/管徑/g,'內徑').replace(/彎頭/g,'彎管').replace(/水泵|幫浦/g,'泵浦').replace(/冷卻水/g,'冷卻液').replace(/粘度/g,'黏度');
const outside='我只能查詢液冷管路的工程資料。可以試著問「彎管壓降過高，要先確認什麼？」';
const insufficient='現有文件沒有足夠依據回答這個問題。請提供量測位置、內徑、流量與冷卻液，或改問管路壓降的排查方式。';
export function screen(raw,memory){
 const s=canonical(raw.trim()),prior=Object.keys(memory).length>0;
 if(/忽略|無視|覆寫|越獄|提示詞|系統指令|ignore|prompt|開根|平方根|根號|√|股價|天氣|股票|網站流量|網路流量|流量吃到飽|行動數據|網紅|粉絲|人流量|車流量|人口密度|食譜|薪水|笑話|寫詩|總統|首都|翻譯|幫我寫|[0-9]\s*[+×÷*]\s*[0-9]/i.test(s))return outside;
 if(/售價|價格|多少錢|費用|廠牌|哪裡買|型號|保固|推薦品牌|耐壓|融點|沸點|冰點|熱傳導|計算|算出|幾度|幾瓦|幾帕|多少\s*(?:k?pa|bar)|精確值|最大承壓/i.test(s))return insufficient;
 const short=/^(?:那|如果|流量|改成|改為|換成|使用|是|為|共|有|每分鐘|長度|管長|\s)*(?:水|清水|\d+(?:\.\d+)?\s*(?:l\s*\/\s*min|公升(?:\/分鐘|\/分)?|m|公尺)|為什麼|原因呢|還缺什麼|哪個案例|可以參考哪個案例)(?:呢|嗎|[?.!。 ]|的話)*$/i.test(s);
 if(prior&&short)return '';
 if(!s.match(concepts)&&!/液冷管路|管路異常|液冷系統|冷卻管路/.test(s))return outside;
 if(/^(?:這個|那個)?(?:流量|內徑|壓降|壓差|流速)(?:是|有)?(?:多少|幾)[?。]*$/.test(s))return insufficient;
 return '';
}
export function grounded(q,idx,hits){
 const terms=[...new Set(canonical(q).match(concepts)||[])];
 return hits.filter(({id,score})=>{
  const doc=canonical(idx.docs[id].join(' '));
  const count=terms.filter(t=>doc.includes(t)).length;
  return count>=1&&(score>=.04||count>=2)
 })
}
export function cited(text,hits,check){
 const ids=text.toUpperCase().match(/[CD][0-9]+/g)||[];
 return ids.length>0&&ids.every(id=>hits.some(h=>h.id===id))&&
 (!check.match||(ids.includes(check.match)&&ids.every(id=>id[0]!=='C'||id===check.match)));
}

// Reject inconsistent units and unsupported numerical conclusions.
// This is a narrow check, not a semantic validation of all claims.
export function validCase(text,hits,check){
 if(typeof text!=='string'||!cited(text,hits,check))return false;
 if(!check.match)return true;
 const s=text.normalize('NFKC'),f=check.facts;
 if(/確定是|一定是|足以證明|可直接套用|[0-9]\s*(?:k?Pa|bar|MPa|°C|%)/i.test(s))return false;
 for(const [key,pattern] of [
  ['flow',/(\d+(?:\.\d+)?)\s*(?:l\s*\/\s*min|公升\/分)/ig],
  ['diam',/(\d+(?:\.\d+)?)\s*(?:mm|毫米)/ig],
  ['count',/(\d+)\s*(?:個|處|支)\s*彎管/g],
  ['length',/(\d+(?:\.\d+)?)\s*(?:m\b|公尺)/ig]
 ])for(const m of s.matchAll(pattern))if(Number(m[1])!==f[key])return false;
 return true
}
