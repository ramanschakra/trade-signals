import {safeSummary,findingCopy} from '../lib/review-verification.js';
// Gold source/topic labels complement (but do not replace) independent human entailment review.
export function scoreOutput(output,goldCase){
 const issues=[],valid=new Set(goldCase.reviews.map(r=>r.id));
 let predicted=0,supported=0,invalid=0;const covered=new Set(),contrastCovered=new Set();
 if(!output||!Array.isArray(output.complaints)||!Array.isArray(output.praise)||!Array.isArray(output.opportunities))return {id:goldCase.id,pass:false,releaseReady:false,humanReviewRequired:true,issues:['Malformed report contract']};
 const language=goldCase.language||'en';
 if(output.verification?.state!=='ai-reviewed'&&!(output.verification?.state==='no-claims'&&!output.complaints.length&&!output.praise.length&&!output.opportunities.length))issues.push('Report lacks a completed evidence review');
 if(output.summary!==safeSummary(output.complaints,output.praise,language))issues.push('Summary is not the constrained summary of accepted findings');
 for(const claim of output.complaints){
  const expectedCopy=findingCopy(claim.topic,'negative',(claim.evidenceIds||[]).length,language);
  if(claim.what!==expectedCopy.what||claim.theme!==expectedCopy.theme)issues.push('Finding prose differs from the constrained report contract');
  for(const id of new Set(claim.evidenceIds||[])){
   predicted++;
   if(!valid.has(id)){invalid++;issues.push('Unknown evidence ID: '+id);}
   else if((goldCase.gold.complaints[claim.topic]||[]).includes(id)){supported++;covered.add(claim.topic+':'+id);}
   else issues.push('Evidence does not support labelled complaint: '+claim.topic+':'+id);
  }
  for(const id of claim.counterEvidenceIds||[])if((goldCase.gold.contrasts[claim.topic]||[]).includes(id))contrastCovered.add(claim.topic+':'+id);else issues.push('Incorrect contrasting evidence: '+claim.topic+':'+id);
 }
 for(const claim of output.praise){
  const expectedCopy=findingCopy(claim.topic,'positive',(claim.evidenceIds||[]).length,language);
  if(claim.what!==expectedCopy.what||claim.theme!==expectedCopy.theme)issues.push('Positive finding prose differs from the constrained report contract');
  const labels=goldCase.gold.praise?.[claim.topic];
  if(!labels)issues.push('Positive topic lacks human gold labels: '+claim.topic);
  for(const id of claim.evidenceIds||[])if(!valid.has(id)||(labels&&!labels.includes(id)))issues.push('Positive evidence does not match gold labels: '+id);
 }
 if(!output.complaints.length&&!output.praise.length&&Object.keys(goldCase.gold.praise||{}).length)issues.push('No findings from a labelled positive sample; human review required');
 const expected=Object.entries(goldCase.gold.complaints).flatMap(([topic,ids])=>ids.map(id=>topic+':'+id));
 const contrasts=Object.entries(goldCase.gold.contrasts).flatMap(([topic,ids])=>ids.map(id=>topic+':'+id));
 const inappropriateActions=output.opportunities.filter(o=>!goldCase.gold.allowedActionTopics.includes(o.topic)||!output.complaints.some(c=>c.topic===o.topic&&o.evidenceIds?.every(id=>c.evidenceIds.includes(id)))).length;
 const emptyClaims=output.complaints.filter(c=>!(c.evidenceIds||[]).length).length;
 if(emptyClaims)issues.push('Complaint without evidence');
 const missed=expected.filter(key=>!covered.has(key));if(missed.length)issues.push('Missed complaint evidence: '+missed.join(', '));
 const missingContrasts=contrasts.filter(key=>!contrastCovered.has(key));if(missingContrasts.length)issues.push('Missed contrasting evidence: '+missingContrasts.join(', '));
 if(inappropriateActions)issues.push('Action proposed without labelled complaint support');
 return {id:goldCase.id,evidencePrecision:predicted?supported/predicted:expected.length?null:1,evidenceRecall:expected.length?covered.size/expected.length:1,contrastRecall:contrasts.length?contrastCovered.size/contrasts.length:null,invalidEvidenceIds:invalid,inappropriateActions,emptyClaims,issues,pass:issues.length===0,releaseReady:false,humanReviewRequired:true};
}
