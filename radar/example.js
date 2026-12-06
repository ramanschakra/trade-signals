// Entirely fictional, authored demonstration data. Never label this as local findings or live AI.
export const example={
 summary:'In dieser erfundenen Beispielstichprobe fallen klare Absprachen und sorgfältige Arbeit positiv auf. Kritik betrifft vor allem ausbleibende Rückmeldungen und unklare Angebotspositionen.',
 complaints:[{theme:'Rückmeldungen bleiben aus',what:'In drei Beispieltexten warten Kunden auf eine Antwort oder eine angekündigte Rückmeldung.',evidenceIds:['R1','R4','R7'],count:3},{theme:'Angebote lassen Fragen offen',what:'Zwei Beispieltexte beschreiben unklare Leistungen oder nicht erläuterte Zusatzpositionen.',evidenceIds:['R3','R8'],count:2}],
 praise:[{theme:'Sorgfalt und saubere Übergabe',what:'Drei Beispieltexte loben die saubere Arbeit und den Zustand nach Abschluss.',evidenceIds:['R2','R5','R9'],count:3},{theme:'Verständliche Absprachen',what:'Zwei Beispieltexte heben klare Erklärungen vor dem Auftrag hervor.',evidenceIds:['R6','R10'],count:2}],
 opportunities:[{title:'Eine Rückmeldung konkret vereinbaren',action:'Sag bei jeder Anfrage, wann du dich wieder meldest. Halte offene Rückfragen zusammen mit den Jobnotizen fest.',evidenceIds:['R1','R4','R7'],feature:'documentation'},{title:'Den Leistungsumfang sichtbar machen',action:'Beschreibe im Angebot, was enthalten ist. Kläre mögliche Zusatzarbeiten vor Beginn und halte die Absprache fest.',evidenceIds:['R3','R8','R6'],feature:'quotes'},{title:'Die saubere Übergabe mit einplanen',action:'Nimm Schutz, Reinigung und die gemeinsame Durchsicht in deine Abschlussroutine auf.',evidenceIds:['R2','R5','R9'],feature:null}],
 reviews:[
 {id:'R1',text:'Nach unserer ersten Anfrage kam keine Antwort. Auch die angekündigte Rückmeldung blieb aus.'},
 {id:'R2',text:'Sehr sorgfältig gearbeitet. Nach dem Streichen war alles sauber und ordentlich hinterlassen.'},
 {id:'R3',text:'Im Angebot war für uns nicht klar, ob das Abkleben enthalten ist. Das mussten wir erst nachfragen.'},
 {id:'R4',text:'Die Arbeit war in Ordnung, aber auf unsere Nachricht zum Termin mussten wir mehrfach nachhaken.'},
 {id:'R5',text:'Die Böden wurden geschützt und die Wohnung wurde sauber übergeben. Das fanden wir sehr angenehm.'},
 {id:'R6',text:'Vor dem Start wurde verständlich erklärt, was im Preis enthalten ist und welche Schritte geplant sind.'},
 {id:'R7',text:'Wir sollten einen Rückruf erhalten. Erst nach einer weiteren Anfrage hatten wir wieder Kontakt.'},
 {id:'R8',text:'Bei einigen Zusatzpositionen fehlte uns die Erklärung. Wir hätten das gern vorher genauer besprochen.'},
 {id:'R9',text:'Saubere Kanten und eine ordentliche Übergabe. Wir sind mit dem Ergebnis zufrieden.'},
 {id:'R10',text:'Unsere Fragen wurden vor dem Auftrag gut beantwortet. So wussten wir, was uns erwartet.'}
 ],
 meta:{trade:'Maler und Lackierer',place:'Beispielregion',reviews:10,businesses:null,source:'Erfundene Demonstrationsstichprobe',demo:true,provider:'Redaktionelles Beispiel – keine Live-KI-Analyse'}
};

// Fictional source metadata is explicit so concentration and date rules can be inspected.
example.complaints[0].topic='response_time';
example.complaints[1].topic='quote_clarity';
example.complaints[1].counterEvidenceIds=['R6'];
example.praise[0].topic='workmanship';
example.praise[1].topic='quote_clarity';
example.opportunities=example.opportunities.slice(0,2);
example.opportunities[0].topic='response_time';
example.opportunities[1].topic='quote_clarity';
example.opportunities[1].evidenceIds=['R3','R8'];
example.opportunities[1].counterEvidenceIds=['R6'];
for(const r of example.reviews){r.businessId=['R4','R5','R6'].includes(r.id)?'B':['R2','R10'].includes(r.id)?'C':'A';r.business='Example business '+r.businessId;r.publishedAt='2026-10-'+String(5+Number(r.id.slice(1))).padStart(2,'0')+'T12:00:00Z';}
example.meta.businesses=3;
