'use strict';
/* Juano Labs hub · @diegx_xd_gl */
const $ = id => document.getElementById(id);
const SITE = 'https://juanogloja.github.io/';
let proyectos = [], filtro = 'todos', estrellas = {};

function el(t, c, x) { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
const esNuevo = f => f && (Date.now() - new Date(f + 'T00:00:00').getTime()) < 3 * 864e5;

function pintar() {
  const lista = proyectos.filter(p => filtro === 'todos' || (filtro === 'nuevos' ? esNuevo(p.fecha) : (p.tags || []).includes(filtro)));
  $('grid').replaceChildren(...lista.map(p => {
    const a = el('article', 'p');
    if (esNuevo(p.fecha)) a.append(el('span', 'new', 'NUEVO'));
    a.append(el('div', 'e', p.emoji || '✨'), el('h3', '', p.name), el('p', '', p.desc));
    const tags = el('div', 'tags'); (p.tags || []).forEach(t => tags.append(el('span', '', '#' + t))); a.append(tags);
    if (estrellas[p.repo] != null) a.append(el('span', 'stars', '★ ' + estrellas[p.repo]));
    const act = el('div', 'act');
    const abrir = el('a', 'btn p sm', 'Abrir →'); abrir.href = p.url || SITE + p.repo + '/';
    const gh = el('a', 'btn sm ghost', '★ Estrella'); gh.href = 'https://github.com/Juanogloja/' + p.repo; gh.target = '_blank'; gh.rel = 'noopener';
    act.append(abrir, gh); a.append(act);
    return a;
  }));
  $('nProy').textContent = proyectos.length;
}
function filtros() {
  const tags = ['todos', 'nuevos', ...new Set(proyectos.flatMap(p => p.tags || []))];
  $('filtros').replaceChildren(...tags.map(t => {
    const b = el('button', 'chip', t === 'todos' ? 'Todos' : t === 'nuevos' ? '🆕 Nuevos' : '#' + t); b.type = 'button';
    b.setAttribute('aria-pressed', String(t === filtro)); b.onclick = () => { filtro = t; filtros(); pintar(); }; return b;
  }));
}
fetch('projects.json', { cache: 'no-cache' }).then(r => r.json()).then(d => {
  proyectos = (d.projects || []).slice().sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));
  filtros(); pintar();
  return fetch('https://api.github.com/users/Juanogloja/repos?per_page=100');
}).then(r => (r && r.ok ? r.json() : [])).then(repos => {
  let total = 0; repos.forEach(r => { estrellas[r.name] = r.stargazers_count; total += r.stargazers_count; });
  $('nStars').textContent = '★ ' + total; pintar();
}).catch(() => {});
