// Transparent screening rules, NOT statistical confidence or semantic AI verification.
export const RULES={minimumReviews:5,minimumSupportingReviews:2,dominantBusinessShare:0.6,oldAfterDays:365,minimumRecentSupportingReviews:2,maximumOldSupportShare:0.5};
const textKey=text=>String(text||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const businessKey=r=>r.businessId||r.businessUrl||r.business||null;
export function inspectSample(input,{now=Date.now(),excludedIds=[],business=null}={}){
 const excluded=new Set(excludedIds),seen=new Set(),ids=new Set(),reviews=[];
 let duplicates=0,invalid=0,excludedCount=0;
 for(const source of input||[]){
  if(!source||typeof source.id!=='string'||!String(source.text||'').trim()||ids.has(source.id)){invalid++;continue;}
  ids.add(source.id);
  if(excluded.has(source.id)||(business&&businessKey(source)!==business)){excludedCount++;continue;}
  const key=textKey(source.text);if(key.length<3){invalid++;continue;}if(seen.has(key)){duplicates++;continue;}seen.add(key);
  reviews.push(source);
 }
 const groups=new Map();let missingBusiness=0,unknownDates=0,old=0;
 const dates=[];
 for(const r of reviews){
  const key=businessKey(r);
  if(key){const g=groups.get(key)||{id:key,name:r.business||key,count:0};g.count++;groups.set(key,g);}else missingBusiness++;
  const time=Date.parse(r.publishedAt||'');
  if(!Number.isFinite(time)||time>now){unknownDates++;continue;}
  dates.push(time);if(now-time>RULES.oldAfterDays*86400000)old++;
 }
 const businesses=[...groups.values()].sort((a,b)=>b.count-a.count);
 const warnings=[];
 if(reviews.length<RULES.minimumReviews)warnings.push('sparse');
 if(duplicates)warnings.push('duplicates');
 if(missingBusiness)warnings.push('missing_business');
 if(unknownDates)warnings.push('missing_dates');
 if(old)warnings.push('old_reviews');
 if(businesses.length===1)warnings.push('single_business');
 if(businesses.length>1&&businesses[0].count/reviews.length>=RULES.dominantBusinessShare)warnings.push('concentrated');
 if(invalid)warnings.push('invalid_rows');
 if(excludedCount)warnings.push('filtered');
 return {reviews,received:(input||[]).length,retained:reviews.length,duplicates,invalid,excludedCount,businesses,missingBusiness,unknownDates,old,dateFrom:dates.length?new Date(Math.min(...dates)).toISOString():null,dateTo:dates.length?new Date(Math.max(...dates)).toISOString():null,warnings};
}
export function assessFinding(finding,sample){
 const active=new Map(sample.reviews.map(r=>[r.id,r]));
 const evidenceIds=[...new Set(finding.evidenceIds||[])].filter(id=>active.has(id));
 const counterEvidenceIds=[...new Set(finding.counterEvidenceIds||[])].filter(id=>active.has(id)&&!evidenceIds.includes(id));
 const supporting=evidenceIds.map(id=>active.get(id));
 const businesses=[...new Set(supporting.map(businessKey).filter(Boolean))];
 return {...finding,evidenceIds,counterEvidenceIds,originalCount:new Set(finding.evidenceIds||[]).size,count:evidenceIds.length,businessCount:businesses.length,missingBusiness:supporting.some(r=>!businessKey(r)),allOld:supporting.length>0&&supporting.every(r=>{const time=Date.parse(r.publishedAt||'');return Number.isFinite(time)&&sampleNow(sample)-time>RULES.oldAfterDays*86400000;})};
}
// Caller supplies the same clock to every rule so tests and archived fixtures are reproducible.
function sampleNow(sample){return sample.now??Date.now();}
export function buildDecisionView(report,{now=Date.now(),excludedIds=[],business=null,perspective='competitors'}={}){
 const sample={...inspectSample(report.reviews,{now,excludedIds,business}),now};
 const complaints=(report.complaints||[]).map(t=>assessFinding(t,sample)).filter(t=>t.count);
 const praise=(report.praise||[]).map(t=>assessFinding(t,sample)).filter(t=>t.count);
 const opportunities=(report.opportunities||[]).map(o=>{
  const finding=assessFinding(o,sample);
  const related=complaints.find(t=>t.topic===o.topic&&t.evidenceIds.some(id=>finding.evidenceIds.includes(id)))||complaints.find(t=>t.evidenceIds.some(id=>finding.evidenceIds.includes(id)));
  const reasons=[];
  const reviewed=report.verification?.state==='ai-reviewed'&&o.verification==='ai-reviewed';
  if(!report.meta?.demo&&!reviewed)reasons.push('unverified');
  if(sample.retained<RULES.minimumReviews)reasons.push('sparse');
  if(finding.count<RULES.minimumSupportingReviews)reasons.push('single_reference');
  if(!related)reasons.push('no_complaint');
  // Pooled competitor patterns must never be treated as a diagnosis of the user's business.
  if(perspective==='competitors'&&finding.businessCount===1)reasons.push('one_business');
  if(finding.missingBusiness)reasons.push('missing_business');
  const counterEvidenceIds=[...new Set([...finding.counterEvidenceIds,...(related?.counterEvidenceIds||[])])].filter(id=>!finding.evidenceIds.includes(id));
  if(counterEvidenceIds.length)reasons.push('mixed');
  const fullRelated=(report.complaints||[]).find(t=>(t.claimId&&t.claimId===o.claimId)||t.topic===o.topic&&t.evidenceIds?.some(id=>(o.evidenceIds||[]).includes(id)));
  const originalCounters=[...new Set([...(o.counterEvidenceIds||[]),...(fullRelated?.counterEvidenceIds||[])])];
  const filteredCounterEvidenceIds=originalCounters.filter(id=>!sample.reviews.some(r=>r.id===id));
  if(filteredCounterEvidenceIds.length)reasons.push('contrast_filtered');
  const uncertainEvidenceIds=[...new Set([...(o.uncertainEvidenceIds||[]),...(fullRelated?.uncertainEvidenceIds||[])])];
  if(uncertainEvidenceIds.length)reasons.push('uncertain');
  const supporting=sample.reviews.filter(r=>finding.evidenceIds.includes(r.id));
  const oldSupport=supporting.filter(r=>{const time=Date.parse(r.publishedAt||'');return Number.isFinite(time)&&now-time>RULES.oldAfterDays*86400000;}).length;
  const recentSupport=supporting.filter(r=>{const time=Date.parse(r.publishedAt||'');return Number.isFinite(time)&&time<=now&&now-time<=RULES.oldAfterDays*86400000;}).length;
  if(supporting.length&&(recentSupport<RULES.minimumRecentSupportingReviews||oldSupport/supporting.length>=RULES.maximumOldSupportShare))reasons.push('recency');
  if(perspective==='competitors'&&sample.warnings.includes('concentrated'))reasons.push('concentrated');
  const evidenceUnknownDates=finding.evidenceIds.some(id=>{const d=Date.parse(sample.reviews.find(r=>r.id===id)?.publishedAt||'');return !Number.isFinite(d)||d>now;});
  if(evidenceUnknownDates)reasons.push('missing_dates');
  const withheld=reasons.some(r=>['sparse','single_reference','no_complaint','unverified'].includes(r));
  return {...finding,counterEvidenceIds,filteredCounterEvidenceIds,uncertainEvidenceIds,recentSupport,oldSupport,reasons,status:withheld?'withhold':reasons.length?'investigate':'experiment',topic:related?.topic||o.topic||'other',quoteEligible:related?.topic==='quote_clarity'&&o.feature==='quotes'};
 });
 return {sample,complaints,praise,opportunities,perspective,filtered:Boolean(business||excludedIds.length)};
}
