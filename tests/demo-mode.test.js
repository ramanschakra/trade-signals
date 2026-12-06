import test from 'node:test';
import assert from 'node:assert/strict';
import radar from '../api/radar.js';
import quote from '../api/vorlage.js';
import places from '../api/places.js';
import {makeExample} from '../vorlage/example.js';
const response=()=>({setHeader(){},status(code){this.code=code;return this;},json(data){this.data=data;return this;}});
test('portfolio mode blocks all paid endpoints even when keys exist',async()=>{
 const previous={live:process.env.ENABLE_LIVE_AI,key:process.env.OPENAI_API_KEY,fetch:globalThis.fetch};
 delete process.env.ENABLE_LIVE_AI;process.env.OPENAI_API_KEY='test-only';
 let calls=0;globalThis.fetch=async()=>{calls++;throw new Error('Must not call a provider');};
 try{
  for(const handler of [radar,quote,places]){
   const res=response();await handler({method:'POST',headers:{},body:{trade:'Maler',place:'Würzburg'}},res);
   assert.equal(res.code,503);assert.match(res.data.error,/example/);
  }
  assert.equal(calls,0);
 }finally{
  globalThis.fetch=previous.fetch;
  for(const [name,value] of [['ENABLE_LIVE_AI',previous.live],['OPENAI_API_KEY',previous.key]])if(value===undefined)delete process.env[name];else process.env[name]=value;
 }
});
test('quote examples are labelled fictional and have editable unpriced items in both languages',()=>{
 for(const lang of ['de','en']){
  const example=makeExample(lang);
  assert.equal(example.demo,true);assert.equal(example.groups.flatMap(g=>g.items).length,9);
  for(const item of example.groups.flatMap(g=>g.items)){
   assert.equal(typeof item.desc,'string');assert.equal(item.price,undefined);assert.equal(item.quantity,undefined);
  }
 }
});
