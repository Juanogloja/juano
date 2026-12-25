(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const MODOS = { lineal: ['➕ Seguidores por semana', 'Seguidores nuevos por semana', 'ej: 40'], pct: ['📈 % de crecimiento semanal', '% de crecimiento por semana', 'ej: 3'] };
  const METAS = [1000, 5000, 10000, 50000, 100000, 1000000];
  const ESC = [['🐢 Conservador', 0.6], ['🎯 Esperado', 1], ['🚀 Ambicioso', 1.6]];
  const MAX_SEM = 520; // 10 años
  const HITOS = [100, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1000000, 5000000, 10000000];
  let modo = 'lineal', ultimo = null;

  const fmt = n => Math.round(n).toLocaleString('es-EC');
  const corto = n => n >= 1e6 ? (n / 1e6).toFixed(n % 1e6 ? 1 : 0).replace('.0', '') + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'K' : n >= 1e3 ? (n / 1e3).toFixed(1).replace('.0', '') + 'K' : String(Math.round(n));
  const fechaTxt = s => {
    if (!(s <= MAX_SEM)) return 'más de 10 años';
    const d = new Date(Date.now() + s * 7 * 864e5);
    return d.toLocaleDateString('es-EC', { day: 'numeric', month: 'long', year: 'numeric' });
  };
  const duracion = s => {
    if (!(s <= MAX_SEM)) return 'más de 10 años';
    const dias = Math.max(1, Math.round(s * 7));
    if (dias < 60) return dias + ' días';
    if (dias < 700) return Math.round(dias / 30.4) + ' meses';
    return (dias / 365).toFixed(1).replace('.', ',') + ' años';
  };

  // semanas necesarias para ir de a a m con ritmo r (ya multiplicado por el escenario)
  function semanas(a, m, r, md) {
    if (a >= m) return 0;
    if (!(r > 0)) return Infinity;
    return md === 'pct' ? Math.log(m / a) / Math.log(1 + r / 100) : (m - a) / r;
  }
  const valor = (a, r, md, s) => md === 'pct' ? a * Math.pow(1 + r / 100, s) : a + r * s;

  const chips = (ul, items, activo, cb) => {
    ul.textContent = '';
    items.forEach(([k, txt]) => {
      const li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.dataset.k = k; b.textContent = txt; b.setAttribute('aria-pressed', String(k) === String(activo()));
      li.appendChild(b); ul.appendChild(li);
    });
    ul.addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) { cb(b.dataset.k); ul.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c === b)); } });
  };
  chips($('metas'), METAS.map(m => [m, corto(m)]), () => $('meta').value, k => { $('meta').value = k; });
  chips($('modo'), Object.keys(MODOS).map(k => [k, MODOS[k][0]]), () => modo, k => {
    modo = k; $('rl').textContent = MODOS[k][1]; $('ritmo').placeholder = MODOS[k][2];
  });
  $('meta').addEventListener('input', () => $('metas').querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.k === $('meta').value)));

  function leer() {
    return { a: Math.round(parseFloat($('act').value)), m: Math.round(parseFloat($('meta').value)), r: parseFloat($('ritmo').value), md: modo, plazo: parseInt($('plazo').value, 10) || 0 };
  }
  function error(t) { const e = $('err'); e.textContent = t; e.hidden = !t; }

  function dibujar(ctx, x, y, w, h, d, F) {
    const sc = d.sem;
    const hor = Math.min(MAX_SEM, Math.max(4, sc[1] * 1.5 || 52)), top = d.m * 1.08;
    const px = s => x + 95 + (w - 120) * (s / hor), py = v => y + h - 40 - (h - 70) * Math.min(1, v / top);
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.font = '600 ' + Math.round(h / 17) + 'px ' + F; ctx.textAlign = 'right';
    [0, 0.5, 1].forEach(f => { const v = d.m * f; ctx.beginPath(); ctx.moveTo(x + 95, py(v)); ctx.lineTo(x + w - 20, py(v)); ctx.stroke(); ctx.fillText(corto(v), x + 85, py(v) + 6); });
    ctx.setLineDash([8, 8]); ctx.strokeStyle = '#ffd76a'; ctx.beginPath(); ctx.moveTo(x + 95, py(d.m)); ctx.lineTo(x + w - 20, py(d.m)); ctx.stroke(); ctx.setLineDash([]);
    ESC.forEach((e, i) => {
      ctx.beginPath();
      for (let k = 0; k <= 60; k++) { const s = hor * k / 60, v = Math.min(top, valor(d.a, d.r * e[1], d.md, s)); k ? ctx.lineTo(px(s), py(v)) : ctx.moveTo(px(s), py(v)); }
      if (i === 1) { const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#8b5cff'); g.addColorStop(1, '#ff3d81'); ctx.strokeStyle = g; ctx.lineWidth = 6; ctx.setLineDash([]); }
      else { ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 3; ctx.setLineDash([4, 8]); }
      ctx.stroke(); ctx.setLineDash([]);
    });
    if (sc[1] <= hor) { ctx.fillStyle = '#ff3d81'; ctx.beginPath(); ctx.arc(px(sc[1]), py(d.m), h / 28, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.textAlign = 'center'; ctx.fillText('Hoy', x + 95, y + h - 8); ctx.fillText(duracion(hor), x + w - 40, y + h - 8);
  }

  function calcular() {
    const p = leer();
    if (!(p.a >= 1)) return error('Escribe cuántos seguidores tienes ahora (mínimo 1).'), $('act').focus();
    if (!(p.m > p.a)) return error('Tu meta debe ser mayor que tus seguidores actuales.'), $('meta').focus();
    if (!(p.r > 0)) return error('Escribe tu ritmo de crecimiento (mayor que 0).'), $('ritmo').focus();
    if (p.md === 'pct' && p.r > 100) return error('Un crecimiento semanal mayor al 100% no es realista; revisa el número.'), $('ritmo').focus();
    error('');
    const sem = ESC.map(e => semanas(p.a, p.m, p.r * e[1], p.md));
    ultimo = { p, sem };
    $('rec').textContent = fechaTxt(sem[1]);
    $('rango').textContent = 'Llegas a ' + fmt(p.m) + ' en unos ' + duracion(sem[1]) + ' (de ' + fmt(p.a) + ' seguidores hoy)';
    const ul = $('esc'); ul.textContent = '';
    ESC.forEach((e, i) => {
      const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('strong'), sm = document.createElement('span');
      b.textContent = e[0]; s.textContent = fechaTxt(sem[i]); sm.className = 'muted'; sm.textContent = duracion(sem[i]);
      li.append(b, s, sm); ul.appendChild(li);
    });
    // ritmo necesario para el plazo
    const need = $('need');
    if (p.plazo) {
      const sw = p.plazo / 7;
      const r = p.md === 'pct' ? (Math.pow(p.m / p.a, 1 / sw) - 1) * 100 : (p.m - p.a) / sw;
      const diario = (p.m - p.a) / p.plazo;
      need.textContent = 'Para llegar en ' + $('plazo').selectedOptions[0].textContent.toLowerCase() + ' necesitas ' +
        (p.md === 'pct' ? r.toFixed(1).replace('.', ',') + '% de crecimiento por semana' : fmt(r) + ' seguidores por semana') +
        ' (≈ ' + (diario < 10 ? diario.toFixed(1).replace('.', ',') : fmt(diario)) + ' al día).' + (r > p.r * 1.6 ? ' Es más del doble de lo que haces hoy: sube la frecuencia o prueba formatos nuevos.' : '');
    } else need.textContent = 'Con tu ritmo ganas ≈ ' + (p.md === 'pct' ? 'un ' + p.r + '% más cada semana.' : fmt(p.r / 7 < 10 ? Math.round(p.r / 7 * 10) / 10 : p.r / 7) + ' seguidores al día.');
    const h = $('hitos'); h.textContent = '';
    const lista = HITOS.filter(v => v > p.a && v < p.m).slice(0, 5).concat([p.m]);
    lista.forEach(v => {
      const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('strong');
      a.textContent = '🏁 ' + fmt(v); b.textContent = fechaTxt(semanas(p.a, v, p.r, p.md)); li.append(a, b); h.appendChild(li);
    });
    const cv = $('graf'); const ctx = cv.getContext('2d'); ctx.clearRect(0, 0, cv.width, cv.height);
    dibujar(ctx, 0, 0, cv.width, cv.height, { a: p.a, m: p.m, r: p.r, md: p.md, sem }, 'system-ui,sans-serif');
    cv.setAttribute('aria-label', 'Gráfica: de ' + fmt(p.a) + ' a ' + fmt(p.m) + ' seguidores, llegas hacia ' + fechaTxt(sem[1]));
    $('res').hidden = false;
    $('res').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    if (JL.confetti) JL.confetti();
  }

  $('calc').addEventListener('click', calcular);
  ['act', 'meta', 'ritmo'].forEach(i => $(i).addEventListener('keydown', e => { if (e.key === 'Enter') calcular(); }));

  const base = () => location.origin + location.pathname;
  const resumen = () => {
    const { p, sem } = ultimo;
    return '🎯 Voy de ' + fmt(p.a) + ' a ' + fmt(p.m) + ' seguidores en IG y, a mi ritmo, llego hacia el ' + fechaTxt(sem[1]) + ' (' + duracion(sem[1]) + '). ¿Y tú cuándo llegas a tu meta?';
  };
  function enlace() {
    const p = ultimo.p, q = new URLSearchParams({ a: p.a, m: p.m, r: p.r, t: p.md });
    if (p.plazo) q.set('p', p.plazo);
    return base() + '?' + q.toString();
  }
  $('enlace').addEventListener('click', () => { if (ultimo) JL.share({ title: 'Meta de Seguidores', text: resumen(), url: enlace() }); });
  $('copiar').addEventListener('click', () => { if (ultimo) { JL.copy(resumen() + ' ' + enlace()); JL.toast('Resumen copiado ✅'); } });
  $('historia').addEventListener('click', () => {
    if (!ultimo) return JL.toast('Calcula tu fecha primero');
    const { p, sem } = ultimo;
    const card = JL.storyCard({
      kicker: 'Mi meta en Instagram', emoji: '🎯', title: fmt(p.a) + ' → ' + fmt(p.m), value: sem[1] <= MAX_SEM ? duracion(sem[1]) : '10+ años', valueSize: 200,
      sub: 'Llego hacia el ' + fechaTxt(sem[1]) + ' · ¿y tú cuándo llegas?', draw: (ctx, box, o) => dibujar(ctx, box.x, box.y, box.w, box.h, { a: p.a, m: p.m, r: p.r, md: p.md, sem }, o.F), drawH: 520,
      cta: 'Calcula tu fecha: juanogloja.github.io/juano/meta-seguidores'
    });
    JL.shareImage(card, 'mi-meta-seguidores.png', resumen() + ' ' + base());
  });

  const q = new URLSearchParams(location.search);
  if (q.get('a')) {
    const a = parseInt(q.get('a'), 10), m = parseInt(q.get('m'), 10), r = parseFloat(q.get('r'));
    if (a >= 1 && a <= 1e8) $('act').value = a;
    if (m > 1 && m <= 1e9) $('meta').value = m;
    if (r > 0 && r < 1e8) $('ritmo').value = r;
    if (MODOS[q.get('t')]) { modo = q.get('t'); $('rl').textContent = MODOS[modo][1]; $('modo').querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.k === modo)); }
    if (['30', '90', '180', '365'].includes(q.get('p'))) $('plazo').value = q.get('p');
    if ($('act').value && $('meta').value && $('ritmo').value) calcular();
  }
})();
