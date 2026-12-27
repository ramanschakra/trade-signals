import {signSample,readSample} from '../lib/search-snapshot.js';
import {findPlacesSample,placesErrorMessage,postalScope} from '../lib/places.js';
import {clean} from '../lib/radar-core.js';
const quota=new Map();
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method==='GET')return res.status(200).json({configured:Boolean(process.env.GOOGLE_PLACES_API_KEY),maxBusinesses:12,maxReviewsPerBusiness:5,analysisEnabled:false});
 if(req.method!=='POST'){res.setHeader('Allow','GET, POST');return res.status(405).json({error:'POST erforderlich.'});}
 if(process.env.ENABLE_LIVE_AI!=='true')return res.status(503).json({error:'Live generation is disabled on this portfolio demo. Use the labelled example instead.'});
 const host=req.headers?.host,origin=req.headers?.origin;
 if(host&&origin){try{if(new URL(origin).host!==host)return res.status(403).json({error:'Anfrage nicht erlaubt.'});}catch{return res.status(403).json({error:'Anfrage nicht erlaubt.'});}}
 let body=req.body;if(typeof body==='string'){try{body=JSON.parse(body);}catch{return res.status(400).json({error:'Ungültige Anfrage.'});}}
 const trade=clean(body?.trade,80),place=clean(body?.place,80);
 if(!trade||!place)return res.status(400).json({error:'Bitte Gewerk und Ort angeben.'});
 if(!process.env.GOOGLE_PLACES_API_KEY)return res.status(503).json({error:'GOOGLE_PLACES_API_KEY ist auf dem Server noch nicht eingerichtet.'});
 const ip=String(req.headers?.['x-forwarded-for']||'local').split(',')[0],now=Date.now();
 for(const [k,v]of quota)if(v.until<now)quota.delete(k);
 const counter=quota.get(ip)||{count:0,until:now+3600000};
 if(counter.count>=3)return res.status(429).json({error:'Pilotlimit erreicht. Bitte später erneut versuchen.'});
 counter.count++;quota.set(ip,counter);
 try{postalScope(place,body);}catch{return res.status(400).json({error:'Bitte eine fünfstellige deutsche PLZ und ausdrücklich bestätigte zusätzliche PLZ angeben.'});}
 try{
 const expanded=body.additionalPostcodes?.some(p=>p!==place);
 let baseline=null;if(expanded){try{baseline=readSample(body.searchSnapshot,trade,place);}catch{return res.status(409).json({error:'Original sample missing or expired. Search the original postcode again.'});}}
 const sample=await findPlacesSample(trade,place,{additionalPostcodes:body.additionalPostcodes,expansionConfirmed:body.expansionConfirmed,baseline,signal:AbortSignal.timeout(30000)});
 return res.status(200).json({...sample,searchSnapshot:baseline?body.searchSnapshot:signSample(trade,sample)});
 }
 catch(e){const messages={PLACES_ACCESS_DENIED:'Google verweigert den Zugriff. API-Aktivierung, Abrechnung und Schlüsselbeschränkungen prüfen.',PLACES_QUOTA_EXCEEDED:'Das Google-API-Limit wurde erreicht.',PLACES_UNREACHABLE:'Google Places ist gerade nicht erreichbar.'};return res.status(502).json({error:placesErrorMessage(e)||messages[e.code]||'Die Google-Places-Abfrage ist fehlgeschlagen.'});}
}
