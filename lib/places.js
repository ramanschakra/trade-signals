// Server-side Places retrieval. Preserve attribution and limit the sample size.
// Display attribution and source links; do not persist these responses.
const BASE='https://places.googleapis.com/v1/';
export class PlacesError extends Error { constructor(code,reason=null){super(code);this.code=code;this.reason=reason;} }
function safeLink(value){try{const u=new URL(value);return u.protocol==='https:'&&(['google.com','maps.google.com','www.google.com'].includes(u.hostname)||u.hostname.endsWith('.google.com'))?u.href:null;}catch{return null;}}
async function request(resource,key,options={}){
 let response;
 try{response=await fetch(BASE+resource,{...options,signal:options.signal?AbortSignal.any([options.signal,AbortSignal.timeout(8000)]):AbortSignal.timeout(8000),headers:{'Content-Type':'application/json','X-Goog-Api-Key':key,...options.headers}});}catch{if(options.signal?.aborted)throw options.signal.reason;throw new PlacesError('PLACES_UNREACHABLE');}
 if(!response.ok){
   let payload;try{payload=await response.json();}catch{}
   const reason=payload?.error?.details?.find(d=>typeof d.reason==='string')?.reason;
   const safeReason=typeof reason==='string'&&/^[A-Z][A-Z0-9_]{0,79}$/.test(reason)?reason:null;
   throw new PlacesError(response.status===403?'PLACES_ACCESS_DENIED':response.status===429?'PLACES_QUOTA_EXCEEDED':'PLACES_REQUEST_FAILED',safeReason);
 }
 return response.json();
}
// A text query is not a boundary. Only structured DE postal addresses qualify.
export function postalScope(place,{additionalPostcodes=[],expansionConfirmed=false}={}){
 const requestedPostcode=typeof place==='string'?place.trim():'';
 if(!/^\d{5}$/.test(requestedPostcode))throw new PlacesError('INVALID_POSTCODE');
 if(!Array.isArray(additionalPostcodes)||additionalPostcodes.length>2||additionalPostcodes.some(p=>typeof p!=='string'||!/^\d{5}$/.test(p)))throw new PlacesError('INVALID_EXPANSION');
 const extra=[...new Set(additionalPostcodes)].filter(p=>p!==requestedPostcode);
 if(extra.length&&expansionConfirmed!==true)throw new PlacesError('EXPANSION_NOT_CONFIRMED');
 return {requestedPostcode,allowedPostcodes:[requestedPostcode,...extra],expanded:extra.length>0,match:'business-postal-address',country:'DE'};
}
function postalAddress(place){
 const components=Array.isArray(place.addressComponents)?place.addressComponents:[];
 const find=type=>components.filter(c=>Array.isArray(c.types)&&c.types.includes(type));
 const postal=find('postal_code'),country=find('country');
 if(postal.length!==1||country.length!==1)return null;
 const postcode=postal[0].longText||postal[0].shortText;
 if(!/^\d{5}$/.test(postcode||'')||country[0].shortText!=='DE')return null;
 return {postcode,locality:find('locality')[0]?.longText||''};
}
export async function findPlacesSample(trade,place,{key=process.env.GOOGLE_PLACES_API_KEY,maxBusinesses=12,baseline=null,signal,...scopeOptions}={}){
 if(!key)throw new PlacesError('PLACES_NOT_CONFIGURED');
 const scope=postalScope(place,scopeOptions);
 if(scope.expanded&&!baseline)throw new PlacesError('ORIGINAL_SAMPLE_REQUIRED');
 const limit=Math.max(1,Math.min(12,Number(maxBusinesses)||12));
 const businesses=baseline?structuredClone(baseline.businesses):[];
 const candidates=[],seen=new Set(businesses.map(b=>b.id));
 const capacity=Math.max(0,limit-businesses.length);
 const searchPostcodes=baseline?scope.allowedPostcodes.filter(p=>p!==scope.requestedPostcode):scope.allowedPostcodes;
 // Search only explicitly approved postcodes; do not retry in a wider area.
 // Bounds remain 12 detail calls / 60 reviews across the entire request.
 const perArea=Math.ceil(capacity/Math.max(1,searchPostcodes.length));
 for(const postcode of searchPostcodes){
 if(!capacity)break;
 signal?.throwIfAborted();
 const found=await request('places:searchText',key,{signal,method:'POST',headers:{'X-Goog-FieldMask':'places.id'},body:JSON.stringify({textQuery:`${trade} in ${postcode}, Deutschland`,languageCode:'de',regionCode:'DE',pageSize:perArea})});
 for(const p of (Array.isArray(found.places)?found.places:[]).slice(0,perArea))if(typeof p.id==='string'&&/^[a-zA-Z0-9_-]+$/.test(p.id)&&!seen.has(p.id)&&candidates.length<capacity){seen.add(p.id);candidates.push(p);}
 }
 let excludedOutside=baseline?.scope.excludedOutside||0,excludedUnverified=baseline?.scope.excludedUnverified||0;
 for(let start=0;start<candidates.length;start+=4){
 const batch=await Promise.all(candidates.slice(start,start+4).map(async(p,index)=>{

  const detail=await request(`places/${encodeURIComponent(p.id)}?languageCode=de`,key,{signal,headers:{'X-Goog-FieldMask':'id,displayName,formattedAddress,addressComponents,googleMapsUri,reviews,attributions'}});
  const address=postalAddress(detail);
  if(!address){excludedUnverified++;return null;}
  if(!scope.allowedPostcodes.includes(address.postcode)){excludedOutside++;return null;}
  return {...address,id:p.id,name:detail.displayName?.text||p.displayName?.text||'Handwerksbetrieb',address:detail.formattedAddress||p.formattedAddress||'',url:safeLink(detail.googleMapsUri||p.googleMapsUri),attributions:detail.attributions||[],reviews:(Array.isArray(detail.reviews)?detail.reviews:[]).slice(0,5).map((r,i)=>({id:`G${p.id}R${i+1}`,text:r.text?.text||r.originalText?.text||'',rating:r.rating??null,publishedAt:r.publishTime||null,url:safeLink(r.googleMapsUri),author:{name:r.authorAttribution?.displayName||'Google-Nutzer',url:safeLink(r.authorAttribution?.uri)}})).filter(r=>r.text.trim().length>=15)};
 }));
 businesses.push(...batch.filter(b=>b&&b.reviews.length));
 }
 return {scope:{...scope,originalSamplePreserved:Boolean(baseline),originalRetrievedAt:baseline?.retrievedAt||null,excludedOutside,excludedUnverified,candidatesChecked:(baseline?.scope.candidatesChecked||0)+candidates.length,includedLocations:scope.allowedPostcodes.map(postcode=>({postcode,businesses:businesses.filter(b=>b.postcode===postcode).length,reviews:businesses.filter(b=>b.postcode===postcode).reduce((n,b)=>n+b.reviews.length,0)}))},source:'Google Maps',sort:'relevance',businesses,reviewCount:businesses.reduce((n,p)=>n+p.reviews.length,0),notice:'Bis zu fünf von Google nach Relevanz ausgewählte Bewertungen je Betrieb. Keine vollständige oder repräsentative Auswahl.',retrievedAt:new Date().toISOString()};
}

export function placesErrorMessage(error){
 const reasons={
 SERVICE_DISABLED:'Places API (New) ist im Projekt dieses Schlüssels nicht aktiviert. Aktiviere places.googleapis.com im richtigen Google-Cloud-Projekt.',
 API_KEY_SERVICE_BLOCKED:'Dieser Schlüssel ist nicht für Places API (New) freigegeben. Ergänze Places API (New) unter den API-Beschränkungen des Schlüssels.',
 BILLING_DISABLED:'Für das Google-Cloud-Projekt ist keine aktive Abrechnung verknüpft. Prüfe das Abrechnungskonto im Projekt des Schlüssels.',
 BILLING_NOT_ACTIVE:'Die Google-Cloud-Abrechnung ist noch nicht aktiv. Prüfe den Status im Projekt des Schlüssels.',
 API_KEY_HTTP_REFERRER_BLOCKED:'Der Schlüssel erlaubt nur Browser-Aufrufe. KundenRadar ruft Places vom Server auf. Verwende einen eigenen, auf Places API (New) beschränkten Server-Schlüssel.',
 API_KEY_IP_ADDRESS_BLOCKED:'Die Server-IP ist für diesen Schlüssel nicht freigegeben. Prüfe die IP-Beschränkung und den tatsächlichen Serverstandort.',
 API_KEY_INVALID:'Google erkennt den API-Schlüssel nicht. Prüfe den Schlüsselwert und das zugehörige Projekt.',
 API_KEY_EXPIRED:'Der Google-API-Schlüssel ist abgelaufen. Erstelle oder verwende einen gültigen Schlüssel.',
 CONSUMER_INVALID:'Google kann das Projekt dieses Schlüssels nicht verwenden. Prüfe, ob das Projekt aktiv und der Schlüssel diesem Projekt zugeordnet ist.'
 };
 const fallback={PLACES_ACCESS_DENIED:'Google Places verweigert den Zugriff. Prüfe, ob Places API (New) aktiviert, die Abrechnung eingerichtet und der Schlüssel dafür freigegeben ist.',PLACES_QUOTA_EXCEEDED:'Das Google-Places-Kontingent ist erreicht. Bitte später erneut versuchen.',PLACES_UNREACHABLE:'Google Places konnte nicht erreicht werden. Bitte Internetverbindung prüfen und erneut versuchen.',PLACES_REQUEST_FAILED:'Google Places konnte die Suche nicht ausführen. Bitte Gewerk und Ort prüfen.'};
 const message=reasons[error.reason]||fallback[error.code];
 return message?message+(error.reason?` [Google: ${error.reason}]`:''):null;
}
