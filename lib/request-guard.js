// Instance-local abuse backstop, not a distributed spending limit.
export function requestLimiter(max=6,windowMs=600000){
 const hits=new Map();
 return req=>{
  const now=Date.now();for(const [ip,h] of hits)if(h.until<=now)hits.delete(ip);
  if(hits.size>2000)return false;
  const key=String(req.headers?.['x-forwarded-for']||'local').split(',')[0].trim();
  const hit=hits.get(key)||{count:0,until:now+windowMs};hit.count++;hits.set(key,hit);return hit.count<=max;
 };
}
export function sameOrigin(req){
 const {origin,host}=req.headers||{};if(!origin||!host)return true;
 try{return new URL(origin).host===host;}catch{return false;}
}
export function parseObjectBody(body,maxBytes=20000){
 if(typeof body==='string'){
  if(Buffer.byteLength(body,'utf8')>maxBytes)throw new Error('INVALID_REQUEST');
  try{body=JSON.parse(body);}catch{throw new Error('INVALID_REQUEST');}
 }
 if(!body||typeof body!=='object'||Array.isArray(body)||Buffer.byteLength(JSON.stringify(body),'utf8')>maxBytes)throw new Error('INVALID_REQUEST');
 return body;
}
