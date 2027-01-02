'use strict';
/* Juano Labs hub · @diegx_xd_gl */
const $ = id => document.getElementById(id);
const SITE = 'https://juanogloja.github.io/';
let favs = [];
try { favs = JSON.parse(localStorage.getItem('jl-favs') || '[]'); } catch (e) { favs = []; }
const guardarFavs = () => { try { localStorage.setItem('jl-favs', JSON.stringify(favs)); } catch (e) {} };
const clave = p => p.url || p.repo;
let proyectos = [], filtro = 'todos', busca = '', estrellas = {};
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function el(t, c, x) { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
const esNuevo = f => f && (Date.now() - new Date(f + 'T00:00:00').getTime()) < 3 * 864e5;

function pintar() {
  const q = norm(busca).trim();
  const lista = proyectos.filter(p => (filtro === 'todos' || (filtro === 'guardados' ? favs.includes(clave(p)) : filtro === 'nuevos' ? esNuevo(p.fecha) : (p.tags || []).includes(filtro))) &&
    (!q || norm([p.name, p.desc, ...(p.tags || [])].join(' ')).includes(q)));
  $('cuenta').textContent = lista.length + (lista.length === 1 ? ' proyecto' : ' proyectos');
  if (!lista.length) {
    const v = el('p', 'vacio', filtro === 'guardados' && !q ? 'Aún no guardaste ninguno. Pulsa el ♡ de un proyecto para tenerlo a mano 💜' : 'No encontré nada con eso 🤔 Prueba otra palabra o quita el filtro.');
    if (q || filtro !== 'todos') {
      const l = el('button', 'btn sm ghost', '✕ Limpiar búsqueda y filtros'); l.type = 'button'; l.style.marginTop = '.8rem';
      l.onclick = () => { busca = ''; filtro = 'todos'; $('q').value = ''; history.replaceState(null, '', location.pathname); filtros(); pintar(); $('q').focus(); };
      v.append(document.createElement('br'), l);
    }
    $('grid').replaceChildren(v); return;
  }
  $('grid').replaceChildren(...lista.map(p => {
    const a = el('article', 'p');
    if (esNuevo(p.fecha)) a.append(el('span', 'new', 'NUEVO'));
    a.append(el('div', 'e', p.emoji || '✨'), el('h3', '', p.name), el('p', '', p.desc));
    const tags = el('div', 'tags'); (p.tags || []).forEach(t => tags.append(el('span', '', '#' + t))); a.append(tags);
    if (estrellas[p.repo] != null) a.append(el('span', 'stars', '★ ' + estrellas[p.repo]));
    const on = favs.includes(clave(p));
    const fav = el('button', 'btn sm ghost fav', on ? '♥' : '♡'); fav.type = 'button';
    fav.setAttribute('aria-pressed', String(on)); fav.setAttribute('aria-label', (on ? 'Quitar de guardados: ' : 'Guardar: ') + p.name);
    fav.onclick = () => { favs = on ? favs.filter(x => x !== clave(p)) : [...favs, clave(p)]; guardarFavs(); if (window.JL && JL.toast) JL.toast(on ? 'Quitado de guardados' : '♥ Guardado en tu lista'); filtros(); pintar(); };
    const comp = el('button', 'btn sm ghost', '🔗'); comp.type = 'button'; comp.setAttribute('aria-label', 'Compartir ' + p.name);
    comp.onclick = () => { if (window.JL && JL.share) JL.share({ title: p.name, text: p.emoji + ' ' + p.name + ' · ' + p.desc, url: p.url || SITE + p.repo + '/' }); };
    const act = el('div', 'act');
    const abrir = el('a', 'btn p sm', 'Abrir →'); abrir.href = p.url || SITE + p.repo + '/';
    const gh = el('a', 'btn sm ghost', '★ Estrella'); gh.href = 'https://github.com/Juanogloja/' + p.repo; gh.target = '_blank'; gh.rel = 'noopener';
    act.append(abrir, gh, fav, comp); a.append(act);
    return a;
  }));
  $('nProy').textContent = proyectos.length;
}
let masTemas = false;
function filtros() {
  const cuenta = {}; proyectos.forEach(p => (p.tags || []).forEach(t => { cuenta[t] = (cuenta[t] || 0) + 1; }));
  const todas = Object.keys(cuenta).sort((a, b) => cuenta[b] - cuenta[a] || a.localeCompare(b));
  const comunes = todas.filter(t => cuenta[t] > 1), raras = todas.filter(t => cuenta[t] === 1);
  if (raras.includes(filtro)) masTemas = true;
  const tags = ['todos', 'nuevos', ...(favs.length ? ['guardados'] : []), ...comunes, ...(masTemas ? raras : [])];
  const chips = tags.map(t => {
    const b = el('button', 'chip', t === 'todos' ? 'Todos' : t === 'nuevos' ? '🆕 Nuevos' : t === 'guardados' ? '♥ Guardados (' + favs.length + ')' : '#' + t); b.type = 'button';
    b.setAttribute('aria-pressed', String(t === filtro)); b.onclick = () => { filtro = t; history.replaceState(null, '', t === 'todos' ? location.pathname : '#' + t); filtros(); pintar(); }; return b;
  });
  if (raras.length) {
    const m = el('button', 'chip', masTemas ? '− Menos temas' : '＋ Más temas (' + raras.length + ')'); m.type = 'button'; m.setAttribute('aria-expanded', String(masTemas));
    m.onclick = () => { masTemas = !masTemas; filtros(); const n = $('filtros').lastElementChild; if (n) n.focus(); }; chips.push(m);
  }
  $('filtros').replaceChildren(...chips);
}
$('sorpresa').addEventListener('click', () => {
  if (!proyectos.length) return;
  const p = proyectos[Math.floor(Math.random() * proyectos.length)];
  if (window.JL && JL.toast) JL.toast('🎲 Te tocó: ' + p.name);
  setTimeout(() => { location.href = p.url || SITE + p.repo + '/'; }, 700);
});
function destacado() {
  const p = proyectos[0], s = $('hoy'); if (!p || !s) return;
  const t = el('div', 't'), h2 = el('h2', '', p.name); h2.id = 'hoyT';
  t.append(el('small', '', esNuevo(p.fecha) ? '🆕 Proyecto de hoy' : '⭐ Último proyecto'), h2, el('p', '', p.desc));
  const a = el('a', 'btn p big', 'Probarlo ahora →'); a.href = p.url || SITE + p.repo + '/';
  s.replaceChildren(el('div', 'e', p.emoji || '✨'), t, a); s.hidden = false;
}
// Mantiene el ItemList de datos estructurados al día con projects.json
function jsonld() {
  const s = document.querySelector('script[type="application/ld+json"]'); if (!s) return;
  try {
    const d = JSON.parse(s.textContent), lista = (d['@graph'] || []).find(x => x['@type'] === 'ItemList'); if (!lista) return;
    lista.itemListElement = proyectos.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: p.url || SITE + p.repo + '/' }));
    s.textContent = JSON.stringify(d);
  } catch (e) {}
}
$('q').addEventListener('input', e => {
  busca = e.target.value; pintar();
  const u = new URL(location.href); if (busca.trim()) u.searchParams.set('q', busca.trim()); else u.searchParams.delete('q'); // enlace compartible: ?q=reels
  history.replaceState(null, '', u);
});
// Atajo: «/» enfoca el buscador (como en GitHub), salvo que ya estés escribiendo
addEventListener('keydown', e => {
  if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '')) return;
  e.preventDefault(); $('q').focus();
});
{ const q0 = new URLSearchParams(location.search).get('q'); if (q0) { busca = q0.slice(0, 60); $('q').value = busca; } } // abre el hub ya filtrado con ?q=
fetch('projects.json', { cache: 'no-cache' }).then(r => r.json()).then(d => {
  proyectos = (d.projects || []).slice().sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));
  const h = decodeURIComponent(location.hash.slice(1));
  if (h && (h === 'nuevos' || (h === 'guardados' && favs.length) || proyectos.some(p => (p.tags || []).includes(h)))) filtro = h;
  filtros(); pintar(); destacado(); jsonld();
  return fetch('https://api.github.com/users/Juanogloja/repos?per_page=100');
}).then(r => (r && r.ok ? r.json() : [])).then(repos => {
  let total = 0; repos.forEach(r => { estrellas[r.name] = r.stargazers_count; total += r.stargazers_count; });
  $('nStars').textContent = '★ ' + total; pintar();
}).catch(() => {});

// Compartir el hub en una historia de IG: tarjeta 1080x1920 con los 4 proyectos más nuevos
const histBtn = $('hist');
if (histBtn) histBtn.addEventListener('click', () => {
  if (!proyectos.length || !window.JL) return;
  const top = proyectos.slice(0, 4);
  const card = JL.storyCard({
    kicker: 'Juano Labs · gratis', emoji: '🧰', title: proyectos.length + ' herramientas para creadores',
    draw: (ctx, b, h) => {
      ctx.fillStyle = 'rgba(255,255,255,.1)'; h.rr(ctx, b.x, b.y, b.w, b.h, 40); ctx.fill();
      ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '700 46px ' + h.F;
      top.forEach((p, i) => ctx.fillText((p.emoji || '•') + '  ' + p.name, b.x + 50, b.y + 85 + i * 100));
    },
    drawH: 460, cta: 'Pruébalas gratis: juanogloja.github.io/juano'
  });
  JL.shareImage(card, 'juano-labs.png', 'Herramientas gratis para creadores 🧰 https://juanogloja.github.io/juano/');
});

// PWA: instalable y disponible sin conexión
if ('serviceWorker' in navigator && location.protocol !== 'file:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));

// Botón «Instalar app»: aparece solo si el navegador permite instalar la PWA (Android/Chrome/Edge); en iPhone da la pista de «Añadir a inicio»
(() => {
  const b = $('instalar'); if (!b) return; let ev = null;
  const instalada = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (instalada) return;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; b.hidden = false; });
  addEventListener('appinstalled', () => { b.hidden = true; ev = null; JL.toast('¡App instalada! 🎉'); });
  if (/iphone|ipad|ipod/i.test(navigator.userAgent)) { b.hidden = false; b.addEventListener('click', () => { if (!ev) JL.toast('En Safari: Compartir → «Añadir a pantalla de inicio» 📲'); }); }
  b.addEventListener('click', async () => { if (!ev) return; ev.prompt(); try { await ev.userChoice; } catch (e) { /* cancelado */ } ev = null; b.hidden = true; });
})();
