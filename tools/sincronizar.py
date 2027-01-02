#!/usr/bin/env python3
"""Sincroniza index.html (JSON-LD y <noscript>) y sitemap.xml con projects.json.
Uso: python3 tools/sincronizar.py   (desde la raíz del repo)"""
import json, re, sys
from html import escape

proy = json.load(open('projects.json', encoding='utf-8'))['projects']
for p in proy:  # los proyectos de otros repos pueden no traer url
    p.setdefault('url', 'https://juanogloja.github.io/%s/' % p['repo'])

# 1) JSON-LD ItemList (más nuevos primero, como en el hub)
orden = sorted(proy, key=lambda p: p.get('fecha', ''), reverse=True)
html = open('index.html', encoding='utf-8').read()
m = re.search(r'<script type="application/ld\+json">(.*?)</script>', html, re.S)
d = json.loads(m.group(1))
lista = next(x for x in d['@graph'] if x['@type'] == 'ItemList')
lista['itemListElement'] = [{'@type': 'ListItem', 'position': i + 1, 'name': p['name'], 'url': p['url']} for i, p in enumerate(orden)]
lista['numberOfItems'] = len(orden)
html = html[:m.start(1)] + json.dumps(d, ensure_ascii=False) + html[m.end(1):]

# 2) <noscript> con todos los proyectos
items = '\n'.join('<li><a href="%s">%s %s</a> — %s</li>' % (p['url'], p.get('emoji', ''), escape(p['name']), escape(p['desc'], quote=False)) for p in orden)
html = re.sub(r'(<noscript><section class="card" aria-label="Lista de proyectos"><h2>Todos los proyectos</h2><ul>\n).*?(\n</ul>)', lambda k: k.group(1) + items + k.group(2), html, flags=re.S)
open('index.html', 'w', encoding='utf-8').write(html)

# 3) sitemap: añade las URLs que falten (solo del propio sitio juano)
sm = open('sitemap.xml', encoding='utf-8').read()
faltan = [p['url'] for p in proy if p['repo'] == 'juano' and '<loc>%s</loc>' % p['url'] not in sm]
if faltan:
    sm = sm.replace('</urlset>', ''.join('<url><loc>%s</loc></url>\n' % u for u in faltan) + '</urlset>')
    open('sitemap.xml', 'w', encoding='utf-8').write(sm)
print('JSON-LD y noscript:', len(orden), 'proyectos · sitemap, URLs añadidas:', len(faltan))

# 4) feed.xml (RSS): añade al principio los proyectos que falten, más nuevos primero
import datetime
fd = open('feed.xml', encoding='utf-8').read()
nuevos = sorted((p for p in proy if '<guid>%s</guid>' % p['url'] not in fd), key=lambda p: p.get('fecha', ''))
for p in nuevos:
    f = datetime.date.fromisoformat(p.get('fecha', datetime.date.today().isoformat()))
    dias = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']; meses = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    fecha = '%s, %02d %s %d 12:00:00 +0000' % (dias[f.weekday()], f.day, meses[f.month - 1], f.year)
    item = '<item><title>%s %s</title><link>%s</link><guid>%s</guid><pubDate>%s</pubDate><description>%s</description></item>\n' % (
        p.get('emoji', ''), escape(p['name'], quote=False), p['url'], p['url'], fecha, escape(p['desc'], quote=False))
    fd = fd.replace('<language>es</language>\n', '<language>es</language>\n' + item, 1)
if nuevos:
    open('feed.xml', 'w', encoding='utf-8').write(fd)
print('feed.xml, items añadidos:', len(nuevos))
