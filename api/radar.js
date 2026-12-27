import {signSample,readSample} from '../lib/search-snapshot.js';
import {analyzeReviews} from '../lib/review-verification.js';
import {inspectSample,buildDecisionView} from '../lib/sample-quality.js';
import { clean,parseReviews } from '../lib/radar-core.js';
import {findPlacesSample,placesErrorMessage,postalScope} from '../lib/places.js';
import { generateRadar,aiProvider } from '../lib/radar-ai.js';
// Process-local backstop only. Configure Vercel Firewall/rate limits for a public campaign.
const requests=new Map();
function permit(req){
 const ip=String(req.headers?.['x-forwarded-for']||'local').split(',')[0];
 const now=Date.now(),entry=requests.get(ip);
 if(requests.size>1500)for(const [key,value]of requests)if(value.until<now)requests.delete(key);
 if(!entry||entry.until<now){requests.set(ip,{count:1,until:now+600000});return true;}
 return ++entry.count<=6;
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method==='GET'&&process.env.ENABLE_LIVE_AI!=='true')return res.status(200).json({aiReady:false,localSearchReady:false,provider:'Demo only',mode:'demo'});
 if(req.method==='GET')return res.status(200).json({aiReady:aiProvider()!=='Nicht verbunden',provider:aiProvider(),localSearchReady:Boolean(process.env.GOOGLE_PLACES_API_KEY),mode:process.env.GOOGLE_PLACES_API_KEY?'google-places':'provided-sample'});
 if(req.method!=='POST'){res.setHeader('Allow','GET, POST');return res.status(405).json({error:'Diese Methode wird nicht unterstützt.'});}
 if(process.env.ENABLE_LIVE_AI!=='true')return res.status(503).json({error:'Live generation is disabled on this portfolio demo. Use the labelled example instead.'});
 if(!permit(req))return res.status(429).json({error:'Zu viele Analysen. Bitte in einigen Minuten erneut versuchen.'});
 const origin=req.headers?.origin,host=req.headers?.host;
 if(origin&&host){try{if(new URL(origin).host!==host)return res.status(403).json({error:'Anfrage nicht erlaubt.'});}catch{return res.status(403).json({error:'Anfrage nicht erlaubt.'});}}
 let body=req.body;
 if(typeof body==='string'){try{body=JSON.parse(body);}catch{return res.status(400).json({error:'Ungültige Anfrage.'});}}
 if(!body||typeof body!=='object'||Array.isArray(body))return res.status(400).json({error:'Ungültige Anfrage.'});
 const language=body.language==='en'?'en':'de';
 const trade=clean(body.trade,80),place=clean(body.place,80),input=clean(body.reviewText,18001);
 if(!trade||!place)return res.status(400).json({error:'Bitte Gewerk und Ort angeben.'});
 if(input.length>18000)return res.status(400).json({error:'Die Stichprobe ist zu lang. Bitte maximal 18.000 Zeichen verwenden.'});
 let reviews=parseReviews(input);
 if(input&&reviews.length<5)return res.status(400).json({error:'Für eine Analyse bitte mindestens fünf unterschiedliche, anonymisierte Bewertungen einfügen. Alternativ kannst du den Beispielbericht öffnen.'});
 if(!input){try{postalScope(place,body);}catch{return res.status(400).json({error:language==='en'?'Enter a five-digit German postcode. Additional postcodes require explicit confirmation (maximum two).':'Bitte eine fünfstellige deutsche PLZ angeben. Zusätzliche PLZ benötigen eine ausdrückliche Bestätigung (höchstens zwei).'});}}
 if(aiProvider()==='Nicht verbunden')return res.status(503).json({error:'Die KI-Verbindung ist noch nicht eingerichtet. Der Beispielbericht ist bereits verfügbar.'});
 const budget=AbortSignal.timeout(110000);
 try{
   let placesSample=null,baseline=null,searchSnapshot=null;
   if(!input){
     if(!process.env.GOOGLE_PLACES_API_KEY)return res.status(503).json({error:'Der Google-Places-Schlüssel fehlt auf dem Server. Bitte Server neu starten oder Vercel-Umgebungsvariablen prüfen.'});
     if(body.additionalPostcodes?.some(p=>p!==place)){try{baseline=readSample(body.searchSnapshot,trade,place);}catch{return res.status(409).json({error:language==='en'?'The original sample is missing or expired. Search the original postcode again before expanding.':'Die ursprüngliche Stichprobe fehlt oder ist abgelaufen. Suche vor einer Erweiterung erneut nach der ursprünglichen PLZ.'});}}
     placesSample=await findPlacesSample(trade,place,{additionalPostcodes:body.additionalPostcodes,expansionConfirmed:body.expansionConfirmed,baseline,signal:budget});
     searchSnapshot=baseline?body.searchSnapshot:signSample(trade,placesSample);
     reviews=placesSample.businesses.flatMap(b=>b.reviews.map(r=>({...r,businessId:b.id,business:b.name,businessUrl:b.url,businessPostcode:b.postcode,businessLocality:b.locality,businessAddress:b.address}))).filter(r=>r.text.trim().length>=15).map((r,i)=>({...r,id:`R${i+1}`}));

   }
   const audit=inspectSample(reviews);reviews=audit.reviews;
   const insufficient=reviews.length<5;
   const groupIds=new Map();for(const r of reviews){const key=r.businessId||r.businessUrl||r.business;if(key&&!groupIds.has(key))groupIds.set(key,'B'+(groupIds.size+1));}
   const report=insufficient?{summary:'',complaints:[],praise:[],opportunities:[],verification:{state:'insufficient-sample'}}:await analyzeReviews({trade,place:placesSample?placesSample.scope.allowedPostcodes.join(', '):place,reviews:reviews.map(r=>({id:r.id,text:r.text,publishedAt:r.publishedAt||null,businessGroup:groupIds.get(r.businessId||r.businessUrl||r.business)||null})),language,generate:(prompt,options)=>generateRadar(prompt,{...options,signal:budget})});
   const fullReport={...report,reviews,meta:{trade,place,language,insufficient,searchSnapshot,searchScope:placesSample?.scope||{match:'unverified-user-sample',requestedPlace:place},reviews:reviews.length,businesses:placesSample?.businesses.length??null,googlePlaces:Boolean(placesSample),sort:placesSample?.sort??null,source:placesSample?'Google Maps · Auswahl nach Relevanz':'Vom Nutzer bereitgestellte Stichprobe',generatedAt:new Date().toISOString(),demo:false,sampleAudit:{received:audit.received,duplicates:audit.duplicates},provider:aiProvider()}};
   const screened=buildDecisionView(fullReport);
   fullReport.screening={warnings:screened.sample.warnings,actions:screened.opportunities.map(o=>({title:o.title,status:o.status,reasons:o.reasons}))};
   return res.status(200).json(fullReport);
 }catch(error){
   if(budget.aborted)return res.status(504).json({error:language==='en'?'The analysis reached its time limit. Your previous report is unchanged. Please try again.':'Die Analyse hat ihr Zeitlimit erreicht. Dein bisheriger Bericht bleibt unverändert. Bitte erneut versuchen.'});
   console.error('RADAR_ANALYSIS_FAILED',{code:String(error.message||'').match(/^(AI_HTTP_\d+|INVALID_AI_OUTPUT|AI_OUTPUT_TRUNCATED|AI_OUTPUT_REFUSED|AI_OUTPUT_INVALID_JSON|NO_SUPPORTED_THEMES|AI_NOT_CONFIGURED)$/)?.[0]||'PROVIDER_ERROR',stage:['claims','verification'].includes(error.stage)?error.stage:'retrieval',path:typeof error.validationPath==='string'?error.validationPath:undefined});
   const messages={PLACES_ACCESS_DENIED:'Google Places verweigert den Zugriff. Prüfe, ob Places API (New) aktiviert, die Abrechnung eingerichtet und der Schlüssel dafür freigegeben ist.',PLACES_QUOTA_EXCEEDED:'Das Google-Places-Kontingent ist erreicht. Bitte später erneut versuchen.',PLACES_UNREACHABLE:'Google Places konnte nicht erreicht werden. Bitte Internetverbindung prüfen und erneut versuchen.',PLACES_REQUEST_FAILED:'Google Places konnte die Suche nicht ausführen. Bitte Gewerk und Ort prüfen.',AI_HTTP_400:'Die KI konnte die Anfrage nicht verarbeiten. Bitte API-Schlüssel und konfiguriertes Modell prüfen.',AI_HTTP_401:'Der KI-Schlüssel wurde nicht akzeptiert. Bitte einen gültigen OpenAI-Schlüssel auf dem Server hinterlegen.',AI_HTTP_403:'Die KI verweigert den Zugriff. Bitte KI-Schlüssel und API-Freigabe prüfen.',AI_HTTP_429:'Das KI-Kontingent ist gerade ausgeschöpft. Bitte etwas warten und erneut versuchen.'};
   const outputErrors={INVALID_AI_OUTPUT:language==='en'?'The AI response did not pass the report checks. No report was published. Please try again.':'Die KI-Antwort hat die Berichtsprüfung nicht bestanden. Es wurde kein Bericht veröffentlicht. Bitte erneut versuchen.',AI_OUTPUT_TRUNCATED:language==='en'?'The AI response was cut short. No partial report was published. Please try again.':'Die KI-Antwort wurde abgeschnitten. Es wurde kein unvollständiger Bericht veröffentlicht. Bitte erneut versuchen.',AI_OUTPUT_REFUSED:language==='en'?'The AI could not analyse this sample. No report was published.':'Die KI konnte diese Stichprobe nicht auswerten. Es wurde kein Bericht veröffentlicht.',AI_OUTPUT_INVALID_JSON:language==='en'?'The AI response could not be read. No report was published. Please try again.':'Die KI-Antwort konnte nicht gelesen werden. Es wurde kein Bericht veröffentlicht. Bitte erneut versuchen.'};
   return res.status(502).json({error:outputErrors[error.message]||placesErrorMessage(error)||messages[error.code||error.message]||'Die KI konnte gerade keinen belegbaren Bericht erstellen. Bitte erneut versuchen. Deine Eingaben bleiben erhalten.'});
 }
}
