const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
// Load the exact predicate/flatten/plan shipped in the integrated probe, not a copy.
const src=fs.readFileSync(__dirname+'/runtime-integrated.cjs','utf8');
const pick=name=>{const m=src.split('\n').find(l=>l.startsWith('function '+name+'('));assert.ok(m,'missing '+name);return m;};
const {predicate,flatten,plan}=vm.runInNewContext(['predicate','flatten','plan'].map(pick).join('\n')+'\n({predicate,flatten,plan})');
const T=(...t)=>new Set(t);
// Results come from a vm realm; compare them as plain JSON values.
const eq=(a,b)=>assert.deepEqual(JSON.parse(JSON.stringify(a)),b);
let checks=0;const ok=(fn)=>{fn();checks++;};

// Boolean parser: accepted expressions and their values.
ok(()=>{assert.equal(predicate('a',T('a')),true);assert.equal(predicate('a',T()),false);});
ok(()=>{assert.equal(predicate('a && b',T('a','b')),true);assert.equal(predicate('a && b',T('a')),false);});
ok(()=>{assert.equal(predicate('a || b',T('b')),true);assert.equal(predicate('a || b',T()),false);});
ok(()=>{assert.equal(predicate('!a',T()),true);assert.equal(predicate('!!a',T('a')),true);});
ok(()=>{assert.equal(predicate('(a || b) && !c',T('b')),true);assert.equal(predicate('(a || b) && !c',T('b','c')),false);});
ok(()=>{assert.equal(predicate('!(a && b)',T('a')),true);assert.equal(predicate('!(a && b)',T('a','b')),false);});
ok(()=>{assert.equal(predicate('a || b && c',T('a')),true);assert.equal(predicate('a || b && c',T('b')),false);});
ok(()=>{assert.equal(predicate('smoke-test_1',T('smoke-test_1')),true);});
// Invalid syntax fails closed.
for(const bad of ['','a &&','(a','a)','a @ b','a b','&& a','()','a & & b','a || || b','!']) ok(()=>assert.throws(()=>predicate(bad,T('a'))));

// Tag inheritance from nested folders.
ok(()=>{const f=flatten([{tags:['api'],item:[{tags:['smoke'],item:[{id:'x',tags:['slow']}]}]}]);eq([...f[0].tags].sort(),['api','slow','smoke']);});
ok(()=>{const f=flatten([{id:'y'}]);eq(f[0].tags,[]);});

// Selection counts over the 30-request fixture.
const items=flatten([{tags:['api'],item:[{tags:['smoke'],item:Array.from({length:10},(_,i)=>({id:'r'+i,path:'/r'+i}))},{tags:['regression'],item:Array.from({length:20},(_,i)=>({id:'r'+(i+10),path:'/r'+(i+10)}))}]}]);
ok(()=>assert.equal(plan(items,'api && smoke').length,10));
ok(()=>assert.equal(plan(items,'api && !smoke').length,20));
ok(()=>assert.equal(plan(items,'missing').length,0));

// Dependencies: pulled in, ordered before dependents, transitive, deduplicated.
const dep=[{id:'a',tags:['smoke']},{id:'b',tags:['smoke'],deps:['a']},{id:'c',tags:['x'],deps:['b']}];
ok(()=>eq(plan(dep,'smoke').map(i=>i.id),['a','b']));
ok(()=>eq(plan(dep,'x').map(i=>i.id),['a','b','c']));
const diamond=[{id:'top',tags:['t'],deps:['l','r']},{id:'l',tags:['q'],deps:['base']},{id:'r',tags:['q'],deps:['base']},{id:'base',tags:['q']}];
ok(()=>eq(plan(diamond,'t').map(i=>i.id),['base','l','r','top']));

// Cycles, missing and duplicate ids, self-dependency fail closed.
ok(()=>assert.throws(()=>plan([{id:'a',tags:['s'],deps:['b']},{id:'b',tags:['s'],deps:['a']}],'s'),/cycle/));
ok(()=>assert.throws(()=>plan([{id:'a',tags:['s'],deps:['a']}],'s'),/cycle/));
ok(()=>assert.throws(()=>plan([{id:'a',tags:['s'],deps:['nope']}],'s'),/missing dependency/));
ok(()=>assert.throws(()=>plan([{id:'a',tags:['s']},{id:'a',tags:['s']}],'s'),/duplicate/));

// Exclusions: excluded items are dropped; a dependency that is excluded fails closed.
ok(()=>eq(plan([{id:'a',tags:['s']},{id:'b',tags:['s','blocked']}],'s',['blocked']).map(i=>i.id),['a']));
ok(()=>assert.throws(()=>plan([{id:'a',tags:['s'],deps:['b']},{id:'b',tags:['blocked']}],'s',['blocked']),/excluded dependency/));

console.log(`B01 selection checks passed: ${checks} groups`);
