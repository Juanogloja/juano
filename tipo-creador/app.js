'use strict';
/* Tipo de Creador · Juano Labs · @diegx_xd_gl */
(() => {
  const $ = (id) => document.getElementById(id);
  const H = 'https://juanogloja.github.io/';
  const T = {
    director: { e: '🎬', n: 'El Director', lema: 'Ves el mundo en tomas y cortes.', fuerza: 'Cuentas historias con ritmo: tus reels enganchan desde el primer segundo y la gente los ve hasta el final.', ciego: 'Puedes perder semanas puliendo una edición perfecta mientras otros publican tres veces.', consejo: 'Escribe el gancho primero y publica la toma buena, no la perfecta. Prueba un guion de 15 segundos.', h: [['Reto en 15', 'reto-en-15'], ['Portada Express', 'portada-express']] },
    estetico: { e: '🎨', n: 'El Curador Estético', lema: 'Tu feed es una galería.', fuerza: 'Tienes ojo para el color y la composición. Tu perfil se reconoce en un vistazo.', ciego: 'Cuidar tanto el look puede dejar poco espacio a la voz y a la conversación.', consejo: 'Añade un texto con opinión en cada carrusel: bonito y con algo que decir guarda más.', h: [['Paleta Pro', 'paleta-pro'], ['Foto Lista', 'foto-lista']] },
    showman: { e: '🤣', n: 'El Showman', lema: 'Si no hay risas, no hay contenido.', fuerza: 'Carisma natural: la gente vuelve por ti, no solo por el tema.', ciego: 'Depender del chiste del momento cansa; cuesta construir algo que perdure.', consejo: 'Convierte tu personaje en una serie con nombre y formato fijo. Así te siguen por costumbre.', h: [['Reflejos 100', 'juano/reflejos-100'], ['Caption Perfecto', 'juano/caption-perfecto']] },
    maestro: { e: '🧠', n: 'El Maestro', lema: 'Explicas lo difícil como si fuera fácil.', fuerza: 'Generas confianza y guardados: tu contenido sirve de verdad y se comparte como referencia.', ciego: 'A veces suenas a clase. La gente quiere aprender, pero también sentir algo.', consejo: 'Empieza con el resultado o un error común, y deja la teoría para después del gancho.', h: [['Calculadora de Engagement', 'juano/calculadora-engagement'], ['Bio Perfecta', 'juano/bio-perfecta']] },
    viral: { e: '🔥', n: 'El Cazatendencias', lema: 'Llegas antes que el algoritmo.', fuerza: 'Detectas formatos y sonidos antes que el resto y sabes adaptarlos a tu estilo.', ciego: 'Subirte a todo te puede dejar sin identidad: mucho alcance, poca comunidad.', consejo: 'Elige una tendencia por semana y adáptala a tu nicho, no al revés.', h: [['Reto en 15', 'reto-en-15'], ['Ruleta de Sorteos', 'juano/ruleta-sorteo']] },
    conector: { e: '🤝', n: 'El Conector', lema: 'Tu comunidad es tu marca.', fuerza: 'Respondes, preguntas, haces sentir en casa. Tu gente compra, comparte y defiende.', ciego: 'Dedicas tanto tiempo a la comunidad que publicar contenido nuevo pasa a segundo plano.', consejo: 'Convierte tus mejores comentarios en contenido: cada pregunta de tu gente es un reel.', h: [['Ruleta de Sorteos', 'juano/ruleta-sorteo'], ['Mini Catálogo', 'mini-catalogo']] }
  };
  const K = Object.keys(T);
  // cada opción suma puntos a uno o dos tipos
  const Q = [
    ['Es sábado y tienes una idea. ¿Qué haces primero?', [['Escribo el guion y el gancho', { director: 2 }], ['Busco referencias y armo la paleta', { estetico: 2 }], ['Grabo ya, a ver qué sale', { showman: 2 }], ['Investigo para explicarlo bien', { maestro: 2 }]]],
    ['Tu mejor video fue el que…', [['Tenía un buen giro final', { director: 2 }], ['Se veía precioso', { estetico: 2 }], ['Hizo reír a todos', { showman: 2 }], ['La gente guardó para después', { maestro: 2 }]]],
    ['Ves una tendencia nueva. ¿Y tú?', [['La hago hoy mismo', { viral: 2 }], ['La adapto con mi estilo visual', { estetico: 1, viral: 1 }], ['Le pregunto a mi gente si la hago', { conector: 2 }], ['La espero a ver si dura', { maestro: 1, director: 1 }]]],
    ['¿Qué te da más orgullo?', [['Un comentario largo y agradecido', { conector: 2 }], ['Que reconozcan mi estilo', { estetico: 2 }], ['Un video con millones de vistas', { viral: 2 }], ['Que alguien aprenda algo contigo', { maestro: 2 }]]],
    ['Tu herramienta favorita de edición es…', [['La línea de tiempo: cortes y ritmo', { director: 2 }], ['Los filtros y el color', { estetico: 2 }], ['Los efectos y sonidos graciosos', { showman: 2 }], ['Las plantillas de moda', { viral: 2 }]]],
    ['Alguien deja una duda en tus comentarios', [['La respondo con un video', { conector: 1, maestro: 1 }], ['Respondo con un chiste', { showman: 2 }], ['Le escribo por privado', { conector: 2 }], ['La uso de idea para otro post', { viral: 1, director: 1 }]]],
    ['Un día sin ideas, tú…', [['Miro mi galería de inspiración', { estetico: 2 }], ['Reciclo mi mejor video con otro gancho', { viral: 1, director: 1 }], ['Hago una pregunta a mi comunidad', { conector: 2 }], ['Hago un tutorial de lo que ya sé', { maestro: 2 }]]],
    ['Dentro de un año quieres ser…', [['Reconocido por mis historias', { director: 2 }], ['Referente de mi nicho', { maestro: 1, estetico: 1 }], ['Alguien a quien todos quieren ver', { showman: 2 }], ['Parte de una comunidad grande y unida', { conector: 1, viral: 1 }]]]
  ];
  let i = 0, resp = [], pts = {}, ganador = null;
  const show = (id) => ['intro', 'quiz', 'res'].forEach((k) => { $(k).hidden = k !== id; });
  const base = () => location.href.split('#')[0].split('?')[0];

  // reto recibido: ?r=<tipo>
  const rec = new URLSearchParams(location.search).get('r');
  if (rec && T[rec]) { $('reto').hidden = false; $('retoTxt').textContent = '🔥 Un amigo salió ' + T[rec].e + ' ' + T[rec].n + '. ¿Cuál eres tú?'; }

  function pregunta() {
    const [txt, ops] = Q[i];
    $('prog').textContent = (i + 1) + ' / ' + Q.length;
    $('pb').setAttribute('aria-valuenow', i); $('pbi').style.width = (i / Q.length * 100) + '%';
    $('pregunta').textContent = txt;
    $('atras').disabled = i === 0;
    const ul = $('opts'); ul.innerHTML = '';
    ops.forEach((o, k) => {
      const li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.className = 'opt'; b.textContent = o[0];
      b.addEventListener('click', () => { resp[i] = k; if (i < Q.length - 1) { i++; pregunta(); $('pregunta').focus(); } else fin(); });
      li.appendChild(b); ul.appendChild(li);
    });
  }
  function fin() {
    pts = {}; K.forEach((k) => { pts[k] = 0; });
    resp.forEach((r, qi) => { const m = Q[qi][1][r][1]; for (const k in m) pts[k] += m[k]; });
    const tot = K.reduce((a, k) => a + pts[k], 0) || 1;
    const orden = K.slice().sort((a, b) => pts[b] - pts[a] || K.indexOf(a) - K.indexOf(b));
    ganador = orden[0]; const t = T[ganador];
    $('rEmo').textContent = t.e; $('rt').textContent = t.n; $('rLema').textContent = t.lema;
    $('rFuerza').textContent = t.fuerza; $('rCiego').textContent = t.ciego; $('rConsejo').textContent = t.consejo;
    const hs = $('rHerr'); hs.innerHTML = '';
    t.h.forEach(([n, p]) => { const a = document.createElement('a'); a.className = 'btn sm ghost'; a.textContent = n + ' →'; a.href = p.indexOf('/') > 0 ? H + p + '/' : H + p + '/'; hs.appendChild(a); });
    const ul = $('rPct'); ul.innerHTML = '';
    orden.forEach((k, n) => {
      const p = Math.round(pts[k] / tot * 100), li = document.createElement('li'); if (n === 0) li.className = 'top';
      li.innerHTML = '<span></span><span class="b"><i style="width:' + p + '%"></i></span><span>' + p + '%</span>';
      li.firstChild.textContent = T[k].e + ' ' + T[k].n.replace('El ', ''); ul.appendChild(li);
    });
    show('res'); $('rt').focus(); JL.confetti && JL.confetti();
  }
  $('empezar').addEventListener('click', () => { i = 0; resp = []; show('quiz'); pregunta(); $('pregunta').focus(); });
  $('atras').addEventListener('click', () => { if (i > 0) { i--; pregunta(); } });
  $('otra').addEventListener('click', () => { show('intro'); window.scrollTo({ top: 0, behavior: 'smooth' }); });
  $('retar').addEventListener('click', () => {
    const t = T[ganador];
    JL.share({ title: 'Tipo de Creador', text: 'Yo soy ' + t.e + ' ' + t.n + '. ¿Qué tipo de creador eres tú? 🧬', url: base() + '?r=' + ganador });
  });
  $('historia').addEventListener('click', () => {
    const t = T[ganador], tot = K.reduce((a, k) => a + pts[k], 0) || 1;
    const orden = K.slice().sort((a, b) => pts[b] - pts[a]).slice(0, 3);
    const card = JL.storyCard({
      kicker: 'Mi tipo de creador', emoji: t.e, title: t.n, value: '', sub: t.lema,
      draw: (ctx, b, h) => {
        ctx.fillStyle = 'rgba(255,255,255,.1)'; h.rr(ctx, b.x, b.y, b.w, b.h, 40); ctx.fill();
        ctx.textAlign = 'left';
        orden.forEach((k, n) => {
          const y = b.y + 90 + n * 120, p = Math.round(pts[k] / tot * 100);
          ctx.fillStyle = '#fff'; ctx.font = '700 40px ' + h.F; ctx.fillText(T[k].e + ' ' + T[k].n.replace('El ', ''), b.x + 40, y);
          ctx.fillStyle = 'rgba(255,255,255,.18)'; h.rr(ctx, b.x + 40, y + 20, b.w - 80, 22, 11); ctx.fill();
          ctx.fillStyle = '#ff3d81'; h.rr(ctx, b.x + 40, y + 20, Math.max(24, (b.w - 80) * p / 100), 22, 11); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.textAlign = 'right'; ctx.fillText(p + '%', b.x + b.w - 40, y); ctx.textAlign = 'left';
        });
        ctx.textAlign = 'center';
      },
      drawH: 400, cta: 'Haz el test: juanogloja.github.io/juano/tipo-creador'
    });
    JL.shareImage(card, 'mi-tipo-de-creador.png', 'Soy ' + t.e + ' ' + t.n + '. ¿Y tú? ' + base() + '?r=' + ganador);
  });
})();
