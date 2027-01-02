(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  // Cada día tiene un tipo; cada nicho aporta ideas por tipo. {t} = tu tema.
  const TIPOS = [
    { k: 'edu', f: '🎬 Reel educativo', h: '19:00' },
    { k: 'car', f: '🖼️ Carrusel para guardar', h: '12:00' },
    { k: 'his', f: '💬 Historia interactiva', h: '20:00' },
    { k: 'ent', f: '🎭 Reel entretenido', h: '18:00' },
    { k: 'pru', f: '🤝 Prueba social', h: '13:00' },
    { k: 'det', f: '🎥 Detrás de cámaras', h: '17:00' },
    { k: 'cta', f: '🎯 Reto o sorteo', h: '19:30' }
  ];
  const N = {
    comida: { e: '🍳', n: 'Comida', t: 'mi cocina', p: {
      edu: ['3 trucos para que {t} quede perfecto', 'El error que arruina tus recetas en {t}', 'Cómo ahorrar en ingredientes con {t}'],
      car: ['5 recetas de {t} con 3 ingredientes', 'Guía de sustituciones: qué usar si te falta algo en {t}', 'Menú semanal fácil con {t}'],
      his: ['Encuesta: ¿dulce o salado hoy?', 'Caja de preguntas: ¿qué quieres que cocine en {t}?', '¿Qué plato de {t} eliges? A o B'],
      ent: ['Primer intento vs. hoy: {t}', 'Cocinando con lo que hay en la nevera', 'Reacciono a mitos de {t}'],
      pru: ['Captura de un cliente feliz con {t}', 'Antes y después del plato de un seguidor', 'Reseñas reales sobre {t}'],
      det: ['Cómo preparo todo en {t} en 60 segundos', 'Un día de compras para {t}', 'Mi mesa de trabajo en {t}'],
      cta: ['Reto: replica mi receta y etiquétame', 'Sorteo: comenta tu plato favorito', 'Guarda este post y cocínalo el fin de semana'] } },
    fitness: { e: '💪', n: 'Fitness', t: 'mi entrenamiento', p: {
      edu: ['La técnica correcta para {t}', '3 errores comunes en {t}', 'Calienta así antes de {t}'],
      car: ['Rutina de 20 minutos para {t}', 'Plan de comidas simple para {t}', '5 ejercicios sin equipo para {t}'],
      his: ['Encuesta: ¿pierna o espalda hoy?', 'Pregúntame lo que quieras sobre {t}', '¿Cuánta agua tomas? A o B'],
      ent: ['Mi primer día vs. hoy en {t}', 'Mitos del gimnasio que me da risa ver', 'Retos de equilibrio en {t}'],
      pru: ['Progreso de un alumno en {t}', 'Mensaje de un seguidor sobre {t}', 'Mi transformación en 30 días'],
      det: ['Mi mañana antes de {t}', 'Qué llevo en mi bolso para {t}', 'Cómo grabo mis rutinas de {t}'],
      cta: ['Reto de 7 días de {t}: ¿quién se une?', 'Guarda esta rutina y hazla mañana', 'Sorteo: etiqueta a tu compañero de {t}'] } },
    belleza: { e: '💄', n: 'Moda y belleza', t: 'mi estilo', p: {
      edu: ['Cómo elegir lo mejor para {t}', 'El truco que cambió {t} para siempre', '3 combinaciones fáciles de {t}'],
      car: ['5 looks con prendas básicas de {t}', 'Guía de colores para {t}', 'Lo que sí y lo que no en {t}'],
      his: ['Encuesta: ¿qué look prefieres, A o B?', 'Caja de preguntas sobre {t}', '¿Cuál compraría mi comunidad? Vota'],
      ent: ['Mi outfit en 10 segundos', 'Transición de {t} antes y después', 'Lo que pedí vs. lo que llegó'],
      pru: ['Seguidora estrenando mi recomendación de {t}', 'Reseñas reales de {t}', 'Tu foto con mi look: repost'],
      det: ['Cómo preparo una sesión de {t}', 'Mi tocador y mi rutina de {t}', 'Detrás de una foto de {t}'],
      cta: ['Reto: recrea mi look y etiquétame', 'Sorteo: comenta tu prenda favorita', 'Guarda este post para tu próxima salida'] } },
    viajes: { e: '🧳', n: 'Viajes', t: 'mi destino', p: {
      edu: ['Cómo ahorrar viajando a {t}', 'Lo que nadie te dice de {t}', 'Ruta de 1 día por {t}'],
      car: ['5 lugares secretos de {t}', 'Presupuesto real de un viaje a {t}', 'Mala vs. buena idea en {t}'],
      his: ['Encuesta: ¿playa o montaña?', 'Pregúntame cómo llegar a {t}', 'Adivina dónde estoy hoy'],
      ent: ['Lo que esperaba vs. lo que encontré en {t}', 'Probando comida local de {t}', 'Mi maleta en 10 segundos'],
      pru: ['Seguidor que visitó {t} con mi guía', 'Reseñas de viajeros sobre {t}', 'Tu foto en {t}: repost'],
      det: ['Cómo planeo un viaje a {t}', 'Mis apps para viajar por {t}', 'Un día entero grabando {t}'],
      cta: ['Reto: etiqueta a quien irías a {t}', 'Sorteo: comenta tu próximo destino', 'Guarda esta ruta para tu próximo viaje'] } },
    negocio: { e: '🛍️', n: 'Emprendimiento', t: 'mi negocio', p: {
      edu: ['3 errores al vender {t}', 'Cómo conseguí mis primeros clientes en {t}', 'Cómo fijar precios en {t}'],
      car: ['5 ideas para vender más con {t}', 'Checklist para lanzar {t}', 'Herramientas gratis para {t}'],
      his: ['Encuesta: ¿qué producto de {t} te gusta más?', 'Pregúntame sobre emprender con {t}', 'Elige: A o B para mi próxima oferta'],
      ent: ['Un día en {t} en 15 segundos', 'Empacando pedidos de {t}', 'Lo que pasa cuando falla algo en {t}'],
      pru: ['Reseña real de un cliente de {t}', 'Captura de un pedido de {t}', 'Cliente feliz: antes y después'],
      det: ['Cómo hago un pedido de {t}', 'Mi espacio de trabajo en {t}', 'Cómo empecé {t}'],
      cta: ['Sorteo: comenta qué producto quieres', 'Oferta de 24 horas en {t}', 'Guarda este post y pídelo por WhatsApp'] } },
    educacion: { e: '📚', n: 'Educación', t: 'mi materia', p: {
      edu: ['Explicado en 60 segundos: {t}', 'El error más común al estudiar {t}', 'Un atajo para entender {t}'],
      car: ['Resumen de {t} para repasar', '5 ejemplos de {t} con respuestas', 'Glosario rápido de {t}'],
      his: ['Quiz: ¿sabes esto de {t}?', 'Pregúntame tu duda de {t}', 'Verdadero o falso sobre {t}'],
      ent: ['Mitos de {t} que me hacen reír', 'Explicando {t} con un ejemplo cotidiano', 'Mi reacción a una pregunta rara de {t}'],
      pru: ['Alumno que aprobó con {t}', 'Mensajes de agradecimiento sobre {t}', 'Mejor pregunta de la semana'],
      det: ['Cómo preparo mis clases de {t}', 'Mi método de estudio para {t}', 'Mis herramientas para enseñar {t}'],
      cta: ['Reto: resuelve este ejercicio de {t} en los comentarios', 'Guarda este resumen para tu examen', 'Etiqueta a quien necesita estudiar {t}'] } },
    arte: { e: '🎨', n: 'Arte y diseño', t: 'mi arte', p: {
      edu: ['Cómo mejorar en {t} con 1 técnica', 'El error de principiantes en {t}', 'Mi proceso de {t} paso a paso'],
      car: ['5 consejos de {t} para principiantes', 'Paleta y referencias para {t}', 'Del boceto al resultado en {t}'],
      his: ['Encuesta: ¿qué dibujo hago ahora?', 'Pregúntame sobre {t}', 'Elige el color: A o B'],
      ent: ['Time-lapse de {t}', 'Primer intento vs. hoy en {t}', 'Lo que pedí vs. lo que dibujé'],
      pru: ['Encargo terminado con cliente feliz', 'Repost de alguien usando mi {t}', 'Comentarios que me alegran el día'],
      det: ['Mi mesa de trabajo en {t}', 'Materiales que uso en {t}', 'Un día creando {t}'],
      cta: ['Reto: dibuja esto y etiquétame', 'Sorteo: comenta tu color favorito', 'Guarda este tutorial para practicar'] } },
    tech: { e: '🎮', n: 'Gaming y tech', t: 'mi setup', p: {
      edu: ['3 ajustes para mejorar {t}', 'El error que más lag causa en {t}', 'Cómo configurar {t} en 1 minuto'],
      car: ['5 apps gratis para {t}', 'Comparativa rápida en {t}', 'Atajos de teclado para {t}'],
      his: ['Encuesta: ¿PC o consola?', 'Pregúntame sobre {t}', 'Elige: A o B para mi próximo video'],
      ent: ['Mi mejor jugada en {t}', 'Probando algo raro en {t}', 'Mis fails en {t}'],
      pru: ['Seguidor que mejoró con mi consejo de {t}', 'Mensajes de mi comunidad en {t}', 'Capturas de tu setup: repost'],
      det: ['Mi setup en 30 segundos', 'Cómo grabo contenido de {t}', 'Mi día de streaming en {t}'],
      cta: ['Reto: supera mi marca y etiquétame', 'Sorteo: comenta tu juego favorito', 'Guarda esta guía para tu setup'] } }
  };
  const ORDEN = Object.keys(N);
  let nicho = 'comida', plan = [], hechos = [];
  const mezclar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const limpio = s => s.replace(/\s+/g, ' ').trim();
  const LS = 'jl-plan7';

  // Chips de nicho
  ORDEN.forEach(k => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.dataset.k = k; b.setAttribute('aria-pressed', k === nicho); b.textContent = N[k].e + ' ' + N[k].n;
    li.appendChild(b); $('nichos').appendChild(li);
  });
  $('nichos').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return; nicho = b.dataset.k;
    $('nichos').querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.k === nicho));
  });

  // Selector de día de inicio: hoy y los 6 siguientes
  const hoy = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + i);
    const o = document.createElement('option'); o.value = d.getDay();
    o.textContent = (i === 0 ? 'Hoy ' : i === 1 ? 'Mañana ' : '') + DIAS[d.getDay()] + ' ' + d.getDate();
    $('inicio').appendChild(o);
  }

  function armar(tema) {
    const t = tema || N[nicho].t, ini = +$('inicio').value;
    plan = TIPOS.map((tp, i) => {
      const idea = mezclar(N[nicho].p[tp.k])[0].replace(/\{t\}/g, t);
      return { dia: DIAS[(ini + i) % 7], num: i + 1, f: tp.f, idea, h: tp.h };
    });
    hechos = [];
  }
  const cargar = () => { try { const s = JSON.parse(localStorage.getItem(LS) || 'null'); return s && s.plan ? s : null; } catch (e) { return null; } };
  const guardar = () => { try { localStorage.setItem(LS, JSON.stringify({ nicho, plan, hechos, tema: $('tema').value })); } catch (e) { /* sin almacenamiento */ } };

  function pintar() {
    const ol = $('plan'); ol.textContent = '';
    plan.forEach((p, i) => {
      const li = document.createElement('li'); li.className = 'd' + (hechos.includes(i) ? ' hecho' : '');
      const n = document.createElement('div'); n.className = 'n'; n.textContent = p.dia;
      const b = document.createElement('b'); b.textContent = p.num; n.appendChild(b);
      const t = document.createElement('button'); t.type = 'button'; t.className = 'dia';
      const f = document.createElement('span'); f.className = 'fmt'; f.textContent = p.f;
      const id = document.createElement('span'); id.className = 'idea'; id.textContent = p.idea;
      const h = document.createElement('span'); h.className = 'hora'; h.textContent = 'Hora sugerida: ' + p.h;
      t.append(f, id, h); t.setAttribute('aria-label', 'Copiar idea del día ' + p.num + ': ' + p.idea);
      t.addEventListener('click', () => { JL.copy(p.idea); JL.toast('Idea copiada ✅'); });
      const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'ok'; ok.textContent = '✓';
      ok.setAttribute('aria-pressed', hechos.includes(i)); ok.setAttribute('aria-label', 'Marcar día ' + p.num + ' como publicado');
      ok.addEventListener('click', () => {
        const j = hechos.indexOf(i); if (j >= 0) hechos.splice(j, 1); else hechos.push(i);
        guardar(); pintar();
        if (hechos.length === 7) { JL.confetti && JL.confetti(); JL.toast('¡Semana completa! 🔥'); }
        const nb = $('plan').querySelectorAll('.ok')[i]; if (nb) nb.focus();
      });
      li.append(n, t, ok); ol.appendChild(li);
    });
    const c = hechos.length;
    $('rell').style.width = (c / 7 * 100) + '%'; $('barra').setAttribute('aria-valuenow', c);
    $('estado').textContent = c === 0 ? 'Aún no publicas nada: empieza por el día 1.' : c === 7 ? '¡Completaste la semana! 🔥' : 'Llevas ' + c + ' de 7 publicaciones.';
    $('res').hidden = false;
  }

  function generar() {
    armar(limpio($('tema').value).toLowerCase()); guardar(); pintar();
    $('res').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }
  $('gen').addEventListener('click', generar);
  $('otra').addEventListener('click', generar);
  $('tema').addEventListener('keydown', e => { if (e.key === 'Enter') generar(); });

  const texto = () => 'Mi plan de 7 días (' + N[nicho].n + '):\n' + plan.map(p => p.num + '. ' + p.dia + ' · ' + p.f + ': ' + p.idea).join('\n');
  $('copiar').addEventListener('click', () => { if (!plan.length) return; JL.copy(texto()); JL.toast('Plan copiado ✅'); });

  const base = () => location.origin + location.pathname;
  $('enlace').addEventListener('click', () => {
    const q = '?n=' + nicho + (limpio($('tema').value) ? '&t=' + encodeURIComponent(limpio($('tema').value)) : '');
    JL.share({ title: 'Plan 7 Días', text: 'Armé mi semana de contenido de ' + N[nicho].n + ' 🗓️', url: base() + q });
  });

  $('historia').addEventListener('click', () => {
    if (!plan.length) return JL.toast('Arma tu plan primero');
    const card = JL.storyCard({
      kicker: 'Mi semana de contenido', emoji: '🗓️', title: N[nicho].e + ' ' + N[nicho].n + ': 7 días, 7 ideas',
      draw: (ctx, b, h) => {
        ctx.fillStyle = 'rgba(255,255,255,.1)'; h.rr(ctx, b.x, b.y, b.w, b.h, 40); ctx.fill();
        ctx.textAlign = 'left'; let y = b.y + 70;
        plan.forEach((p, i) => {
          ctx.fillStyle = hechos.includes(i) ? '#ffd76a' : '#ff3d81'; ctx.font = '900 34px ' + h.F; ctx.fillText((hechos.includes(i) ? '✓ ' : '') + p.dia.toUpperCase(), b.x + 40, y);
          ctx.fillStyle = '#fff'; ctx.font = '700 33px ' + h.F;
          const alto = h.wrapText(ctx, p.idea, b.x + 170, y, b.w - 210, 40, 2); y += Math.max(alto, 40) + 26;
        });
      },
      drawH: 620, cta: 'Arma la tuya gratis: juanogloja.github.io/juano/plan-7-dias'
    });
    JL.shareImage(card, 'mi-plan-7-dias.png', 'Mi plan de contenido de 7 días 🗓️ · ' + base());
  });

  // Estado inicial: enlace compartido > plan guardado
  const q = new URLSearchParams(location.search);
  if (q.get('n') && N[q.get('n')]) {
    nicho = q.get('n'); $('tema').value = limpio(q.get('t') || '').slice(0, 30);
    $('nichos').querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.k === nicho));
    generar();
  } else {
    const s = cargar();
    if (s && N[s.nicho] && Array.isArray(s.plan) && s.plan.length === 7) {
      nicho = s.nicho; plan = s.plan.map(p => ({ dia: String(p.dia), num: +p.num, f: String(p.f), idea: String(p.idea), h: String(p.h) }));
      hechos = (s.hechos || []).filter(i => Number.isInteger(i) && i >= 0 && i < 7); $('tema').value = String(s.tema || '').slice(0, 30);
      $('nichos').querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.k === nicho));
      pintar();
    }
  }
})();
