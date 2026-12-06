# Neue TarifWerk-Webseite

Neubau von www.tarifwerk.eu mit gleichen Inhalten und neuem Motion-Design. **www.tarifwerk.eu bleibt unverändert.**
Diese Version ist eine eigene Webseite zum Ausprobieren und Weiterbauen.

- **Online:** https://pyn7r68zsg-lgtm.github.io/TarifWerk/ (sobald GitHub Pages eingeschaltet ist, siehe unten)
- **Offline:** Nach dem ersten Besuch funktionieren alle Seiten, Rechner und Bilder auch ohne Internet. Auf dem Handy über „Zum Home-Bildschirm“ wie eine App nutzbar.
- **Suchmaschinen:** `noindex` + `robots.txt`, damit die Kopie www.tarifwerk.eu keine Konkurrenz macht. Beim Umzug auf die echte Domain entfernen (siehe unten).

## Einmalig: GitHub Pages einschalten

1. Auf GitHub: Repository **TarifWerk** → **Settings** → **Pages**
2. Bei **Build and deployment → Source** die Option **GitHub Actions** wählen
3. Unter **Actions** den Lauf „Neue Webseite auf GitHub Pages“ erneut starten (oder einfach den nächsten Push abwarten)

Danach baut und veröffentlicht jeder Push auf diesen Branch die Seite automatisch.

## Lokal basteln

```bash
cd neue-webseite
npm ci            # einmalig
npm run dev       # Entwicklungsserver mit Live-Reload: http://localhost:4321/TarifWerk/
npm run build     # fertige Seite in dist/ (inkl. Offline-Service-Worker)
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
| Animationen (Scroll, Text, Magnet-Buttons) | `src/scripts/motion.ts` |
| Licht-Hintergrund (WebGL) | `src/components/ShaderBg.astro` |
| Anfrage-Formular (WhatsApp/E-Mail) | `src/components/LeadWizard.astro` |
| Rechner | `src/pages/rechner/` |
| Fotos | `src/assets/img/` (werden beim Build automatisch verkleinert) |
| Logo (Original, unverändert) | `src/assets/tarifwerk-zeichen.png`, `tarifwerk-schriftzug.png` |
| Offline + App-Manifest | `scripts/build-sw.mjs` |

## Anfragen (Leads)

Ohne eigenen Server: Das Formular schreibt die Anfrage fertig vor und schickt sie per **WhatsApp** oder **E-Mail** direkt vom Gerät der Kundin oder des Kunden an TarifWerk. Auf Berater-Seiten geht sie an die WhatsApp-Nummer des jeweiligen Beraters. Auf der Seite selbst wird nichts gespeichert.

## Live-Chat (Chatwoot Cloud)

1. Bei https://app.chatwoot.com anmelden → **Einstellungen → Posteingänge → Neuer Posteingang → Website**
2. Den **Website-Token** kopieren
3. In `src/lib/site.ts` bei `CHATWOOT.websiteToken` eintragen und pushen

Der Chat lädt erst nach Zustimmung der Besucher (DSGVO). Ohne Token bleibt die Seite komplett ohne Fremd-Skripte.

## KI-Bilder (Nano Banana)

Das GitHub-Tool `nano-banana-2-mcp` ist eingerichtet, Google liefert aber erst Bilder, wenn im Google-AI-Studio-Projekt die **Abrechnung (Billing) aktiviert** ist (Free-Tier-Limit für Bildmodelle = 0). Danach können neue Bilder erzeugt und unter `src/assets/img/` abgelegt werden.

## Umzug auf die echte Domain (später)

1. In `src/layouts/Base.astro` die Zeile `<meta name="robots" content="noindex, nofollow" />` entfernen
2. In `scripts/build-sw.mjs` das Schreiben der `robots.txt` anpassen und eine Sitemap ergänzen
3. Beim Build `SITE=https://www.tarifwerk.eu BASE=/` setzen
