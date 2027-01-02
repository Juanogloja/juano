(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  // A = amplios, M = medianos, N = de nicho (por tipo de contenido, no por cifras exactas)
  const D = {
    comida: { e: '🍽️', n: 'Comida', A: ['comida', 'foodie', 'receta', 'cocina'], M: ['recetasfaciles', 'comidacasera', 'foodporn', 'comidalatina', 'cocinaencasa', 'recetasdelmundo'], N: ['recetasecuatorianas', 'cocinaconsabor', 'sazoncasera', 'comidatipica', 'platoslatinos', 'menudeldia'] },
    fitness: { e: '💪', n: 'Fitness', A: ['fitness', 'gym', 'entrenamiento', 'salud'], M: ['rutinadeejercicio', 'gymmotivacion', 'fitlatino', 'ejerciciosencasa', 'vidafit', 'entrenaencasa'], N: ['rutinaglúteo', 'principiantesgym', 'fitnessdesdecero', 'hábitossaludables', 'retofit30dias', 'mujeresquelevantan'] },
    viajes: { e: '🧳', n: 'Viajes', A: ['viajes', 'travel', 'turismo', 'viajar'], M: ['viajeros', 'destinosincreibles', 'mochileros', 'viajaenlatam', 'rutasdeviaje', 'consejosdeviaje'], N: ['viajaeconomico', 'rinconesocultos', 'turismolocal', 'fotosdeviaje', 'escapadadefinde', 'diariodeviaje'] },
    moda: { e: '👗', n: 'Moda', A: ['moda', 'outfit', 'estilo', 'fashion'], M: ['outfitdeldia', 'looksdeldia', 'modalatina', 'ideasdeoutfit', 'streetstyle', 'tendencias'], N: ['outfitsbaratos', 'modasostenible', 'estilopersonal', 'combinaciones', 'ropaeconomica', 'armariocapsula'] },
    belleza: { e: '💄', n: 'Belleza', A: ['belleza', 'maquillaje', 'skincare', 'beauty'], M: ['tutorialmaquillaje', 'rutinaskincare', 'cuidadodelapiel', 'makeuplatina', 'tipsdebelleza', 'pielbonita'], N: ['skincaresencillo', 'maquillajenatural', 'pielsensible', 'productosbaratos', 'rutinadenoche', 'maquillajeprincipiantes'] },
    emprendimiento: { e: '🚀', n: 'Emprendimiento', A: ['emprendimiento', 'negocios', 'emprendedores', 'marketing'], M: ['emprendedoreslatinos', 'marketingdigital', 'negociosonline', 'tipsdenegocios', 'ventasonline', 'marcapersonal'], N: ['emprendeconpoco', 'negociodesdecasa', 'primerasventas', 'emprendedoresecuador', 'ideasdenegocio', 'pymeslatam'] },
    creadores: { e: '🎬', n: 'Creadores', A: ['reels', 'creadordecontenido', 'instagram', 'contenido'], M: ['tipsinstagram', 'crecereninstagram', 'ideasdecontenido', 'edicióndevideo', 'reelsvirales', 'estrategiadecontenido'], N: ['creadoreslatinos', 'contenidocreativo', 'tipsparareels', 'microcreadores', 'crecimientoorgánico', 'retocreador'] },
    mascotas: { e: '🐶', n: 'Mascotas', A: ['mascotas', 'perros', 'gatos', 'petlovers'], M: ['perrosfelices', 'gatoslatinos', 'adoptanocompres', 'amoranimal', 'fotosdemascotas', 'cuidadodemascotas'], N: ['adopciónresponsable', 'perrosdeecuador', 'tipspetfriendly', 'mascotasdelbarrio', 'rescatistas', 'vidaconperro'] },
    musica: { e: '🎵', n: 'Música', A: ['musica', 'music', 'cantante', 'artista'], M: ['musicalatina', 'covers', 'musiconuevo', 'artistaemergente', 'cantautores', 'sesionenvivo'], N: ['artistasecuatorianos', 'musicaindependiente', 'nuevoslanzamientos', 'rockenespañol', 'musicaenvivo', 'detrasdelamusica'] },
    educacion: { e: '📚', n: 'Estudio', A: ['estudio', 'educacion', 'aprender', 'universidad'], M: ['tipsdeestudio', 'estudiantes', 'motivacionparaestudiar', 'técnicasdeestudio', 'organizacion', 'aprendeconmigo'], N: ['estudiaconmigo', 'universitarios', 'apuntesbonitos', 'rutinadeestudio', 'estudiantesecuador', 'productividadestudiantil'] },
    fotografia: { e: '📷', n: 'Fotografía', A: ['fotografia', 'photography', 'foto', 'fotografo'], M: ['fotografiadigital', 'fotografiacelular', 'editarfotos', 'fotosdelmundo', 'composicionfotografica', 'luznatural'], N: ['fotografíaurbana', 'fotografosecuatorianos', 'tipsdefotografia', 'presetsmoviles', 'fotografiadecalle', 'retratosnaturales'] },
    gaming: { e: '🎮', n: 'Gaming', A: ['gaming', 'gamer', 'videojuegos', 'juegos'], M: ['gamerlatino', 'gameplay', 'streamerlatino', 'juegosmoviles', 'clipsgamer', 'comunidadgamer'], N: ['gamersdeecuador', 'juegosindie', 'tipsgamer', 'setupgamer', 'retrogaming', 'partidasdivertidas'] }
  };
  const ORDEN = Object.keys(D);
  const san = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9ñÑ]/g, '').toLowerCase();
  const arr = s => s.split(',');
  let nicho = ORDEN[0], set = [];

  // ----- selección de nicho
  const ul = $('nichos');
  ORDEN.forEach(k => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.className = 'nicho'; b.dataset.k = k; b.setAttribute('aria-pressed', k === nicho);
    b.textContent = D[k].e + ' ' + D[k].n; li.appendChild(b); ul.appendChild(li);
  });
  function elegir(k) {
    if (!D[k]) return; nicho = k;
    ul.querySelectorAll('.nicho').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
  }
  ul.addEventListener('click', e => { const b = e.target.closest('.nicho'); if (b) { elegir(b.dataset.k); generar(); } });

  // ----- generación
  function barajar(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function generar() {
    const d = D[nicho], n = parseInt($('cant').value, 10), lug = san($('lugar').value);
    const nA = Math.max(1, Math.round(n * 0.2)), nL = lug ? Math.min(3, Math.max(1, Math.round(n * 0.2))) : 0;
    const nM = Math.round(n * 0.4), nN = Math.max(0, n - nA - nM - nL);
    const pick = (a, k) => barajar(a).slice(0, k);
    set = [];
    pick(d.A, nA).forEach(t => set.push({ t, tier: 1, on: true }));
    pick(d.M, nM).forEach(t => set.push({ t, tier: 2, on: true }));
    pick(d.N, nN).forEach(t => set.push({ t, tier: 3, on: true }));
    if (lug) {
      const loc = [lug, lug + d.n.toLowerCase().replace(/[^a-záéíóúñ]/g, ''), 'vive' + lug, lug + 'creadores'];
      loc.slice(0, nL).forEach(t => set.push({ t: san(t), tier: 3, on: true }));
    }
    const seen = new Set(); set = set.filter(x => x.t && !seen.has(x.t) && seen.add(x.t));
    pintar(); $('res').hidden = false;
  }
  const activos = () => set.filter(x => x.on).map(x => '#' + x.t);
  function pintar() {
    const ul = $('tags'); ul.textContent = '';
    set.forEach((x, i) => {
      const li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.className = 'tag t' + x.tier; b.dataset.i = i; b.setAttribute('aria-pressed', x.on);
      b.textContent = '#' + x.t; li.appendChild(b); ul.appendChild(li);
    });
    resumen();
  }
  function resumen() {
    const a = activos();
    $('caja').textContent = a.join(' ');
    const c = $('cuenta'), n = a.length;
    c.className = 'cuenta' + (n > 30 ? ' mal' : '');
    c.textContent = n + ' hashtag' + (n === 1 ? '' : 's') + ' · ' + a.join(' ').length + ' caracteres' + (n > 30 ? ' · Instagram admite máximo 30' : '');
  }
  $('tags').addEventListener('click', e => {
    const b = e.target.closest('.tag'); if (!b) return; const x = set[+b.dataset.i]; x.on = !x.on;
    b.setAttribute('aria-pressed', x.on); resumen();
  });
  $('gen').addEventListener('click', generar);
  $('cant').addEventListener('change', generar);
  $('lugar').addEventListener('keydown', e => { if (e.key === 'Enter') generar(); });

  $('copiar').addEventListener('click', () => {
    const a = activos(); if (!a.length) return JL.toast('Activa al menos un hashtag');
    JL.copy(a.join(' ')); JL.toast('Hashtags copiados ✅');
  });
  const base = () => location.origin + location.pathname;
  $('enlace').addEventListener('click', () => {
    const d = D[nicho];
    JL.share({ title: 'Hashtag Mix', text: 'Mira los hashtags para ' + d.n.toLowerCase() + ' que armé en Hashtag Mix 👇', url: base() + '?n=' + nicho });
  });
  $('historia').addEventListener('click', () => {
    const a = activos(); if (!a.length) return JL.toast('Activa al menos un hashtag');
    const d = D[nicho];
    const card = JL.storyCard({
      kicker: 'Hashtags para ' + d.n, emoji: d.e, title: a.length + ' hashtags listos', sub: 'Copia el set y úsalo en tu próximo post 👇',
      draw: (ctx, b, h) => {
        ctx.fillStyle = 'rgba(255,255,255,.1)'; h.rr(ctx, b.x, b.y, b.w, b.h, 40); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = '700 44px ' + h.F; ctx.textAlign = 'center';
        h.wrapText(ctx, a.slice(0, 14).join('  '), b.x + b.w / 2, b.y + 90, b.w - 100, 72, 7);
      },
      drawH: 560, cta: 'Genera los tuyos: juanogloja.github.io/juano/hashtag-mix'
    });
    JL.shareImage(card, 'mis-hashtags.png', 'Hashtags para ' + d.n + ' ' + d.e + ' · ' + base() + '?n=' + nicho);
  });

  // ?n=nicho&l=lugar (enlace compartido)
  const q = new URLSearchParams(location.search);
  if (q.get('n') && D[q.get('n')]) elegir(q.get('n'));
  if (q.get('l')) $('lugar').value = q.get('l').slice(0, 30);
  generar();
})();
