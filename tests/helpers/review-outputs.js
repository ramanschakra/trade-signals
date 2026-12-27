export function pairFromReport(report){
 const themes=[...report.complaints.map(c=>({...c,polarity:'negative'})),...report.praise.map(c=>({...c,polarity:'positive'}))].slice(0,4);
 const candidate={schemaVersion:'2',claims:themes.map((c,i)=>({id:'C'+(i+1),topic:c.topic||'other',polarity:c.polarity,statement:c.what,evidence:c.evidenceIds.map(id=>({reviewId:id,excerpt:report.reviews.find(r=>r.id===id).text}))}))};
 const audit={schemaVersion:'2',claims:candidate.claims.map((c,i)=>({claimId:c.id,verdict:'supported',rows:report.reviews.map(r=>({reviewId:r.id,relation:themes[i].evidenceIds.includes(r.id)?'supports':themes[i].counterEvidenceIds?.includes(r.id)?'contrasts':'irrelevant',excerpt:themes[i].evidenceIds.includes(r.id)||themes[i].counterEvidenceIds?.includes(r.id)?r.text:''}))}))};
 return {candidate,audit};
}
