(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  // palabras por minuto al hablar en español
  const VEL = { calmado: ['🐢 Calmado', 120], normal: ['🗣️ Normal', 150], rapido: ['⚡ Rápido', 180] };
  const LIM = [15, 30, 60, 90];
  let vel = 'normal', lim = 30, ultimo = null, raf = 0, tPlay = false, pos = 0, tPrev = 0;

  const contar = t => (t.trim().match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []).length;
  const pausas = t => (t.match(/[.!?¿¡…]+\s|\n+/g) || []).length; // cada pausa añade ~0,35 s
  const fmtS = s => s < 60 ? Math.round(s) + ' s' : Math.floor(s / 60) + ' min ' + String(Math.round(s % 60)).padStart(2, '0') + ' s';

  function chips(ul, items, activo, cb) {
    ul.textContent = '';
    items.forEach(([k, txt]) => {
      const li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.dataset.k = k; b.textContent = txt;
      b.setAttribute('aria-pressed', String(String(k) === String(activo())));
      b.addEventListener('click', () => { cb(k); ul.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.k === String(k)))); calcular(); });
      li.appendChild(b); ul.appendChild(li);
    });
  }

  function calcular() {
    const t = $('guion').value, p = contar(t);
    const seg = p ? p / VEL[vel][1] * 60 + pausas(t) * 0.35 : 0;
    const pct = Math.min(100, Math.round(seg / lim * 100));
    const maxPal = Math.max(0, Math.floor((lim - 0.35 * pausas(t)) / 60 * VEL[vel][1]));
    ultimo = { p, seg, lim, vel, pct, maxPal };
    $('seg').textContent = p ? fmtS(seg) : '0 s';
    const b = $('barra'); b.classList.toggle('over', seg > lim); $('rel').style.width = pct + '%'; b.setAttribute('aria-valuenow', pct);
    let v, rec = '';
    if (!p) { v = 'Escribe tu guion para medirlo'; }
    else if (seg > lim) { const sobra = Math.ceil(seg - lim); v = '⚠️ Te pasas ' + sobra + ' s de ' + lim + ' s'; rec = 'Recorta unas ' + Math.max(1, p - maxPal) + ' palabras o sube a ' + (LIM.find(x => x >= seg) || 'más de 90') + ' s. Empieza quitando introducciones y repeticiones.'; }
    else if (seg < lim * 0.6) { v = '✅ Cabe de sobra en ' + lim + ' s'; rec = 'Te sobran ~' + Math.floor(lim - seg) + ' s: añade un gancho al inicio o una llamada a la acción al final.'; }
    else { v = '🎯 Perfecto para ' + lim + ' s'; rec = 'Te sobran ~' + Math.max(0, Math.floor(lim - seg)) + ' s, el margen ideal para respirar y que el reel se vea natural.'; }
    $('ver').textContent = v; $('rec').textContent = rec;
    const st = [['Palabras', p], ['Oraciones/pausas', pausas(t)], ['Caracteres', t.length], ['Palabras/seg', p && seg ? (p / seg).toFixed(1).replace('.', ',') : '0']];
    $('stats').textContent = '';
    st.forEach(([k, val]) => { const li = document.createElement('li'), b2 = document.createElement('b'), s = document.createElement('strong'); b2.textContent = k; s.textContent = val; li.append(b2, s); $('stats').appendChild(li); });
  }

  function resumen() { return ultimo && ultimo.p ? 'Mi guion dura ' + fmtS(ultimo.seg) + ' y ' + (ultimo.seg > ultimo.lim ? 'se pasa de' : 'cabe en') + ' ' + ultimo.lim + ' s ⏱️. ¿Cuánto dura el tuyo?' : ''; }
  function enlace() { return 'https://juanogloja.github.io/juano/guion-reel/?v=' + vel + '&l=' + lim; }

  // teleprompter
  function teleLoop(ts) {
    if (!tPlay) return;
    const el = $('t-txt'), cont = el.parentElement, tam = parseFloat(getComputedStyle(el).fontSize);
    const dt = Math.min(0.1, (ts - tPrev) / 1000); tPrev = ts;
    // velocidad: líneas/seg según palabras por minuto (aprox. 9 palabras por línea)
    pos += (VEL[vel][1] / 60 / 9) * tam * 1.35 * dt;
    const max = el.scrollHeight - cont.clientHeight;
    el.style.transform = 'translateY(' + -Math.min(pos, max) + 'px)' + ($('t-esp').getAttribute('aria-pressed') === 'true' ? ' scaleX(-1)' : '');
    if (pos >= max) { tPlay = false; $('t-play').textContent = '↺ Repetir'; pos = 0; return; }
    raf = requestAnimationFrame(teleLoop);
  }
  function teleStop() { tPlay = false; cancelAnimationFrame(raf); $('t-play').textContent = '▶ Empezar'; }
  function pintar() {
    $('t-txt').style.fontSize = $('t-tam').value + 'px';
    $('t-txt').style.transform = $('t-esp').getAttribute('aria-pressed') === 'true' ? 'scaleX(-1)' : '';
  }
  function abrir() {
    if (!$('guion').value.trim()) return JL.toast('Escribe tu guion primero');
    $('t-txt').textContent = $('guion').value.trim(); pos = 0; pintar();
    $('tele').hidden = false; document.body.style.overflow = 'hidden'; $('t-play').focus();
  }
  function cerrar() { teleStop(); $('tele').hidden = true; document.body.style.overflow = ''; $('tele-btn').focus(); }
  $('tele-btn').addEventListener('click', abrir);
  $('t-cerrar').addEventListener('click', cerrar);
  $('t-play').addEventListener('click', () => {
    if (tPlay) return teleStop();
    tPlay = true; tPrev = performance.now(); $('t-play').textContent = '⏸ Pausa'; raf = requestAnimationFrame(teleLoop);
  });
  $('t-tam').addEventListener('input', pintar);
  $('t-esp').addEventListener('click', e => { e.currentTarget.setAttribute('aria-pressed', String(e.currentTarget.getAttribute('aria-pressed') !== 'true')); pintar(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('tele').hidden) cerrar(); });

  // compartir
  $('enlace').addEventListener('click', () => { const r = resumen(); if (!r) return JL.toast('Escribe tu guion primero'); JL.share({ title: 'Guion a Reel', text: r, url: enlace() }); });
  $('limpiar').addEventListener('click', () => { $('guion').value = ''; try { localStorage.removeItem('jl-guion'); } catch (_) {} calcular(); $('guion').focus(); });
  $('historia').addEventListener('click', () => {
    if (!ultimo || !ultimo.p) return JL.toast('Escribe tu guion primero');
    const u = ultimo, ok = u.seg <= u.lim;
    const card = JL.storyCard({
      kicker: 'Mi guion de reel', emoji: '⏱️', title: u.p + ' palabras', value: fmtS(u.seg), valueSize: 200,
      sub: (ok ? 'Cabe en un reel de ' : 'Me paso de un reel de ') + u.lim + ' s · ¿cuánto dura el tuyo?',
      draw: (ctx, box, o) => {
        o.rr(ctx, box.x, box.y + 60, box.w, 60, 30); ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fill();
        const w = Math.max(40, box.w * Math.min(1, u.seg / u.lim));
        const g = ctx.createLinearGradient(box.x, 0, box.x + box.w, 0);
        if (ok) { g.addColorStop(0, '#ff3d81'); g.addColorStop(1, '#ffd76a'); } else { g.addColorStop(0, '#ff5d73'); g.addColorStop(1, '#ff5d73'); }
        o.rr(ctx, box.x, box.y + 60, w, 60, 30); ctx.fillStyle = g; ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = '700 38px ' + o.F; ctx.textAlign = 'left'; ctx.fillText('0 s', box.x, box.y + 180);
        ctx.textAlign = 'right'; ctx.fillText(u.lim + ' s', box.x + box.w, box.y + 180); ctx.textAlign = 'center';
      }, drawH: 220,
      cta: 'Mide tu guion: juanogloja.github.io/juano/guion-reel'
    });
    JL.shareImage(card, 'mi-guion-reel.png', resumen() + ' ' + enlace());
  });

  // estado: guardado local + enlace de reto
  const q = new URLSearchParams(location.search);
  if (VEL[q.get('v')]) vel = q.get('v');
  if (LIM.includes(parseInt(q.get('l'), 10))) lim = parseInt(q.get('l'), 10);
  try { const g = localStorage.getItem('jl-guion'); if (g) $('guion').value = g; } catch (_) {}
  $('guion').addEventListener('input', () => { try { localStorage.setItem('jl-guion', $('guion').value); } catch (_) {} calcular(); });
  chips($('vel'), Object.entries(VEL).map(([k, v]) => [k, v[0] + ' · ' + v[1] + ' ppm']), () => vel, k => { vel = k; });
  chips($('lim'), LIM.map(l => [l, l + ' s']), () => lim, k => { lim = parseInt(k, 10); });
  calcular();
})();
