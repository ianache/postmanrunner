const assert=require('node:assert/strict');
const {test}=require('node:test');
const {createRequire}=require('node:module');
const {facade}=require('./faker-compat.cjs');
const {fakerEN}=createRequire(require.resolve('postman-collection/package.json'))('@faker-js/faker/locale/en');
test('legacy facade returns valid values',()=>{const f=facade(fakerEN,['address.city','name.firstName','datatype.uuid']);assert.equal(typeof f.address.city(),'string');assert.equal(typeof f.name.firstName(),'string');assert.match(f.datatype.uuid(),/^[a-f0-9-]{36}$/i);});
test('unknown methods fail closed',()=>assert.throws(()=>facade(fakerEN,['address.nonexistent']),/Unmapped Faker method/));
