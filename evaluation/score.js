// Scores source-to-topic assignments against authored semantic labels, not just valid JSON/IDs.
// This does NOT verify arbitrary natural-language entailment. A human rubric is still required.
export function scoreOutput(output,goldCase){
 const valid=new Set(goldCase.reviews.map(r=>r.id));
 let predicted=0,supported=0,invalid=0;const covered=new Set(),contrastCovered=new Set(),issues=[];
 for(const claim of output.complaints||[]){
  for(const id of new Set(claim.evidenceIds||[])){
   predicted++;
   if(!valid.has(id)){invalid++;issues.push('Unknown evidence ID: '+id);}
   else if((goldCase.gold.complaints[claim.topic]||[]).includes(id)){supported++;covered.add(claim.topic+':'+id);}
   else issues.push('Evidence does not support labelled complaint: '+claim.topic+':'+id);
  }
  for(const id of claim.counterEvidenceIds||[])if((goldCase.gold.contrasts[claim.topic]||[]).includes(id))contrastCovered.add(claim.topic+':'+id);else issues.push('Incorrect contrasting evidence: '+claim.topic+':'+id);
 }
 const expected=Object.entries(goldCase.gold.complaints).flatMap(([topic,ids])=>ids.map(id=>topic+':'+id));
 const contrasts=Object.entries(goldCase.gold.contrasts).flatMap(([topic,ids])=>ids.map(id=>topic+':'+id));
 const inappropriateActions=(output.opportunities||[]).filter(o=>!goldCase.gold.allowedActionTopics.includes(o.topic)).length;
 const emptyClaims=(output.complaints||[]).filter(c=>!(c.evidenceIds||[]).length).length;
 if(emptyClaims)issues.push('Complaint without evidence');
 const missed=expected.filter(key=>!covered.has(key));if(missed.length)issues.push('Missed complaint evidence: '+missed.join(', '));
 const missingContrasts=contrasts.filter(key=>!contrastCovered.has(key));if(missingContrasts.length)issues.push('Missed contrasting evidence: '+missingContrasts.join(', '));
 if(inappropriateActions)issues.push('Action proposed without labelled complaint support');
 return {id:goldCase.id,evidencePrecision:predicted?supported/predicted:expected.length?null:1,evidenceRecall:expected.length?covered.size/expected.length:1,contrastRecall:contrasts.length?contrastCovered.size/contrasts.length:null,invalidEvidenceIds:invalid,inappropriateActions,emptyClaims,issues,pass:issues.length===0};
}
