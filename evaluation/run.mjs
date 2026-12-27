import {readFile} from 'node:fs/promises';
import {cases,flawedCandidate} from './cases.js';
import {scoreOutput} from './score.js';
import {analyzeReviews,acceptVerifiedClaims} from '../lib/review-verification.js';
import {generateRadar} from '../lib/radar-ai.js';
const args=process.argv.slice(2),live=args.includes('--live'),at=args.indexOf('--input');
if(live&&process.env.ENABLE_EVALUATION_LIVE!=='true')throw new Error('Paid evaluation is disabled. Explicitly set ENABLE_EVALUATION_LIVE=true and configure a server-side provider key to opt in.');
const supplied=at>=0?JSON.parse(await readFile(args[at+1],'utf8')):null;
const results=[],artifacts={};
if(live||supplied){
 for(const c of cases){
  const outputs=[];
  try{
   let report;
   if(live)report=await analyzeReviews({trade:'Painter',place:'Evaluation fixture',reviews:c.reviews,language:c.language||'en',generate:async(prompt,options)=>{const value=await generateRadar(prompt,options);outputs.push({purpose:options.purpose,value});return value;}});
   else {const input=supplied[c.id];if(!input)throw new Error('MISSING_CANDIDATE');outputs.push({purpose:'claims',value:input.candidate},{purpose:'verification',value:input.audit});report=acceptVerifiedClaims(input.candidate,input.audit,c.reviews,c.language||'en');}
   artifacts[c.id]={outputs,report};results.push(scoreOutput(report,c));
  }catch(error){artifacts[c.id]={outputs};results.push({id:c.id,pass:false,releaseReady:false,humanReviewRequired:true,issues:[error.message==='MISSING_CANDIDATE'?'Missing candidate/audit output':'Pipeline rejected output or provider failed: '+error.message]});}
 }
 console.log(JSON.stringify({contractVersion:'2',mode:live?'live-two-stage-provider':'supplied-two-stage-outputs',note:'Automated source/topic and contract checks only. Human entailment review is required; passing does not authorize public live access.',automatedPassed:results.filter(r=>r.pass).length,total:results.length,releaseReady:false,results,artifacts},null,2));
 if(results.some(r=>!r.pass))process.exitCode=1;
}else{
 const negation=cases.find(c=>c.id==='negation-is-not-criticism');
 console.log(JSON.stringify({mode:'rubric-demonstration',caseCount:cases.length,note:'No live model evaluated. A deliberately wrong legacy candidate is rejected; this is a check of the evaluator, not an accuracy result.',deliberatelyFlawedResult:scoreOutput(flawedCandidate,negation)},null,2));
}
