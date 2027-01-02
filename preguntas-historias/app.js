(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const BANCO = {
    general: { e: '✨', n: 'General', abierta: ['¿Qué quieres que te cuente en mi próximo video?', '¿Cuál es la pregunta que nunca te atreves a hacerme?', '¿Qué parte de mi contenido te ayuda más?', '¿Qué cambiarías de mi perfil?', '¿Qué tema te gustaría que explique desde cero?', '¿Cuál fue lo último que aprendiste y te encantó?', '¿Qué te hizo seguirme la primera vez?', '¿Qué consejo le darías a tu yo de hace un año?'], esto: ['¿Madrugar o trasnochar?', '¿Videos cortos o publicaciones largas?', '¿Historias en vivo o grabadas?', '¿Café o mate?', '¿Playa o montaña?', '¿Hacer planes o improvisar?'], encuesta: ['¿Ves mis historias antes de las 10 am?', '¿Sabías que puedes guardar mis posts?', '¿Quieres más reels o más carruseles?', '¿Te gustaría un sorteo este mes?'] },
    fitness: { e: '💪', n: 'Fitness', abierta: ['¿Cuál es tu mayor excusa para no entrenar?', '¿Qué ejercicio te cuesta más y quieres que te enseñe?', '¿Qué meta física tienes para este año?', '¿Qué te motiva a entrenar cuando no tienes ganas?', '¿Quieres una rutina de 10 minutos en casa?', '¿Qué mito del gym te gustaría que desmienta?'], esto: ['¿Pesas o cardio?', '¿Gym en la mañana o en la noche?', '¿Pierna o brazo?', '¿Entrenar solo o acompañado?', '¿Proteína en polvo o comida real?'], encuesta: ['¿Entrenaste hoy?', '¿Tomaste suficiente agua hoy?', '¿Haces estiramiento después de entrenar?', '¿Quieres un reto de 7 días?'] },
    comida: { e: '🍳', n: 'Comida', abierta: ['¿Cuál es tu plato favorito de la infancia?', '¿Qué receta quieres que cocine en mi próximo video?', '¿Cuál es el ingrediente que nunca falta en tu cocina?', '¿Qué comida te recuerda a tu casa?', '¿Cuál es el mejor invento para comer rápido y rico?', '¿Qué comida te da miedo probar?'], esto: ['¿Dulce o salado?', '¿Desayuno o cena?', '¿Picante sí o no?', '¿Cocinar o pedir a domicilio?', '¿Pizza con piña: sí o no?'], encuesta: ['¿Cocinaste hoy?', '¿Prefieres recetas de 10 minutos?', '¿Quieres que suba la receta completa?', '¿Comes frutas todos los días?'] },
    moda: { e: '👗', n: 'Moda', abierta: ['¿Cuál es la prenda que nunca se te pasa de moda?', '¿Qué look quieres que arme con 3 prendas?', '¿Cuál es tu mayor problema al elegir qué ponerte?', '¿Qué color estás usando más este mes?', '¿Qué tendencia no entiendes?', '¿Dónde compras cuando quieres ahorrar?'], esto: ['¿Zapatillas o tacones?', '¿Colores neutros o llamativos?', '¿Ropa cómoda o arreglada?', '¿Comprar nuevo o segunda mano?', '¿Accesorios: menos es más o más es más?'], encuesta: ['¿Arreglaste tu clóset este año?', '¿Quieres un look del día en mis historias?', '¿Te gustaría un tutorial de combinación de colores?', '¿Usas lo que compras?'] },
    viajes: { e: '✈️', n: 'Viajes', abierta: ['¿Cuál es el lugar que más quieres conocer?', '¿Qué rincón de tu ciudad recomendarías a un turista?', '¿Cuál fue tu mejor viaje y por qué?', '¿Qué no puede faltar en tu maleta?', '¿A dónde viajarías con 100 dólares?', '¿Qué comida típica probarías sí o sí?'], esto: ['¿Avión o bus?', '¿Hotel o casa de amigos?', '¿Ciudad o naturaleza?', '¿Itinerario fijo o a la aventura?', '¿Viajar solo o acompañado?'], encuesta: ['¿Tienes un viaje planeado este año?', '¿Quieres una guía de viaje económica?', '¿Llevas siempre tu cargador portátil?', '¿Alguna vez perdiste un vuelo?'] },
    emprender: { e: '🚀', n: 'Emprender', abierta: ['¿Qué es lo que más te frena para empezar tu negocio?', '¿Qué producto o servicio te gustaría ofrecer?', '¿Cuál es tu mayor duda sobre vender en Instagram?', '¿Cuánto tiempo al día le dedicas a tu marca?', '¿Qué herramienta gratis te salvó el día?', '¿Qué aprendiste de tu último error?'], esto: ['¿Ahorrar o invertir?', '¿Vender en persona o por internet?', '¿Trabajar solo o en equipo?', '¿Precio bajo o valor alto?', '¿Empezar ya o esperar el momento perfecto?'], encuesta: ['¿Tienes un emprendimiento?', '¿Separas tus gastos personales de los del negocio?', '¿Quieres un tip de precios?', '¿Usas el mismo contenido para vender?'] },
    musica: { e: '🎧', n: 'Música', abierta: ['¿Qué canción te pone de buen humor al instante?', '¿Cuál es la canción que más has repetido este mes?', '¿Qué artista nuevo debería escuchar?', '¿Qué canción te recuerda a alguien?', '¿Qué canción te sabes de memoria aunque no quieras?', '¿Cuál es tu canción para entrenar?'], esto: ['¿Concierto o playlist en casa?', '¿Música en español o en inglés?', '¿Audífonos o parlante?', '¿Clásicos o estrenos?', '¿Cantar en la ducha o en el carro?'], encuesta: ['¿Escuchas música mientras trabajas?', '¿Quieres que comparta mi playlist?', '¿Has ido a un concierto este año?', '¿Sabes tocar algún instrumento?'] },
    mascotas: { e: '🐶', n: 'Mascotas', abierta: ['¿Cómo se llama tu mascota y por qué ese nombre?', '¿Cuál es la travesura más graciosa de tu mascota?', '¿Qué truco quieres que le enseñe a mi mascota?', '¿Qué es lo que más amas de tu peludo?', '¿Qué juguete nunca se cansa de usar?', '¿Cuál es tu mayor duda sobre cuidar mascotas?'], esto: ['¿Perro o gato?', '¿Paseo largo o juego en casa?', '¿Adoptar o comprar?', '¿Cama propia o en tu cama?', '¿Premios o caricias?'], encuesta: ['¿Tienes mascota?', '¿Quieres ver a mi mascota en historias?', '¿Ya vacunaste a tu peludo este año?', '¿Le compras regalos a tu mascota?'] },
    estudio: { e: '📚', n: 'Estudio', abierta: ['¿Cuál es tu mayor dificultad al estudiar?', '¿Qué materia te gustaría dominar este año?', '¿Cuál es tu truco para concentrarte?', '¿Qué hacías para sobrevivir a los exámenes?', '¿Qué curso gratis recomiendas?', '¿Qué carrera elegirías hoy si empezaras de cero?'], esto: ['¿Estudiar de día o de noche?', '¿Con música o en silencio?', '¿Apuntes a mano o en el celular?', '¿Estudiar solo o en grupo?', '¿Leer o ver videos para aprender?'], encuesta: ['¿Tienes un examen pronto?', '¿Quieres una técnica de estudio en 1 minuto?', '¿Usas alguna app para organizarte?', '¿Dejas todo para última hora?'] },
    tecnologia: { e: '💻', n: 'Tecnología', abierta: ['¿Qué app no puedes dejar de usar?', '¿Qué herramienta de IA usas más?', '¿Qué problema de tu celular quieres que resuelva?', '¿Qué gadget te gustaría probar?', '¿Cuál fue tu primer celular?', '¿Qué truco de tu teléfono casi nadie conoce?'], esto: ['¿Android o iPhone?', '¿Laptop o celular?', '¿Modo claro u oscuro?', '¿Audífonos con cable o inalámbricos?', '¿Redes sociales o juegos?'], encuesta: ['¿Haces copia de seguridad de tus fotos?', '¿Quieres trucos de productividad?', '¿Usas contraseñas distintas en cada app?', '¿Quieres que pruebe una app nueva?'] }
  };
  const TIPOS = { abierta: { e: '💬', n: 'Caja de preguntas' }, esto: { e: '⚖️', n: 'Esto o aquello' }, encuesta: { e: '📊', n: 'Encuesta sí/no' }, todas: { e: '🎲', n: 'Todas' } };
  const ORDEN = ['general', 'fitness', 'comida', 'moda', 'viajes', 'emprender', 'musica', 'mascotas', 'estudio', 'tecnologia'];
  const CLAVE = 'jl-preguntas-historias';
  let datos = { favs: [] };
  try { datos = Object.assign(datos, JSON.parse(localStorage.getItem(CLAVE) || '{}')); } catch (e) { /* sin almacenamiento */ }
  if (!Array.isArray(datos.favs)) datos.favs = [];
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (e) { /* ignorar */ } };

  let nicho = 'general', tipo = 'todas', actual = null, ultimo = '';

  function pool() {
    const n = BANCO[nicho], out = [];
    Object.keys(TIPOS).forEach(t => { if (t !== 'todas' && (tipo === 'todas' || tipo === t)) n[t].forEach((q, i) => out.push({ nicho, tipo: t, i, q })); });
    return out;
  }
  function chips(cont, lista, sel, alClick) {
    cont.innerHTML = '';
    lista.forEach(k => {
      const li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.dataset.k = k; b.setAttribute('aria-pressed', k === sel ? 'true' : 'false');
      const d = k in BANCO ? BANCO[k] : TIPOS[k]; b.textContent = d.e + ' ' + d.n;
      b.addEventListener('click', () => alClick(k)); li.appendChild(b); cont.appendChild(li);
    });
  }
  function pintarChips() {
    chips($('nichos'), ORDEN, nicho, k => { nicho = k; pintarChips(); sacar(); });
    chips($('tipos'), ['todas', 'abierta', 'esto', 'encuesta'], tipo, k => { tipo = k; pintarChips(); sacar(); });
  }
  function mostrar(p) {
    actual = p; $('tipo').textContent = TIPOS[p.tipo].e + ' ' + TIPOS[p.tipo].n + ' · ' + BANCO[p.nicho].n; $('q').textContent = p.q;
    const esFav = datos.favs.indexOf(p.q) >= 0; $('guardar').textContent = esFav ? '✅ Guardada' : '⭐ Guardar';
  }
  function sacar() {
    const l = pool().filter(p => p.q !== ultimo); const p = l[Math.floor(Math.random() * l.length)];
    ultimo = p.q; mostrar(p);
  }
  function pintarFavs() {
    const ul = $('favs'); ul.innerHTML = '';
    datos.favs.forEach(q => {
      const li = document.createElement('li'), s = document.createElement('span'), b = document.createElement('button');
      s.textContent = q; b.type = 'button'; b.className = 'fav'; b.textContent = '🗑️'; b.setAttribute('aria-label', 'Quitar de favoritas: ' + q);
      b.addEventListener('click', () => { datos.favs = datos.favs.filter(x => x !== q); guardar(); pintarFavs(); if (actual) mostrar(actual); JL.toast('Quitada'); });
      li.appendChild(s); li.appendChild(b); ul.appendChild(li);
    });
    $('vacio').hidden = datos.favs.length > 0;
  }
  const base = () => location.origin + location.pathname;
  const enlace = () => base() + '?' + new URLSearchParams({ n: actual.nicho, t: actual.tipo, i: actual.i }).toString();
  const texto = () => '💬 Respóndeme esta: ' + actual.q;

  $('otra').addEventListener('click', sacar);
  $('guardar').addEventListener('click', () => {
    const q = actual.q, k = datos.favs.indexOf(q);
    if (k >= 0) { datos.favs.splice(k, 1); JL.toast('Quitada de favoritas'); } else { datos.favs.unshift(q); datos.favs = datos.favs.slice(0, 50); JL.toast('Guardada ⭐'); }
    guardar(); pintarFavs(); mostrar(actual);
  });
  $('copiar').addEventListener('click', () => { JL.copy(actual.q); JL.toast('Pregunta copiada ✅'); });
  $('enlace').addEventListener('click', () => JL.share({ title: 'Preguntas para Historias', text: texto(), url: enlace() }));
  $('historia').addEventListener('click', () => {
    const card = JL.storyCard({
      kicker: TIPOS[actual.tipo].n + ' · ' + BANCO[actual.nicho].n, emoji: BANCO[actual.nicho].e, title: actual.q,
      value: '¡Responde!', valueSize: 150, sub: 'Contesta en mis mensajes y te respondo 💬', cta: 'Más ideas: juanogloja.github.io/juano/preguntas-historias'
    });
    JL.shareImage(card, 'pregunta-historia.png', texto() + ' ' + base());
  });

  // reto compartido: ?n=fitness&t=esto&i=2
  const q = new URLSearchParams(location.search), qn = q.get('n'), qt = q.get('t'), qi = parseInt(q.get('i'), 10);
  if (qn && Object.prototype.hasOwnProperty.call(BANCO, qn) && ['abierta', 'esto', 'encuesta'].indexOf(qt) >= 0 && qi >= 0 && qi < BANCO[qn][qt].length) {
    nicho = qn; pintarChips(); ultimo = BANCO[qn][qt][qi]; mostrar({ nicho: qn, tipo: qt, i: qi, q: ultimo });
    const av = document.createElement('p'); av.className = 'msg'; av.innerHTML = '👀 Un amigo te dejó esta pregunta. Respóndele y <a href="' + base() + '">saca las tuyas</a>.';
    document.querySelector('.hero').appendChild(av);
  } else { pintarChips(); sacar(); }
  pintarFavs();
})();
