import test from 'node:test';
import assert from 'node:assert/strict';
import {validateCandidate,validateQuote} from '../lib/contracts.js';
import {analyzeReviews,acceptVerifiedClaims,buildVerificationPrompt} from '../lib/review-verification.js';
import {buildDecisionView} from '../lib/sample-quality.js';
import {normalizeReport} from '../lib/radar-core.js';
import {scenario} from '../radar/scenarios.js';
import {pairFromReport} from './helpers/review-outputs.js';
import {generateQuote} from '../lib/quote-generation.js';
import {makeExample} from '../vorlage/example.js';
import {cases} from '../evaluation/cases.js';
import {scoreOutput} from '../evaluation/score.js';
const now=Date.parse('2026-12-27T12:00:00Z');
function input(){const report=scenario('mixed');return {report,pair:pairFromReport(report)};}
function quote(){const {jobTitle,intro,groups,outro,checklist}=makeExample('en');return {jobTitle,intro,groups,outro,checklist};}
test('claim and quote contracts reject additional summaries, missing topics and malformed lists',()=>{
 const {pair}=input();assert.doesNotThrow(()=>validateCandidate(pair.candidate));
 assert.throws(()=>validateCandidate({...pair.candidate,summary:'Guaranteed revenue'}));
 delete pair.candidate.claims[0].topic;assert.throws(()=>validateCandidate(pair.candidate));
 assert.throws(()=>validateQuote({...quote(),groups:'not an array'}));
 assert.throws(()=>validateQuote({...quote(),price:100}));
});
test('verifier prompt includes all sources and deliberately omits proposed evidence selection',()=>{
 const {report,pair}=input(),prompt=buildVerificationPrompt(pair.candidate.claims,report.reviews);
 assert.ok(report.reviews.every(r=>prompt.includes(r.id)&&prompt.includes(r.text)));
 const data=JSON.parse(prompt.split('\nDATA:\n')[1]);
 assert.equal(data.claims[0].evidence,undefined);assert.equal(data.reviews.length,10);
});
test('a reversed interpretation with real IDs is rejected when the independent review contradicts it',()=>{
 const reviews=Array.from({length:5},(_,i)=>({id:'R'+(i+1),text:'Every included service was clearly explained in the quote. '+i,businessId:'B'+i,publishedAt:'2026-12-01'}));
 const candidate={schemaVersion:'2',claims:[{id:'C1',topic:'quote_clarity',polarity:'negative',statement:'Customers found the scope confusing.',evidence:[{reviewId:'R1',excerpt:reviews[0].text},{reviewId:'R2',excerpt:reviews[1].text}]}]};
 const audit={schemaVersion:'2',claims:[{claimId:'C1',verdict:'contradicted',rows:reviews.map(r=>({reviewId:r.id,relation:'contrasts',excerpt:r.text}))}]};
 const out=acceptVerifiedClaims(candidate,audit,reviews);
 assert.equal(out.complaints.length,0);assert.equal(out.opportunities.length,0);assert.equal(out.verification.rejectedClaims,1);
 assert.doesNotMatch(out.summary,/confusing|revenue/);
});
test('invented excerpts reject claims; missing or duplicate audit rows fail the whole audit closed',()=>{
 const {report,pair}=input();pair.candidate.claims[0].evidence[0].excerpt='This exact passage is not in the review.';
 assert.equal(acceptVerifiedClaims(pair.candidate,pair.audit,report.reviews).verification.rejectedClaims,1);
 const fresh=input();fresh.pair.audit.claims[0].rows.pop();assert.throws(()=>acceptVerifiedClaims(fresh.pair.candidate,fresh.pair.audit,fresh.report.reviews));
 const repeated=input();repeated.pair.audit.claims[0].rows[1]=repeated.pair.audit.claims[0].rows[0];assert.throws(()=>acceptVerifiedClaims(repeated.pair.candidate,repeated.pair.audit,repeated.report.reviews));
});
test('independent audit discovers opposing evidence that the proposer never supplied',()=>{
 const {report,pair}=input();assert.equal(pair.candidate.claims[1].evidence.some(e=>e.reviewId==='R6'),false);
 const out=acceptVerifiedClaims(pair.candidate,pair.audit,report.reviews);
 assert.deepEqual(out.complaints[1].counterEvidenceIds,['R6']);
 assert.equal(out.opportunities[1].topic,'quote_clarity');
 assert.equal(out.summary.includes('doubles'),false);
});
test('unreviewed legacy output cannot qualify for an experiment',()=>{
 const {report}=input(),raw=normalizeReport(report,report.reviews);const view=buildDecisionView({...raw,reviews:report.reviews,meta:{demo:false}},{now});
 assert.ok(view.opportunities.every(o=>o.status==='withhold'&&o.reasons.includes('unverified')));
});
test('reviewer uncertainty prevents an experiment even with enough supporting references',()=>{
 const {report,pair}=input();pair.audit.claims[0].rows.find(r=>r.reviewId==='R10').relation='uncertain';pair.audit.claims[0].rows.find(r=>r.reviewId==='R10').excerpt=report.reviews.find(r=>r.id==='R10').text;
 const out=acceptVerifiedClaims(pair.candidate,pair.audit,report.reviews);
 assert.equal(buildDecisionView({...out,reviews:report.reviews,meta:{demo:false}},{now}).opportunities[0].status,'investigate');
});
test('removing opposing sources does not upgrade the original action',()=>{
 const before=buildDecisionView(scenario('mixed'),{now}),after=buildDecisionView(scenario('mixed'),{now,excludedIds:['R6']});
 assert.equal(before.opportunities[1].status,'investigate');assert.equal(after.opportunities[1].status,'investigate');
 assert.deepEqual(after.opportunities[1].filteredCounterEvidenceIds,['R6']);assert.ok(after.opportunities[1].reasons.includes('contrast_filtered'));
});
test('mostly old support or a concentrated sample cannot silently qualify for an experiment',()=>{
 const old=scenario('mixed');for(const r of old.reviews)r.publishedAt='2020-01-01';old.reviews[0].publishedAt='2026-12-01';
 assert.equal(buildDecisionView(old,{now}).opportunities[0].status,'investigate');
 const concentrated=scenario('mixed');for(const r of concentrated.reviews)if(r.id!=='R4')r.businessId='A';
 const v=buildDecisionView(concentrated,{now});assert.equal(v.opportunities[0].businessCount,2);assert.equal(v.opportunities[0].status,'investigate');
});
test('pipeline uses two distinct bounded calls and never publishes raw candidate prose',async()=>{
 const {report,pair}=input(),purposes=[];
 const out=await analyzeReviews({trade:'Painter',place:'Example',reviews:report.reviews,generate:async(prompt,{purpose})=>{purposes.push(purpose);return purpose==='claims'?pair.candidate:pair.audit;}});
 assert.deepEqual(purposes,['claims','verification']);assert.equal(out.verification.state,'ai-reviewed');
 assert.notEqual(out.complaints[0].what,pair.candidate.claims[0].statement);
});
test('quote repair is limited to one retry and rejects currency, legal assertions and guarantees',async()=>{
 let calls=0;const good=await generateQuote({trade:'Painter',lang:'en'},{generate:async()=>++calls===1?{groups:'bad'}:quote()});
 assert.equal(calls,2);assert.equal(good.groups.length,3);
 calls=0;await assert.rejects(generateQuote({trade:'Painter',lang:'en'},{generate:async()=>{calls++;return {groups:'bad'};}}));assert.equal(calls,2);
 for(const intro of ['Guaranteed results.','The price is 100 EUR.','Advice under § 19 UStG.'])assert.throws(()=>validateQuote({...quote(),intro}));
});
test('evaluator rejects an unsupported summary even when source/topic assignments are correct',()=>{
 const c=cases.find(c=>c.id==='clear-quote-friction');
 const candidate={schemaVersion:'2',claims:[{id:'C1',topic:'quote_clarity',polarity:'negative',statement:'Two reviews describe unclear quote scope.',evidence:c.reviews.slice(0,2).map(r=>({reviewId:r.id,excerpt:r.text}))}]};
 const audit={schemaVersion:'2',claims:[{claimId:'C1',verdict:'supported',rows:c.reviews.map((r,i)=>({reviewId:r.id,relation:i<2?'supports':'irrelevant',excerpt:i<2?r.text:''}))}]};
 const out=acceptVerifiedClaims(candidate,audit,c.reviews);
 assert.equal(scoreOutput(out,c).pass,true);assert.equal(scoreOutput(out,c).releaseReady,false);
 out.summary='This doubles revenue across Germany.';assert.equal(scoreOutput(out,c).pass,false);
});

test('live generation receives source-bound schemas and exact audit row counts',async()=>{
 const {report,pair}=input();let calls=0;
 await analyzeReviews({trade:'Painter',place:'Example',reviews:report.reviews,generate:async(prompt,{purpose,schema})=>{
 calls++;
 if(purpose==='claims'){assert.deepEqual(schema.properties.claims.items.properties.evidence.items.properties.reviewId.enum,report.reviews.map(r=>r.id));return pair.candidate;}
 const claims=schema.properties.claims;assert.equal(claims.minItems,pair.candidate.claims.length);assert.equal(claims.maxItems,pair.candidate.claims.length);
 assert.equal(claims.items.properties.rows.minItems,report.reviews.length);assert.equal(claims.items.properties.rows.maxItems,report.reviews.length);
 assert.equal(claims.items.properties.rows.items.properties.excerpt.maxLength,120);return pair.audit;
 }});assert.equal(calls,2);
});
test('schema failures identify the validation stage and path without returning review text',async()=>{
 const {report}=input();await assert.rejects(analyzeReviews({trade:'Painter',place:'Example',reviews:report.reviews,generate:async()=>({schemaVersion:'2',claims:'bad'})}),error=>error.message==='INVALID_AI_OUTPUT'&&error.stage==='claims'&&error.validationPath==='$.claims');
});
