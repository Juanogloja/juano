(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const KEY = 'jl-racha-v1';
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const pad = n => String(n).padStart(2, '0');
  const hoy = new Date();
  const hoyK = hoy.getFullYear() + '-' + pad(hoy.getMonth() + 1) + '-' + pad(hoy.getDate());
  let vista = { y: hoy.getFullYear(), m: hoy.getMonth() };
  let datos = { dias: {}, meta: 20, nom: '' };
  let solo = false; // vista de reto compartido (no guarda)

  try { const g = JSON.parse(localStorage.getItem(KEY)); if (g && g.dias) datos = Object.assign(datos, g); } catch (e) {}
  const guardar = () => { if (solo) return; try { localStorage.setItem(KEY, JSON.stringify(datos)); } catch (e) {} };
  const key = (y, m, d) => y + '-' + pad(m + 1) + '-' + pad(d);
  const diasEn = (y, m) => new Date(y, m + 1, 0).getDate();
  const marcado = k => !!datos.dias[k];

  function rachas() {
    // racha actual: días seguidos hasta hoy (si hoy aún no marcas, cuenta desde ayer sin romperla)
    const f = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    if (!marcado(hoyK)) f.setDate(f.getDate() - 1);
    let actual = 0;
    while (marcado(f.getFullYear() + '-' + pad(f.getMonth() + 1) + '-' + pad(f.getDate()))) { actual++; f.setDate(f.getDate() - 1); }
    // mejor racha
    const ks = Object.keys(datos.dias).filter(k => datos.dias[k]).sort();
    let mejor = 0, run = 0, prev = null;
    ks.forEach(k => {
      const t = Date.UTC(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10));
      run = prev !== null && t - prev === 864e5 ? run + 1 : 1;
      prev = t; if (run > mejor) mejor = run;
    });
    return { actual, mejor };
  }

  function delMes() {
    const n = diasEn(vista.y, vista.m); let c = 0;
    for (let d = 1; d <= n; d++) if (marcado(key(vista.y, vista.m, d))) c++;
    return c;
  }

  function pintar() {
    $('t1').textContent = MESES[vista.m] + ' ' + vista.y;
    const cal = $('cal'); cal.innerHTML = '';
    ['L', 'M', 'X', 'J', 'V', 'S', 'D'].forEach(l => { const li = document.createElement('li'); li.className = 'h'; li.setAttribute('aria-hidden', 'true'); li.textContent = l; cal.appendChild(li); });
    const off = (new Date(vista.y, vista.m, 1).getDay() + 6) % 7;
    for (let i = 0; i < off; i++) { const li = document.createElement('li'); li.className = 'vacio'; cal.appendChild(li); }
    const n = diasEn(vista.y, vista.m);
    for (let d = 1; d <= n; d++) {
      const k = key(vista.y, vista.m, d), on = marcado(k), fut = k > hoyK;
      const li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.className = 'dia' + (on ? ' on' : '') + (k === hoyK ? ' hoy' : ''); b.textContent = d; b.dataset.k = k;
      b.disabled = fut || solo; b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('aria-label', d + ' de ' + MESES[vista.m] + (on ? ', publicado' : ', sin publicar') + (k === hoyK ? ', hoy' : ''));
      li.appendChild(b); cal.appendChild(li);
    }
    const r = rachas(), c = delMes(), meta = Math.min(31, Math.max(1, parseInt($('meta').value, 10) || 20));
    const pct = Math.min(100, Math.round(c / meta * 100));
    $('stats').innerHTML = '<li><b>' + r.actual + '🔥</b><span>racha actual</span></li><li><b>' + r.mejor + '</b><span>mejor racha</span></li><li><b>' + c + '/' + meta + '</b><span>días este mes</span></li>';
    $('pbi').style.width = pct + '%'; $('pb').setAttribute('aria-valuenow', pct);
    $('msg').textContent = mensaje(r, c, meta);
    $('nom').value = datos.nom || $('nom').value;
  }

  function mensaje(r, c, meta) {
    if (c >= meta) return '🏆 ¡Meta del mes cumplida! Eres constante de verdad.';
    if (r.actual >= 7) return '🔥 ' + r.actual + ' días seguidos. No rompas la cadena hoy.';
    if (r.actual >= 3) return '💪 Vas en racha de ' + r.actual + ' días. ¡Sigue!';
    if (c === 0) return '🌱 Marca tu primer día publicado y empieza la cadena.';
    return '✨ Te faltan ' + (meta - c) + ' días para tu meta del mes.';
  }

  $('cal').addEventListener('click', e => {
    const b = e.target.closest('.dia'); if (!b || b.disabled) return;
    const k = b.dataset.k; if (datos.dias[k]) delete datos.dias[k]; else datos.dias[k] = 1;
    guardar(); pintar();
    const nb = document.querySelector('.dia[data-k="' + k + '"]'); if (nb) nb.focus();
    if (datos.dias[k]) {
      const r = rachas(); if ([7, 14, 21, 30].indexOf(r.actual) >= 0) { JL.confetti(); JL.toast('🔥 ¡' + r.actual + ' días de racha!'); }
    }
  });
  const mover = d => { vista.m += d; if (vista.m < 0) { vista.m = 11; vista.y--; } if (vista.m > 11) { vista.m = 0; vista.y++; } pintar(); };
  $('ant').addEventListener('click', () => mover(-1));
  $('sig').addEventListener('click', () => mover(1));
  $('meta').addEventListener('input', () => { datos.meta = parseInt($('meta').value, 10) || 20; guardar(); pintar(); });
  $('nom').addEventListener('input', () => { datos.nom = $('nom').value.trim().slice(0, 24); guardar(); });
  $('borrar').addEventListener('click', () => {
    if (!delMes()) return JL.toast('Este mes ya está vacío');
    if (!confirm('¿Borrar los días marcados de ' + MESES[vista.m] + '?')) return;
    const n = diasEn(vista.y, vista.m); for (let d = 1; d <= n; d++) delete datos.dias[key(vista.y, vista.m, d)];
    guardar(); pintar(); JL.toast('Mes borrado');
  });

  const nombre = () => (datos.nom || $('nom').value || '').trim().slice(0, 24);
  const base = () => location.origin + location.pathname;
  function mascara() { let s = ''; const n = diasEn(vista.y, vista.m); for (let d = 1; d <= n; d++) s += marcado(key(vista.y, vista.m, d)) ? '1' : '0'; return s; }
  const enlace = () => base() + '?' + new URLSearchParams({ m: vista.y + '-' + pad(vista.m + 1), d: mascara(), g: Math.min(31, Math.max(1, parseInt($('meta').value, 10) || 20)) }).toString();
  function texto() {
    const r = rachas(), c = delMes();
    return '🔥 Mi racha creadora: ' + r.actual + ' días seguidos y ' + c + ' publicados en ' + MESES[vista.m] + '. ¿Te animas a superarme?';
  }

  function dibujar(ctx, x, y, w, h, o) {
    const n = diasEn(vista.y, vista.m), off = (new Date(vista.y, vista.m, 1).getDay() + 6) % 7, filas = Math.ceil((off + n) / 7);
    const cell = Math.min(w / 7, h / filas), gx = x + (w - cell * 7) / 2;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let d = 1; d <= n; d++) {
      const i = off + d - 1, cx = gx + (i % 7) * cell, cy = y + Math.floor(i / 7) * cell, on = marcado(key(vista.y, vista.m, d));
      o.rr(ctx, cx + 5, cy + 5, cell - 10, cell - 10, 18);
      if (on) { const g = ctx.createLinearGradient(cx, cy, cx + cell, cy + cell); g.addColorStop(0, '#ff3d81'); g.addColorStop(1, '#ffa53b'); ctx.fillStyle = g; } else ctx.fillStyle = 'rgba(255,255,255,.12)';
      ctx.fill();
      ctx.fillStyle = on ? '#1b0f05' : 'rgba(255,255,255,.7)'; ctx.font = '800 ' + Math.round(cell * .36) + 'px ' + o.F; ctx.fillText(d, cx + cell / 2, cy + cell / 2 + 2);
    }
    ctx.textBaseline = 'alphabetic';
  }

  $('historia').addEventListener('click', () => {
    const r = rachas(), c = delMes(), n = diasEn(vista.y, vista.m), filas = Math.ceil(((new Date(vista.y, vista.m, 1).getDay() + 6) % 7 + n) / 7);
    const nom = nombre();
    const card = JL.storyCard({
      kicker: 'Racha creadora · ' + MESES[vista.m] + ' ' + vista.y + (nom ? ' · ' + nom : ''), emoji: '🔥', title: r.actual + (r.actual === 1 ? ' día seguido' : ' días seguidos'),
      draw: (ctx, box, o) => dibujar(ctx, box.x, box.y, box.w, box.h, { F: o.F, rr: o.rr }), drawH: Math.min(640, filas * 128),
      value: c + ' días', valueSize: 150, sub: 'publicados en ' + MESES[vista.m] + ' · ¿me superas?', cta: 'Haz tu racha: juanogloja.github.io/juano/racha-creadora'
    });
    JL.shareImage(card, 'racha-creadora.png', texto() + ' ' + base());
  });
  $('enlace').addEventListener('click', () => JL.share({ title: 'Racha Creadora', text: texto(), url: enlace() }));
  $('copiar').addEventListener('click', () => { JL.copy(texto() + ' ' + enlace()); JL.toast('Resumen copiado ✅'); });

  // reto compartido: ?m=2027-01&d=0110...&g=20 → muestra ese mes sin tocar lo tuyo
  const q = new URLSearchParams(location.search), qm = q.get('m'), qd = q.get('d');
  if (qm && qd && /^\d{4}-\d{2}$/.test(qm) && /^[01]{28,31}$/.test(qd)) {
    const y = +qm.slice(0, 4), m = +qm.slice(5) - 1;
    if (m >= 0 && m < 12 && y > 2000 && y < 2100 && qd.length === diasEn(y, m)) {
      solo = true; vista = { y, m }; datos = { dias: {}, meta: Math.min(31, Math.max(1, parseInt(q.get('g'), 10) || 20)), nom: '' };
      for (let d = 1; d <= qd.length; d++) if (qd[d - 1] === '1') datos.dias[key(y, m, d)] = 1;
      $('meta').value = datos.meta;
      const av = document.createElement('p'); av.className = 'msg'; av.innerHTML = '👀 Estás viendo la racha de un amigo. <a href="' + base() + '">Crea la tuya</a>.';
      document.querySelector('.hero').appendChild(av);
    }
  }
  if (!solo) $('meta').value = datos.meta || 20;
  pintar();
})();
