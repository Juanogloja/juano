(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const VEL = { calmado: ['🐢 Calmado', 120], normal: ['🗣️ Normal', 150], rapido: ['⚡ Rápido', 180] };
  const MAX = [24, 32, 42];
  let vel = 'normal', max = 32, cues = [], total = 0, timer = 0, playing = false, idx = -1;

  // divide el guion en frases y luego en subtítulos de hasta `max` letras (máx. 2 líneas)
  function trocear(texto, m) {
    const frases = texto.replace(/\s+/g, ' ').trim().match(/[^.!?¿¡…;:]+[.!?…;:]*/g) || [];
    const out = [];
    frases.forEach(f => {
      const pal = f.trim().split(' ').filter(Boolean);
      let lin = [], largo = 0;
      const n = Math.max(1, Math.ceil(f.trim().length / (m * 2))), meta = Math.min(m * 2, Math.ceil(f.trim().length / n) + 4); // reparte parejo, sin palabras sueltas
      const cierra = () => { if (lin.length) { out.push(lin.join(' ')); lin = []; largo = 0; } };
      pal.forEach(w => {
        if (lin.length && largo + 1 + w.length > meta) cierra();
        lin.push(w); largo += (largo ? 1 : 0) + w.length;
      });
      cierra();
    });
    // partir cada bloque en 2 líneas equilibradas si pasa del máximo por línea
    return out.map(b => {
      if (b.length <= m) return b;
      const pal = b.split(' '); let mejor = 1, dif = 1e9;
      for (let i = 1; i < pal.length; i++) { const a = pal.slice(0, i).join(' ').length, c = pal.slice(i).join(' ').length; const d = Math.abs(a - c); if (d < dif) { dif = d; mejor = i; } }
      return pal.slice(0, mejor).join(' ') + '\n' + pal.slice(mejor).join(' ');
    });
  }
  const nPal = t => (t.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []).length;
  const pad = (n, l = 2) => String(n).padStart(l, '0');
  function tsrt(s) { const ms = Math.round(s * 1000); return pad(Math.floor(ms / 3600000)) + ':' + pad(Math.floor(ms % 3600000 / 60000)) + ':' + pad(Math.floor(ms % 60000 / 1000)) + ',' + pad(ms % 1000, 3); }
  const tcorto = s => Math.floor(s / 60) + ':' + pad(Math.floor(s % 60)) + ',' + Math.floor(s % 1 * 10);
  const fmtS = s => s < 60 ? s.toFixed(1).replace('.', ',') + ' s' : Math.floor(s / 60) + ' min ' + pad(Math.round(s % 60)) + ' s';

  function generar() {
    const t = $('guion').value, ini = parseFloat($('ini').value);
    $('ini-o').textContent = ini.toFixed(1).replace('.', ',');
    const bloques = trocear(t, max), ppm = VEL[vel][1];
    let c = ini; cues = [];
    bloques.forEach(b => {
      const d = Math.max(0.9, nPal(b) / ppm * 60 + (/[.!?…]$/.test(b) ? 0.25 : 0.05));
      cues.push({ a: c, b: c + d - 0.04, t: b }); c += d;
    });
    total = c;
    pintarLista(); stats(); parar(); $('prev').textContent = cues.length ? cues[0].t : 'Tu subtítulo aparece aquí'; $('tc').textContent = tcorto(0);
  }
  function srt() { return cues.map((q, i) => (i + 1) + '\n' + tsrt(q.a) + ' --> ' + tsrt(q.b) + '\n' + q.t + '\n').join('\n'); }

  function stats() {
    const st = [['Subtítulos', cues.length], ['Duración', cues.length ? fmtS(total) : '0 s'], ['Palabras', nPal($('guion').value)], ['Letras/línea', cues.length ? Math.max(...cues.flatMap(q => q.t.split('\n').map(l => l.length))) : 0]];
    $('stats').textContent = '';
    st.forEach(([k, v]) => { const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('strong'); b.textContent = k; s.textContent = v; li.append(b, s); $('stats').appendChild(li); });
  }
  function pintarLista() {
    const ol = $('lista'); ol.textContent = '';
    if (!cues.length) { const li = document.createElement('li'); li.className = 'pista'; li.textContent = 'Escribe tu guion para ver los subtítulos.'; ol.appendChild(li); return; }
    cues.forEach((q, i) => {
      const li = document.createElement('li'), b = document.createElement('button'), tm = document.createElement('time'), sp = document.createElement('span');
      b.type = 'button'; b.className = 'cue'; tm.textContent = tcorto(q.a); sp.textContent = q.t;
      b.addEventListener('click', () => { parar(); mostrar(i); });
      b.append(tm, sp); li.appendChild(b); ol.appendChild(li);
    });
  }
  function mostrar(i) {
    idx = i; const q = cues[i]; if (!q) return;
    $('prev').textContent = q.t; $('tc').textContent = tcorto(q.a);
    $('lista').querySelectorAll('.cue').forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  }
  function parar() { playing = false; clearTimeout(timer); $('play').textContent = '▶ Probar'; }
  function paso(i) {
    if (!playing) return;
    if (i >= cues.length) { parar(); return; }
    mostrar(i);
    timer = setTimeout(() => paso(i + 1), Math.max(250, (cues[i + 1] ? cues[i + 1].a - cues[i].a : cues[i].b - cues[i].a) * 1000));
  }
  $('play').addEventListener('click', () => {
    if (!cues.length) return JL.toast('Escribe tu guion primero');
    if (playing) return parar();
    playing = true; $('play').textContent = '⏸ Pausa'; paso(idx >= 0 && idx < cues.length - 1 ? idx : 0);
  });

  function chips(ul, items, activo, cb) {
    ul.textContent = '';
    items.forEach(([k, txt]) => {
      const li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.dataset.k = k; b.textContent = txt;
      b.setAttribute('aria-pressed', String(String(k) === String(activo())));
      b.addEventListener('click', () => { cb(k); ul.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.k === String(k)))); generar(); });
      li.appendChild(b); ul.appendChild(li);
    });
  }
  const resumen = () => cues.length ? 'Convertí mi guion en ' + cues.length + ' subtítulos .srt (' + fmtS(total) + ') en 1 clic 💬' : '';
  const enlace = () => 'https://juanogloja.github.io/juano/subtitulos-srt/?v=' + vel + '&m=' + max;

  $('bajar').addEventListener('click', () => { if (!cues.length) return JL.toast('Escribe tu guion primero'); JL.download(new Blob(['\ufeff' + srt()], { type: 'application/x-subrip;charset=utf-8' }), 'subtitulos-reel.srt'); });
  $('copiar').addEventListener('click', () => { if (!cues.length) return JL.toast('Escribe tu guion primero'); JL.copy(srt(), 'Subtítulos copiados ✓'); });
  $('enlace').addEventListener('click', () => { const r = resumen(); if (!r) return JL.toast('Escribe tu guion primero'); JL.share({ title: 'Subtítulos SRT', text: r + ' ¿Y tú?', url: enlace() }); });
  $('limpiar').addEventListener('click', () => { $('guion').value = ''; try { localStorage.removeItem('jl-srt'); } catch (_) {} generar(); $('guion').focus(); });
  $('historia').addEventListener('click', () => {
    if (!cues.length) return JL.toast('Escribe tu guion primero');
    const ej = cues[0].t.split('\n');
    const card = JL.storyCard({
      kicker: 'Subtítulos listos', emoji: '💬', title: cues.length + ' subtítulos', value: fmtS(total), valueSize: 190,
      sub: 'De guion a archivo .srt en 1 clic, gratis',
      draw: (ctx, box, o) => {
        o.rr(ctx, box.x, box.y + 20, box.w, 170, 28); ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = '800 54px ' + o.F; ctx.textAlign = 'center';
        ej.slice(0, 2).forEach((l, i) => ctx.fillText(l.length > 30 ? l.slice(0, 29) + '…' : l, box.x + box.w / 2, box.y + 95 + i * 66 - (ej.length > 1 ? 20 : 0)));
      }, drawH: 220,
      cta: 'Hazlo gratis: juanogloja.github.io/juano/subtitulos-srt'
    });
    JL.shareImage(card, 'mis-subtitulos.png', resumen() + ' ' + enlace());
  });

  const q = new URLSearchParams(location.search);
  if (VEL[q.get('v')]) vel = q.get('v');
  if (MAX.includes(parseInt(q.get('m'), 10))) max = parseInt(q.get('m'), 10);
  try { const g = localStorage.getItem('jl-srt'); if (g) $('guion').value = g; } catch (_) {}
  $('guion').addEventListener('input', () => { try { localStorage.setItem('jl-srt', $('guion').value); } catch (_) {} generar(); });
  $('ini').addEventListener('input', generar);
  chips($('vel'), Object.entries(VEL).map(([k, v]) => [k, v[0] + ' · ' + v[1] + ' ppm']), () => vel, k => { vel = k; });
  chips($('max'), MAX.map(m => [m, m + ' letras']), () => max, k => { max = parseInt(k, 10); });
  generar();
})();
