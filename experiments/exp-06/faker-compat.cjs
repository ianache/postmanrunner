'use strict';
const aliases={address:'location',name:'person',company:'company',datatype:'number',random:'string'};
const redirects={
 'address.streetName':'location.street','address.streetAddress':'location.streetAddress','address.cityName':'location.city','address.countryCode':'location.countryCode',
 'name.findName':'person.fullName','name.gender':'person.sex','name.title':'person.jobTitle',
 'datatype.number':'number.int','datatype.float':'number.float','datatype.uuid':'string.uuid','datatype.boolean':'datatype.boolean','datatype.hexaDecimal':'string.hexadecimal',
 'random.number':'number.int','random.uuid':'string.uuid','random.word':'word.sample','random.words':'lorem.words','random.alphaNumeric':'string.alphanumeric','random.alpha':'string.alpha','random.arrayElement':'helpers.arrayElement',
 'commerce.color':'color.human','company.bs':'company.buzzPhrase','company.bsAdjective':'company.buzzAdjective','company.bsBuzz':'company.buzzVerb','company.bsNoun':'company.buzzNoun','finance.account':'finance.accountNumber','phone.phoneNumber':'phone.number','phone.phoneNumberFormat':'phone.number',
 'company.companyName':'company.name','company.companySuffix':'company.suffix','internet.userName':'internet.username','internet.color':'color.rgb','image.imageUrl':'image.url','image.avatar':'image.avatar','finance.amount':'finance.amount'
};
const categories=new Set(['abstract','animals','business','cats','city','fashion','food','nature','nightlife','people','sports','transport']);
function legacy(faker,key){
 if(key==='company.companySuffix')return ()=>faker.helpers.arrayElement(['Inc','LLC','Ltd','Group']);
 if(key==='finance.mask')return (length=4,parens=false,ellipsis=true)=>{const digits=faker.string.numeric(length);const value=(ellipsis?'...':'')+digits;return parens?'('+value+')':value;};
 if(key.startsWith('image.')&&categories.has(key.slice(6)))return (width=640,height=480)=>{if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1)throw new RangeError('invalid image dimensions');return 'https://loremflickr.com/'+width+'/'+height+'/'+key.slice(6);};
 return null;
}
function facade(faker, inventory){
 const out={};
 for(const key of inventory){
  const [ns,method]=key.split('.');
  const custom=legacy(faker,key);if(custom){(out[ns]??={})[method]=custom;continue;}
  const target=redirects[key]||((aliases[ns]||ns)+'.'+method);
  const [group,fn]=target.split('.');
  const owner=faker[group];
  if(typeof owner?.[fn]!=='function')throw new Error('Unmapped Faker method: '+key+' -> '+target);
  (out[ns]??={})[method]=owner[fn].bind(owner);
 }
 return out;
}
module.exports={facade};
