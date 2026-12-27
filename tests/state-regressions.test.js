import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {originalPostcodeExample,localizeReport} from '../radar/scenarios.js';
import {legalNotes} from '../lib/quote-notes.js';
import {signSample,readSample} from '../lib/search-snapshot.js';
import {findPlacesSample} from '../lib/places.js';
import {generateRadar} from '../lib/radar-ai.js';

test('changing language preserves the cleared original-area report',()=>{
 let report=originalPostcodeExample();
 for(const lang of ['de','en','de']){report=localizeReport(report,lang);assert.equal(report.meta.insufficient,true);assert.equal(report.reviews.length,2);assert.deepEqual(report.complaints,[]);assert.deepEqual(report.opportunities,[]);}
});
test('sample tokens bind content, trade, postcode and expiry',()=>{
 const sample={scope:{requestedPostcode:'01067',expanded:false},businesses:[]};
 const token=signSample('Maler',sample,{key:'test-key',now:1000});
 assert.deepEqual(readSample(token,'Maler','01067',{key:'test-key',now:2000}),sample);
 for(const [t,trade,postcode,key,now]of [[token+'x','Maler','01067','test-key',2000],[token,'Dachdecker','01067','test-key',2000],[token,'Maler','97070','test-key',2000],[token,'Maler','01067','other-key',2000],[token,'Maler','01067','test-key',1000000]])assert.throws(()=>readSample(t,trade,postcode,{key,now}),/INVALID_SEARCH_SNAPSHOT/);
});
test('expansion preserves every original review without requerying its postcode',async()=>{
 const old=globalThis.fetch,queries=[];
 const baseline={retrievedAt:'2026-12-27T12:00:00Z',scope:{requestedPostcode:'97070',expanded:false},businesses:Array.from({length:6},(_,i)=>({id:'original'+i,postcode:'97070',reviews:[{id:'review'+i,text:'Original source text '+i}]}))};
 globalThis.fetch=async(url,options)=>({ok:true,json:async()=>{
 if(url.includes('searchText')){queries.push(JSON.parse(options.body));return {places:[{id:'extra'}]};}
 return {addressComponents:[{types:['postal_code'],longText:'97072'},{types:['country'],shortText:'DE'}],reviews:[{text:{text:'An additional eligible review.'}}]};
 }});
 try{const out=await findPlacesSample('Maler','97070',{key:'fake',baseline,additionalPostcodes:['97072'],expansionConfirmed:true});assert.deepEqual(out.businesses.slice(0,6),baseline.businesses);assert.equal(out.businesses.length,7);assert.equal(out.scope.originalSamplePreserved,true);assert.equal(queries.length,1);assert.match(queries[0].textQuery,/97072/);assert.equal(out.reviewCount,7);}
 finally{globalThis.fetch=old;}
});
test('an already expired deadline prevents paid provider requests',async()=>{
 const old=globalThis.fetch;let calls=0;globalThis.fetch=async()=>{calls++;};
 const c=new AbortController();c.abort(Error('OVERALL_DEADLINE'));
 try{await assert.rejects(generateRadar('test',{signal:c.signal}),/OVERALL_DEADLINE/);assert.equal(calls,0);await assert.rejects(findPlacesSample('Maler','97070',{key:'fake',signal:c.signal}),/OVERALL_DEADLINE/);assert.equal(calls,0);}
 finally{globalThis.fetch=old;}
});

// Run the actual inline quote renderer and event handlers in a minimal DOM.
// This compares the preview to the actual Word document formatter after edits.
test('quote edits keep preview, Word formatter and fixed notes consistent',async()=>{
 const html=readFileSync(new URL('../vorlage/index.html',import.meta.url),'utf8');
 const source=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
 const nodes=new Map();
 const node=id=>{if(!nodes.has(id))nodes.set(id,{value:'',hidden:true,innerHTML:'',textContent:'',dataset:{},addEventListener(event,fn){this[event]=fn;},setAttribute(){},scrollIntoView(){}});return nodes.get(id);};
 const document={getElementById:node,querySelectorAll:()=>[],documentElement:{},title:''};
 // The dependency is already tested separately; inject it without fetching modules.
 const script=source.replace("const quoteNotesReady=import('/lib/quote-notes.js').then(m=>{quoteNotes=m.legalNotes;});",'const quoteNotesReady=Promise.resolve();quoteNotes=injectedNotes;');
 const context=vm.createContext({track(){},document,location:{search:'?lang=en'},localStorage:{getItem(){},setItem(){}},navigator:{sendBeacon(){}},Blob,URL,URLSearchParams,AbortSignal,setTimeout,fetch:async()=>({json:async()=>({liveEnabled:false})}),injectedNotes:legalNotes});
 context.window=context;vm.runInContext(readFileSync(new URL('../track.js',import.meta.url),'utf8'),context);
 vm.runInContext(script,context);
 node('smallBiz').value='';node('customer').value='privat';
 vm.runInContext("DATA={jobTitle:'Test',intro:'Intro',groups:[],outro:'Thanks',checklist:[],notes:[]};DATA_LANG='en';render(true);",context);
 assert.match(node('out').innerHTML,/plus 19% VAT/);
 node('smallBiz').value='1';node('smallBiz').input();
 assert.doesNotMatch(node('out').innerHTML,/plus 19% VAT/);assert.match(node('out').innerHTML,/No VAT is charged/);
 const exported=vm.runInContext('wordHTML()',context);
 assert.doesNotMatch(exported,/plus 19% VAT/);assert.match(exported,/No VAT is charged/);
 node('firm').value='Example Company';node('firm').input();assert.match(node('out').innerHTML,/Example Company/);
 node('smallBiz').value='';node('smallBiz').input();assert.doesNotMatch(node('out').innerHTML,/No VAT is charged/);
 node('customer').value='gewerbe';node('customer').input();assert.match(node('out').innerHTML,/§ 13b/);assert.doesNotMatch(node('out').innerHTML,/§ 35a/);
});

test('decision filters and selection state survive a language remount',async()=>{
 const {mountDecision}=await import('../radar/decision-ui.js');
 const {scenario}=await import('../radar/scenarios.js');
 const elements=new Map();
 const root={hidden:false,innerHTML:'',querySelector(id){if(!elements.has(id))elements.set(id,{textContent:'',open:false,addEventListener(event,fn){this[event]=fn;}});return elements.get(id);},querySelectorAll(){return [];}};
 const state={excludedIds:['R1','R4'],business:'',perspective:'competitors',selected:null,usefulness:'yes'};
 mountDecision(root,scenario('mixed'),{lang:'en',state});
 assert.match(root.innerHTML,/Action withheld/);
 mountDecision(root,scenario('mixed','de'),{lang:'de',state});
 assert.deepEqual(state.excludedIds,['R1','R4']);assert.equal(state.usefulness,'yes');assert.match(root.innerHTML,/Maßnahme zurückgehalten/);
 // The actual filter event changes the same persisted state object.
 root.querySelector('#sample-business').change({target:{value:'A'}});
 assert.equal(state.business,'A');
 mountDecision(root,scenario('mixed'),{lang:'en',state});
 assert.equal(state.business,'A');assert.match(root.innerHTML,/value="A" selected/);
});
