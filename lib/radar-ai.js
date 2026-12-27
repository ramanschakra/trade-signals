export function aiProvider(){return process.env.OPENAI_API_KEY?'OpenAI':process.env.GEMINI_API_KEY?'Google Gemini':process.env.OPENROUTER_API_KEY?'OpenRouter (konfiguriertes KI-Modell)':'Nicht verbunden';}
export async function generateRadar(prompt,{purpose='claims',signal:parentSignal}={}){
 const signal=parentSignal?AbortSignal.any([parentSignal,AbortSignal.timeout(40000)]):AbortSignal.timeout(40000);
 signal.throwIfAborted();
 const maxTokens=purpose==='verification'?12000:6000;
 let r,text;
 if(process.env.OPENAI_API_KEY){
   const model=process.env.OPENAI_MODEL||'gpt-5-mini';
   r=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',signal,headers:{'Content-Type':'application/json',Authorization:`Bearer ${process.env.OPENAI_API_KEY}`},body:JSON.stringify({model,messages:[{role:'user',content:prompt}],response_format:{type:'json_object'},max_completion_tokens:maxTokens,...(/^gpt-5/.test(model)?{reasoning_effort:'low'}:{})})});
   if(!r.ok)throw new Error(`AI_HTTP_${r.status}`);
   const data=await r.json();text=data.choices?.[0]?.message?.content;
 }else if(process.env.GEMINI_API_KEY){
   const model=process.env.GEMINI_MODEL||'gemini-2.5-flash';
   r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,{method:'POST',signal,headers:{'Content-Type':'application/json','x-goog-api-key':process.env.GEMINI_API_KEY},body:JSON.stringify({contents:[{role:'user',parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json',temperature:0.2,maxOutputTokens:maxTokens}})});
   if(!r.ok)throw new Error(`AI_HTTP_${r.status}`);
   const data=await r.json();text=(data.candidates?.[0]?.content?.parts||[]).map(p=>p.text||'').join('');
 }else if(process.env.OPENROUTER_API_KEY){
   r=await fetch('https://openrouter.ai/api/v1/chat/completions',{method:'POST',signal,headers:{'Content-Type':'application/json',Authorization:`Bearer ${process.env.OPENROUTER_API_KEY}`},body:JSON.stringify({model:process.env.OPENROUTER_MODEL||'google/gemini-2.5-flash',messages:[{role:'user',content:prompt}],response_format:{type:'json_object'},temperature:0.2,max_tokens:maxTokens})});
   if(!r.ok)throw new Error(`AI_HTTP_${r.status}`);
   const data=await r.json();text=data.choices?.[0]?.message?.content;
 }else{throw new Error('AI_NOT_CONFIGURED');}
 if(typeof text!=='string')throw new Error('INVALID_AI_OUTPUT');
 return JSON.parse(text.trim().replace(/^```(?:json)?\s*/,'').replace(/\s*```$/,''));
}
