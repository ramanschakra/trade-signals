import {generateRadar,aiProvider} from '../lib/radar-ai.js';
import {generateQuote} from '../lib/quote-generation.js';
import {requestLimiter,sameOrigin,parseObjectBody} from '../lib/request-guard.js';

import {legalNotes} from '../lib/quote-notes.js';

const permit=requestLimiter(4);
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method==='GET')return res.status(200).json({liveEnabled:process.env.ENABLE_LIVE_AI==='true'&&process.env.ENABLE_LIVE_QUOTES!=='false'&&aiProvider()!=='Nicht verbunden'});
 if(req.method!=='POST')return res.status(405).json({error:'POST only'});
 if(process.env.ENABLE_LIVE_AI!=='true'||process.env.ENABLE_LIVE_QUOTES==='false')return res.status(503).json({error:'Live generation is disabled on this portfolio demo. Use the labelled example instead.'});
 if(!sameOrigin(req))return res.status(403).json({error:'Request not allowed.'});
 if(!permit(req))return res.status(429).json({error:'Too many requests. Please try again later.'});
 let b;try{b=parseObjectBody(req.body);}catch{return res.status(400).json({error:'Invalid request.'});}
 const lang=b.lang==='de'?'de':'en';
 if(typeof b.trade!=='string'||!b.trade.trim()||b.trade.length>60||b.job!==undefined&&(typeof b.job!=='string'||b.job.length>120)||b.smallBiz!==undefined&&typeof b.smallBiz!=='boolean')return res.status(400).json({error:lang==='en'?'Please check the trade and job details.':'Bitte Gewerk und Auftragsangaben prüfen.'});
 const input={trade:b.trade.trim(),job:b.job?.trim()||'',customer:b.customer==='gewerbe'?'gewerbe':'privat',smallBiz:b.smallBiz===true,lang};
 const budget=AbortSignal.timeout(90000);
 try{
  const out=await generateQuote(input,{generate:(prompt,options)=>generateRadar(prompt,{...options,signal:budget})});
  return res.status(200).json({...out,notes:legalNotes(input)});
 }catch(error){
  console.error('QUOTE_GENERATION_FAILED',/^(AI_HTTP_\d+|INVALID_AI_OUTPUT|AI_NOT_CONFIGURED)$/.test(error.message)?error.message:'PROVIDER_ERROR');
  return res.status(502).json({error:lang==='en'?'A usable quote could not be prepared. Please try again; your inputs are preserved.':'Es konnte keine verwendbare Vorlage erstellt werden. Bitte erneut versuchen; deine Eingaben bleiben erhalten.'});
 }
}
