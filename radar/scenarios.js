import {example} from './example.js';
import {exampleEn} from './example-en.js';
export const scenarioIds=['mixed','sparse','concentrated','conflicting','old','positive','duplicates','unknown','expanded'];
export function scenario(id='mixed',language='en'){
 const report=structuredClone(language==='en'?exampleEn:example);
 report.meta.scenario=id;
 if(id==='sparse')report.reviews=report.reviews.filter(r=>['R1','R3'].includes(r.id));
 if(id==='concentrated')for(const r of report.reviews){r.businessId='A';r.business='Example business A';}
 if(id==='conflicting'){
  report.complaints[0].counterEvidenceIds=['R10'];report.opportunities[0].counterEvidenceIds=['R10'];
 }
 if(id==='old')for(const r of report.reviews)r.publishedAt='2020-04-15T12:00:00Z';
 if(id==='positive'){
  report.reviews=report.reviews.filter(r=>['R2','R5','R6','R9','R10'].includes(r.id));
  report.complaints=[];report.opportunities=[];
  report.summary=language==='en'?'These fictional reviews describe positive experiences. They do not establish a problem that needs fixing.':'Diese erfundenen Bewertungen beschreiben positive Erfahrungen. Sie belegen kein Problem, das behoben werden muss.';
 }
 if(id==='duplicates')report.reviews.push({...report.reviews[0],id:'R11',text:report.reviews[0].text.toUpperCase()+' !!'},{...report.reviews[2],id:'R12'});
 if(id==='unknown')for(const r of report.reviews){delete r.businessId;delete r.business;delete r.publishedAt;}
 const expanded=id==='expanded';
 for(const row of report.reviews){row.businessPostcode=expanded?(row.businessId==='A'?'97070':row.businessId==='B'?'97072':'97074'):'97070';}
 if(expanded){for(const row of report.reviews)if(!['R1','R3'].includes(row.id)){row.businessPostcode=row.businessId==='B'?'97072':'97074';if(row.businessId==='A'){row.businessId='D';row.business='Example business D';}}}
 const postcodes=expanded?['97070','97072','97074']:['97070'];
 report.meta.searchScope={match:'business-postal-address',country:'DE',requestedPostcode:'97070',allowedPostcodes:postcodes,expanded,excludedOutside:0,excludedUnverified:0,includedLocations:postcodes.map(postcode=>{const rows=report.reviews.filter(r=>r.businessPostcode===postcode);return {postcode,businesses:new Set(rows.map(r=>r.businessId)).size,reviews:rows.length};})};
 report.meta.reviews=report.reviews.length;
 report.meta.businesses=new Set(report.reviews.map(r=>r.businessId).filter(Boolean)).size||null;
 return report;
}

// Returning to the original area is a new, insufficient sample, not a filter
// over the expanded report's findings or opposing references.
export function originalPostcodeExample(language='en'){
 const report=scenario('sparse',language);
 report.summary='';report.complaints=[];report.praise=[];report.opportunities=[];
 report.meta.insufficient=true;report.verification={state:'insufficient-sample'};
 return report;
}

export function localizeReport(report,language){
 if(!report.meta.demo)return report; // Source and live generated prose keep their original language.
 return report.meta.insufficient?originalPostcodeExample(language):scenario(report.meta.scenario||'mixed',language);
}
