(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const KEY = 'jl-engagement';
  const MAXP = 12;
  // [límite superior de seguidores, nombre, "bueno" desde %, "excelente" desde %]
  const TIERS = [
    [10000, 'nano (<10 mil)', 4, 7],
    [50000, 'micro (10–50 mil)', 2.5, 5],
    [250000, 'mediana (50–250 mil)', 1.5, 3.5],
    [Infinity, 'grande (+250 mil)', 1, 2.5]
  ];
  const CAMPOS = [['likes', 'Likes'], ['com', 'Comentarios'], ['gua', 'Guardados'], ['sha', 'Compartidos']];
  let resultado = null;

  const num = (v) => { const n = parseFloat(v); return isFinite(n) && n > 0 ? n : 0; };
  const fmt = (n, d) => n.toLocaleString('es', { minimumFractionDigits: d || 0, maximumFractionDigits: d == null ? 2 : d });

  function filaPost(i, v) {
    v = v || {};
    const d = document.createElement('div');
    d.className = 'post'; d.dataset.i = i;
    d.innerHTML = '<h3><span>Post ' + (i + 1) + '</span><button class="btn sm ghost" type="button" data-del aria-label="Quitar post ' + (i + 1) + '">✕</button></h3><div class="f4">' +
      CAMPOS.map((c) => '<div><label for="p' + i + c[0] + '">' + c[1] + '</label><input id="p' + i + c[0] + '" data-k="' + c[0] + '" type="number" inputmode="numeric" min="0" step="1" value="' + (v[c[0]] || '') + '" placeholder="0"></div>').join('') + '</div>';
    return d;
  }
  function pintarPosts(arr) {
    const cont = $('posts'); cont.innerHTML = '';
    arr.forEach((v, i) => cont.append(filaPost(i, v)));
    cont.querySelectorAll('[data-del]').forEach((b) => { b.hidden = arr.length < 2; });
  }
  function leer() {
    const posts = Array.from($('posts').children).map((d) => {
      const o = {}; d.querySelectorAll('input').forEach((i) => { o[i.dataset.k] = num(i.value); }); return o;
    });
    return { seg: num($('seg').value), posts };
  }
  function guardar(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function cargar() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }

  function calcular(s) {
    const con = s.posts.filter((p) => p.likes + p.com + p.gua + p.sha > 0);
    if (!s.seg || !con.length) return null;
    const tot = { likes: 0, com: 0, gua: 0, sha: 0 };
    con.forEach((p) => CAMPOS.forEach((c) => { tot[c[0]] += p[c[0]]; }));
    const suma = tot.likes + tot.com + tot.gua + tot.sha;
    const er = suma / con.length / s.seg * 100;
    const t = TIERS.find((x) => s.seg < x[0]);
    const nivel = er >= t[3] ? 'excelente' : er >= t[2] ? 'bueno' : 'bajo';
    return { er, tier: t, nivel, tot, suma, n: con.length, seg: s.seg };
  }
  function consejos(r) {
    const c = [], p = (k) => r.tot[k] / r.suma * 100;
    if (r.nivel === 'excelente') c.push('🔥 Estás por encima de la referencia de tu tamaño. Documenta qué formato funciona y repítelo.');
    else if (r.nivel === 'bueno') c.push('👍 Vas bien para tu tamaño. Un gancho más fuerte en la primera línea puede llevarte a «excelente».');
    else c.push('🌱 Aún por debajo de la referencia. Prueba reels cortos con gancho en los primeros 2 segundos.');
    if (p('com') < 3) c.push('💬 Pocos comentarios: cierra cada post con una pregunta concreta que se responda en una palabra.');
    if (p('gua') < 6) c.push('📌 Pocos guardados: crea contenido útil (listas, pasos, plantillas) que la gente quiera volver a ver.');
    if (p('sha') < 3) c.push('📤 Pocos compartidos: haz contenido con el que alguien piense «esto es para ti» y lo envíe por DM.');
    if (r.n < 3) c.push('📊 Con solo ' + r.n + ' post' + (r.n > 1 ? 's' : '') + ' el promedio no es fiable: añade más posts recientes.');
    return c;
  }

  function render() {
    const s = leer(); guardar(s);
    const r = resultado = calcular(s);
    const t = TIERS.find((x) => (s.seg || 0) < x[0]);
    $('e0').textContent = '0%'; $('e1').textContent = '≥ ' + t[2] + '%'; $('e2').textContent = '≥ ' + t[3] + '%';
    ['historia', 'copiar', 'reto'].forEach((i) => { $(i).disabled = !r; });
    if (!r) {
      $('er').textContent = '—'; $('nivel').textContent = 'Sin datos'; $('aguja').style.left = '0';
      $('mix').innerHTML = ''; $('tips').innerHTML = '<li>Escribe tus seguidores y las métricas de al menos un post.</li>';
      return;
    }
    $('er').textContent = fmt(r.er, 2) + '%';
    $('nivel').textContent = r.nivel === 'excelente' ? '🔥 Excelente' : r.nivel === 'bueno' ? '👍 Bueno' : '🌱 A mejorar';
    const pos = Math.min(98, r.er / (r.tier[3] * 1.5) * 100);
    $('aguja').style.left = pos + '%';
    $('mix').innerHTML = CAMPOS.map((c) => '<div><b>' + fmt(r.tot[c[0]] / r.suma * 100, 0) + '%</b><span>' + c[1] + '</span></div>').join('');
    $('tips').innerHTML = '<li>Cuenta ' + r.tier[1] + ' · referencia «bueno» desde ' + r.tier[2] + '%.</li>' + consejos(r).map((x) => '<li>' + x + '</li>').join('');
  }
  function texto() {
    return '📈 Mi engagement en Instagram: ' + fmt(resultado.er, 2) + '% (' + resultado.nivel + ' para mi tamaño). ¿Y el tuyo?';
  }
  function url() { return location.href.split('#')[0].split('?')[0]; }

  const ini = cargar();
  if (ini && ini.posts && ini.posts.length) { $('seg').value = ini.seg || ''; pintarPosts(ini.posts.slice(0, MAXP)); }
  else pintarPosts([{}, {}, {}]);

  $('posts').addEventListener('input', render);
  $('seg').addEventListener('input', render);
  $('posts').addEventListener('click', (e) => {
    const b = e.target.closest('[data-del]'); if (!b) return;
    const arr = leer().posts; arr.splice(+b.closest('.post').dataset.i, 1); pintarPosts(arr); render();
  });
  $('add').addEventListener('click', () => {
    const arr = leer().posts;
    if (arr.length >= MAXP) return JL.toast('Máximo ' + MAXP + ' posts');
    arr.push({}); pintarPosts(arr); $('posts').lastElementChild.querySelector('input').focus(); render();
  });
  $('ejemplo').addEventListener('click', () => {
    $('seg').value = 8500;
    pintarPosts([{ likes: 310, com: 24, gua: 41, sha: 18 }, { likes: 275, com: 19, gua: 63, sha: 22 }, { likes: 402, com: 38, gua: 80, sha: 35 }, { likes: 190, com: 11, gua: 15, sha: 6 }]);
    render();
  });
  $('limpiar').addEventListener('click', () => { $('seg').value = ''; pintarPosts([{}, {}, {}]); render(); $('seg').focus(); });
  $('copiar').addEventListener('click', () => resultado && JL.copy(texto() + ' ' + url()));
  $('reto').addEventListener('click', () => resultado && JL.share({ title: 'Calculadora de Engagement', text: texto() + ' Calcula el tuyo gratis:', url: url() }));
  $('historia').addEventListener('click', () => {
    if (!resultado) return;
    const c = JL.storyCard({
      kicker: 'Mi engagement en Instagram', emoji: '📈', title: fmt(resultado.er, 2) + '%',
      sub: 'Nivel ' + resultado.nivel + ' para una cuenta ' + resultado.tier[1] + ' · ' + resultado.n + ' posts analizados. ¿Puedes superarme?',
      cta: 'Calcula el tuyo gratis: juanogloja.github.io/juano/calculadora-engagement'
    });
    JL.shareImage(c, 'engagement.png', texto() + ' ' + url());
  });
  render();
})();
