import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/vorlage.js';
import {makeExample} from '../vorlage/example.js';
const res=()=>({setHeader(){},status(code){this.code=code;return this;},json(data){this.data=data;return this;}});
test('quote endpoint rejects a malformed provider response instead of returning a broken preview',async()=>{
 const previous={enabled:process.env.ENABLE_LIVE_AI,key:process.env.OPENAI_API_KEY,fetch:globalThis.fetch};
 process.env.ENABLE_LIVE_AI='true';process.env.OPENAI_API_KEY='fake-test';let calls=0;
 globalThis.fetch=async()=>{calls++;return {ok:true,json:async()=>({choices:[{message:{content:JSON.stringify({jobTitle:'Example',groups:'not an array',checklist:{invalid:true}})}}]})};};
 try{
  const r=res();await handler({method:'POST',headers:{'x-forwarded-for':'quote-invalid-test'},body:{trade:'Maler',lang:'en'}},r);
  assert.equal(r.code,502);assert.equal(calls,2);assert.equal(r.data.groups,undefined);assert.doesNotMatch(JSON.stringify(r.data),/fake-test/);
 }finally{globalThis.fetch=previous.fetch;for(const [k,v] of [['ENABLE_LIVE_AI',previous.enabled],['OPENAI_API_KEY',previous.key]])if(v===undefined)delete process.env[k];else process.env[k]=v;}
});
test('quote validation repairs once and only then appends fixed notes',async()=>{
 const previous={enabled:process.env.ENABLE_LIVE_AI,key:process.env.OPENAI_API_KEY,fetch:globalThis.fetch};
 process.env.ENABLE_LIVE_AI='true';process.env.OPENAI_API_KEY='fake-test';let calls=0;
 const {jobTitle,intro,groups,outro,checklist}=makeExample('en');
 globalThis.fetch=async()=>({ok:true,json:async()=>({choices:[{message:{content:JSON.stringify(++calls===1?{groups:'bad'}:{jobTitle,intro,groups,outro,checklist})}}]})});
 try{const r=res();await handler({method:'POST',headers:{'x-forwarded-for':'quote-repair-test'},body:{trade:'Maler',lang:'en'}},r);assert.equal(r.code,200);assert.equal(calls,2);assert.ok(Array.isArray(r.data.notes));assert.equal(r.data.groups.length,3);}
 finally{globalThis.fetch=previous.fetch;for(const [k,v] of [['ENABLE_LIVE_AI',previous.enabled],['OPENAI_API_KEY',previous.key]])if(v===undefined)delete process.env[k];else process.env[k]=v;}
});
test('quote endpoint rejects cross-origin requests and invalid bodies before provider use',async()=>{
 const old=process.env.ENABLE_LIVE_AI;process.env.ENABLE_LIVE_AI='true';
 try{
  for(const [req,code] of [[{method:'POST',headers:{host:'example.test',origin:'https://other.test'},body:{trade:'Maler'}},403],[{method:'POST',headers:{'x-forwarded-for':'quote-body-test'},body:'{bad'},400],[{method:'POST',headers:{'x-forwarded-for':'quote-type-test'},body:{trade:123}},400]]){
   const r=res();await handler(req,r);assert.equal(r.code,code);
  }
 }finally{if(old===undefined)delete process.env.ENABLE_LIVE_AI;else process.env.ENABLE_LIVE_AI=old;}
});

test('paid quotes can remain disabled independently of live review analysis',async()=>{
 const oldLive=process.env.ENABLE_LIVE_AI,oldQuotes=process.env.ENABLE_LIVE_QUOTES;
 process.env.ENABLE_LIVE_AI='true';process.env.ENABLE_LIVE_QUOTES='false';
 try{
 const ready=res();await handler({method:'GET'},ready);assert.equal(ready.data.liveEnabled,false);
 const blocked=res();await handler({method:'POST',headers:{},body:{trade:'Maler'}},blocked);assert.equal(blocked.code,503);
 }finally{
 for(const [key,value]of [['ENABLE_LIVE_AI',oldLive],['ENABLE_LIVE_QUOTES',oldQuotes]])if(value===undefined)delete process.env[key];else process.env[key]=value;
 }
});
