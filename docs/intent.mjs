// Topic expansion selects search terms only. /ask also receives the original question.
const topics={
 pump:['泵浦工作點 流量變動 壓降 量測區間 分段量測 靜壓','D6','先重新量測流量，再比較換泵浦前後的壓差。','泵浦工作點改變時，流量也可能改變。只看壓差，還不能判定是彎管造成的。'],
 measure:['量測區間 穩定流量 兩點靜壓 壓降 量測位置','D1','先確認兩次量的是同一段管路。','量測區間改變時，不能把壓差直接歸因於某個彎管。'],
 fluid:['冷卻液與溫度 黏度 密度 種類 濃度 壓降','D5','先查冷卻液的濃度和溫度。','黏度、密度都可能改變，不能直接沿用清水的壓降數值。'],
 cause:['冷卻液與溫度 黏度 密度 直管摩擦 量測區間 壓降','D5','只看壓降，還不能判斷是冷卻液造成的。','先比對液體種類、濃度與溫度，再核對兩次的量測條件。'],
 bend:['彎管局部損失 幾何形狀 彎曲半徑 內徑 流速 流量','D4','先核對彎管的角度、彎曲半徑和數量。','彎管的形狀與流速都會影響局部損失。'],
 speed:['流量與內徑 平均流速 體積流量','D3','在相同流量下，內徑越小，平均流速越高。','比較時要確認量的是內徑。'],
 pipe:['直管摩擦 沿程損失 內壁粗糙度 內徑 長度','D2','先比對直管長度和內壁粗糙度。','沿程損失也和內徑、流速及摩擦係數有關。'],
 start:['壓降 分段排查 量測位置 量測區間 分段量測 流量','D7','先核對量測位置、管路內徑、流量與冷卻液。','分段量測，才能區分直管、彎管或其他元件的影響。']
};
export function route(raw,c){
 const s=raw.normalize('NFKC').replace(/幫浦|水泵/g,'泵浦').replace(/彎頭/g,'彎管').replace(/壓損|壓力損失/g,'壓降');
 if(/泵浦/.test(s)&&/流量|壓降|壓差|換|工作點/.test(s))return 'pump';
 if(/量測點|量測區間|測點|取壓點|靜壓/.test(s)&&/為什麼|為何|怎麼|影響|換|改|移|歸因|歸給|算在/.test(s))return 'measure';
 if(/冷卻液|乙二醇|液體種類|黏度/.test(s)&&/歸因|造成|導致|原因/.test(s))return 'cause';
 if(/彎管/.test(s)&&/形狀|半徑|角度|局部損失/.test(s))return 'bend';
 if(/冷卻液|乙二醇|液體種類|黏度/.test(s)&&/沿用|套用|換了|換成|改用|改成|影響|為什麼/.test(s))return 'fluid';
 if(/流速/.test(s)&&/管徑|內徑|外徑/.test(s))return 'speed';
 if(/直管/.test(s)&&/摩擦|粗糙|沿程|影響/.test(s))return 'pipe';
 if(c.match||c.title.startsWith('請釐清')||c.title.startsWith('找不到')||c.info==='請補充流量 L/min。'||/案例|相符|比對/.test(s))return null;
 if(/壓降|壓差/.test(s)&&/先|排查|改善|怎麼|原因|造成|如何/.test(s))return 'start';
 return null
}
export function topicSearch(t){return '原理說明，檢索關鍵詞：'+topics[t][0].replace('分段排查','分段量測')}
export function outline(t,hits){
 const [,id,lead,reason]=topics[t];
 return hits.some(h=>h.id===id)?{id,lead,reason}:null;
}
export function plausible(answer){
 return !/一定是|確定是|足以證明|肯定是|損壞|堵塞|阻塞|更換彎管|應更換|[0-9]\s*(?:k?Pa|bar|MPa|°C|%)/i.test(answer)
}
