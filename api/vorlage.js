import { gemini, clip, bad } from './_lib.js';

// Fixed, rule-based notes (not AI) so nothing legal is invented.
const NOTES = {
  de: { valid: 'Dieses Angebot ist 30 Tage gültig.', extra: 'Zusätzliche oder geänderte Leistungen werden nur nach vorheriger Absprache ausgeführt und gesondert berechnet.', pay: 'Zahlbar innerhalb von 14 Tagen nach Rechnungsstellung ohne Abzug.',
    s19: 'Gemäß § 19 UStG wird keine Umsatzsteuer berechnet (Kleinunternehmerregelung).', s35a: 'Lohn- und Materialkosten werden in der Rechnung getrennt ausgewiesen. Die Lohnkosten können Sie ggf. nach § 35a EStG steuerlich geltend machen.',
    s13b: 'Hinweis: Bei Bauleistungen an andere Bauunternehmer kann die Steuerschuldnerschaft auf den Leistungsempfänger übergehen (§ 13b UStG). Bitte vor Rechnungsstellung prüfen.' },
  en: { valid: 'This quote is valid for 30 days.', extra: 'Additional or changed work will only be carried out after prior agreement and will be charged separately.', pay: 'Payable within 14 days of invoicing without deduction.',
    s19: 'No VAT is charged in accordance with § 19 UStG (German small business regulation).', s35a: 'Labour and material costs are shown separately on the invoice. You may be able to claim the labour costs for tax purposes under § 35a EStG.',
    s13b: 'Note: For construction services provided to other construction businesses, the tax liability may transfer to the recipient (§ 13b UStG). Please check before invoicing.' }
};
function legalNotes({ customer, smallBiz, lang }) {
  const t = NOTES[lang] || NOTES.de, n = [t.valid, t.extra, t.pay];
  if (smallBiz) n.push(t.s19);
  if (customer === 'privat') n.push(t.s35a);
  if (customer === 'gewerbe' && !smallBiz) n.push(t.s13b);
  return n;
}

export default async function handler(req, res) {
  if(req.method==='GET')return res.status(200).json({liveEnabled:process.env.ENABLE_LIVE_AI==='true'&&Boolean(process.env.OPENAI_API_KEY||process.env.GEMINI_API_KEY)});
  if (req.method !== 'POST') return bad(res, 405, 'POST only');
 if(process.env.ENABLE_LIVE_AI!=='true')return res.status(503).json({error:'Live generation is disabled on this portfolio demo. Use the labelled example instead.'});
  const b = req.body || {};
  const trade = clip(b.trade, 60), job = clip(b.job, 120);
  const customer = b.customer === 'gewerbe' ? 'gewerbe' : 'privat';
  const smallBiz = !!b.smallBiz;
  const lang = b.lang === 'en' ? 'en' : 'de';
  if (!trade) return bad(res, 400, b.lang === 'en' ? 'Please choose your trade.' : 'Bitte gib dein Gewerk an.');

  const prompt = `Erstelle eine professionelle Angebotsvorlage für einen deutschen Handwerksbetrieb.
Gewerk: ${trade}
Auftragsart: ${job || 'wähle den häufigsten typischen Auftrag dieses Gewerks'}
Kunde: ${customer === 'privat' ? 'Privatkunde (Sie-Form)' : 'Geschäftskunde (Sie-Form)'}

Antworte NUR als JSON:
{
 "jobTitle": "Bezeichnung des Auftrags, max 8 Wörter",
 "intro": "Einleitungstext, 2-3 Sätze, freundlich-professionell, Bezug auf Anfrage/Besichtigung. OHNE Anrede (keine Zeile wie Sehr geehrte...), die steht schon in der Vorlage",
 "groups": [
   {"name": "Gruppenname, z.B. Vorarbeiten | Hauptleistung | Material | Nebenleistungen",
    "items": [ {"title": "Positionsname, fachlich korrekt", "desc": "Leistungsbeschreibung wie in einem echten Angebot, 1 Satz, max 25 Wörter", "unit": "Std | m² | lfm | Stk | psch"} ]}
 ],
 "outro": "Schlusssatz, 1-2 Sätze, mit Bitte um Auftragserteilung. OHNE Grußformel",
 "checklist": ["4 Dinge, die man in Angeboten dieses Gewerks oft vergisst, je max 10 Wörter"]
}
Ausgabesprache: ${lang === 'en' ? 'ENGLISH – write all text values (jobTitle, intro, group names, titles, desc, outro, checklist) in clear professional English; units stay as given (Std→h, lfm→lm, psch→lump sum allowed)' : 'Deutsch'}.\nRegeln: 3-4 Gruppen, insgesamt 8-14 Positionen, typisch und vollständig für diesen Auftrag (inkl. Baustelleneinrichtung/Anfahrt, Schutzmaßnahmen, Entsorgung, wo passend). KEINE Preise, Mengen oder Eurobeträge. Keine Rechtshinweise (die werden separat ergänzt). Fachsprache wie in echten Leistungsverzeichnissen.`;

  try {
    const out = await gemini(prompt);
    res.status(200).json({ ...out, notes: legalNotes({ customer, smallBiz, lang }) });
  } catch (e) {
    console.error(e);
    bad(res, 500, process.env.VERCEL ? 'Die KI ist gerade nicht erreichbar. Bitte gleich nochmal versuchen.' : 'DEV-Fehler: ' + e.message);
  }
}
