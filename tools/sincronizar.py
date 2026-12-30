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
