(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const TIPOS = [
    { e: '🚀', n: 'Lanzamiento' }, { e: '🔴', n: 'Directo' }, { e: '🎁', n: 'Sorteo' },
    { e: '🎂', n: 'Cumpleaños' }, { e: '🛍️', n: 'Oferta' }, { e: '🎬', n: 'Estreno' }
  ];
  const DIA = 864e5;
  let emoji = '🚀', meta = 0, timer = null, yaTermino = false;

  const pad = (n) => String(n).padStart(2, '0');
  const deLocal = (ms) => { const d = new Date(ms - new Date(ms).getTimezoneOffset() * 6e4); return d.toISOString().slice(0, 16); };
  const fmt = (ms) => new Date(ms).toLocaleString('es', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const nombre = () => ($('nombre').value.trim() || 'Mi evento').slice(0, 60);

  function partes(ms) {
    const t = Math.max(0, Math.floor(ms / 1000));
    return { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60, t };
  }
  function resumen() {
    const p = partes(meta - Date.now());
    return p.t === 0 ? '¡Ya llegó!' : p.d + (p.d === 1 ? ' día' : ' días') + ' ' + pad(p.h) + ' h ' + pad(p.m) + ' min';
  }
  function tick() {
    const p = partes(meta - Date.now());
    $('d').textContent = p.d; $('h').textContent = pad(p.h); $('m').textContent = pad(p.m); $('s').textContent = pad(p.s);
    $('vista').classList.toggle('fin', p.t === 0);
    if (p.t === 0 && !yaTermino) {
      yaTermino = true;
      $('aviso').textContent = '¡Llegó el momento de ' + nombre() + '!';
      if (window.JL && meta) JL.confetti();
    }
    // anuncio accesible cada minuto
    if (p.t > 0 && p.s === 0) $('aviso').textContent = 'Faltan ' + resumen() + ' para ' + nombre();
  }
  function pintar() {
    $('titulo').textContent = emoji + ' ' + nombre();
    $('fecha').textContent = meta ? fmt(meta) : '';
    tick();
  }
  function fijar(ms) {
    meta = ms; yaTermino = Date.now() >= ms; $('cuando').value = deLocal(ms); $('err').textContent = ''; pintar();
  }
  function pintaTipos() {
    $('tipos').innerHTML = '';
    TIPOS.forEach((t) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.textContent = t.e + ' ' + t.n;
      b.setAttribute('aria-pressed', String(t.e === emoji));
      b.addEventListener('click', () => {
        const antes = TIPOS.find((x) => x.e === emoji);
        emoji = t.e;
        if (!$('nombre').value.trim() || (antes && $('nombre').value === 'Mi ' + antes.n.toLowerCase())) $('nombre').value = 'Mi ' + t.n.toLowerCase();
        pintaTipos(); pintar();
      });
      $('tipos').append(b);
    });
  }
  function urlVivo() {
    const q = new URLSearchParams({ t: String(meta), n: nombre(), e: emoji });
    return location.origin + location.pathname + '?' + q.toString();
  }
  function leerUrl() {
    const q = new URLSearchParams(location.search);
    const t = parseInt(q.get('t'), 10);
    if (!(t > 0 && t < 8.64e15)) return false;
    const e = q.get('e'); if (e && TIPOS.some((x) => x.e === e)) emoji = e;
    const n = (q.get('n') || '').slice(0, 60); if (n) $('nombre').value = n;
    fijar(t);
    const b = $('reto'); b.hidden = false;
    b.textContent = '👀 Alguien te compartió esta cuenta regresiva. Puedes crear la tuya aquí abajo.';
    return true;
  }

  $('nombre').addEventListener('input', pintar);
  $('cuando').addEventListener('input', () => {
    const t = new Date($('cuando').value).getTime();
    if (isNaN(t)) { $('err').textContent = 'Elige una fecha y hora válidas.'; return; }
    $('err').textContent = t < Date.now() ? 'Esa fecha ya pasó: el contador mostrará «¡Ya llegó!».' : '';
    meta = t; yaTermino = t <= Date.now(); pintar();
  });
  const en = (ms) => () => fijar(Date.now() + ms);
  $('b1h').addEventListener('click', en(36e5));
  $('b1d').addEventListener('click', () => { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); fijar(d.getTime()); });
  $('b7d').addEventListener('click', en(7 * DIA));

  const txt = () => emoji + ' ' + nombre() + ': ' + (meta > Date.now() ? 'faltan ' + resumen() + '. ' : '¡ya llegó! ') + urlVivo();
  $('texto').addEventListener('click', () => JL.copy(txt()));
  $('enlace').addEventListener('click', () => JL.share({ title: 'Cuenta Regresiva', text: emoji + ' ' + nombre() + ' · ' + (meta > Date.now() ? 'faltan ' + resumen() : '¡ya llegó!'), url: urlVivo() }));
  $('historia').addEventListener('click', () => {
    const p = partes(meta - Date.now());
    const c = JL.storyCard({
      kicker: p.t ? 'Cuenta regresiva' : 'Es hoy', emoji, title: nombre(),
      value: p.t ? (p.d > 0 ? p.d + (p.d === 1 ? ' día' : ' días') : pad(p.h) + ':' + pad(p.m)) : '¡YA!', valueSize: 230,
      sub: p.t ? (p.d > 0 ? 'y ' + p.h + ' h ' + p.m + ' min para ' : 'para ') + fmt(meta) : 'Llegó el momento. ¡Gracias por esperar!',
      cta: 'Crea la tuya gratis: juanogloja.github.io/juano/cuenta-regresiva'
    });
    JL.shareImage(c, 'cuenta-regresiva.png', txt());
  });

  pintaTipos();
  if (!leerUrl()) fijar(Date.now() + 7 * DIA);
  timer = setInterval(tick, 1000);
  document.addEventListener('visibilitychange', tick);
})();
