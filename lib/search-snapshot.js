// Short-lived, tamper-evident original samples. No server-side review storage.
// Derive a purpose-specific signing key using the established Node HMAC API.
import {createHmac,timingSafeEqual} from 'node:crypto';
const TTL=15*60*1000,MAX_TOKEN=700000;
function signature(payload,key){return createHmac('sha256',key).update('trade-signals/original-sample/v1\0').update(payload).digest('base64url');}
export function signSample(trade,sample,{key=process.env.GOOGLE_PLACES_API_KEY,now=Date.now()}={}){
 if(!key||sample.scope.expanded)throw Error('INVALID_SEARCH_SNAPSHOT');
 const payload=Buffer.from(JSON.stringify({version:1,trade,expires:now+TTL,sample})).toString('base64url');
 const token=payload+'.'+signature(payload,key);
 if(token.length>MAX_TOKEN)throw Error('INVALID_SEARCH_SNAPSHOT');
 return token;
}
export function readSample(token,trade,postcode,{key=process.env.GOOGLE_PLACES_API_KEY,now=Date.now()}={}){
 try{
 if(!key||typeof token!=='string'||token.length>MAX_TOKEN)throw Error();
 const parts=token.split('.');if(parts.length!==2)throw Error();
 const expected=Buffer.from(signature(parts[0],key)),received=Buffer.from(parts[1]);
 if(expected.length!==received.length||!timingSafeEqual(expected,received))throw Error();
 const data=JSON.parse(Buffer.from(parts[0],'base64url').toString('utf8'));
 if(data.version!==1||data.trade!==trade||data.expires<=now||data.expires>now+TTL||data.sample.scope.requestedPostcode!==postcode||data.sample.scope.expanded)throw Error();
 return data.sample;
 }catch{throw Error('INVALID_SEARCH_SNAPSHOT');}
}
