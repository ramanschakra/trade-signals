import {mountDecision} from './decision-ui.js';
import {scenario,originalPostcodeExample,localizeReport} from './scenarios.js';
import {language,translate,localize,setLanguage} from './i18n.js';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function track(event){try{navigator.sendBeacon('/api/track',new Blob([JSON.stringify({tool:'radar',event})],{type:'application/json'}));}catch{}}

let current=null,busy=false,liveReady=false,decisionState={};
// Keep canonical German trade values for German-market Places searches.
for(const option of $('trade').options)if(option.textContent.trim()!=='Gewerk auswählen')option.value=option.textContent;
$('language-selector').value=language;
localize();
$('language-selector').addEventListener('change',e=>{setLanguage(e.target.value);if(current)render(localizeReport(current,language),true);updateCaption();});
track('view');
async function configure(){
 try{const r=await fetch('/api/radar');if(!r.ok)throw new Error();const c=await r.json();
 $('ai-provider').textContent=c.provider;
 liveReady=Boolean(c.localSearchReady&&c.aiReady);$('analyse-button').disabled=!liveReady;
 $('mode-note').hidden=false;
 $('mode-note').textContent=liveReady?'Live-Suche verfügbar. Bewertungen werden bei Google abgerufen und mit KI ausgewertet. Ergebnisse und Quellen bitte prüfen.':'Live-Suche ist in dieser Demo deaktiviert. Öffne den Beispielbericht ohne Anmeldung.';
 if(liveReady)$('analyse-button').closest('details').open=true;
 }catch{$('mode-note').hidden=false;$('mode-note').textContent='Live-Suche ist in dieser Demo deaktiviert. Öffne den Beispielbericht ohne Anmeldung.';$('ai-provider').textContent='Nicht verbunden';}
 localize();
}
configure();
$('show-example').addEventListener('click',()=>{if(busy)return;render(scenario($('scenario').value,language));track('example');});
$('radar-form').addEventListener('submit',e=>{e.preventDefault();runSearch({trade:$('trade').value,place:$('place').value.trim()});});
async function runSearch({trade,place,additionalPostcodes=[],expansionConfirmed=false,searchSnapshot=null}){
 if(busy||!liveReady)return;
 $('error').hidden=true;
 busy=true;$('language-selector').disabled=true;document.body.classList.add('is-scanning');$('analyse-button').disabled=true;$('loading').hidden=false;$('radar-form').setAttribute('aria-busy','true');$('report').hidden=true;track('start');
 try{const r=await fetch('/api/radar',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({trade,place,language,additionalPostcodes,expansionConfirmed,searchSnapshot}),signal:AbortSignal.timeout(130000)});let d;try{d=await r.json();}catch{throw new Error('Die Analyse ist gerade nicht erreichbar. Bitte erneut versuchen.');}if(!r.ok)throw new Error(d.error||'Die Analyse ist fehlgeschlagen.');render(d);track('result');}
 catch(error){showError(error.name==='TimeoutError'?'Die Analyse dauert zu lange. Bitte noch einmal versuchen.':error.message);track('error');}
 finally{busy=false;$('language-selector').disabled=false;document.body.classList.remove('is-scanning');$('analyse-button').disabled=!liveReady;$('loading').hidden=true;$('radar-form').removeAttribute('aria-busy');}
}
function customerError(message){return /API|Schlüssel|places.googleapis.com|Abrechnung|KI-Verbindung|Kontingent|Freigabe|Google Places/.test(message)?'Die Suche ist gerade nicht verfügbar. Bitte versuche es später erneut.':message;}
function showError(message){$('error').closest('details').open=true;if(current)$('report').hidden=false;message=customerError(message);$('error').textContent=translate(message);$('error').hidden=false;}
function render(data,preserveState=false){if(!preserveState)decisionState={};current=data;mountDecision($('report'),data,{lang:language,track,state:decisionState,onScopeChange:options=>{if(data.meta.demo){render(originalPostcodeExample(language));return;}runSearch({trade:data.meta.trade,place:data.meta.searchScope.requestedPostcode,searchSnapshot:options.expansionConfirmed?data.meta.searchSnapshot:null,...options});}});$('report').tabIndex=-1;$('report').focus({preventScroll:true});$('report').scrollIntoView({behavior:'smooth',block:'start'});}
for(const button of document.querySelectorAll('[data-dialog]'))button.addEventListener('click',()=>$(button.dataset.dialog).showModal());
for(const dialog of document.querySelectorAll('dialog')){dialog.querySelector('.close-dialog').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});}

function updateCaption(){const caption=$('radar-caption');if(caption)caption.textContent=translate($('place').value.trim()?`Dein Blick auf ${$('place').value.trim()}`:'Dein Gewerk. Deine Region. Neue Perspektiven.');}
$('place').addEventListener('input',updateCaption);
