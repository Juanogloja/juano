(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const cv = $('rueda'), ctx = cv.getContext('2d');
  const COLS = ['#ff3d81', '#8b5cff', '#ffa53b', '#3ef0a1', '#4cc9f0', '#f72585', '#b5179e', '#ffd76a'];
  let nombres = [], ang = 0, girando = false, resultado = null;

  function parsear(txt) {
    const vistos = new Set(), out = [];
    txt.split(/[\n,;]+/).forEach((s) => {
      s = s.trim().replace(/\s+/g, ' ');
      if (!s) return;
      const k = s.toLowerCase().replace(/^@/, '');
      if (vistos.has(k)) return;
      vistos.add(k); out.push(s);
    });
    return out;
  }
  function azar(n) { // aleatorio seguro
    const a = new Uint32Array(1), lim = Math.floor(4294967296 / n) * n;
    do { crypto.getRandomValues(a); } while (a[0] >= lim);
    return a[0] % n;
  }
  function dibujar() {
    const W = cv.width, R = W / 2;
    ctx.clearRect(0, 0, W, W);
    ctx.save(); ctx.translate(R, R); ctx.rotate(ang);
    const n = nombres.length;
    if (!n) {
      ctx.fillStyle = '#2a2740'; ctx.beginPath(); ctx.arc(0, 0, R - 4, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '700 44px system-ui'; ctx.textAlign = 'center'; ctx.fillText('Agrega participantes', 0, 10);
    } else {
      const a = (Math.PI * 2) / n;
      for (let i = 0; i < n; i++) {
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R - 4, i * a, (i + 1) * a); ctx.closePath();
        ctx.fillStyle = COLS[i % COLS.length]; ctx.fill();
        if (n <= 60) {
          ctx.save(); ctx.rotate(i * a + a / 2); ctx.textAlign = 'right'; ctx.fillStyle = '#12101c';
          ctx.font = '800 ' + Math.max(18, Math.min(40, 700 / n * 1.6)) + 'px system-ui';
          let t = nombres[i]; if (t.length > 16) t = t.slice(0, 15) + '…';
          ctx.fillText(t, R - 30, 12); ctx.restore();
        }
      }
    }
    ctx.restore();
    ctx.beginPath(); ctx.arc(R, R, 46, 0, 7); ctx.fillStyle = '#09080f'; ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.stroke();
  }
  function actualizar() {
    nombres = parsear($('lista').value);
    const raw = $('lista').value.split(/[\n,;]+/).filter((s) => s.trim()).length;
    $('info').textContent = nombres.length
      ? nombres.length + ' participantes' + (raw > nombres.length ? ' (' + (raw - nombres.length) + ' repetidos quitados)' : '')
      : 'Aún no hay participantes.';
    $('girar').disabled = nombres.length < 2;
    dibujar();
  }
  function girar() {
    if (girando || nombres.length < 2) return;
    girando = true; $('girar').disabled = true; $('acciones').hidden = true; $('suplentes').textContent = ''; $('ganador').textContent = '…';
    const orden = nombres.slice();
    for (let i = orden.length - 1; i > 0; i--) { const j = azar(i + 1); [orden[i], orden[j]] = [orden[j], orden[i]]; }
    const ns = Math.min(+$('supl').value || 0, 5, orden.length - 1);
    const elegidos = orden.slice(0, 1 + ns);
    const idx = nombres.indexOf(elegidos[0]), a = (Math.PI * 2) / nombres.length;
    // el puntero está arriba (-90°): el centro del sector debe quedar ahí
    const objetivo = -Math.PI / 2 - (idx * a + a / 2);
    const base = ang - (ang % (Math.PI * 2));
    const fin = base + objetivo + Math.PI * 2 * (6 + azar(3));
    const ini = ang, dur = 5200, t0 = performance.now();
    const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function paso(t) {
      const p = reducir ? 1 : Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      ang = ini + (fin - ini) * e; dibujar();
      if (p < 1) return requestAnimationFrame(paso);
      ang = fin % (Math.PI * 2); girando = false; $('girar').disabled = false;
      resultado = { ganador: elegidos[0], suplentes: elegidos.slice(1), total: nombres.length };
      $('ganador').textContent = '🏆 ' + resultado.ganador;
      $('suplentes').innerHTML = '';
      resultado.suplentes.forEach((s, i) => { const c = document.createElement('span'); c.className = 'chip'; c.textContent = 'Suplente ' + (i + 1) + ': ' + s; $('suplentes').appendChild(c); });
      $('acciones').hidden = false;
      window.JL && JL.confetti && JL.confetti();
    }
    requestAnimationFrame(paso);
  }
  function texto() {
    return '🎡 Sorteo con ' + resultado.total + ' participantes\n🏆 Ganador: ' + resultado.ganador +
      (resultado.suplentes.length ? '\nSuplentes: ' + resultado.suplentes.join(', ') : '') + '\n' + location.href.split('#')[0];
  }
  $('lista').addEventListener('input', actualizar);
  $('girar').addEventListener('click', girar);
  $('ejemplo').addEventListener('click', () => { $('lista').value = '@ana_ec\n@luis.gt\n@maria\n@pedro_ok\n@sofi\n@carlos\n@dani\n@vale\n@juanes\n@lucia'; actualizar(); });
  $('limpiar').addEventListener('click', () => { $('lista').value = ''; $('ganador').textContent = ''; $('suplentes').textContent = ''; $('acciones').hidden = true; actualizar(); });
  $('copiar').addEventListener('click', () => resultado && JL.copy(texto()));
  $('reto').addEventListener('click', () => JL.share({ title: 'Ruleta de Sorteos', text: '¡Haz tu sorteo en vivo con esta ruleta gratis! 🎡', url: location.href.split('#')[0] }));
  $('historia').addEventListener('click', () => {
    if (!resultado) return;
    const c = JL.storyCard({
      kicker: 'Resultado del sorteo', emoji: '🏆', title: resultado.ganador,
      sub: 'Elegido entre ' + resultado.total + ' participantes' + (resultado.suplentes.length ? ' · Suplentes: ' + resultado.suplentes.join(', ') : ''),
      cta: 'Haz tu sorteo gratis: juanogloja.github.io/juano/ruleta-sorteo'
    });
    JL.shareImage(c, 'sorteo.png', '🎡 ¡Ya salió el ganador! Haz tu sorteo en ' + location.href.split('#')[0]);
  });
  actualizar();
})();
