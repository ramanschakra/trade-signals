process.env.ENABLE_LIVE_AI='true';
import test from 'node:test';
import assert from 'node:assert/strict';
import {findPlacesSample} from '../lib/places.js';
test('Places keeps calls bounded and preserves review attribution without an AI call',async()=>{
 const previous=globalThis.fetch,calls=[];
 globalThis.fetch=async(url,options)=>{calls.push({url,options});return {ok:true,json:async()=>url.includes('searchText')?{places:[{id:'abc',displayName:{text:'Betrieb'}}]}:{displayName:{text:'Betrieb'},googleMapsUri:'https://maps.google.com/?cid=123',reviews:[{text:{text:'Saubere Arbeit.'},rating:5,authorAttribution:{displayName:'Testautor',uri:'https://www.google.com/maps/contrib/123'},googleMapsUri:'https://www.google.com/maps/reviews/test'}]}};};
 try{const result=await findPlacesSample('Maler','Würzburg',{key:'test-key'});assert.equal(calls.length,2);assert.equal(result.reviewCount,1);assert.equal(result.businesses[0].reviews[0].author.name,'Testautor');assert.equal(result.sort,'relevance');assert.equal(JSON.parse(calls[0].options.body).pageSize,12);assert.equal(calls.every(c=>c.url.startsWith('https://places.googleapis.com/')),true);assert.equal(JSON.stringify(result).includes('test-key'),false);}finally{globalThis.fetch=previous;}
});
test('Places reports access and configuration failures without leaking details',async()=>{
 await assert.rejects(findPlacesSample('Maler','Test',{key:''}),/PLACES_NOT_CONFIGURED/);
 const previous=globalThis.fetch;globalThis.fetch=async()=>({ok:false,status:403});
 try{await assert.rejects(findPlacesSample('Maler','Test',{key:'secret'}),/PLACES_ACCESS_DENIED/);}finally{globalThis.fetch=previous;}
});
test('Google error reason identifies disabled API without exposing provider message or key',async()=>{
 const {placesErrorMessage}=await import('../lib/places.js');
 const previous=globalThis.fetch;
 globalThis.fetch=async()=>({ok:false,status:403,json:async()=>({error:{message:'secret-key and account details',details:[{reason:'SERVICE_DISABLED',metadata:{key:'secret-key'}}]}})});
 try{await assert.rejects(findPlacesSample('Maler','Test',{key:'secret-key'}),e=>{assert.equal(e.reason,'SERVICE_DISABLED');const text=placesErrorMessage(e);assert.match(text,/places.googleapis.com/);assert.equal(text.includes('secret-key'),false);return true;});}finally{globalThis.fetch=previous;}
});
test('expanded scan retrieves at most twelve businesses and sixty reviews with four concurrent details calls',async()=>{
 const oldFetch=globalThis.fetch;let active=0,peak=0,calls=0;
 globalThis.fetch=async(url)=>{
 calls++;
 if(url.includes('searchText'))return {ok:true,json:async()=>({places:Array.from({length:20},(_,i)=>({id:`place-${i}`}))})};
 active++;peak=Math.max(peak,active);await new Promise(resolve=>setTimeout(resolve,1));active--;
 return {ok:true,json:async()=>({reviews:Array.from({length:8},(_,i)=>({text:{text:`Review text number ${i}`}}))})};
 };
 try{const result=await findPlacesSample('Maler','Test',{key:'fake',maxBusinesses:100});assert.equal(result.businesses.length,12);assert.equal(result.reviewCount,60);assert.equal(calls,13);assert.ok(peak<=4);}finally{globalThis.fetch=oldFetch;}
});
