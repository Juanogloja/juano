(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const NICHOS = {
    moda: ['👗 Moda y belleza', 1.15], tech: ['💻 Tecnología', 1.3], fin: ['📈 Finanzas y negocios', 1.3],
    fit: ['💪 Fitness y salud', 1.1], viajes: ['✈️ Viajes', 1.1], comida: ['🍽️ Comida', 1], edu: ['📚 Educación', 1.1],
    gaming: ['🎮 Gaming', 1], humor: ['😂 Humor y entretenimiento', 0.9], lifestyle: ['🌿 Estilo de vida', 1]
  };
  const PAISES = {
    ec: ['🇪🇨 Ecuador', 0.6], co: ['🇨🇴 Colombia', 0.65], pe: ['🇵🇪 Perú', 0.62], mx: ['🇲🇽 México', 0.8],
    ar: ['🇦🇷 Argentina', 0.7], cl: ['🇨🇱 Chile', 0.8], es: ['🇪🇸 España', 1.1], us: ['🇺🇸 Estados Unidos', 1.4]
  };
  const FORMATOS = {
    reel: ['🎬 Reel', 1, 'un reel'], post: ['🖼️ Post', 0.7, 'un post'], carrusel: ['🗂️ Carrusel', 0.8, 'un carrusel'],
    historia: ['⭕ 3 historias', 0.35, '3 historias'], pack: ['📦 Reel + 3 historias', 1.45, 'un reel + 3 historias']
  };
  let fmt = 'reel';
  let ultimo = null;

  const fill = (sel, obj, def) => Object.keys(obj).forEach(k => {
    const o = document.createElement('option'); o.value = k; o.textContent = obj[k][0]; if (k === def) o.selected = true; sel.appendChild(o);
  });
  fill($('nicho'), NICHOS, 'lifestyle'); fill($('pais'), PAISES, 'ec');

  const ul = $('formatos');
  Object.keys(FORMATOS).forEach(k => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.dataset.k = k; b.textContent = FORMATOS[k][0]; b.setAttribute('aria-pressed', k === fmt);
    li.appendChild(b); ul.appendChild(li);
  });
  ul.addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return; fmt = b.dataset.k;
    ul.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.k === fmt));
  });

  // USD por cada 1.000 seguidores según tamaño de la cuenta
  const tarifaBase = n => n < 5000 ? 12 : n < 20000 ? 10 : n < 50000 ? 8 : n < 100000 ? 6.5 : n < 500000 ? 5 : 3.5;
  const redondear = v => v < 50 ? Math.round(v) : v < 500 ? Math.round(v / 5) * 5 : Math.round(v / 25) * 25;
  const usd = v => '$' + v.toLocaleString('es-EC');
  const nivel = n => n < 10000 ? 'nano' : n < 100000 ? 'micro' : n < 500000 ? 'mediano' : 'macro';

  function calcular(p) {
    const base = Math.max(10, p.seg / 1000 * tarifaBase(p.seg));
    const fe = p.eng ? Math.min(1.6, Math.max(0.7, p.eng / 3)) : 1;
    let v = base * fe * NICHOS[p.nicho][1] * PAISES[p.pais][1] * FORMATOS[p.fmt][1];
    if (p.derechos) v *= 1.3;
    if (p.exclu) v *= 1.25;
    return { rec: redondear(v), min: redondear(v * 0.75), max: redondear(v * 1.4), base, fe };
  }

  function leer() {
    const seg = Math.round(parseFloat($('seg').value));
    let eng = parseFloat($('eng').value); if (!(eng > 0)) eng = 0;
    return { seg, eng: Math.min(30, eng), nicho: $('nicho').value, pais: $('pais').value, fmt, derechos: $('derechos').checked, exclu: $('exclu').checked };
  }

  function mostrar() {
    const p = leer();
    if (!(p.seg >= 100)) { JL.toast('Escribe tus seguidores (mínimo 100) 👥'); $('seg').focus(); return; }
    const r = calcular(p); ultimo = { p, r };
    $('rec').textContent = usd(r.rec);
    $('rango').textContent = 'Rango negociable: ' + usd(r.min) + ' – ' + usd(r.max) + ' · cuenta ' + nivel(p.seg);
    const d = $('desg'); d.textContent = '';
    [['Entrega', FORMATOS[p.fmt][0]], ['Seguidores', p.seg.toLocaleString('es-EC')],
     ['Engagement', p.eng ? p.eng + '% (' + (p.eng >= 4 ? 'alto' : p.eng >= 2 ? 'normal' : 'bajo') + ')' : 'no indicado (se asume normal)'],
     ['Nicho', NICHOS[p.nicho][0]], ['Mercado', PAISES[p.pais][0]],
     ['Extras', [p.derechos && 'uso en anuncios', p.exclu && 'exclusividad'].filter(Boolean).join(' + ') || 'ninguno']].forEach(x => {
      const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('strong');
      a.textContent = x[0]; b.textContent = x[1]; li.appendChild(a); li.appendChild(b); d.appendChild(li);
    });
    const extras = [p.derechos && 'con derechos de uso en anuncios', p.exclu && '30 días de exclusividad'].filter(Boolean);
    $('msg').textContent = '¡Hola! Gracias por escribirme 🙌 Me encantaría colaborar con ustedes.\n\n' +
      'Para ' + FORMATOS[p.fmt][2] + ' en mi cuenta de ' + NICHOS[p.nicho][0].replace(/^\S+\s/, '').toLowerCase() + ' (' + p.seg.toLocaleString('es-EC') + ' seguidores' +
      (p.eng ? ', ' + p.eng + '% de engagement' : '') + ') mi tarifa es de ' + usd(r.rec) + ' USD' + (extras.length ? ', ' + extras.join(' y ') : '') +
      '. Incluye guion, grabación, edición y 1 ronda de ajustes.\n\n¿Te comparto mi media kit y algunas ideas para la campaña? 😊';
    $('res').hidden = false;
    $('res').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    JL.confetti && JL.confetti();
  }

  $('calc').addEventListener('click', mostrar);
  ['seg', 'eng'].forEach(i => $(i).addEventListener('keydown', e => { if (e.key === 'Enter') mostrar(); }));
  $('copiar').addEventListener('click', () => { JL.copy($('msg').textContent); JL.toast('Mensaje copiado ✅'); });

  const base = () => location.origin + location.pathname;
  function enlace() {
    const p = ultimo.p, q = new URLSearchParams({ s: p.seg, n: p.nicho, c: p.pais, f: p.fmt });
    if (p.eng) q.set('e', p.eng); if (p.derechos) q.set('d', 1); if (p.exclu) q.set('x', 1);
    return base() + '?' + q.toString();
  }
  $('enlace').addEventListener('click', () => {
    if (!ultimo) return;
    JL.share({ title: 'Cuánto Cobrar', text: 'Calculé cuánto cobrar por ' + FORMATOS[ultimo.p.fmt][2] + ' en IG: ' + usd(ultimo.r.rec) + ' 💸 Calcula la tuya:', url: enlace() });
  });
  $('historia').addEventListener('click', () => {
    if (!ultimo) return JL.toast('Calcula tu tarifa primero');
    const { p, r } = ultimo;
    const card = JL.storyCard({
      kicker: 'Mi tarifa como creador', emoji: '💸', title: FORMATOS[p.fmt][0].replace(/^\S+\s/, ''), value: usd(r.rec),
      sub: 'Rango: ' + usd(r.min) + ' – ' + usd(r.max) + ' · ¿y tú cuánto cobras?',
      cta: 'Calcula la tuya: juanogloja.github.io/juano/cuanto-cobrar'
    });
    JL.shareImage(card, 'mi-tarifa.png', 'Mi tarifa como creador 💸 ¿Cuánto cobras tú? ' + base());
  });

  const q = new URLSearchParams(location.search);
  if (q.get('s')) {
    const s = parseInt(q.get('s'), 10);
    if (s >= 100 && s <= 5e7) $('seg').value = s;
    if (parseFloat(q.get('e')) > 0) $('eng').value = Math.min(30, parseFloat(q.get('e')));
    if (NICHOS[q.get('n')]) $('nicho').value = q.get('n');
    if (PAISES[q.get('c')]) $('pais').value = q.get('c');
    if (FORMATOS[q.get('f')]) { fmt = q.get('f'); ul.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.k === fmt)); }
    $('derechos').checked = q.get('d') === '1'; $('exclu').checked = q.get('x') === '1';
    if ($('seg').value) mostrar();
  }
})();
