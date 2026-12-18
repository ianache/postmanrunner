'use strict';
const aliases={address:'location',name:'person',company:'company',datatype:'number',random:'string'};
const redirects={
 'address.streetName':'location.street','address.streetAddress':'location.streetAddress','address.cityName':'location.city','address.countryCode':'location.countryCode',
 'name.findName':'person.fullName','name.gender':'person.sex','name.title':'person.jobTitle',
 'datatype.number':'number.int','datatype.float':'number.float','datatype.uuid':'string.uuid','datatype.boolean':'datatype.boolean','datatype.hexaDecimal':'string.hexadecimal',
 'random.number':'number.int','random.uuid':'string.uuid','random.word':'word.sample','random.words':'lorem.words','random.alphaNumeric':'string.alphanumeric','random.alpha':'string.alpha','random.arrayElement':'helpers.arrayElement',
 'company.companyName':'company.name','company.companySuffix':'company.suffix','internet.userName':'internet.username','internet.color':'color.rgb','image.imageUrl':'image.url','image.avatar':'image.avatar','finance.amount':'finance.amount'
};
function facade(faker, inventory){
 const out={};
 for(const key of inventory){
  const [ns,method]=key.split('.');
  const target=redirects[key]||((aliases[ns]||ns)+'.'+method);
  const [group,fn]=target.split('.');
  const owner=faker[group];
  if(typeof owner?.[fn]!=='function')throw new Error('Unmapped Faker method: '+key+' -> '+target);
  (out[ns]??={})[method]=owner[fn].bind(owner);
 }
 return out;
}
module.exports={facade};
