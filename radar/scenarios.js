import {example} from './example.js';
import {exampleEn} from './example-en.js';
export const scenarioIds=['mixed','sparse','concentrated','conflicting','old','positive','duplicates','unknown'];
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
 report.meta.reviews=report.reviews.length;
 report.meta.businesses=new Set(report.reviews.map(r=>r.businessId).filter(Boolean)).size||null;
 return report;
}
