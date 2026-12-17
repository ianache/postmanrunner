const Module=require('node:module');
const original=Module._load;
const aliases={address:'location',name:'person',datatype:'number',random:'string'};
const methods={number:'int',float:'float',uuid:'uuid',alphaNumeric:'alphanumeric',hexaDecimal:'hexadecimal',zipCode:'zipCode',streetName:'street',jobArea:'jobArea',jobType:'jobType',jobDescriptor:'jobDescriptor'};
const cache=new WeakMap();
function adapt(faker){if(cache.has(faker))return cache.get(faker);
const proxy=new Proxy(faker,{get(target,key){if(typeof key!=='string')return Reflect.get(target,key);
const direct=Reflect.get(target,key);const modern=target[aliases[key]];
if(!modern)return typeof direct==='function'?direct.bind(target):direct;
return new Proxy(direct||modern,{get(ns,m){if(key==='datatype'&&m==='boolean')return target.datatype.boolean.bind(target.datatype);
if(key==='datatype'&&m==='uuid')return target.string.uuid.bind(target.string);
if(key==='random'&&m==='word')return target.word.sample.bind(target.word);
if(key==='random'&&m==='words')return target.lorem.words.bind(target.lorem);
const owner=typeof ns[m]==='function'?ns:modern;const fn=owner[m]||modern[methods[m]];return typeof fn==='function'?fn.bind(owner):fn;}});}});
cache.set(faker,proxy);return proxy;}
Module._load=function(request,parent,isMain){const result=original.apply(this,arguments);if(!['@faker-js/faker','@faker-js/faker/locale/en'].includes(request)||!parent?.filename.includes('postman-collection'))return result;const adapted=adapt(result.fakerEN||result.faker||result.default||result);return new Proxy(result,{get(target,key){if(key==='faker'||key==='fakerEN'||key==='default')return adapted;if(key in adapted)return adapted[key];return Reflect.get(target,key);}});};
