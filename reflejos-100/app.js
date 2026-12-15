(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const KEY = 'jl-reflejos';
  const RONDAS = 5;
  // [límite superior en ms, nombre, emoji]
  const RANGOS = [
    [190, 'Rayo', '⚡'], [230, 'Halcón', '🦅'], [280, 'Gato', '🐈'],
    [340, 'Conejo', '🐇'], [430, 'Capibara', '🦫'], [Infinity, 'Tortuga', '🐢']
  ];
  const zona = $('zona');
  let estado = 'inicio'; // inicio | espera | ya | resultado
  let tiempos = [], timer = null, t0 = 0, listo = false, prom = 0;

  const rango = (ms) => RANGOS.find((r) => ms < r[0]);
  const okReto = () => {
    const n = parseInt(new URLSearchParams(location.search).get('reto'), 10);
    return n >= 80 && n <= 1500 ? n : 0;
  };
  const retoMs = okReto();
  const cargar = () => { try { const a = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  const guardar = (a) => { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} };

  function pintaPasos() {
    $('pasos').innerHTML = '';
    for (let i = 0; i < RONDAS; i++) {
      const el = document.createElement('i');
      if (i < tiempos.length) el.className = 'ok';
      $('pasos').append(el);
    }
  }
  function ui(cls, ico, grande, peq) {
    zona.className = 'zona ' + cls;
    $('ico').textContent = ico; $('grande').textContent = grande; $('peq').textContent = peq;
    $('estado').textContent = grande + '. ' + peq;
  }
  function pintaRank(nuevo) {
    const a = cargar().sort((x, y) => x.ms - y.ms).slice(0, 5);
    $('rank').innerHTML = a.length ? '' : '<li><span class="muted">Aún no hay partidas</span></li>';
    a.forEach((r) => {
      const li = document.createElement('li');
      if (nuevo && r.f === nuevo) li.className = 'nuevo';
      li.innerHTML = '<span>' + rango(r.ms)[2] + ' ' + r.ms + ' ms</span><span class="muted">' + r.d + '</span>';
      $('rank').append(li);
    });
  }
  function pintaRondas() {
    $('rondas').innerHTML = '';
    for (let i = 0; i < RONDAS; i++) {
      const d = document.createElement('div');
      d.innerHTML = '<b>' + (tiempos[i] != null ? tiempos[i] : '—') + '</b><span>R' + (i + 1) + '</span>';
      $('rondas').append(d);
    }
  }
  function mostrarReto() {
    const b = $('reto');
    if (!retoMs) return;
    b.hidden = false;
    b.textContent = '🎯 Te retaron: supera ' + retoMs + ' ms de promedio.';
  }

  function empezarRonda() {
    estado = 'espera';
    ui('espera', '✋', 'Espera…', 'No toques todavía');
    clearTimeout(timer);
    timer = setTimeout(() => {
      estado = 'ya'; t0 = performance.now();
      ui('ya', '⚡', '¡YA!', 'Toca ahora');
    }, 1200 + Math.random() * 2800);
  }
  function terminar() {
    estado = 'resultado';
    prom = Math.round(tiempos.reduce((a, b) => a + b, 0) / tiempos.length);
    const r = rango(prom);
    $('prom').textContent = prom;
    $('rango').textContent = r[2] + ' ' + r[1];
    let det = 'Eres nivel ' + r[1] + '. El promedio humano ronda los 250 ms.';
    if (retoMs) det += prom < retoMs ? ' 🎉 ¡Superaste el reto de ' + retoMs + ' ms!' : ' Aún no superas el reto de ' + retoMs + ' ms. ¡Otra vez!';
    $('detalle').textContent = det;
    pintaRondas();
    const f = Date.now(), a = cargar();
    a.push({ ms: prom, d: new Date(f).toLocaleDateString('es'), f });
    guardar(a.sort((x, y) => x.ms - y.ms).slice(0, 20));
    pintaRank(f);
    $('historia').disabled = false; $('retar').disabled = false;
    ui('fin', r[2], prom + ' ms', 'Nivel ' + r[1] + ' · toca para jugar otra vez');
    if (JL.confetti && (prom < 250 || (retoMs && prom < retoMs))) JL.confetti();
  }
  function reiniciar() {
    clearTimeout(timer); tiempos = []; prom = 0;
    $('prom').textContent = '—'; $('rango').textContent = 'Sin datos';
    $('detalle').textContent = 'Juega las 5 rondas para ver tu nivel.';
    $('historia').disabled = true; $('retar').disabled = true;
    pintaPasos(); pintaRondas(); empezarRonda();
  }

  function pulsar() {
    if (estado === 'inicio' || estado === 'resultado') return reiniciar();
    if (estado === 'espera') {
      clearTimeout(timer); estado = 'pasado';
      ui('pasado', '🙈', '¡Muy pronto!', 'Toca para repetir la ronda');
    } else if (estado === 'pasado') {
      empezarRonda();
    } else if (estado === 'ya') {
      const ms = Math.round(performance.now() - t0);
      tiempos.push(ms); pintaPasos(); pintaRondas();
      if (tiempos.length >= RONDAS) return terminar();
      estado = 'entre';
      ui('', '⏱️', ms + ' ms', 'Ronda ' + tiempos.length + ' de ' + RONDAS + ' · toca para seguir');
    } else if (estado === 'entre') {
      empezarRonda();
    }
  }
  // pointerdown reduce la latencia frente a click; el teclado usa click (Enter/espacio)
  zona.addEventListener('pointerdown', (e) => { if (e.button > 0) return; e.preventDefault(); pulsar(); listo = true; });
  zona.addEventListener('click', (e) => { if (listo) { listo = false; return; } pulsar(); });

  const urlReto = () => location.origin + location.pathname + '?reto=' + prom;
  $('otra').addEventListener('click', () => { reiniciar(); zona.focus(); });
  $('retar').addEventListener('click', () => prom && JL.share({
    title: 'Reflejos 100', text: '⚡ Mi promedio es ' + prom + ' ms (' + rango(prom)[1] + '). ¿Me superas?', url: urlReto()
  }));
  $('historia').addEventListener('click', () => {
    if (!prom) return;
    const r = rango(prom);
    const c = JL.storyCard({
      kicker: 'Test de reflejos', emoji: r[2], title: 'Soy nivel ' + r[1],
      value: prom + ' ms', valueSize: 200,
      sub: 'Mi tiempo de reacción promedio en 5 rondas. ¿Puedes superarme?',
      cta: 'Juega gratis: juanogloja.github.io/juano/reflejos-100'
    });
    JL.shareImage(c, 'reflejos.png', '⚡ ' + prom + ' ms de reacción. ¿Me superas? ' + urlReto());
  });

  pintaPasos(); pintaRondas(); pintaRank(); mostrarReto();
})();
