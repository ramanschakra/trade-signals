// Fixed, rule-based notes (not AI) so nothing legal is invented.
const NOTES = {
  de: { valid: 'Dieses Angebot ist 30 Tage gültig.', extra: 'Zusätzliche oder geänderte Leistungen werden nur nach vorheriger Absprache ausgeführt und gesondert berechnet.', pay: 'Zahlbar innerhalb von 14 Tagen nach Rechnungsstellung ohne Abzug.',
    s19: 'Gemäß § 19 UStG wird keine Umsatzsteuer berechnet (Kleinunternehmerregelung).', s35a: 'Lohn- und Materialkosten werden in der Rechnung getrennt ausgewiesen. Die Lohnkosten können Sie ggf. nach § 35a EStG steuerlich geltend machen.',
    s13b: 'Hinweis: Bei Bauleistungen an andere Bauunternehmer kann die Steuerschuldnerschaft auf den Leistungsempfänger übergehen (§ 13b UStG). Bitte vor Rechnungsstellung prüfen.' },
  en: { valid: 'This quote is valid for 30 days.', extra: 'Additional or changed work will only be carried out after prior agreement and will be charged separately.', pay: 'Payable within 14 days of invoicing without deduction.',
    s19: 'No VAT is charged in accordance with § 19 UStG (German small business regulation).', s35a: 'Labour and material costs are shown separately on the invoice. You may be able to claim the labour costs for tax purposes under § 35a EStG.',
    s13b: 'Note: For construction services provided to other construction businesses, the tax liability may transfer to the recipient (§ 13b UStG). Please check before invoicing.' }
};
export function legalNotes({ customer, smallBiz, lang }) {
  const t = NOTES[lang] || NOTES.de, n = [t.valid, t.extra, t.pay];
  if (smallBiz) n.push(t.s19);
  if (customer === 'privat') n.push(t.s35a);
  if (customer === 'gewerbe' && !smallBiz) n.push(t.s13b);
  return n;
}

