const assert=require('node:assert/strict');
const {test}=require('node:test');
const {createRequire}=require('node:module');
const {facade}=require('./faker-compat.cjs');
const {faker}=createRequire(require.resolve('postman-collection/package.json'))('@faker-js/faker/locale/en');
test('legacy facade returns valid values',()=>{const f=facade(faker,['address.city','name.firstName','datatype.uuid']);assert.equal(typeof f.address.city(),'string');assert.equal(typeof f.name.firstName(),'string');assert.match(f.datatype.uuid(),/^[a-f0-9-]{36}$/i);});
test('unknown methods fail closed',()=>assert.throws(()=>facade(faker,['address.nonexistent']),/Unmapped Faker method/));

const categories=['abstract','animals','business','cats','city','fashion','food','nature','nightlife','people','sports','transport'];
const pending=['commerce.color','company.bs','company.bsAdjective','company.bsBuzz','company.bsNoun','company.companySuffix','finance.account','finance.mask','phone.phoneNumber','phone.phoneNumberFormat',...categories.map(x=>'image.'+x)];
for(const key of pending)test('legacy contract '+key,()=>{const [ns,m]=key.split('.');const f=facade(faker,[key]);const value=f[ns][m]();assert.equal(typeof value,'string');assert.ok(value.length>0);if(ns==='image'){const u=new URL(value);assert.equal(u.protocol,'https:');assert.ok(decodeURIComponent(value).includes(m));}if(key==='finance.account')assert.match(value,/^\d+$/);if(key==='finance.mask')assert.match(value,/\d{4}$/);if(ns==='phone')assert.match(value,/\d/);});
