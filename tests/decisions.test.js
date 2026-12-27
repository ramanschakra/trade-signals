import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectSample,buildDecisionView} from '../lib/sample-quality.js';
import {normalizeReport} from '../lib/radar-core.js';
import {scenario} from '../radar/scenarios.js';
import {cases,flawedCandidate} from '../evaluation/cases.js';
import {scoreOutput} from '../evaluation/score.js';
const now=Date.parse('2026-12-06T12:00:00Z');
const view=(id,options={})=>buildDecisionView(scenario(id),{now,...options});
test('enough review IDs do not turn one competitor into a general pattern',()=>{
 const quote=view('mixed').opportunities.find(o=>o.topic==='quote_clarity');
 assert.equal(quote.status,'investigate');assert.ok(quote.reasons.includes('one_business'));assert.ok(quote.reasons.includes('mixed'));
 assert.equal(view('mixed').opportunities.find(o=>o.topic==='response_time').status,'experiment');
});
test('sparse samples withhold every action; praise alone does not force a fix',()=>{
 assert.ok(view('sparse').opportunities.every(o=>o.status==='withhold'));
 assert.equal(view('positive').opportunities.length,0);
 const raw=scenario('positive');raw.opportunities=[{title:'Invented fix',action:'Change everything',topic:'workmanship',evidenceIds:['R2','R9']}];
 assert.equal(normalizeReport(raw,raw.reviews).opportunities.length,0);
});
test('normalized duplicates cannot inflate support',()=>{
 const s=view('duplicates').sample;assert.equal(s.retained,10);assert.equal(s.duplicates,2);
 const raw=scenario('duplicates');raw.opportunities[0].evidenceIds=['R1','R11'];
 const o=buildDecisionView(raw,{now}).opportunities[0];assert.equal(o.count,1);assert.equal(o.status,'withhold');
});
test('contrasting, old and untraceable evidence require investigation',()=>{
 assert.equal(view('conflicting').opportunities[0].status,'investigate');
 assert.ok(view('old').opportunities.every(o=>o.status==='investigate'));
 assert.ok(view('unknown').opportunities.every(o=>o.status==='investigate'));
 assert.ok(view('unknown').sample.warnings.includes('missing_dates'));
});
test('source exclusion changes the decision and does not renumber evidence',()=>{
 const before=view('mixed').opportunities[0];assert.equal(before.status,'experiment');
 const after=view('mixed',{excludedIds:['R1','R4']});
 assert.equal(after.opportunities[0].status,'withhold');assert.equal(after.opportunities[0].count,1);
 assert.equal(after.sample.reviews[0].id,'R2');assert.equal(after.filtered,true);
 const zero=view('mixed',{excludedIds:['R1','R4','R7']}).opportunities[0];
 assert.equal(zero.count,0);assert.equal(zero.reasons.includes('one_business'),false);
});
test('own-business view excludes other businesses before assessing eligibility',()=>{
 const own=view('mixed',{perspective:'own',business:'A'});
 assert.ok(own.sample.reviews.every(r=>r.businessId==='A'));assert.equal(own.sample.retained,5);
 assert.equal(own.opportunities[0].status,'experiment');assert.equal(own.opportunities[1].status,'investigate');
 assert.ok(own.opportunities[1].reasons.includes('contrast_filtered'));
 assert.ok(own.opportunities.every(o=>o.counterEvidenceIds.length===0));
});
test('malformed dates and duplicate source IDs do not fabricate provenance',()=>{
 const s=inspectSample([{id:'R1',text:'Good work',publishedAt:'not-a-date'},{id:'R1',text:'Another review'},{id:'R2',text:'Clear quote',publishedAt:'2099-01-01'}],{now});
 assert.equal(s.invalid,1);assert.equal(s.unknownDates,2);assert.equal(s.missingBusiness,2);
});
test('normalizer separates contrary references and disallows unrelated quote cross-sell',()=>{
 const raw=scenario('mixed');raw.complaints[0].counterEvidenceIds=['R1','R10','FAKE'];raw.opportunities[0].feature='quotes';
 const out=normalizeReport(raw,raw.reviews);assert.deepEqual(out.complaints[0].counterEvidenceIds,['R10']);assert.equal(out.opportunities[0].feature,null);
 assert.equal(out.opportunities[1].feature,'quotes');
});
test('semantic-labelled evaluation catches a valid ID used with reversed meaning',()=>{
 const c=cases.find(c=>c.id==='negation-is-not-criticism'),score=scoreOutput(flawedCandidate,c);
 assert.equal(score.invalidEvidenceIds,0);assert.equal(score.evidencePrecision,0);assert.equal(score.inappropriateActions,1);assert.equal(score.pass,false);
});
test('evaluation catches missed contrasting evidence rather than rewarding a one-sided answer',()=>{
 const c=cases.find(c=>c.id==='mixed-experiences');
 const out={complaints:[{topic:'quote_clarity',evidenceIds:['R1','R2']}],praise:[],opportunities:[]};
 assert.equal(scoreOutput(out,c).contrastRecall,0);assert.equal(scoreOutput(out,c).pass,false);
 out.complaints[0].counterEvidenceIds=['R3'];assert.equal(scoreOutput(out,c).contrastRecall,1);assert.equal(scoreOutput(out,c).releaseReady,false);
});

test('partial evidence retains original counts so the UI can suppress stale narrative',()=>{
 const s=view('sparse');
 assert.equal(s.complaints[0].originalCount,3);assert.equal(s.complaints[0].count,1);
});

test('geographical scope is explicit in the shared report/export description',async()=>{
 const {scopeLines}=await import('../lib/search-scope.js');
 const expanded=scenario('expanded'),lines=scopeLines(expanded.meta.searchScope).join(' ');
 assert.match(lines,/Requested postcode: 97070/);assert.match(lines,/Expanded search/);assert.match(lines,/97072/);assert.match(lines,/Reviewer residence and job locations are unknown/);
 assert.match(scopeLines(null).join(' '),/unverified/);
 assert.equal(expanded.reviews.filter(r=>r.businessPostcode==='97070').length,2);
});

test('returning to the original postcode does not reuse expanded-area findings',async()=>{
 const {originalPostcodeExample}=await import('../radar/scenarios.js');
 const original=originalPostcodeExample();assert.equal(original.reviews.length,2);
 assert.equal(original.meta.searchScope.expanded,false);assert.equal(original.meta.insufficient,true);
 assert.deepEqual(original.complaints,[]);assert.deepEqual(original.opportunities,[]);
 assert.ok(original.reviews.every(r=>r.businessPostcode==='97070'));
});
