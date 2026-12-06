import leistungenData from '../data/leistungen.json';
import beraterData from '../data/berater.json';
import staedteData from '../data/staedte.json';
import seitenData from '../data/seiten.json';

export type Leistung = (typeof leistungenData.items)[number];
export const LEISTUNGEN = leistungenData.items;
export const KATEGORIEN = leistungenData.categories;
export const BERATER = beraterData.items;
export const TEAM = beraterData.team;
export const STAEDTE = staedteData;
export const SEITEN = seitenData as Record<string, { title: string; description: string; h1: string; blocks: any[]; situations: string[]; ld: string[] }>;

export const THEMEN = LEISTUNGEN.map((l) => l.name);
export const SITUATIONEN = [
  'Ich möchte mich erst einmal orientieren',
  'Ich habe ein konkretes Vorhaben',
  'Ich habe ein Angebot und möchte eine zweite Meinung',
  'Ich möchte bestehende Verträge prüfen lassen',
];
export const ZEITEN = ['Vormittags (8 bis 12 Uhr)', 'Nachmittags (12 bis 17 Uhr)', 'Abends (17 bis 22 Uhr)', 'Am Wochenende', 'Ich bin flexibel'];

// Google-Rezensionen: Auswahl von der Startseite, wörtlich (Stand 23.10.2026).
export const REVIEWS_META = {
  stand: '23.10.2026',
  note: 'Auswahl aus unserem Google-Unternehmensprofil. Zitate wörtlich, Kürzungen mit „…“ markiert, Namen abgekürzt. Hinweis nach § 5b UWG: Wir prüfen nicht, ob die bewertenden Personen unsere Leistung tatsächlich genutzt haben.',
};
export const REVIEWS = [
  { q: 'Wir haben unsere SIM Karten für mich und meine Kinder über Herr Egenolf abgeschlossen und waren sehr zufrieden. Jetzt habe ich auch Solar und Wärmepumpe beraten …', n: 'Lydia G.', t: 'Mobilfunk · Solar & Wärmepumpe' },
  { q: 'Ich bin rundum zufrieden mit TarifWerk. Die Beratung war von Anfang an freundlich, kompetent und professionell. …', n: 'Lucy' },
  { q: 'I appreciate all the support received by Marvin. I just moved to Germany from abroad and finding the best rates stressed me out. …', n: 'Michaela W.', t: 'Umzug nach Deutschland' },
  { q: 'Ich bedanke mich bei Herrn Egenolf für seine freundliche Art und all die Bemühungen', n: 'Hannelore B.' },
  { q: 'Guter Service, gute Verträge. Super Beratung und top Konditionen', n: 'Alessio T.' },
  { q: 'Sehr nette und kompetente Beratung!', n: 'Leila D.' },
  { q: 'Sehr kundenfreundlich und zuverlässig nur weiterzuempfehlen!!!', n: 'Arne' },
];

// Echte Fälle aus der Beratung (Startseite, wörtlich).
export const FAELLE = [
  { t: 'Internet und TV, im Monat', vorher: '240 €', heute: '70 €', v: 240, h: 70, note: 'Für alles, was der Kunde wirklich nutzt.' },
  { t: 'Gleicher Anbieter, im Monat', vorher: '74,95 €', heute: '39,99 €', v: 74.95, h: 39.99, note: 'Gleiche Leistung, neuer Tarif beim bisherigen Anbieter.' },
  { t: 'Strom und Gas, im Monat', vorher: '114 €', heute: '60 €', v: 114, h: 60, note: 'Abschlag für beide Verträge zusammen.' },
  { t: 'Handyvertrag, im Monat', vorher: '25 € + Anrufe', heute: '25 €', v: 33, h: 25, note: 'Vorher kamen 7 bis 9 € für Anrufe dazu. Jetzt mit Flat und mehr Leistung.' },
];
export const FAELLE_NOTE = 'Echte Fälle aus der Beratung von Marvin Egenolf. Namen und Orte nennen wir zum Schutz der Kunden nicht. Wie viel du sparst, hängt von deinem Vertrag ab.';
