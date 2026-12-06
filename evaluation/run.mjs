import {readFile} from 'node:fs/promises';
import {cases,flawedCandidate} from './cases.js';
import {scoreOutput} from './score.js';
import {buildPrompt} from '../lib/radar-core.js';
import {generateRadar} from '../lib/radar-ai.js';
const args=process.argv.slice(2),live=args.includes('--live'),at=args.indexOf('--input');
if(live&&process.env.ENABLE_EVALUATION_LIVE!=='true')throw new Error('Paid evaluation is disabled. Explicitly set ENABLE_EVALUATION_LIVE=true and configure a server-side provider key to opt in.');
const supplied=at>=0?JSON.parse(await readFile(args[at+1],'utf8')):null;
const results=[],candidates={};
if(live||supplied){
 for(const c of cases){
  const output=live?await generateRadar(buildPrompt('Painter','Evaluation fixture',c.reviews,c.language||'en')):supplied[c.id];
  if(!output){results.push({id:c.id,pass:false,issues:['Missing candidate output']});continue;}
  candidates[c.id]=output;results.push(scoreOutput(output,c));
 }
 console.log(JSON.stringify({mode:live?'live-provider':'supplied-outputs',note:'Automated source-topic scoring only. Human claim-level review is still required.',passed:results.filter(r=>r.pass).length,total:results.length,results,candidates},null,2));
 if(results.some(r=>!r.pass))process.exitCode=1;
}else{
 const negation=cases.find(c=>c.id==='negation-is-not-criticism');
 console.log(JSON.stringify({mode:'rubric-demonstration',caseCount:cases.length,note:'No live model was evaluated. This deliberately wrong candidate uses a valid review ID but reverses its meaning.',deliberatelyFlawedResult:scoreOutput(flawedCandidate,negation)},null,2));
}
