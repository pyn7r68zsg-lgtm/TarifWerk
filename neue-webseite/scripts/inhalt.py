#!/usr/bin/env python3
"""Wandelt den Crawl der Live-Seite (_inhalt/seiten.json) in strukturierte Daten für die neue Seite um.

Aufruf:  python3 scripts/inhalt.py
Ergebnis: src/data/leistungen.json, berater.json, staedte.json, seiten.json
Es wird kein Text erfunden: Alles stammt 1:1 aus www.tarifwerk.eu.
"""
import json, re, urllib.parse, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = json.loads((ROOT / '_inhalt/seiten.json').read_text())
OUT = ROOT / 'src/data'
OUT.mkdir(parents=True, exist_ok=True)

THEMEN = {
    'Internet & Mobilfunk': 'internet-glasfaser-tv', 'Strom & Gas': 'strom-gas', 'Versicherungen': 'versicherungen',
    'Sicherheitstechnik': 'sicherheitsloesungen', 'Klimaanlagen': 'klimaanlagen', 'Smart Home': 'smart-home',
    'Solar & Photovoltaik': 'solar-photovoltaik', 'Wärmepumpe': 'waermepumpe', 'Wallbox & E-Mobilität': 'wallbox-e-mobilitaet',
    'Edelmetalle': 'edelmetalle', 'Immobilien': 'immobilien',
}
GENERISCHE_SITUATIONEN = [
    'Ich möchte mich erst einmal orientieren', 'Ich habe ein konkretes Vorhaben',
    'Ich habe ein Angebot und möchte eine zweite Meinung', 'Ich möchte bestehende Verträge prüfen lassen',
]
RATGEBER = {v['h1'][0] if v['h1'] else '': k for k, v in SRC.items() if k.startswith('/ratgeber/')}


def img_file(src):
    if '_next/image' in src:
        return urllib.parse.parse_qs(urllib.parse.urlparse(src).query)['url'][0]
    m = re.search(r'/api/advisors/(\d+)/', src)
    return f'advisor:{m.group(1)}' if m else src


def related_link(label):
    if label in THEMEN:
        return {'label': label, 'href': f'/leistungen/{THEMEN[label]}'}
    if label.startswith('Ratgeber:'):
        t = label.split(':', 1)[1].strip()
        for h1, path in RATGEBER.items():
            if h1 and (h1.startswith(t[:25]) or t.startswith(h1[:25])):
                return {'label': label, 'href': path}
        return {'label': label, 'href': '/ratgeber'}
    return {'label': label, 'href': '/leistungen'}


def cut_wizard(blocks):
    """Formular-Bedienelemente (Schritt 1 von 2 …) und den generischen Fuß-CTA abschneiden."""
    out = []
    for b in blocks:
        if b['t'] == 'p' and b['x'].startswith('Schritt 1 von'):
            break
        if b['t'] == 'h2' and b['x'].startswith('Schick uns deinen Vertrag oder dein Angebot'):
            break
        out.append(b)
    return out


def situations(blocks):
    res, on = [], False
    for b in blocks:
        if b['t'] == 'button' and b['x'] == 'Anderes Thema wählen':
            on = True; continue
        if on and b['t'] == 'button':
            if b['x'] == 'Weiter zum Kontakt': break
            if b['x'] not in GENERISCHE_SITUATIONEN: res.append(b['x'])
    return res


def wizard_note(blocks):
    for b in blocks:
        if b['t'] == 'p' and b['x'].startswith('Wir melden uns nur auf dem Weg'):
            return b['x']
    return None


# ---------------------------------------------------------------- Leistungen
leistungen = []
for path, v in sorted(SRC.items()):
    if not path.startswith('/leistungen/'):
        continue
    slug = path.split('/')[-1]
    bl = v['blocks']
    body = cut_wizard(bl)
    L = {'slug': slug, 'title': v['title'], 'description': v['description'], 'ctas': [], 'points': [], 'forWhom': [],
         'faq': [], 'helpful': {'items': []}, 'related': [], 'situations': situations(bl), 'wizardNote': wizard_note(bl)}
    i = 0
    h1i = next(j for j, b in enumerate(body) if b['t'] == 'h1')
    L['eyebrow'] = body[h1i - 1]['x'] if h1i else None
    L['h1'] = body[h1i]['x']
    L['lead'] = body[h1i + 1]['x']
    state = 'hero'
    for b in body[h1i + 2:]:
        t, x = b['t'], b.get('x', '')
        if t == 'a' and state == 'hero':
            L['ctas'].append({'label': x, 'href': b['href']}); continue
        if t == 'img':
            L['image'] = {'src': img_file(b['src']), 'alt': b.get('alt') or ''}; continue
        if t == 'p' and x == 'Darauf kommt es an':
            state = 'points'; L['pointsEyebrow'] = x; continue
        if t == 'p' and x == 'Für wen das passt':
            state = 'forWhom'; continue
        if t == 'p' and x.startswith('Häufige Fragen'):
            state = 'faq'; L['faqTitle'] = x; continue
        if t == 'p' and x == 'Auch interessant':
            state = 'related'; continue
        if t == 'h3' and x.startswith('Hilfreich'):
            state = 'helpful'; L['helpful']['title'] = x; continue
        if t == 'h2' and state in ('faq', 'forWhom', 'points') and x.startswith('Lass uns'):
            L['ctaTitle'] = x; state = 'cta'; continue
        if t == 'p' and state in ('faq', 'forWhom') and x.startswith('Kostenlose') or (t == 'p' and x == 'Kostenloser Erstkontakt'):
            L['ctaEyebrow'] = x; continue
        if state == 'hero' and t == 'p' and 'Google-Rezensionen' in x:
            continue
        if state == 'points':
            if t == 'h2': L['pointsTitle'] = x
            elif t == 'p' and 'pointsIntro' not in L: L['pointsIntro'] = x
            elif t in ('p', 'li'): L['points'].append(x)
        elif state == 'forWhom' and t == 'li':
            L['forWhom'].append(x)
        elif state == 'faq':
            if t == 'summary': L['faq'].append({'q': x, 'a': ''})
            elif t == 'p' and L['faq'] and not L['faq'][-1]['a']: L['faq'][-1]['a'] = x
        elif state == 'cta':
            if t == 'p' and 'ctaText' not in L: L['ctaText'] = x
            elif t == 'blockquote': L['testimonial'] = {'quote': x}
            elif t == 'figcaption' and 'testimonial' in L: L['testimonial']['caption'] = x
        elif state == 'helpful':
            if t == 'li': L['helpful']['items'].append(x)
            elif t == 'p': L['helpful']['note'] = x
        elif state == 'related' and t == 'li':
            L['related'].append(related_link(x))
    leistungen.append(L)

# Übersicht (Kategorien + Kurzbeschreibung) von /leistungen
cats, cur = [], None
ov = SRC['/leistungen']['blocks']
for b in ov:
    if b['t'] == 'h2' and b['x'] in ('Verträge im Alltag', 'Zuhause & Energie', 'Werte & Immobilien'):
        cur = {'name': b['x'], 'items': []}; cats.append(cur); continue
    if cur and b['t'] == 'li':
        for name, slug in THEMEN.items():
            if b['x'].startswith(name):
                cur['items'].append({'name': name, 'slug': slug, 'short': b['x'][len(name):].strip()}); break
    if b['t'] == 'p' and b['x'] == 'Dein Zuhause':
        break
short = {it['slug']: it for c in cats for it in c['items']}
for L in leistungen:
    L['name'] = next(n for n, s in THEMEN.items() if s == L['slug'])
    L['short'] = short.get(L['slug'], {}).get('short', '')
    L['category'] = next((c['name'] for c in cats for it in c['items'] if it['slug'] == L['slug']), '')
    L['fachpartner'] = 'Fachpartner' in L['short'] or 'Fachpartner' in L['h1']
order = [s for s in THEMEN.values()]
leistungen.sort(key=lambda L: order.index(L['slug']))
(OUT / 'leistungen.json').write_text(json.dumps({'categories': cats, 'items': leistungen}, ensure_ascii=False, indent=1))

# ---------------------------------------------------------------- Berater
idx = SRC['/berater']['blocks']
berater = []
cur = None
for b in idx:
    if b['t'] == 'img' and 'advisors' in b['src']:
        cur = {'advisorId': img_file(b['src']).split(':')[1], 'alt': b.get('alt')}; berater.append(cur); continue
    if cur is None: continue
    if b['t'] == 'h2' and 'name' not in cur: cur['name'] = b['x']; cur['_n'] = 0; continue
    if 'name' in cur and b['t'] == 'p':
        cur['_n'] += 1
        if cur['_n'] == 1: cur['role'] = b['x']
        elif cur['_n'] == 2: cur['location'] = b['x']
        elif cur['_n'] == 3: cur['teaser'] = b['x']
    if b['t'] == 'li' and 'name' in cur: cur.setdefault('focus', []).append(b['x'])
    if b['t'] == 'a' and b['x'] == 'Profil ansehen':
        cur['slug'] = b['href'].split('/')[-1]; cur.pop('_n', None); cur = None
    if b['t'] == 'p' and b['x'] == 'Das Team wächst': break
team = {}
for b in idx[[i for i, b in enumerate(idx) if b['t'] == 'p' and b['x'] == 'Das Team wächst'][0]:]:
    if b['t'] == 'h2' and 'h2' not in team: team['h2'] = b['x']
    elif b['t'] == 'p' and 'p' not in team and b['x'] != 'Das Team wächst': team['p'] = b['x']
for B in berater:
    d = SRC[f"/berater/{B['slug']}"]['blocks']
    B['description'] = SRC[f"/berater/{B['slug']}"]['description']
    for j, b in enumerate(d):
        if b['t'] == 'blockquote' and 'quote' not in B: B['quote'] = b['x']
        if b['t'] == 'p' and len(b['x']) > 200 and 'bio' not in B: B['bio'] = b['x']
        if b['t'] == 'dt': B.setdefault('facts', []).append({'k': b['x'], 'v': d[j + 1]['x']})
        if b['t'] == 'a' and b['href'].startswith('https://wa.me'): B['whatsapp'] = b['href']
        if b['t'] == 'a' and b['href'].startswith('tel:'):
            B['tel'] = b['href']; B['telLabel'] = b['x'].replace('Anrufen', '').strip()
        if b['t'] == 'h2' and b['x'].startswith('Ein Gespräch mit'): B['talkTitle'] = b['x']; B['talkText'] = d[j + 1]['x']
        if b['t'] == 'li' and re.match(r'^0\d ', b['x']): B.setdefault('steps', []).append(b['x'])
    B['topics'] = [t for t in situations([{'t': 'button', 'x': 'Anderes Thema wählen'}] + [x for x in d if x['t'] == 'button']) if t in THEMEN]
    zust = next((f['v'] for f in B.get('facts', []) if f['k'] == 'Zuständig für'), '')
    B['topics'] = [t.strip() for t in zust.split('·') if t.strip()]
(OUT / 'berater.json').write_text(json.dumps({'team': team, 'items': berater}, ensure_ascii=False, indent=1))

# ---------------------------------------------------------------- Städte
staedte = []
for path, v in sorted(SRC.items()):
    if not path.startswith('/beratung/'): continue
    bl = v['blocks']
    S = {'slug': path.split('/')[-1], 'title': v['title'], 'description': v['description'], 'sections': []}
    h1i = next(j for j, b in enumerate(bl) if b['t'] == 'h1')
    S['eyebrow'], S['h1'], S['lead'] = bl[h1i - 1]['x'], bl[h1i]['x'], bl[h1i + 1]['x']
    sec = None
    for j, b in enumerate(bl[h1i + 2:]):
        if b['t'] == 'p' and j + 1 < len(bl[h1i + 2:]) and bl[h1i + 2 + j + 1]['t'] == 'h2':
            sec = {'eyebrow': b['x'], 'blocks': []}; S['sections'].append(sec); continue
        if sec is not None:
            sec['blocks'].append({k: b[k] for k in ('t', 'x', 'href') if k in b})
    staedte.append(S)
(OUT / 'staedte.json').write_text(json.dumps(staedte, ensure_ascii=False, indent=1))

# ---------------------------------------------------------------- Generische Seiten
seiten = {}
for path, v in SRC.items():
    bl = cut_wizard(v['blocks'])
    clean = []
    for b in bl:
        if b['t'] == 'button': continue
        if b['t'] == 'img':
            clean.append({'t': 'img', 'src': img_file(b['src']), 'alt': b.get('alt') or ''}); continue
        clean.append({k: b[k] for k in ('t', 'x', 'href') if k in b})
    seiten[path] = {'title': v['title'], 'description': v['description'], 'h1': (v['h1'] or [''])[0], 'blocks': clean,
                    'situations': situations(v['blocks']), 'ld': v.get('ld', [])}
(OUT / 'seiten.json').write_text(json.dumps(seiten, ensure_ascii=False, indent=1))

print(f"{len(leistungen)} Leistungen, {len(berater)} Berater, {len(staedte)} Städte, {len(seiten)} Seiten")
