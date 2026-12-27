// Shared report/export wording: addresses describe businesses, not reviewers or job sites.
export function scopeLines(scope,language='en'){
 const t=(en,de)=>language==='en'?en:de;
 if(!scope||scope.match!=='business-postal-address')return [t('Business locations are unverified for this supplied sample. The entered location is a label, not a checked boundary.','Betriebsstandorte sind für diese bereitgestellte Stichprobe nicht geprüft. Die Ortsangabe ist ein Label, keine geprüfte Grenze.')];
 return [
 t('Requested postcode: ','Angefragte PLZ: ')+scope.requestedPostcode+' · DE',
 (scope.expanded?t('Expanded search — explicitly selected postcodes: ','Erweiterte Suche — ausdrücklich gewählte PLZ: '):t('Strict search — allowed postcode: ','Strenge Suche — erlaubte PLZ: '))+scope.allowedPostcodes.join(', '),
 ...(scope.originalSamplePreserved?[t('Original reviews retained from the previous search; additional areas were fetched separately. Original retrieval: ','Ursprüngliche Bewertungen aus der vorherigen Suche beibehalten; zusätzliche Gebiete separat abgerufen. Ursprünglicher Abruf: ')+(scope.originalRetrievedAt||'')]:[]),
 ...(scope.includedLocations||[]).map(l=>`${l.postcode}: ${l.businesses} ${t('businesses','Betriebe')} · ${l.reviews} ${t('retrieved text reviews before quality checks','abgerufene Textbewertungen vor Qualitätsprüfung')}`),
 t('Excluded candidates: ','Ausgeschlossene Kandidaten: ')+(scope.excludedOutside||0)+t(' outside the selected postcodes; ',' außerhalb der gewählten PLZ; ')+(scope.excludedUnverified||0)+t(' without a verifiable German postal address.',' ohne prüfbare deutsche Postadresse.'),
 t('Postcodes refer to business addresses. Reviewer residence and job locations are unknown. Search results are limited and may miss eligible businesses.','PLZ beziehen sich auf Betriebsadressen. Wohnorte der Bewertenden und Einsatzorte sind unbekannt. Die begrenzte Suche kann passende Betriebe übersehen.')
 ];
}
