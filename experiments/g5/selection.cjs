const assert=require('node:assert/strict');
function select(items,include,exclude){return items.filter(x=>include.every(t=>x.tags.includes(t))&&!exclude.some(t=>x.tags.includes(t)));}
function shuffle(rows,seed){let s=seed>>>0;const out=[...rows];for(let i=out.length-1;i>0;i--){s=(Math.imul(s,1664525)+1013904223)>>>0;const j=s%(i+1);[out[i],out[j]]=[out[j],out[i]];}return out;}
const items=[{id:'a',tags:['smoke','api']},{id:'b',tags:['smoke','destructive']},{id:'c',tags:['api']}];
assert.deepEqual(select(items,['smoke'],['destructive']).map(x=>x.id),['a']);
const rows=Array.from({length:10},(_,i)=>i);const expected=shuffle(rows,42);for(let i=0;i<10;i++)assert.deepEqual(shuffle(rows,42),expected);assert.deepEqual([...expected].sort((a,b)=>a-b),rows);
console.log('Initial EXP-02/05 probes PASS');
module.exports={select,shuffle};
