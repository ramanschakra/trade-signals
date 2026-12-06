import {example} from './example.js';
import {exampleEn} from './example-en.js';
import {language,translate,localize,setLanguage} from './i18n.js';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function track(event){try{navigator.sendBeacon('/api/track',new Blob([JSON.stringify({tool:'radar',event})],{type:'application/json'}));}catch{}}
const FEATURES={quotes:['Angebote klar strukturieren','Leistungen und Positionen übersichtlich zusammenstellen.'],planning:['Aufträge und Einsätze planen','Baustellen und Mitarbeiter in der Plantafel organisieren.'],documentation:['Projektinformationen zusammenhalten','Notizen, Fotos und Dokumente in der Projektmappe bündeln.'],invoices:['Vom Angebot zur Rechnung','Rechnungen aus vorhandenen Auftragsinformationen erstellen.']};
let current=null,busy=false;
// Keep canonical German trade values for German-market Places searches.
for(const option of $('trade').options)if(option.textContent.trim()!=='Gewerk auswählen')option.value=option.textContent;
$('language-selector').value=language;
localize();
$('language-selector').addEventListener('change',e=>{setLanguage(e.target.value);if(current?.meta.demo)render(structuredClone(language==='en'?exampleEn:example));updateCaption();});
track('view');
async function configure(){
 try{const r=await fetch('/api/radar');if(!r.ok)throw new Error();const c=await r.json();
 $('ai-provider').textContent=c.provider;
 $('analyse-button').disabled=!(c.localSearchReady&&c.aiReady);
 $('mode-note').hidden=c.localSearchReady&&c.aiReady;
 if(!$('mode-note').hidden)$('mode-note').textContent='Live-Suche ist in dieser Demo deaktiviert. Öffne den Beispielbericht ohne Anmeldung.';
 }catch{$('mode-note').hidden=false;$('mode-note').textContent='Live-Suche ist in dieser Demo deaktiviert. Öffne den Beispielbericht ohne Anmeldung.';$('ai-provider').textContent='Nicht verbunden';}
 localize();
}
configure();
$('show-example').addEventListener('click',()=>{render(structuredClone(language==='en'?exampleEn:example));track('example');});
$('radar-form').addEventListener('submit',async e=>{
 e.preventDefault();if(busy)return;
 const trade=$('trade').value,place=$('place').value.trim();
 $('error').hidden=true;
 busy=true;$('language-selector').disabled=true;document.body.classList.add('is-scanning');$('analyse-button').disabled=true;$('loading').hidden=false;$('radar-form').setAttribute('aria-busy','true');$('report').hidden=true;track('start');
 try{const r=await fetch('/api/radar',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({trade,place,language}),signal:AbortSignal.timeout(130000)});let d;try{d=await r.json();}catch{throw new Error('Die Analyse ist gerade nicht erreichbar. Bitte erneut versuchen.');}if(!r.ok)throw new Error(d.error||'Die Analyse ist fehlgeschlagen.');render(d);track('result');}
 catch(error){showError(error.name==='TimeoutError'?'Die Analyse dauert zu lange. Bitte noch einmal versuchen.':error.message);track('error');}
 finally{busy=false;$('language-selector').disabled=false;document.body.classList.remove('is-scanning');$('analyse-button').disabled=false;$('loading').hidden=true;$('radar-form').removeAttribute('aria-busy');}
});
function customerError(message){return /API|Schlüssel|places.googleapis.com|Abrechnung|KI-Verbindung|Kontingent|Freigabe|Google Places/.test(message)?'Die Suche ist gerade nicht verfügbar. Bitte versuche es später erneut.':message;}
function showError(message){message=customerError(message);$('error').textContent=translate(message);$('error').hidden=false;}
function refs(ids){return `<div class="evidence">${ids.map(id=>`<a href="#source-${esc(id)}" data-source="${esc(id)}" aria-label="Beleg ${esc(id)} ansehen">${esc(id)}</a>`).join('')}</div>`;}
function themeExcerpt(ids){const r=current?.reviews.find(r=>r.id===ids[0]);return r?`<blockquote class="review-excerpt" data-source-text>„${esc(r.text.slice(0,240))}${r.text.length>240?' …':''}“ <a href="#source-${esc(r.id)}" data-source="${esc(r.id)}">${esc(r.id)}</a></blockquote>`:'';}
function themes(items){return items.length?items.map(t=>`<article class="theme"><div class="theme-title"><span>${esc(t.theme)}</span><span class="count">${t.count===1?'Einzelbeobachtung':`${esc(t.count)} Stimmen`}</span></div><p>${esc(t.what)}</p>${themeExcerpt(t.evidenceIds)}${refs(t.evidenceIds)}</article>`).join(''):'<p class="empty">In dieser Stichprobe wurde kein ausreichend belegtes Thema zugeordnet.</p>';}
function render(data){
 current=data;
 const m=data.meta,fit=[...new Set(data.opportunities.map(o=>o.feature).filter(x=>FEATURES[x]))];
 const cta=new URL('/vorlage/',location.origin);
 $('report').innerHTML=`<div class="report-top"><div><div class="eyebrow"><span class="dot" style="background:#16845f"></span> ${m.demo?'So sieht dein Bericht aus':'Deine Auswertung'}</div><h2>${m.demo?'Ein Blick ins KundenRadar':`${esc(translate(m.trade))} · ${esc(m.place)}`}</h2></div>${m.googlePlaces?'':'<button class="btn secondary" id="download-report">Bericht herunterladen ↓</button>'}</div>
 ${m.demo?'<div class="sample-banner"><strong>Beispielbericht:</strong> Alle zehn Texte und ihre Auswertung sind erfunden. Keine echten Betriebe, keine lokalen Marktdaten, keine Live-KI-Analyse.</div>':m.googlePlaces?'<div class="sample-banner">Google Maps liefert bis zu fünf Bewertungen je Betrieb. Die Auswertung zeigt eine Stichprobe, keinen vollständigen Marktüberblick.</div>':'<div class="sample-banner">Analyse deiner bereitgestellten Stichprobe. Die Ortsangabe wurde nicht unabhängig geprüft. Kein repräsentatives Ergebnis für die gesamte Region.</div>'}
 <div class="report-meta"><span><b>${esc(m.reviews)}</b> analysierte Stimmen</span><span><b>${esc(data.complaints.length+data.praise.length)}</b> belegte Themen</span><span>${esc(m.source)}${m.googlePlaces?' · '+esc(m.businesses)+' Betriebe':''}</span></div>
 <div class="report-summary">${esc(data.summary)}</div>
 ${!data.complaints.length?'<p class="fine">In dieser Stichprobe wurden keine ausreichend belegten Beschwerden gefunden. Die folgenden Stärken zeigen, welche Erwartungen du erfüllen solltest.</p>':''}<div class="report-columns ${!data.complaints.length||!data.praise.length?'single-column':''}">${data.complaints.length?`<section class="report-panel"><div class="eyebrow" style="color:#a84439">Verbesserungspotenzial</div><h3>Was Kunden vermissen</h3>${themes(data.complaints)}</section>`:''}${data.praise.length?`<section class="report-panel"><div class="eyebrow" style="color:#16845f">Darauf kommt es an</div><h3>Was gut ankommt</h3>${themes(data.praise)}</section>`:''}</div>
 <section class="opportunities report-panel"><div class="eyebrow">Vom Zuhören zum Handeln</div><h3>Deine nächsten Schritte</h3>${data.opportunities.length?data.opportunities.map((o,i)=>`<article class="action"><span class="action-number">0${i+1}</span><div><h4>${esc(o.title)}</h4><p>${esc(o.action)}</p>${refs(o.evidenceIds)}</div></article>`).join(''):'<p class="empty">Aus dieser Stichprobe wurden keine konkreten Handlungsvorschläge abgeleitet.</p>'}</section>
 ${fit.length?`<section class="product-bridge"><div><div class="eyebrow">Dein Werkzeug fürs Büro</div><h3>Gute Absprachen brauchen einen festen Platz.</h3>${fit.slice(0,2).map(key=>`<p><strong>${esc(FEATURES[key][0])}.</strong> ${esc(FEATURES[key][1])}</p>`).join('')}</div><div><a class="btn dark-button" id="product-cta" href="${esc(cta.href)}" target="_blank" rel="noopener noreferrer">Angebotsvorlage öffnen ↗</a></div></section>`:''}
 <details class="sources" id="sources"><summary>Textgrundlage & Belege ansehen (${esc(m.reviews)})</summary>${data.reviews.map(r=>`<article class="source-item" id="source-${esc(r.id)}"><strong>${esc(r.id)}${r.business?' · '+esc(r.business):''}</strong><p data-source-text>${esc(r.text)}</p><small>${m.demo?'Erfundener Demonstrationstext':m.googlePlaces?googleAttribution(r):'Vom Nutzer bereitgestellter, nicht unabhängig geprüfter Text'}</small></article>`).join('')}</details>
 <p class="report-disclaimer">KI-Auswertung einer begrenzten Stichprobe. Prüfe die Originalbewertungen, bevor du daraus Entscheidungen ableitest.</p>`;
 localize($('report'));$('report').hidden=false;$('report').tabIndex=-1;$('report').focus({preventScroll:true});$('report').scrollIntoView({behavior:'smooth',block:'start'});
 $('download-report')?.addEventListener('click',download);
 $('product-cta')?.addEventListener('click',()=>track('cta_click'));
 $('report').querySelectorAll('[data-source]').forEach(link=>link.addEventListener('click',()=>{$('sources').open=true;track('source_open');}));
}
function googleAttribution(r){
 const link=(url,label)=>{try{const u=new URL(url);return u.protocol==='https:'&&(u.hostname==='google.com'||u.hostname.endsWith('.google.com'))?`<a href="${esc(u.href)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`:esc(label);}catch{return esc(label);}};
 return `${link(r.author?.url,r.author?.name||'Google-Nutzer')} · ${r.rating?esc(r.rating)+' / 5 · ':''}${link(r.url||r.businessUrl,'Auf Google Maps ansehen')}${r.publishedAt?' · '+esc(new Date(r.publishedAt).toLocaleDateString('de-DE')):''}`;
}
function download(){
 if(!current||current.meta.googlePlaces)return;const d=current;
 const text=[`KUNDENRADAR — ${d.meta.demo?(language==='en'?'FICTIONAL EXAMPLE':'ERFUNDENES BEISPIEL'):d.meta.trade+' · '+d.meta.place}`,`${language==='en'?'Source':'Quelle'}: ${d.meta.source}`,`${d.meta.reviews} ${language==='en'?'reviews. Not representative market research.':'Stimmen. Keine repräsentative Marktanalyse.'}`,d.summary,'WAS KUNDEN VERMISSEN',...d.complaints.map(t=>`${t.theme}: ${t.what} [${t.evidenceIds.join(', ')}]`),'WAS GUT ANKOMMT',...d.praise.map(t=>`${t.theme}: ${t.what} [${t.evidenceIds.join(', ')}]`),'IDEEN FÜR DEINEN BETRIEB',...d.opportunities.map(o=>`${o.title}: ${o.action}`),'TEXTGRUNDLAGE',...d.reviews.map(r=>`${r.id}: ${r.text}`),'Unabhängiges Portfolio-Projekt. Keine Zusage zu Umsatz oder Nachfrage.'].map(translate).join('\n\n');
 const blob=new Blob([text],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='kundenradar-bericht.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);track('download');
}
for(const button of document.querySelectorAll('[data-dialog]'))button.addEventListener('click',()=>$(button.dataset.dialog).showModal());
for(const dialog of document.querySelectorAll('dialog')){dialog.querySelector('.close-dialog').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});}

function updateCaption(){const caption=$('radar-caption');if(caption)caption.textContent=translate($('place').value.trim()?`Dein Blick auf ${$('place').value.trim()}`:'Dein Gewerk. Deine Region. Neue Perspektiven.');}
$('place').addEventListener('input',updateCaption);
