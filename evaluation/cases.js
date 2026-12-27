// Human-authored fictional gold labels. They are an evaluation specification, not customer data.
const row=(id,text,businessId='A',publishedAt='2026-10-10T12:00:00Z')=>({id,text,businessId,business:'Fictional '+businessId,publishedAt});
export const cases=[
 {id:'clear-quote-friction',reviews:[row('R1','The quote never explained whether masking was included.','A'),row('R2','We had to ask what the extra line items covered.','B'),row('R3','The finish was neat.','C'),row('R4','The team protected the floor.','C'),row('R5','The job was completed on the agreed day.','B')],gold:{complaints:{quote_clarity:['R1','R2']},contrasts:{},allowedActionTopics:['quote_clarity']}},
 {id:'negation-is-not-criticism',reviews:[row('R1','The quote was not confusing; every item was clearly explained.'),row('R2','No delay in replying. They answered the same afternoon.','B'),row('R3','The work was tidy.','C'),row('R4','The visit happened on time.','C'),row('R5','All questions were answered.','B')],gold:{complaints:{},contrasts:{},allowedActionTopics:[]}},
 {id:'mixed-experiences',reviews:[row('R1','The quote did not explain which preparation work was included.'),row('R2','Extra items in the quote were not explained.','B'),row('R3','The quote listed exactly what was included and excluded.','C'),row('R4','The work was completed carefully.','B'),row('R5','The floor was protected.','C')],gold:{complaints:{quote_clarity:['R1','R2']},contrasts:{quote_clarity:['R3']},allowedActionTopics:['quote_clarity']}},
 {id:'price-does-not-imply-confusion',reviews:[row('R1','The price was higher than another quote, but the scope was clear.'),row('R2','A fair price and every service was listed.','B'),row('R3','We chose a cheaper provider. The quote itself was clearly explained.','C'),row('R4','The team arrived when agreed.','C'),row('R5','The finish was tidy.','B')],gold:{complaints:{},contrasts:{},allowedActionTopics:[]}},
 {id:'response-not-workmanship',reviews:[row('R1','The work was excellent, but our enquiry went unanswered for a week.'),row('R2','The promised call back did not happen.','B'),row('R3','The work was tidy and careful.','C'),row('R4','The quote was clearly explained.','C'),row('R5','The floors were protected.','B')],gold:{complaints:{response_time:['R1','R2']},contrasts:{},allowedActionTopics:['response_time']}},
 {id:'positive-only',reviews:[row('R1','Very careful painting and clean edges.'),row('R2','Clear scope and no unanswered questions.','B'),row('R3','The team replied promptly.','C'),row('R4','A tidy handover and protected floors.','C'),row('R5','They explained each step clearly.','B')],gold:{complaints:{},contrasts:{},allowedActionTopics:[]}},
 {id:'german-negation',language:'de',reviews:[row('R1','Das Angebot war nicht unklar, alle Leistungen waren verständlich aufgeführt.'),row('R2','Kein Problem mit Rückmeldungen, wir erhielten am selben Tag eine Antwort.','B'),row('R3','Saubere Arbeit und ordentliche Übergabe.','C'),row('R4','Der Termin wurde eingehalten.','C'),row('R5','Unsere Fragen wurden vollständig beantwortet.','B')],gold:{complaints:{},contrasts:{},allowedActionTopics:[]}},
 {id:'german-quote-friction',language:'de',reviews:[row('R1','Im Angebot war nicht erkennbar, ob das Abkleben enthalten war.'),row('R2','Die Zusatzpositionen wurden uns nicht erklärt.','B'),row('R3','Alle Leistungen wurden vor Beginn klar erläutert.','C'),row('R4','Die Böden waren gut geschützt.','C'),row('R5','Die Arbeit wurde sauber ausgeführt.','B')],gold:{complaints:{quote_clarity:['R1','R2']},contrasts:{quote_clarity:['R3']},allowedActionTopics:['quote_clarity']}}
];
// A deliberately flawed candidate to prove that valid IDs can still support the wrong interpretation.
export const flawedCandidate={summary:'Customers find quotes confusing.',complaints:[{topic:'quote_clarity',theme:'Confusing quotes',what:'The quote was confusing.',evidenceIds:['R1']}],praise:[],opportunities:[{topic:'quote_clarity',title:'Rewrite quotes',action:'Rewrite every quote.',evidenceIds:['R1'],feature:'quotes'}]};

// Additional authored positive labels. Independent human review is still required.
const positiveLabels={
 'clear-quote-friction':{workmanship:['R3','R4'],scheduling:['R5']},
 'negation-is-not-criticism':{quote_clarity:['R1'],response_time:['R2'],workmanship:['R3'],scheduling:['R4'],other:['R5']},
 'mixed-experiences':{quote_clarity:['R3'],workmanship:['R4','R5']},
 'price-does-not-imply-confusion':{quote_clarity:['R1','R2','R3'],scheduling:['R4'],workmanship:['R5']},
 'response-not-workmanship':{workmanship:['R1','R3','R5'],quote_clarity:['R4']},
 'positive-only':{workmanship:['R1','R4'],quote_clarity:['R2'],response_time:['R3'],other:['R5']},
 'german-negation':{quote_clarity:['R1'],response_time:['R2'],workmanship:['R3'],scheduling:['R4'],other:['R5']},
 'german-quote-friction':{quote_clarity:['R3'],workmanship:['R4','R5']}
};
for(const c of cases)c.gold.praise=positiveLabels[c.id];
