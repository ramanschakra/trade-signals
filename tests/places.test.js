process.env.ENABLE_LIVE_AI='true';
import test from 'node:test';
import assert from 'node:assert/strict';
import {findPlacesSample,postalScope} from '../lib/places.js';
const address=(postcode,country='DE')=>[{types:['postal_code'],longText:postcode},{types:['country'],shortText:country}];
test('Places keeps calls bounded and preserves review attribution without an AI call',async()=>{
 const previous=globalThis.fetch,calls=[];
 globalThis.fetch=async(url,options)=>{calls.push({url,options});return {ok:true,json:async()=>url.includes('searchText')?{places:[{id:'abc',displayName:{text:'Betrieb'}}]}:{addressComponents:address('97070'),displayName:{text:'Betrieb'},googleMapsUri:'https://maps.google.com/?cid=123',reviews:[{text:{text:'Saubere Arbeit.'},rating:5,authorAttribution:{displayName:'Testautor',uri:'https://www.google.com/maps/contrib/123'},googleMapsUri:'https://www.google.com/maps/reviews/test'}]}};};
 try{const result=await findPlacesSample('Maler','97070',{key:'test-key'});assert.equal(calls.length,2);assert.equal(result.reviewCount,1);assert.equal(result.businesses[0].reviews[0].author.name,'Testautor');assert.equal(result.sort,'relevance');assert.equal(JSON.parse(calls[0].options.body).pageSize,12);assert.equal(calls.every(c=>c.url.startsWith('https://places.googleapis.com/')),true);assert.equal(JSON.stringify(result).includes('test-key'),false);}finally{globalThis.fetch=previous;}
});
test('Places reports access and configuration failures without leaking details',async()=>{
 await assert.rejects(findPlacesSample('Maler','97070',{key:''}),/PLACES_NOT_CONFIGURED/);
 const previous=globalThis.fetch;globalThis.fetch=async()=>({ok:false,status:403});
 try{await assert.rejects(findPlacesSample('Maler','97070',{key:'secret'}),/PLACES_ACCESS_DENIED/);}finally{globalThis.fetch=previous;}
});
test('Google error reason identifies disabled API without exposing provider message or key',async()=>{
 const {placesErrorMessage}=await import('../lib/places.js');
 const previous=globalThis.fetch;
 globalThis.fetch=async()=>({ok:false,status:403,json:async()=>({error:{message:'secret-key and account details',details:[{reason:'SERVICE_DISABLED',metadata:{key:'secret-key'}}]}})});
 try{await assert.rejects(findPlacesSample('Maler','97070',{key:'secret-key'}),e=>{assert.equal(e.reason,'SERVICE_DISABLED');const text=placesErrorMessage(e);assert.match(text,/places.googleapis.com/);assert.equal(text.includes('secret-key'),false);return true;});}finally{globalThis.fetch=previous;}
});
test('bounded scan retrieves at most twelve businesses and sixty reviews with four concurrent details calls',async()=>{
 const oldFetch=globalThis.fetch;let active=0,peak=0,calls=0;
 globalThis.fetch=async(url)=>{
 calls++;
 if(url.includes('searchText'))return {ok:true,json:async()=>({places:Array.from({length:20},(_,i)=>({id:`place-${i}`}))})};
 active++;peak=Math.max(peak,active);await new Promise(resolve=>setTimeout(resolve,1));active--;
 return {ok:true,json:async()=>({addressComponents:address('97070'),reviews:Array.from({length:8},(_,i)=>({text:{text:`Review text number ${i}`}}))})};
 };
 try{const result=await findPlacesSample('Maler','97070',{key:'fake',maxBusinesses:100});assert.equal(result.businesses.length,12);assert.equal(result.reviewCount,60);assert.equal(calls,13);assert.ok(peak<=4);}finally{globalThis.fetch=oldFetch;}
});

test('exact structured postcode and country checks exclude nearby and unverified businesses without a fallback query',async()=>{
 const old=globalThis.fetch,queries=[];
 const details={inside:address('97070'),nearby:address('97072'),foreign:address('97070','AT'),missing:[],deceptive:[]};
 globalThis.fetch=async(url,options)=>({ok:true,json:async()=>{
 if(url.includes('searchText')){queries.push(JSON.parse(options.body));return {places:Object.keys(details).map(id=>({id}))};}
 const id=url.split('/').pop().split('?')[0];return {addressComponents:details[id],formattedAddress:'97070, Germany',reviews:[{text:{text:'A sufficiently long review text.'}}]};
 }});
 try{const out=await findPlacesSample('Maler','97070',{key:'test'});assert.deepEqual(out.businesses.map(b=>b.id),['inside']);assert.equal(queries.length,1);assert.equal(out.scope.expanded,false);assert.equal(out.scope.excludedOutside,1);assert.equal(out.scope.excludedUnverified,3);assert.equal(out.scope.includedLocations[0].reviews,1);}finally{globalThis.fetch=old;}
});
test('expansion requires explicit confirmation, preserves leading zeros, and accepts only specified postcodes',async()=>{
 assert.throws(()=>postalScope('Würzburg'),/INVALID_POSTCODE/);
 assert.throws(()=>postalScope('97070',{additionalPostcodes:['97072']}),/EXPANSION_NOT_CONFIRMED/);
 for(const extra of [['97072','97074','97076'],['97072,97074'],[97072]])assert.throws(()=>postalScope('97070',{additionalPostcodes:extra,expansionConfirmed:true}),/INVALID_EXPANSION/);
 assert.deepEqual(postalScope('01067').allowedPostcodes,['01067']);
 const old=globalThis.fetch,queries=[];
 globalThis.fetch=async(url,options)=>({ok:true,json:async()=>{
 if(url.includes('searchText')){const q=JSON.parse(options.body);queries.push(q.textQuery);return {places:[{id:q.textQuery.includes('97072')?'nearby':'inside'}]};}
 return {addressComponents:address(url.includes('nearby')?'97072':'97070'),reviews:[{text:{text:'A useful review long enough to retain.'}}]};
 }});
 try{const baseline=await findPlacesSample('Maler','97070',{key:'test'});const out=await findPlacesSample('Maler','97070',{key:'test',additionalPostcodes:['97072'],expansionConfirmed:true,baseline});assert.equal(queries.length,2);assert.equal(out.scope.expanded,true);assert.deepEqual(out.scope.allowedPostcodes,['97070','97072']);assert.equal(out.businesses.length,2);}finally{globalThis.fetch=old;}
});
