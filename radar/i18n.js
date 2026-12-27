// UI copy is authored in both languages. Source review text is never machine-translated.
export let language='en';
try{language=localStorage.getItem('radar-language')==='de'?'de':'en';}catch{}
const pairs=[
['Live-Suche verfügbar. Bewertungen werden bei Google abgerufen und mit KI ausgewertet. Ergebnisse und Quellen bitte prüfen.','Live search is available. Reviews are retrieved from Google and analysed with AI. Review the results and sources before acting.'],
['Ob die Live-Suche verfügbar ist, wird im Suchformular angezeigt. Live-Ergebnisse verwenden Google Places und den angegebenen KI-Anbieter.','Live search availability is shown in the search form. Live results use Google Places and the AI provider shown here.'],
['Was Bewertungen erwähnen.','What reviews mention.'],
['Was erwähnen Bewertungen von Betrieben in diesem Gebiet?','What do reviews of businesses in this area mention?'],
['Deutsche Postleitzahl','German postcode'],['z. B. 97070','e.g. 97070'],
['Nur Betriebsadressen in dieser PLZ. Keine automatische Erweiterung. Wohnorte der Bewertenden und Einsatzorte sind unbekannt.','Only business addresses in this postcode. No automatic expansion. Reviewer residence and job locations are unknown.'],
['Ausdrücklich erweiterte Beispielsuche','Explicitly expanded example search'],

['Wähle als Betriebsinhaber den nächsten kleinen Verbesserungsschritt. Prüfe zuerst, welche Bewertungen ihn stützen und wo die Stichprobe an ihre Grenzen kommt.','Choose the next small improvement for your trade business. First inspect the reviews behind it and where the sample falls short.'],
['Prüfe Belege. Wähle eine Maßnahme. Halte fest, was du daraus lernst.','Inspect the evidence. Choose a next step. Record what you learn.'],
['Erfundenes Übungsszenario','Fictional practice scenario'],['Gemischte Stichprobe','Mixed sample'],['Zu wenige Belege','Too little evidence'],['Ein Betrieb dominiert','One business dominates'],['Gegenteilige Erfahrungen','Contrasting experiences'],['Alte Bewertungen','Old reviews'],['Nur positives Feedback','Positive feedback only'],['Doppelte Texte','Duplicate texts'],['Fehlende Quellenangaben','Missing source metadata'],['Optionale Live-Suche','Optional live search'],

["KundenRadar · Portfolio-Projekt von Raman Chakraborty","Customer Radar · Portfolio project by Raman Chakraborty"],
 [
  "Trade Signals · KundenRadar",
  "Trade Signals · Customer Radar"
 ],
 [
  "Keine Anmeldung. Keine E-Mail. Beispielbericht sofort verfügbar.",
  "No signup. No email. Open the example report instantly."
 ],
 [
  "10 erfundene Bewertungen · ohne API-Aufruf",
  "10 fictional reviews · no API calls"
 ],
 [
  "Beispielbericht öffnen",
  "Open example report"
 ],
 [
  "Live-Suche ist in dieser Demo deaktiviert. Öffne den Beispielbericht ohne Anmeldung.",
  "Live search is disabled in this demo. Open the example report without signing up."
 ],
 [
  "Angebotsvorlage öffnen",
  "Open quote builder"
 ],
 [
  "Portfolio-Projekt von Raman Chakraborty",
  "Portfolio project by Raman Chakraborty"
 ],
 [
  "Es werden keine E-Mail-Adressen erhoben. Der Beispielbericht nutzt ausschließlich erfundene Texte. Live-Suche ist in der öffentlichen Portfolio-Demo deaktiviert.",
  "No email addresses are collected. The example report uses fictional texts only. Live search is disabled in the public portfolio demo."
 ],
 [
  "Unabhängiges Portfolio-Projekt von Raman Chakraborty. Kontakt und Quellcode: github.com/ramanschakra.",
  "Independent portfolio project by Raman Chakraborty. Contact and source: github.com/ramanschakra."
 ],
 [
  "Zur Analyse",
  "Skip to analysis"
 ],
 [
  "So funktioniert’s",
  "How it works"
 ],
 [
  "Was Kunden wollen.",
  "What customers want."
 ],
 [
  "Auf deinem Radar.",
  "On your radar."
 ],
 [
  "Dein Handwerk sitzt. Aber weißt du, worauf Kunden wirklich achten? Entdecke es in den Bewertungen anderer Betriebe in deiner Region.",
  "You know your trade. But do you know what customers really care about? Find out through reviews of other businesses in your area."
 ],
 [
  "Kunden erwarten",
  "Customers expect"
 ],
 [
  "Klare Absprachen",
  "Clear agreements"
 ],
 [
  "Kunden schätzen",
  "Customers value"
 ],
 [
  "Saubere Arbeit",
  "Careful workmanship"
 ],
 [
  "Kunden wünschen sich",
  "Customers want"
 ],
 [
  "Schnelle Rückmeldung",
  "Quick responses"
 ],
 [
  "Dein Gewerk. Deine Region. Neue Perspektiven.",
  "Your trade. Your area. A fresh perspective."
 ],
 [
  "Schematische Darstellung · keine Scan-Ergebnisse",
  "Illustration only · not scan results"
 ],
 [
  "Bis zu 12 Betriebe",
  "Up to 12 businesses"
 ],
 [
  "Bis zu 60 Bewertungen",
  "Up to 60 reviews"
 ],
 [
  "Mit nachvollziehbaren Belegen",
  "With supporting evidence"
 ],
 [
  "DEIN LOKALER KUNDEN-CHECK",
  "YOUR LOCAL CUSTOMER CHECK"
 ],
 [
  "Was zählt in deiner Region?",
  "What matters in your area?"
 ],
 [
  "Zwei Angaben. Ein neuer Blick auf deinen Betrieb.",
  "Two details. A fresh view of your business."
 ],
 [
  "Dein Gewerk",
  "Your trade"
 ],
 [
  "Gewerk auswählen",
  "Select your trade"
 ],
 [
  "Maler und Lackierer",
  "Painters and decorators"
 ],
 [
  "Bauunternehmer",
  "Construction contractors"
 ],
 [
  "Tischler und Schreiner",
  "Carpenters and joiners"
 ],
 [
  "Dachdecker",
  "Roofers"
 ],
 [
  "Zimmerer",
  "Timber framers"
 ],
 [
  "Fliesenleger",
  "Tilers"
 ],
 [
  "Garten- und Landschaftsbau",
  "Gardeners and landscapers"
 ],
 [
  "Photovoltaik",
  "Solar installers"
 ],
 [
  "Putzer",
  "Plasterers"
 ],
 [
  "Stuckateur",
  "Stucco specialists"
 ],
 [
  "Generalunternehmer",
  "General contractors"
 ],
 [
  "Klempner",
  "Sheet metal workers"
 ],
 [
  "Innenausbau/Trockenbau",
  "Interior fit-out / drywall"
 ],
 [
  "Estrichleger",
  "Floor screed installers"
 ],
 [
  "Metallbau",
  "Metalworkers"
 ],
 [
  "SHK – Sanitär, Heizung, Klima",
  "Plumbing, heating and air conditioning"
 ],
 [
  "Elektriker",
  "Electricians"
 ],
 [
  "Stadt oder Postleitzahl",
  "Town or postcode"
 ],
 [
  "z. B. Würzburg oder 97070",
  "e.g. Würzburg or 97070"
 ],
 [
  "Verfügbare Datenquelle wird geprüft …",
  "Checking available data sources …"
 ],
 [
  "Eigene Bewertungsstichprobe einfügen",
  "Add your own review sample"
 ],
 [
  "Anonymisierte Bewertungen, eine pro Zeile",
  "Anonymised reviews, one per line"
 ],
 [
  "Eine anonymisierte Bewertung pro Zeile. Mindestens 5.",
  "One anonymised review per line. At least 5."
 ],
 [
  "Nur Texte, die du für diese Analyse verwenden darfst. Keine Namen, Kontaktdaten oder vertraulichen Angaben. Die Texte werden an den konfigurierten KI-Anbieter übermittelt.",
  "Only use texts you are allowed to analyse. Do not include names, contact details or confidential information. Texts are sent to the configured AI provider."
 ],
 [
  "Radar starten",
  "Start your radar"
 ],
 [
  "Neue Berichte verwenden die gewählte Sprache. Originalbewertungen bleiben unverändert.",
  "New reports use your selected language. Original reviews remain unchanged."
 ],
 [
  "Bis zu 12 Betriebe prüfen, verfügbare Bewertungen lesen und Themen mit Belegen auswerten. Das kann etwa eine Minute dauern …",
  "Checking up to 12 businesses, reading available reviews and identifying themes with evidence. This may take about a minute …"
 ],
 [
  "Erst einmal ansehen?",
  "Want a preview first?"
 ],
 [
  "Beispielbericht öffnen",
  "Open sample report"
 ],
 [
  "Gewerk & Region wählen",
  "Choose your trade and area"
 ],
 [
  "Passend zu deinem Betrieb",
  "Relevant to your business"
 ],
 [
  "Kundenstimmen verstehen",
  "Understand customer feedback"
 ],
 [
  "KI ordnet die Themen, Belege bleiben sichtbar",
  "AI groups themes; evidence stays visible"
 ],
 [
  "Eine gute Idee mitnehmen",
  "Take away a practical idea"
 ],
 [
  "Konkrete Schritte statt einer Punktzahl",
  "Practical steps you can use"
 ],
 [
  "Was du mitnimmst",
  "What you take away"
 ],
 [
  "Weniger Vermutungen.",
  "Less guesswork."
 ],
 [
  "Mehr Kundenperspektive.",
  "More customer insight."
 ],
 [
  "Drei Blickwinkel auf deine nächste Chance, einen guten Eindruck zu hinterlassen.",
  "Three ways to spot your next opportunity to make a good impression."
 ],
 [
  "01 / STÄRKEN",
  "01 / STRENGTHS"
 ],
 [
  "02 / ERWARTUNGEN",
  "02 / EXPECTATIONS"
 ],
 [
  "03 / DEIN NÄCHSTER SCHRITT",
  "03 / YOUR NEXT STEP"
 ],
 [
  "Was gut ankommt",
  "What customers appreciate"
 ],
 [
  "Was Kunden vermissen",
  "What customers are missing"
 ],
 [
  "Was du anders machen kannst",
  "What you can do differently"
 ],
 [
  "Verstehe, welche Erfahrungen Kunden ausdrücklich loben und was Vertrauen schafft.",
  "Understand which experiences customers praise and what builds trust."
 ],
 [
  "Erkenne wiederkehrende Kritik – mit Verweisen auf die tatsächlich ausgewerteten Stimmen.",
  "Spot recurring criticism with references to the reviews actually analysed."
 ],
 [
  "Nimm konkrete Ideen für Angebote, Absprachen und die Organisation deiner Aufträge mit.",
  "Get practical ideas for quotes, customer communication and organising your jobs."
 ],
 [
  "Ein ehrlicher Blick",
  "An honest perspective"
 ],
 [
  "Ein Signal.",
  "A signal."
 ],
 [
  "Kein Urteil über Betriebe.",
  "No verdict on a business."
 ],
 [
  "Welche Bewertungen werden analysiert?",
  "Which reviews are analysed?"
 ],
 [
  "Wie belastbar sind die Ergebnisse?",
  "How reliable are the results?"
 ],
 [
  "Was hat das mit Trade Signals zu tun?",
  "How does this relate to Trade Signals?"
 ],
 [
  "Bei konfigurierter Google-Verbindung werden bis zu zwölf passende Betriebe gesucht und je bis zu fünf von Google nach Relevanz ausgewählte Bewertungen abgerufen. Das ist keine vollständige Auswahl. Alternativ kannst du eine berechtigte, anonymisierte Stichprobe einfügen. Der Beispielbericht verwendet erfundene Demonstrationstexte.",
  "When Google is connected, we search for up to twelve matching businesses and retrieve up to five relevance-selected reviews per business. This is not a complete review set. You can also provide an authorised anonymised sample. The sample report uses fictional demonstration texts."
 ],
 [
  "Bewertungen sind subjektiv und keine repräsentative Marktstudie. Die KI ordnet nur den vorliegenden Texten Themen zu. Häufigkeiten beziehen sich auf diese Stichprobe. Belege helfen dir, die Einordnung selbst zu prüfen.",
  "Reviews are subjective and do not constitute representative market research. AI assigns themes only to the texts provided. Counts refer to this sample. Evidence lets you check the interpretation yourself."
 ],
 [
  "Dieser unabhängige Prototyp untersucht eine Idee zur Kundengewinnung für Trade Signals. Wo ein Thema dazu passt, zeigen wir, wie Angebote, Projektinformationen oder Planung in your workflow helfen könnten. Der Dienst wird nicht von Trade Signals betrieben.",
  "This independent prototype explores a customer acquisition idea for Trade Signals. Where relevant, we show how quotes, project information or planning in your workflow could help. This service is not operated by Trade Signals."
 ],
 [
  "Datenschutz",
  "Privacy"
 ],
 [
  "Methodik",
  "Methodology"
 ],
 [
  "Schließen",
  "Close"
 ],
 [
  "Datenschutz im Prototyp",
  "Privacy in this prototype"
 ],
 [
  "Datenschutzhinweis",
  "privacy notice"
 ],
 [
  "Nutzungsbedingungen",
  "terms of use"
 ],
 [
  "Datenschutzerklärung von Google",
  "Google privacy policy"
 ],
 [
  "Für Google Maps gelten die",
  "Google Maps is subject to the"
 ],
 [
  "und die",
  "and the"
 ],
 [
  "KI-Anbieter:",
  "AI provider:"
 ],
 [
  "wird geladen",
  "loading"
 ],
 [
  "Für die lokale Suche werden Gewerk und Region an Google Places gesendet. Die abgerufenen Bewertungstexte werden ohne Autoren- und Firmennamen zur Themenanalyse an den eingerichteten KI-Anbieter übermittelt. Bei manuellen Stichproben werden die bereitgestellten anonymisierten Texte serverseitig verarbeitet. Bei aktiver KI-Verbindung werden diese Eingaben an den eingerichteten KI-Anbieter gesendet. Gib keine Namen, Kontaktdaten oder vertraulichen Informationen ein.",
  "Local search sends your trade and area to Google Places. Retrieved review texts are sent to the configured AI provider for thematic analysis without reviewer or business names. Manually supplied anonymised texts are processed on the server and sent to the configured AI provider when connected. Do not enter names, contact details or confidential information."
 ],
 [
  "Die Anwendung legt keine Bewertungsdatenbank an und verwendet keine Marketing-Cookies. Technisch notwendige Verbindungsdaten können beim Hosting-Anbieter Vercel verarbeitet werden. Optionale Ereignisprotokollierung ist standardmäßig ausgeschaltet; aktiviert erfasst sie nur festgelegte Ereignisnamen, keine Formular- oder Bewertungstexte.",
  "The app does not create a review database or use marketing cookies. Hosting provider Vercel may process technically necessary connection data. Optional event logging is off by default. When enabled, it records fixed event names only, never form or review texts."
 ],
 [
  ". Beispielberichte enthalten erfundene Texte. Diese lokale Demonstration erfordert keine Übermittlung an einen KI-Anbieter.",
  ". Sample reports contain fictional texts. This local demonstration does not send data to an AI provider."
 ],
 [
  "So entsteht dein Bericht",
  "How your report is created"
 ],
 [
  "1. Die Datenquelle und die Größe der Stichprobe werden offengelegt. 2. Die KI schlägt Themen und zugehörige Belege vor. 3. Der Server prüft Beleg-IDs und berechnet Häufigkeiten aus diesen Zuordnungen. 4. Du kannst die Belege im Bericht nachlesen.",
  "1. We disclose the data source and sample size. 2. AI suggests themes and supporting evidence. 3. The server validates evidence IDs and calculates counts from those assignments. 4. You can read the evidence in the report."
 ],
 [
  "Eine Stimme kann mehreren Themen zugeordnet werden. Eine einzelne Stimme wird ausdrücklich als Einzelbeobachtung gekennzeichnet. Vorschläge sind Orientierung und keine Zusage zu Nachfrage, Umsatz oder Softwarewirkung. Die KI kann Texte falsch einordnen.",
  "One review may relate to several themes. A single review is labelled as an individual observation. Suggestions are guidance, not guarantees of demand, revenue or software outcomes. AI may misinterpret texts."
 ],
 [
  "Lokale Suche konfiguriert: bis zu 12 Betriebe, je bis zu 5 Google-Bewertungen nach Relevanz. Kleine, nicht repräsentative Stichprobe.",
  "Local search connected: up to 12 businesses, each with up to 5 relevance-selected Google reviews. A limited, non-representative sample."
 ],
 [
  "Google Places ist konfiguriert. Für die Auswertung fehlt noch die KI-Verbindung.",
  "Google Places is connected. AI analysis is not connected yet."
 ],
 [
  "Für die lokale Suche fehlt noch der Google-Places-Schlüssel auf dem Server. Eigene Stichproben und Beispielbericht bleiben verfügbar.",
  "The server is missing its Google Places key. Your own samples and the sample report remain available."
 ],
 [
  "Pilotmodus: Keine automatische lokale Suche. Öffne einen Beispielbericht oder füge eine eigene Stichprobe ein.",
  "Pilot mode: automatic local search is unavailable. Open the sample report or add your own sample."
 ],
 [
  "Konfiguration nicht erreichbar",
  "Configuration unavailable"
 ],
 [
  "Nicht verbunden",
  "Not connected"
 ],
 [
  "Dein KundenRadar ist bereit",
  "Your KundenRadar is ready"
 ],
 [
  "Was sagen Kunden in deiner Region?",
  "What are customers in your area saying?"
 ],
 [
  "Schalte die vollständige Auswertung frei: Kundenwünsche, häufig gelobte Stärken, konkrete Handlungsideen und die zugehörigen Belege.",
  "Unlock the full report: customer expectations, frequently praised strengths, practical actions and supporting evidence."
 ],
 [
  "du@dein-betrieb.de",
  "you@your-business.com"
 ],
 [
  "Ich habe den",
  "I have read the"
 ],
 [
  "So sieht dein Bericht aus",
  "Your report preview"
 ],
 [
  "Deine Auswertung",
  "Your report"
 ],
 [
  "Ein Blick ins KundenRadar",
  "A look inside KundenRadar"
 ],
 [
  "Bericht herunterladen",
  "Download report"
 ],
 [
  "Beispielbericht:",
  "Sample report:"
 ],
 [
  "Alle zehn Texte und ihre Auswertung sind erfunden. Keine echten Betriebe, keine lokalen Marktdaten, keine Live-KI-Analyse.",
  "All ten texts and their analysis are fictional. No real businesses, local market data or live AI analysis."
 ],
 [
  "Google-Maps-Stichprobe: bis zu fünf nach Relevanz ausgewählte Bewertungen je Betrieb. Kein vollständiger Marktüberblick und keine gezielte Auswahl negativer Bewertungen.",
  "Google Maps sample: up to five relevance-selected reviews per business. Not a complete market overview or a targeted selection of negative reviews."
 ],
 [
  "Analyse deiner bereitgestellten Stichprobe. Die Ortsangabe wurde nicht unabhängig geprüft. Kein repräsentatives Ergebnis für die gesamte Region.",
  "Analysis of your supplied sample. The location was not independently verified. Not representative of the entire area."
 ],
 [
  "In dieser Stichprobe wurden keine ausreichend belegten Beschwerden gefunden. Die folgenden Stärken zeigen, welche Erwartungen du erfüllen solltest.",
  "No sufficiently supported complaints were found in this sample. The following strengths indicate expectations you can aim to meet."
 ],
 [
  "Verbesserungspotenzial",
  "Room for improvement"
 ],
 [
  "Darauf kommt es an",
  "What matters"
 ],
 [
  "Vom Zuhören zum Handeln",
  "From listening to action"
 ],
 [
  "Drei Ideen? Fang mit einer an.",
  "Three ideas? Start with one."
 ],
 [
  "Aus dieser Stichprobe wurden keine konkreten Handlungsvorschläge abgeleitet.",
  "No concrete actions could be derived from this sample."
 ],
 [
  "In dieser Stichprobe wurde kein ausreichend belegtes Thema zugeordnet.",
  "No sufficiently supported theme was identified in this sample."
 ],
 [
  "Einzelbeobachtung",
  "Individual observation"
 ],
 [
  "Dein Werkzeug fürs Büro",
  "Your tool for the office"
 ],
 [
  "Gute Absprachen brauchen einen festen Platz.",
  "Good agreements need a place to live."
 ],
 [
  "Trade Signals ausprobieren",
  "Try Trade Signals"
 ],
 [
  "Öffnet die offizielle Trade Signals-Website.",
  "Opens the official Trade Signals website."
 ],
 [
  "Trade Signals kann die Organisation unterstützen. Es garantiert keine besseren Bewertungen oder mehr Aufträge.",
  "Trade Signals can help you organise your business. It does not guarantee better reviews or more jobs."
 ],
 [
  "Angebote klar strukturieren",
  "Structure your quotes clearly"
 ],
 [
  "Leistungen und Positionen übersichtlich zusammenstellen.",
  "Organise services and line items clearly in your workflow."
 ],
 [
  "Aufträge und Einsätze planen",
  "Plan jobs and assignments"
 ],
 [
  "Baustellen und Mitarbeiter in der Plantafel organisieren.",
  "Organise sites and staff on the planning board."
 ],
 [
  "Projektinformationen zusammenhalten",
  "Keep project information together"
 ],
 [
  "Notizen, Fotos und Dokumente in der Projektmappe bündeln.",
  "Keep notes, photos and documents in the project folder."
 ],
 [
  "Vom Angebot zur Rechnung",
  "From quote to invoice"
 ],
 [
  "Rechnungen aus vorhandenen Auftragsinformationen erstellen.",
  "Create invoices from existing job information."
 ],
 [
  "Erfundener Demonstrationstext",
  "Fictional demonstration text"
 ],
 [
  "Vom Nutzer bereitgestellter, nicht unabhängig geprüfter Text",
  "User-supplied text, not independently verified"
 ],
 [
  "Auf Google Maps ansehen",
  "View on Google Maps"
 ],
 [
  "Google-Nutzer",
  "Google user"
 ],
 [
  "Google Maps · Auswahl nach Relevanz",
  "Google Maps · selected by relevance"
 ],
 [
  "Vom Nutzer bereitgestellte Stichprobe",
  "User-supplied sample"
 ],
 [
  ". Themenzuordnung durch KI kann fehlerhaft sein. Häufigkeiten beziehen sich nur auf diese Stichprobe; eine Stimme kann mehrere Themen berühren. Rezensionen belegen subjektive Erfahrungen, keine festgestellten Tatsachen.",
  ". AI theme assignments may be incorrect. Counts refer only to this sample; one review may touch on several themes. Reviews reflect subjective experiences, not established facts."
 ],
 [
  "Die Analyse ist gerade nicht erreichbar. Bitte erneut versuchen.",
  "Analysis is currently unavailable. Please try again."
 ],
 [
  "Die Analyse ist fehlgeschlagen.",
  "Analysis failed."
 ],
 [
  "Die Analyse dauert zu lange. Bitte noch einmal versuchen.",
  "Analysis is taking too long. Please try again."
 ],
 [
  "Die Auswertung konnte nicht vorbereitet werden.",
  "The report could not be prepared."
 ],
 [
  "Die Auswertung ist abgelaufen oder ungültig. Bitte starte eine neue Analyse.",
  "This report has expired or is invalid. Please start a new analysis."
 ],
 [
  "Bitte Gewerk und Ort angeben.",
  "Please enter your trade and location."
 ],
 [
  "Die Stichprobe ist zu lang. Bitte maximal 18.000 Zeichen verwenden.",
  "The sample is too long. Please use no more than 18,000 characters."
 ],
 [
  "Für eine Analyse bitte mindestens fünf unterschiedliche, anonymisierte Bewertungen einfügen. Alternativ kannst du den Beispielbericht öffnen.",
  "Please add at least five different anonymised reviews, or open the sample report."
 ],
 [
  "Die KI-Verbindung ist noch nicht eingerichtet. Der Beispielbericht ist bereits verfügbar.",
  "AI is not connected yet. The sample report is available."
 ],
 [
  "Für dieses Gewerk und diesen Ort wurden weniger als fünf Textbewertungen gefunden. Probiere einen größeren Ort oder ein anderes Gewerk.",
  "Fewer than five text reviews were found for this trade and location. Try a larger town or another trade."
 ],
 [
  "Die KI konnte gerade keinen belegbaren Bericht erstellen. Bitte erneut versuchen. Deine Eingaben bleiben erhalten.",
  "AI could not produce a supported report. Please try again. Your inputs have been preserved."
 ],
 [
  "Das KI-Kontingent ist gerade ausgeschöpft. Bitte etwas warten und erneut versuchen.",
  "The AI quota is currently exhausted. Please wait and try again."
 ],
 [
  "Zu viele Analysen. Bitte in einigen Minuten erneut versuchen.",
  "Too many analyses. Please try again in a few minutes."
 ]
];
pairs.push(
 ['Die Suche ist gerade nicht verfügbar. Bitte versuche es später erneut.','Search is currently unavailable. Please try again later.'],
 ['Erhalte die Kundenwünsche, Stärken und konkreten Handlungsideen für deinen Betrieb.','Get customer expectations, strengths and practical actions for your business.'],
 ['Google Maps liefert bis zu fünf Bewertungen je Betrieb. Die Auswertung zeigt eine Stichprobe, keinen vollständigen Marktüberblick.','Google Maps provides up to five reviews per business. This report covers a sample, not the entire market.'],
 ['Deine nächsten Schritte','Your next steps'],
 ['KI-Auswertung einer begrenzten Stichprobe. Prüfe die Originalbewertungen, bevor du daraus Entscheidungen ableitest.','AI analysis of a limited sample. Check the original reviews before making decisions.'],
 ['Für die Suche senden wir Gewerk und Ort an Google Places. Bewertungstexte werden ohne Autoren- und Firmennamen an unseren KI-Anbieter übermittelt:','Search sends your trade and location to Google Places. Review texts are sent without author or business names to our AI provider:'],
 ['Wir legen keine Bewertungsdatenbank an und verwenden keine Marketing-Cookies. Technische Verbindungsdaten können beim Hosting verarbeitet werden.','We do not create a review database or use marketing cookies. Hosting may process technical connection data.'],
 ['Trade Signals KundenRadar Startseite','Trade Signals KundenRadar home'],['Dein KundenRadar Bericht','Your KundenRadar report'],['So funktioniert KundenRadar','How KundenRadar works'],
 ['Schematische Radarillustration: Kundenstimmen werden zu Themen wie Rückmeldung, Absprachen und sauberer Arbeit. Keine lokalen Ergebnisse.','Schematic radar illustration: customer feedback becomes themes such as responses, agreements and careful workmanship. Not local results.'],
 ['WAS KUNDEN VERMISSEN','WHAT CUSTOMERS ARE MISSING'],['WAS GUT ANKOMMT','WHAT CUSTOMERS APPRECIATE'],['IDEEN FÜR DEINEN BETRIEB','IDEAS FOR YOUR BUSINESS'],['TEXTGRUNDLAGE','REVIEW TEXTS'],['Unabhängiges Portfolio-Projekt. Keine Zusage zu Umsatz oder Nachfrage.','Independent portfolio project. No guarantees of revenue or demand.'],
 ['Ungültige Anfrage.','Invalid request.'],['Anfrage nicht erlaubt.','Request not allowed.'],['Methode nicht erlaubt.','Method not allowed.'],['Diese Methode wird nicht unterstützt.','This method is not supported.'],
 ['Der Google-Places-Schlüssel fehlt auf dem Server. Bitte Server neu starten oder Vercel-Umgebungsvariablen prüfen.','The server is missing its Google Places key. Restart the server or check Vercel environment variables.'],
 ['Google Places verweigert den Zugriff. Prüfe, ob Places API (New) aktiviert, die Abrechnung eingerichtet und der Schlüssel dafür freigegeben ist.','Google Places denied access. Check that Places API (New) is enabled, billing is active and the key has access.'],
 ['Das Google-Places-Kontingent ist erreicht. Bitte später erneut versuchen.','The Google Places quota has been reached. Please try again later.'],['Google Places konnte nicht erreicht werden. Bitte Internetverbindung prüfen und erneut versuchen.','Google Places could not be reached. Check your connection and try again.'],['Google Places konnte die Suche nicht ausführen. Bitte Gewerk und Ort prüfen.','Google Places could not run the search. Check your trade and location.'],
 ['Die KI konnte die Anfrage nicht verarbeiten. Bitte API-Schlüssel und konfiguriertes Modell prüfen.','AI could not process the request. Check the API key and configured model.'],['Der KI-Schlüssel wurde nicht akzeptiert. Bitte einen gültigen OpenAI-Schlüssel auf dem Server hinterlegen.','The AI key was rejected. Configure a valid OpenAI key on the server.'],['Die KI verweigert den Zugriff. Bitte KI-Schlüssel und API-Freigabe prüfen.','AI denied access. Check the AI key and API permissions.']
);
const english=new Map(pairs),originals=new WeakMap();
export function translate(text){
 if(language!=='en')return text;
 const trimmed=text.trim(),arrow=trimmed.match(/^(.*?)(\s*[↗↓])$/);
 let out=english.get(trimmed);
 if(!out&&trimmed.endsWith('.')&&english.has(trimmed.slice(0,-1)))out=english.get(trimmed.slice(0,-1))+'.';
 if(!out&&arrow&&english.has(arrow[1]))out=english.get(arrow[1])+arrow[2];
 if(!out){for(const [source,target]of pairs)if(source.startsWith('. ')&&trimmed.endsWith(source)){out=trimmed.slice(0,-source.length)+target;break;}}
 if(!out)out=trimmed.replace(/^(\d+) Stimmen$/,'$1 reviews').replace(/^(\d+) Betriebe$/,'$1 businesses').replace(/^· (\d+) Betriebe$/,'· $1 businesses').replace(/^analysierte Stimmen$/,'reviews analysed').replace(/^belegte Themen$/,'supported themes').replace(/^Textbewertungen analysiert$/,'text reviews analysed').replace(/^Betriebe untersucht$/,'businesses checked').replace(/^belegte Themen gefunden$/,'supported themes found').replace(/^Textgrundlage & Belege ansehen \((\d+)\)$/,'View review texts and evidence ($1)').replace(/^Dein Blick auf /,'Your view of ').replace(/^Beleg (R\d+) ansehen$/,'View evidence $1');
 return text.replace(trimmed,out);
}
export function localize(root=document){
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;
 while((node=walker.nextNode())){
 if(node.parentElement?.closest('script,style,[data-source-text]'))continue;
 const record=originals.get(node),source=record&&node.nodeValue===record.rendered?record.source:node.nodeValue;
 const rendered=translate(source);originals.set(node,{source,rendered});node.nodeValue=rendered;
 }
 for(const el of [...(root.nodeType===1?[root]:[]),...root.querySelectorAll('[placeholder],[aria-label]')])for(const attr of ['placeholder','aria-label']){
 if(!el.hasAttribute(attr))continue;
 const key='i18n'+attr.replace('-',''),source=el.dataset[key]??el.getAttribute(attr);el.dataset[key]=source;el.setAttribute(attr,translate(source));
 }
 document.documentElement.lang=language;
 document.title=language==='en'?'Customer Radar — Understand business reviews':'KundenRadar — Bewertungen von Betrieben verstehen';
}
export function setLanguage(value){language=value==='en'?'en':'de';try{localStorage.setItem('radar-language',language);}catch{}localize();}
