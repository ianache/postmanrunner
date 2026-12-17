const assert=require('node:assert/strict');
const {test}=require('node:test');
const {createRequire}=require('node:module');
const sdkRequire=createRequire(require.resolve('postman-collection/package.json'));
test('modern localized export exposes fakerEN',()=>{const raw=sdkRequire('@faker-js/faker/locale/en');assert.equal(typeof raw.fakerEN.location.city,'function');});
test('legacy SDK caller receives usable localized namespaces',()=>{const caller=createRequire(require.resolve('postman-collection/package.json'));const faker=caller('@faker-js/faker/locale/en');assert.equal(typeof faker.address.city(),'string');assert.equal(typeof faker.name.firstName(),'string');assert.equal(typeof faker.datatype.uuid(),'string');});
