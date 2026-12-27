import {generateRadar,aiProvider} from '../lib/radar-ai.js';
import {generateQuote} from '../lib/quote-generation.js';
import {requestLimiter,sameOrigin,parseObjectBody} from '../lib/request-guard.js';

// Fixed, rule-based notes (not AI) so nothing legal is invented.
const NOTES = {
  de: { valid: 'Dieses Angebot ist 30 Tage gültig.', extra: 'Zusätzliche oder geänderte Leistungen werden nur nach vorheriger Absprache ausgeführt und gesondert berechnet.', pay: 'Zahlbar innerhalb von 14 Tagen nach Rechnungsstellung ohne Abzug.',
    s19: 'Gemäß § 19 UStG wird keine Umsatzsteuer berechnet (Kleinunternehmerregelung).', s35a: 'Lohn- und Materialkosten werden in der Rechnung getrennt ausgewiesen. Die Lohnkosten können Sie ggf. nach § 35a EStG steuerlich geltend machen.',
    s13b: 'Hinweis: Bei Bauleistungen an andere Bauunternehmer kann die Steuerschuldnerschaft auf den Leistungsempfänger übergehen (§ 13b UStG). Bitte vor Rechnungsstellung prüfen.' },
  en: { valid: 'This quote is valid for 30 days.', extra: 'Additional or changed work will only be carried out after prior agreement and will be charged separately.', pay: 'Payable within 14 days of invoicing without deduction.',
    s19: 'No VAT is charged in accordance with § 19 UStG (German small business regulation).', s35a: 'Labour and material costs are shown separately on the invoice. You may be able to claim the labour costs for tax purposes under § 35a EStG.',
    s13b: 'Note: For construction services provided to other construction businesses, the tax liability may transfer to the recipient (§ 13b UStG). Please check before invoicing.' }
};
function legalNotes({ customer, smallBiz, lang }) {
  const t = NOTES[lang] || NOTES.de, n = [t.valid, t.extra, t.pay];
  if (smallBiz) n.push(t.s19);
  if (customer === 'privat') n.push(t.s35a);
  if (customer === 'gewerbe' && !smallBiz) n.push(t.s13b);
  return n;
}

const permit=requestLimiter(4);
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method==='GET')return res.status(200).json({liveEnabled:process.env.ENABLE_LIVE_AI==='true'&&aiProvider()!=='Nicht verbunden'});
 if(req.method!=='POST')return res.status(405).json({error:'POST only'});
 if(process.env.ENABLE_LIVE_AI!=='true')return res.status(503).json({error:'Live generation is disabled on this portfolio demo. Use the labelled example instead.'});
 if(!sameOrigin(req))return res.status(403).json({error:'Request not allowed.'});
 if(!permit(req))return res.status(429).json({error:'Too many requests. Please try again later.'});
 let b;try{b=parseObjectBody(req.body);}catch{return res.status(400).json({error:'Invalid request.'});}
 const lang=b.lang==='de'?'de':'en';
 if(typeof b.trade!=='string'||!b.trade.trim()||b.trade.length>60||b.job!==undefined&&(typeof b.job!=='string'||b.job.length>120)||b.smallBiz!==undefined&&typeof b.smallBiz!=='boolean')return res.status(400).json({error:lang==='en'?'Please check the trade and job details.':'Bitte Gewerk und Auftragsangaben prüfen.'});
 const input={trade:b.trade.trim(),job:b.job?.trim()||'',customer:b.customer==='gewerbe'?'gewerbe':'privat',smallBiz:b.smallBiz===true,lang};
 try{
  const out=await generateQuote(input,{generate:generateRadar});
  return res.status(200).json({...out,notes:legalNotes(input)});
 }catch(error){
  console.error('QUOTE_GENERATION_FAILED',/^(AI_HTTP_\d+|INVALID_AI_OUTPUT|AI_NOT_CONFIGURED)$/.test(error.message)?error.message:'PROVIDER_ERROR');
  return res.status(502).json({error:lang==='en'?'A usable quote could not be prepared. Please try again; your inputs are preserved.':'Es konnte keine verwendbare Vorlage erstellt werden. Bitte erneut versuchen; deine Eingaben bleiben erhalten.'});
 }
}
