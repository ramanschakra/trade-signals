// Optional event counters in Vercel logs. Never log form data, review text, IPs or identifiers.
const EVENTS=new Set(['view','start','result','error','example','download','cta_click','source_open','sample_inspected','evidence_opened','action_selected','plan_downloaded','usefulness_yes','usefulness_no']);
export default function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).end();
 if(process.env.ANALYTICS_ENABLED==='true'){
   try{const b=typeof req.body==='string'?JSON.parse(req.body):req.body;
     if(['radar','vorlage'].includes(b?.tool)&&EVENTS.has(b?.event))console.log('FUNNEL',JSON.stringify({tool:b.tool,event:b.event,at:new Date().toISOString()}));
   }catch{}
 }
 return res.status(204).end();
}
