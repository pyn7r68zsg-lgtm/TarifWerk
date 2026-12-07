# Neue TarifWerk-Webseite

Neubau von www.tarifwerk.eu mit gleichen Inhalten und neuem Motion-Design. **www.tarifwerk.eu bleibt unverändert.**
Diese Version ist eine eigene Webseite zum Ausprobieren und Weiterbauen.

- **Online:** https://pyn7r68zsg-lgtm.github.io/TarifWerk/
- **Offline:** Nach dem ersten Besuch funktionieren alle Seiten, Rechner und Bilder auch ohne Internet. Auf dem Handy über „Zum Home-Bildschirm“ wie eine App nutzbar.
- **Suchmaschinen:** `noindex` + `robots.txt`, damit die Kopie www.tarifwerk.eu keine Konkurrenz macht. Für die echte Domain einfach mit `INDEX=1` bauen (siehe unten).

## Veröffentlichen (automatisch)

Jeder Push auf `claude/tarifwerk-website-review-4mk5bw` (oder `main`) mit Änderungen in `neue-webseite/` startet den Workflow
„Neue Webseite auf GitHub Pages“ (`.github/workflows/pages.yml`). Er baut die Seite und legt das Ergebnis in den Branch
`gh-pages`, den GitHub Pages veröffentlicht. Nach 1–2 Minuten ist die Änderung online. Den Branch `gh-pages` nie von Hand bearbeiten.

## Lokal basteln

```bash
cd neue-webseite
npm ci            # einmalig
npm run dev       # Entwicklungsserver mit Live-Reload: http://localhost:4321/TarifWerk/
npm run build     # fertige Seite in dist/ (inkl. Vorschaubilder für geteilte Links + Offline-Service-Worker)
npm run preview   # fertige Seite ansehen
```

## Wo steht was?

| Was | Wo |
| --- | --- |
| Telefon, WhatsApp, E-Mail, Bewertung, Chatwoot | `src/lib/site.ts` |
| Bewertungen, echte Fälle („vorher/heute“) | `src/lib/data.ts` |
| Leistungen, Berater, Städte, alle Texte | `src/data/*.json` (aus dem Crawl erzeugt) |
| Inhalte neu von www.tarifwerk.eu holen | `_inhalt/` (Crawl) → `python3 scripts/inhalt.py` |
| Farben, Schrift, Buttons, Karten | `src/styles/global.css` |
| Animationen (Scroll, Text, Magnet-Buttons) | `src/scripts/motion.ts` (lädt erst nach dem ersten Bild) |
| Große Überschrift im ersten Bildschirm (Animation ohne Skript) | `scripts/build-hero.mjs` + `src/styles/global.css` |
| Licht-Hintergrund (WebGL) | `src/components/ShaderBg.astro` |
| Anfrage-Formular (WhatsApp/E-Mail) | `src/components/LeadWizard.astro` |
| Rechner | `src/pages/rechner/` |
| Fotos | `src/assets/img/` (werden beim Build automatisch verkleinert) |
| Logo (Original, unverändert) | `src/assets/tarifwerk-zeichen.png`, `tarifwerk-schriftzug.png` |
| Offline + App-Manifest | `scripts/build-sw.mjs` |
| Vorschaubilder für WhatsApp/Facebook/LinkedIn | `scripts/build-og.mjs` (werden beim Build für jede Seite erzeugt) |
| Schnelle Antworten (Chat-Ersatz) | `src/components/Assistent.astro`, Wissen aus den FAQ: `src/pages/assistent.json.ts` |

## Anfragen (Leads)

Ohne eigenen Server: Das Formular schreibt die Anfrage fertig vor und schickt sie per **WhatsApp** oder **E-Mail** direkt vom Gerät der Kundin oder des Kunden an TarifWerk. Auf Berater-Seiten geht sie an die WhatsApp-Nummer des jeweiligen Beraters. Auf der Seite selbst wird nichts gespeichert.

## Schnelle Antworten (statt Live-Chat)

Unten links (Desktop) bzw. in der Leiste unten (Handy) öffnet sich „Schnelle Antworten“: Besucher tippen ihre Frage,
die Seite zeigt sofort die passende Antwort aus den FAQ-Texten aller Seiten, schlägt die passende Seite vor und übergibt
mit einem Tipp per WhatsApp an TarifWerk (Frage schon vorausgefüllt). Keine KI, kein Drittanbieter, funktioniert offline.
Neue Fragen kommen automatisch dazu, sobald sie als FAQ auf einer Seite stehen.

**Optional: echter Live-Chat (Chatwoot Cloud).** Bei https://app.chatwoot.com einen Website-Posteingang anlegen, den
**Website-Token** in `src/lib/site.ts` bei `CHATWOOT.websiteToken` eintragen und pushen. Dann erscheint in den Schnellen
Antworten „Live-Chat mit dem Team starten“; geladen wird Chatwoot erst nach Zustimmung (DSGVO).

## Bilder

- Alle Fotos stammen von www.tarifwerk.eu (`src/assets/img/`), das Logo ist unverändert.
- **Vorschaubilder** für geteilte Links erzeugt `scripts/build-og.mjs` bei jedem Build selbst (Logo, Seitentitel, Google-Bewertung, Foto).
- **KI-Bilder (Nano Banana):** Das Tool `nano-banana-2-mcp` ist eingerichtet. Google liefert Bilder erst, wenn im
  Google-AI-Studio-Projekt die **Abrechnung (Billing)** aktiv ist (Free-Tier-Limit für Bildmodelle = 0). Neue Bilder einfach
  unter `src/assets/img/` ablegen und im Code mit `img('…')` einbinden.

## Umzug auf die echte Domain (später)

Mit einem Schalter: beim Build `INDEX=1 SITE=https://www.tarifwerk.eu BASE=/ npm run build` setzen
(im Workflow `.github/workflows/pages.yml` beim Schritt `npm run build` unter `env`). Dann

- entfällt `noindex`, jede Seite bekommt einen Canonical-Link,
- entstehen `sitemap.xml` und eine `robots.txt`, die Suchmaschinen zulässt und auf die Sitemap zeigt.

Ohne `INDEX=1` bleibt alles wie jetzt (nicht indexiert).
