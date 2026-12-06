import test from 'node:test';
import assert from 'node:assert/strict';
import {generateRadar,aiProvider} from '../lib/radar-ai.js';
test('OpenAI takes priority and sends a bounded JSON request without unsupported temperature',async()=>{
 const oldKey=process.env.OPENAI_API_KEY,oldGemini=process.env.GEMINI_API_KEY,oldFetch=globalThis.fetch;
 process.env.OPENAI_API_KEY='fake-openai';process.env.GEMINI_API_KEY='fake-gemini';
 globalThis.fetch=async(url,options)=>{assert.equal(url,'https://api.openai.com/v1/chat/completions');const b=JSON.parse(options.body);assert.equal(b.response_format.type,'json_object');assert.equal(b.max_completion_tokens,6000);assert.equal('temperature' in b,false);return {ok:true,json:async()=>({choices:[{message:{content:'{"summary":"ok"}'}}]})};};
 try{assert.equal(aiProvider(),'OpenAI');assert.equal((await generateRadar('Return JSON')).summary,'ok');}
 finally{globalThis.fetch=oldFetch;if(oldKey===undefined)delete process.env.OPENAI_API_KEY;else process.env.OPENAI_API_KEY=oldKey;if(oldGemini===undefined)delete process.env.GEMINI_API_KEY;else process.env.GEMINI_API_KEY=oldGemini;}
});
