export const exampleEn={
 summary:'In this fictional sample, clear agreements and careful workmanship stand out positively. Criticism mainly concerns unanswered messages and unclear quote items.',
 complaints:[{theme:'Customers wait for a response',what:'Three sample texts describe waiting for an answer or a promised follow-up.',evidenceIds:['R1','R4','R7'],count:3},{theme:'Quotes leave questions unanswered',what:'Two sample texts describe unclear services or unexplained extra items.',evidenceIds:['R3','R8'],count:2}],
 praise:[{theme:'Careful work and a clean handover',what:'Three sample texts praise careful work and the condition of the property on completion.',evidenceIds:['R2','R5','R9'],count:3},{theme:'Clear agreements',what:'Two sample texts highlight clear explanations before the job.',evidenceIds:['R6','R10'],count:2}],
 opportunities:[{title:'Agree a specific time to follow up',action:'Tell customers when you will respond to each enquiry. Keep outstanding questions with your job notes.',evidenceIds:['R1','R4','R7'],feature:'documentation'},{title:'Make the scope of work clear',action:'Explain what your quote includes. Discuss potential extra work before starting and record the agreement.',evidenceIds:['R3','R8','R6'],feature:'quotes'},{title:'Plan for a clean handover',action:'Include protection, cleaning and a joint walkthrough in your completion routine.',evidenceIds:['R2','R5','R9'],feature:null}],
 reviews:[
 {id:'R1',text:'There was no reply to our first enquiry. The promised follow-up did not happen either.'},
 {id:'R2',text:'Very careful work. Everything was left clean and tidy after painting.'},
 {id:'R3',text:'The quote did not make it clear whether masking was included. We had to ask.'},
 {id:'R4',text:'The work was fine, but we had to follow up several times about the appointment.'},
 {id:'R5',text:'The floors were protected and the flat was handed over clean. We appreciated that.'},
 {id:'R6',text:'Before starting, they clearly explained what the price included and the planned steps.'},
 {id:'R7',text:'We were promised a call back. We only heard from them after asking again.'},
 {id:'R8',text:'Some extra items were not explained. We would have liked to discuss them beforehand.'},
 {id:'R9',text:'Clean edges and a tidy handover. We are happy with the result.'},
 {id:'R10',text:'Our questions were answered well before the job. We knew what to expect.'}
 ],
 meta:{trade:'Painters and decorators',place:'Example area',reviews:10,businesses:null,source:'Fictional demonstration sample',demo:true,language:'en',provider:'Authored example — no live AI analysis'}
};

// Fictional source metadata is explicit so concentration and date rules can be inspected.
exampleEn.complaints[0].topic='response_time';
exampleEn.complaints[1].topic='quote_clarity';
exampleEn.complaints[1].counterEvidenceIds=['R6'];
exampleEn.praise[0].topic='workmanship';
exampleEn.praise[1].topic='quote_clarity';
exampleEn.opportunities=exampleEn.opportunities.slice(0,2);
exampleEn.opportunities[0].topic='response_time';
exampleEn.opportunities[1].topic='quote_clarity';
exampleEn.opportunities[1].evidenceIds=['R3','R8'];
exampleEn.opportunities[1].counterEvidenceIds=['R6'];
for(const r of exampleEn.reviews){r.businessId=['R4','R5','R6'].includes(r.id)?'B':['R2','R10'].includes(r.id)?'C':'A';r.business='Example business '+r.businessId;r.publishedAt='2026-10-'+String(5+Number(r.id.slice(1))).padStart(2,'0')+'T12:00:00Z';}
exampleEn.meta.businesses=3;
