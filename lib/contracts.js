// A single versioned contract feeds prompts, runtime checks and evaluation.
export const CONTRACT_VERSION='2';
export const TOPICS=['response_time','quote_clarity','workmanship','scheduling','invoicing','other'];
const text=(maxLength,minLength=1)=>({type:'string',minLength,maxLength});
const list=(items,maxItems,minItems=0)=>({type:'array',items,minItems,maxItems});
const object=(properties)=>({type:'object',properties,required:Object.keys(properties),additionalProperties:false});
const reviewId={...text(20),pattern:'^[A-Za-z0-9_-]+$'};
const topic={type:'string',enum:TOPICS};
export const CANDIDATE_SCHEMA=object({schemaVersion:{const:CONTRACT_VERSION},claims:list(object({id:{...text(12),pattern:'^C[1-9][0-9]*$'},topic,polarity:{enum:['negative','positive']},statement:text(300),evidence:list(object({reviewId,excerpt:text(400,8)}),8,1)}),4)});
export const VERIFICATION_SCHEMA=object({schemaVersion:{const:CONTRACT_VERSION},claims:list(object({claimId:text(12),verdict:{enum:['supported','contradicted','uncertain']},rows:list(object({reviewId,relation:{enum:['supports','contrasts','irrelevant','uncertain']},excerpt:text(400,0)}),60,1)}),4)});
export const QUOTE_UNITS=['Std','h','m²','m2','m','lfm','lm','Stk','pcs','psch','lump sum'];
export const QUOTE_SCHEMA=object({jobTitle:text(100),intro:text(700),groups:list(object({name:text(90),items:list(object({title:text(110),desc:text(350),unit:{enum:QUOTE_UNITS}}),14,1)}),4,3),outro:text(500),checklist:list(text(150),6,3)});
export function assertSchema(schema,value,path='$'){
 const fail=()=>{const error=new Error('INVALID_AI_OUTPUT');error.validationPath=path;error.validationReason='schema_mismatch';throw error;};
 if(Object.hasOwn(schema,'const')&&value!==schema.const)fail();
 if(schema.enum&&!schema.enum.includes(value))fail();
 if(schema.type==='object'){
  if(!value||typeof value!=='object'||Array.isArray(value))fail();
  if((schema.required||[]).some(k=>!Object.hasOwn(value,k)))fail();
  if(schema.additionalProperties===false&&Object.keys(value).some(k=>!Object.hasOwn(schema.properties,k)))fail();
  for(const [k,s] of Object.entries(schema.properties))if(Object.hasOwn(value,k))assertSchema(s,value[k],path+'.'+k);
 }
 if(schema.type==='array'){
  if(!Array.isArray(value)||value.length<schema.minItems||value.length>schema.maxItems)fail();
  for(let i=0;i<value.length;i++)assertSchema(schema.items,value[i],path+'['+i+']');
 }
 if(schema.type==='string'){
  if(typeof value!=='string'||value.length<schema.minLength||value.length>schema.maxLength||(schema.minLength>0&&!value.trim())||(schema.pattern&&!new RegExp(schema.pattern).test(value)))fail();
 }
 return value;
}
export function validateCandidate(value){
 assertSchema(CANDIDATE_SCHEMA,value);
 if(new Set(value.claims.map(c=>c.id)).size!==value.claims.length)throw new Error('INVALID_AI_OUTPUT');
 if(new Set(value.claims.map(c=>c.topic+':'+c.polarity)).size!==value.claims.length)throw new Error('INVALID_AI_OUTPUT');
 for(const c of value.claims)if(new Set(c.evidence.map(e=>e.reviewId)).size!==c.evidence.length)throw new Error('INVALID_AI_OUTPUT');
 return value;
}
export function validateQuote(value){
 assertSchema(QUOTE_SCHEMA,value);
 const count=value.groups.reduce((n,g)=>n+g.items.length,0);
 if(count<8||count>14)throw new Error('INVALID_AI_OUTPUT');
 // Prices, tax/legal assertions and guarantees do not belong in generated draft text.
 const strings=[value.jobTitle,value.intro,value.outro,...value.checklist,...value.groups.flatMap(g=>[g.name,...g.items.flatMap(i=>[i.title,i.desc])])];
 if(strings.some(s=>/[€$£§]|\b(?:EUR|USD|UStG|EStG|guaranteed|guarantee|garantiert|garantieren|rechtssicher)\b/i.test(s)))throw new Error('INVALID_AI_OUTPUT');
 return structuredClone(value);
}

// OpenAI's strict JSON Schema subset uses typed enum values for constants.
// This is the same runtime contract, not a second hand-maintained shape.
export function structuredSchema(schema){
 if(Array.isArray(schema))return schema.map(structuredSchema);
 if(!schema||typeof schema!=='object')return schema;
 const result=Object.fromEntries(Object.entries(schema).map(([k,v])=>[k,structuredSchema(v)]));
 if(Object.hasOwn(result,'const')){result.enum=[result.const];delete result.const;}
 if(result.enum&&!result.type)result.type=typeof result.enum[0];
 return result;
}
