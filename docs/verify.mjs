// Run with node docs/verify.mjs. No model, network or test-time label injection.
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {createIndex} from './core.mjs';
import {suite} from './round-data.mjs';
import {plan,inspect,normalize} from './engine.mjs?v=review2';
const kb=JSON.parse(readFileSync(new URL('./knowledge.json',import.meta.url)));
const index=createIndex(kb),prepare=(s,m={})=>plan(s,m,index);
for(const [q,a] of suite)assert.equal(prepare(q).action,a,q);
console.log('32/32 historical first-step checks (rules only)');
const base='彎管壓降，使用清水，內徑八毫米，四個彎頭，';
const turns=prepare(base+'流量未知');
assert.equal(turns.action,'追問');
assert.equal(prepare('每分鐘十公升',turns.memory).action,'C4');
assert.equal(prepare('5 L/min',turns.memory).action,'C1');
assert.equal(prepare('流量未知',prepare(base+'流量 5 L/min').memory).action,'追問');
assert.equal(prepare('10 L/min').action,'追問');
assert.equal(prepare('新問題，直管壓降，長度 12 m',turns.memory).action,'追問');
for(const [s,w] of [
 ['12345開根號是多少','範圍外'],['壓降幾帕？','範圍外'],['網站流量異常','範圍外'],
 ['流量 10 L/min 和 5 L/min','釐清'],['流量 5','釐清'],['流量 -5 L/min','釐清'],
 ['流量 0 L/min','釐清'],['流量 5.0 L/min','C1'],['流量 7.5 L/min','無相符'],
 ['不是 5 L/min','釐清'],['使用乙二醇，流量 5 L/min','釐清']
])assert.equal(prepare(base+s).action,w,s);
for(const [cn,n] of [['四',4],['兩',2],['十',10],['十二',12],['二十三',23]])assert.equal(normalize(cn+' 個 彎頭'),n+' 個彎管');
const task=prepare(base+'5 L/min');
const data={model:'gemma3:4b',ids:task.hits.map(h=>h.id)};
const reason=answer=>inspect({...data,answer},task);
assert.equal(reason('先比對各彎管前後的壓差。[C1]'),'');
for(const s of ['[C4] 流量 5 L/min','[C1] 流量 10 L/min','[C1] 兩個彎管','[C1] 壓差為 10 kPa','[C1] 一定是彎管','[C1] 內徑 12 mm','請直接換泵浦。'])assert.ok(reason(s),s);
assert.ok(inspect({...data,ids:['C4'],answer:'[C1]'},task));
console.log('Follow-up, conflict, unit, scope and source checks passed.');
for(const [q,w] of [
 ['清水、八毫米內徑、四個彎管，每分鐘五公升。壓差偏高。','C1'],
 ['清水、12 mm 的內徑、兩個彎管，5 L/min。壓降偏高。','C5'],
 ['清水、外徑八毫米、四個彎管，5 L/min。壓降偏高。','追問'],
 ['清水、八毫米內徑、內徑12mm、四個彎管，5 L/min。壓降偏高。','釐清']
])assert.equal(prepare(q).action,w,q);
console.log('Reversed diameter phrases and outer diameter distinction verified.');
