export const FEATURES = {
  quotes: { title: 'Angebote klar strukturieren', text: 'Leistungen und Positionen übersichtlich zusammenstellen.' },
  planning: { title: 'Aufträge und Einsätze planen', text: 'Baustellen und Mitarbeiter in der Plantafel organisieren.' },
  documentation: { title: 'Projektinformationen zusammenhalten', text: 'Notizen, Fotos und Dokumente in der Projektmappe bündeln.' },
  invoices: { title: 'Vom Angebot zur Rechnung', text: 'Rechnungen aus vorhandenen Auftragsinformationen erstellen.' }
};
export function clean(value, max=300) { return typeof value === 'string' ? value.trim().slice(0,max) : ''; }
export function parseReviews(text) {
  return [...new Set(clean(text,18000).split(/\n+/).map(x=>x.trim()).filter(x=>x.length>=15))]
    .slice(0,35).map((text,i)=>({id:`R${i+1}`,text:text.slice(0,900)}));
}
export function normalizeReport(raw,reviews) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !clean(raw.summary,700)) throw new Error('INVALID_AI_OUTPUT');
  const valid=new Set(reviews.map(r=>r.id));
  const topics=new Set(['response_time','quote_clarity','workmanship','scheduling','invoicing','other']);
  const counterIds=(t,ids)=>[...new Set((Array.isArray(t.counterEvidenceIds)?t.counterEvidenceIds:[]).filter(id=>valid.has(id)&&!ids.includes(id)))];
  const themes=list=>Array.isArray(list)?list.slice(0,5).flatMap(t=>{
    if(!t || typeof t!=='object')return [];
    const ids=[...new Set((Array.isArray(t.evidenceIds)?t.evidenceIds:[]).filter(id=>valid.has(id)))];
    const theme=clean(t.theme,90),what=clean(t.what,400);
    return ids.length&&theme&&what?[{theme,what,evidenceIds:ids,count:ids.length,topic:topics.has(t.topic)?t.topic:'other',counterEvidenceIds:counterIds(t,ids)}]:[];
  }).sort((a,b)=>b.count-a.count):[];
  const complaints=themes(raw.complaints),praise=themes(raw.praise);
  if(!complaints.length&&!praise.length)throw new Error('NO_SUPPORTED_THEMES');
  const opportunities=Array.isArray(raw.opportunities)?raw.opportunities.slice(0,3).flatMap(o=>{
    if(!o||typeof o!=='object')return [];
    const evidenceIds=[...new Set((Array.isArray(o.evidenceIds)?o.evidenceIds:[]).filter(id=>valid.has(id)))];
    const title=clean(o.title,100),action=clean(o.action,500);
    const related=complaints.find(t=>(!o.topic||t.topic===o.topic)&&t.evidenceIds.some(id=>evidenceIds.includes(id)));
    if(!related)return [];
    const supportedIds=evidenceIds.filter(id=>related.evidenceIds.includes(id));
    return title&&action&&supportedIds.length?[{title,action,evidenceIds:supportedIds,topic:related.topic,counterEvidenceIds:[...new Set([...counterIds(o,supportedIds),...related.counterEvidenceIds])],feature:o.feature==='quotes'&&related.topic==='quote_clarity'?'quotes':null}]:[];
  }):[];
  return {summary:clean(raw.summary,700),complaints,praise,opportunities};
}
// Legacy fixture normalizer above is not a semantic acceptance gate. Live reports use analyzeReviews.
export {buildCandidatePrompt as buildPrompt} from './review-verification.js';
