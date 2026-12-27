import {pairFromReport} from './helpers/review-outputs.js';
process.env.ENABLE_LIVE_AI='true';
import test from 'node:test';
import assert from 'node:assert/strict';
import {parseReviews,normalizeReport} from '../lib/radar-core.js';
import handler from '../api/radar.js';

import {example} from '../radar/example.js';
const reviews=parseReviews('Eine lange Kundenbewertung.\nEine lange Kundenbewertung.\nEine weitere Kundenbewertung.\nzu kurz');
test('review parser deduplicates and assigns stable evidence IDs',()=>{assert.equal(reviews.length,2);assert.equal(reviews[1].id,'R2');});
test('counts are recomputed and fabricated evidence removed',()=>{
 const result=normalizeReport({summary:'Eine Stichprobe',complaints:[{theme:'Antworten',what:'Rückmeldungen fehlen.',count:500,evidenceIds:['R1','R1','R999']}],praise:[{theme:'Erfunden',what:'Keine Grundlage',evidenceIds:['R999']}],opportunities:[{title:'Verbessern',action:'Rückmeldungen vereinbaren',evidenceIds:['R1'],feature:'guaranteed_revenue'}]},reviews);
 assert.equal(result.complaints[0].count,1);assert.equal(result.praise.length,0);assert.equal(result.opportunities[0].feature,null);
});
test('unsubstantiated output cannot become a report',()=>{assert.throws(()=>normalizeReport({summary:'x',complaints:[],praise:[]},reviews),/NO_SUPPORTED_THEMES/);});
test('fictional demo has valid evidence for every theme and action',()=>{const result=normalizeReport(example,example.reviews);assert.equal(result.complaints.length,2);assert.equal(result.opportunities.length,2);assert.equal(example.meta.demo,true);});
async function call(method,body,headers={}){const res={code:200,headers:{},setHeader(k,v){this.headers[k]=v;},status(n){this.code=n;return this;},json(data){this.data=data;return this;}};await handler({method,body,headers},res);return res;}
test('GET exposes readiness but never keys',async()=>{const r=await call('GET');assert.equal(r.code,200);assert.equal(r.data.localSearchReady,false);assert.equal(JSON.stringify(r.data).includes('API_KEY'),false);});
test('API rejects missing input and too-small samples before AI calls',async()=>{assert.equal((await call('POST',{})).code,400);assert.equal((await call('POST',{trade:'Maler',place:'97070',reviewText:'Ein einzelner langer Bewertungstext.'})).code,400);});
test('API rejects malformed JSON, unsupported methods and cross-origin requests',async()=>{assert.equal((await call('POST','{')).code,400);assert.equal((await call('DELETE',{})).code,405);assert.equal((await call('POST',{}, {origin:'https://evil.example',host:'localhost:4173'})).code,403);});
test('successful AI response is validated end to end without exposing secrets',async()=>{
 const previousKey=process.env.GEMINI_API_KEY,previousFetch=globalThis.fetch;
 process.env.GEMINI_API_KEY='test-only-not-a-real-secret';
 const pair=pairFromReport(example);let generations=0;
 globalThis.fetch=async()=>({ok:true,json:async()=>({candidates:[{content:{parts:[{text:JSON.stringify(generations++===0?pair.candidate:pair.audit)}]}}]})});
 try{const r=await call('POST',{trade:'Maler',place:'Teststadt',reviewText:example.reviews.map(r=>r.text).join('\n')},{'x-forwarded-for':'test-success'});
 assert.equal(r.code,200);assert.equal(r.data.locked,undefined);assert.equal(typeof r.data.summary,'string');assert.equal(r.data.complaints[0].count,3);assert.equal(r.data.meta.demo,false);assert.equal(r.data.meta.reviews,10);assert.equal(JSON.stringify(r.data).includes('test-only-not-a-real-secret'),false);
 }finally{globalThis.fetch=previousFetch;if(previousKey===undefined)delete process.env.GEMINI_API_KEY;else process.env.GEMINI_API_KEY=previousKey;}
});
test('AI provider failure becomes a safe actionable error',async()=>{
 const previousKey=process.env.GEMINI_API_KEY,previousFetch=globalThis.fetch;
 process.env.GEMINI_API_KEY='test-only-not-a-real-secret';globalThis.fetch=async()=>({ok:false,status:429});
 try{const r=await call('POST',{trade:'Maler',place:'Teststadt',reviewText:example.reviews.map(r=>r.text).join('\n')},{'x-forwarded-for':'test-failure'});assert.equal(r.code,502);assert.equal(JSON.stringify(r.data).includes('test-only'),false);}
 finally{globalThis.fetch=previousFetch;if(previousKey===undefined)delete process.env.GEMINI_API_KEY;else process.env.GEMINI_API_KEY=previousKey;}
});
test('trade and location automatically retrieve Places reviews then generate an attributed report',async()=>{
 const oldKey=process.env.GEMINI_API_KEY,oldPlaces=process.env.GOOGLE_PLACES_API_KEY,oldFetch=globalThis.fetch;
 process.env.GEMINI_API_KEY='fake-gemini';process.env.GOOGLE_PLACES_API_KEY='fake-places';
 const calls=[];const pair=pairFromReport(example);let generations=0;
 globalThis.fetch=async(url,options)=>{calls.push({url,options});return {ok:true,json:async()=>{
 if(url.includes('searchText'))return {places:[{id:'place-one'},{id:'place-two'}]};
 if(url.includes('places.googleapis.com')){const index=url.includes('place-one')?0:5;return {addressComponents:[{types:['postal_code'],longText:'97070'},{types:['country'],shortText:'DE'}],displayName:{text:'Business attribution'},googleMapsUri:'https://www.google.com/maps?cid=1',reviews:example.reviews.slice(index,index+5).map(r=>({text:{text:r.text},rating:4,authorAttribution:{displayName:'Author attribution',uri:'https://www.google.com/maps/contrib/1'}}))};}
 const payload=JSON.parse(options.body);assert.equal(payload.contents[0].parts[0].text.includes('Author attribution'),false);assert.equal(payload.contents[0].parts[0].text.includes('Business attribution'),false);
 return {candidates:[{content:{parts:[{text:JSON.stringify(generations++===0?pair.candidate:pair.audit)}]}}]};
 }};};
 try{const ready=await call('GET');assert.equal(ready.data.localSearchReady,true);const r=await call('POST',{trade:'Maler',place:'97070'},{'x-forwarded-for':'automatic-flow'});assert.equal(r.code,200);assert.equal(r.data.locked,undefined);assert.equal(r.data.meta.googlePlaces,true);assert.equal(r.data.meta.businesses,2);assert.equal(r.data.reviews[0].author.name,'Author attribution');assert.equal(r.data.complaints[0].count,3);assert.equal(calls.length,5);}
 finally{globalThis.fetch=oldFetch;if(oldKey===undefined)delete process.env.GEMINI_API_KEY;else process.env.GEMINI_API_KEY=oldKey;if(oldPlaces===undefined)delete process.env.GOOGLE_PLACES_API_KEY;else process.env.GOOGLE_PLACES_API_KEY=oldPlaces;}
});
test('automatic search returns specific Google activation error',async()=>{
 const oldKey=process.env.GEMINI_API_KEY,oldPlaces=process.env.GOOGLE_PLACES_API_KEY,oldFetch=globalThis.fetch;
 process.env.GEMINI_API_KEY='fake-gemini';process.env.GOOGLE_PLACES_API_KEY='fake-places';globalThis.fetch=async()=>({ok:false,status:403});
 try{const r=await call('POST',{trade:'Maler',place:'97070'},{'x-forwarded-for':'automatic-denied'});assert.equal(r.code,502);assert.match(r.data.error,/Places API \(New\)/);}
 finally{globalThis.fetch=oldFetch;if(oldKey===undefined)delete process.env.GEMINI_API_KEY;else process.env.GEMINI_API_KEY=oldKey;if(oldPlaces===undefined)delete process.env.GOOGLE_PLACES_API_KEY;else process.env.GOOGLE_PLACES_API_KEY=oldPlaces;}
});
test('report prompt uses selected language and keeps German as default',async()=>{
 const {buildPrompt}=await import('../lib/radar-core.js');
 assert.match(buildPrompt('Maler','Test',reviews),/Antworte auf Deutsch/);
 assert.match(buildPrompt('Maler','Test',reviews,'en'),/every user-facing JSON value in English/);
 assert.doesNotMatch(buildPrompt('Maler','Test',reviews,'en'),/Antworte auf Deutsch/);
});
test('English fictional report has complete valid evidence',async()=>{
 const {exampleEn}=await import('../radar/example-en.js');
 assert.equal(normalizeReport(exampleEn,exampleEn.reviews).opportunities.length,2);
 assert.equal(exampleEn.meta.demo,true);assert.equal(exampleEn.meta.language,'en');
});

test('a sparse postcode sample remains visible, never calls AI, and never broadens the query',async()=>{
 const oldKey=process.env.GEMINI_API_KEY,oldPlaces=process.env.GOOGLE_PLACES_API_KEY,oldFetch=globalThis.fetch;
 process.env.GEMINI_API_KEY='fake';process.env.GOOGLE_PLACES_API_KEY='fake';let calls=0;
 globalThis.fetch=async(url,options)=>{assert.match(url,/places.googleapis.com/);calls++;return {ok:true,json:async()=>url.includes('searchText')?{places:[{id:'one'}]}:{addressComponents:[{types:['postal_code'],longText:'97070'},{types:['country'],shortText:'DE'}],reviews:[{text:{text:'A single eligible review with enough text.'}}]}};};
 try{
 const out=await call('POST',{trade:'Maler',place:'97070'},{'x-forwarded-for':'sparse-scope'});assert.equal(out.code,200);assert.equal(calls,2);assert.equal(out.data.reviews.length,1);assert.equal(out.data.meta.insufficient,true);assert.equal(out.data.opportunities.length,0);assert.equal(out.data.meta.searchScope.expanded,false);
 const invalid=await call('POST',{trade:'Maler',place:'97070',additionalPostcodes:['97072']},{'x-forwarded-for':'invalid-scope'});assert.equal(invalid.code,400);assert.equal(calls,2);
 }finally{globalThis.fetch=oldFetch;for(const [k,v]of [['GEMINI_API_KEY',oldKey],['GOOGLE_PLACES_API_KEY',oldPlaces]])if(v===undefined)delete process.env[k];else process.env[k]=v;}
});
