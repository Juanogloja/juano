(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const MAX = 2200, MAXH = 30;
  let lim = 125, nota = 0;
  const reEmo = /\p{Extended_Pictographic}/gu;
  const reTag = /#[\p{L}\p{N}_]+/gu;
  const reMen = /@[\w.]+/g;
  const reCta = /(comenta|cuéntame|cuentame|guarda|guárdalo|guardalo|comparte|etiqueta|sígueme|sigueme|link en mi bio|link en bio|dime|responde|escríbeme|escribeme|y tú|y tu|qué opinas|que opinas|\?)/i;

  const long = (t) => Array.from(t).length;
  function analizar(t) {
    const tags = t.match(reTag) || [];
    const unicos = new Set(tags.map((x) => x.toLowerCase()));
    const primera = t.trim().split('\n')[0] || '';
    return {
      n: long(t), tags: tags.length, repetidos: tags.length - unicos.size,
      emo: (t.match(reEmo) || []).length, men: (t.match(reMen) || []).length,
      lineas: t.split('\n').filter((l) => l.trim()).length, primera: primera
    };
  }
  function revisar(t, a) {
    const c = []; let p = 0;
    const ok = (b, pts, bien, mal) => { c.push({ b, txt: b ? bien : mal }); if (b) p += pts; };
    ok(a.n > 0 && a.n <= MAX, 15, 'Dentro del límite de ' + MAX + ' caracteres.', a.n > MAX ? 'Te pasas por ' + (a.n - MAX) + ' caracteres.' : 'Escribe algo para empezar.');
    ok(a.n > 0 && long(a.primera) >= 20 && long(a.primera) <= lim, 20, 'Tu primera línea cabe antes del «más…»: buen gancho.', 'Haz tu primera línea corta (20–' + lim + ' caracteres): es lo único que se ve antes del «más…».');
    ok(a.tags >= 3 && a.tags <= 15, 15, 'Hashtags bien dosificados (' + a.tags + ').', a.tags > MAXH ? 'Instagram admite máximo ' + MAXH + ' hashtags.' : a.tags > 15 ? 'Demasiados hashtags: de 3 a 15 funciona mejor.' : 'Usa al menos 3 hashtags relevantes.');
    ok(a.repetidos === 0 && a.tags > 0, 5, 'Sin hashtags repetidos.', a.tags ? 'Tienes ' + a.repetidos + ' hashtag(s) repetido(s).' : 'Aún no hay hashtags.');
    ok(reCta.test(t), 20, 'Incluye una llamada a la acción o pregunta.', 'Cierra con una pregunta o llamada a la acción (comenta, guarda, etiqueta).');
    ok(a.emo >= 1 && a.emo <= 10, 10, 'Emojis con medida (' + a.emo + ').', a.emo > 10 ? 'Muchos emojis: baja de 10 para que se lea bien.' : 'Un par de emojis ayudan a escanear el texto.');
    ok(a.lineas >= 3 || a.n < 60, 15, 'Texto aireado en párrafos.', 'Separa en párrafos cortos: se lee mejor en el celular.');
    return { c, p: Math.min(100, p) };
  }
  function esc(s) { return s.replace(/[&<>]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m])); }
  function pintar(s) { return esc(s).replace(/(#[\p{L}\p{N}_]+|@[\w.]+)/gu, '<span class="tag">$1</span>'); }
  function render() {
    const t = $('txt').value, a = analizar(t);
    $('s-car').firstElementChild.textContent = a.n.toLocaleString('es');
    $('s-car').classList.toggle('mal', a.n > MAX);
    $('s-has').firstElementChild.textContent = a.tags;
    $('s-has').classList.toggle('mal', a.tags > MAXH);
    $('n-emo').textContent = a.emo; $('n-men').textContent = a.men;
    $('barra').style.width = Math.min(100, a.n / MAX * 100) + '%';
    const ch = Array.from(t);
    const cap = $('prev');
    if (!t.trim()) cap.innerHTML = '<span class="mas">Tu caption aparecerá aquí…</span>';
    else if (ch.length <= lim) cap.innerHTML = '<b>tu_cuenta</b> ' + pintar(t);
    else {
      let corte = ch.slice(0, lim).join('');
      const esp = corte.lastIndexOf(' ');
      if (esp > lim * 0.6) corte = corte.slice(0, esp);
      const resto = ch.join('').slice(corte.length);
      cap.innerHTML = '<b>tu_cuenta</b> ' + pintar(corte) + '… <span class="mas">más</span><span class="resto"> ' + esc(resto.slice(0, 60)) + (resto.length > 60 ? '…' : '') + '</span>';
    }
    const r = revisar(t, a); nota = t.trim() ? r.p : 0;
    $('nota').textContent = nota;
    $('checks').innerHTML = r.c.map((x) => '<li>' + (x.b ? '✅ ' : '⚠️ ') + esc(x.txt) + '</li>').join('');
    ['historia', 'copiar', 'reto'].forEach((i) => { $(i).disabled = !t.trim(); });
  }
  function url() { return location.href.split('#')[0].split('?')[0]; }
  document.querySelectorAll('[data-lim]').forEach((b) => b.addEventListener('click', () => {
    lim = +b.dataset.lim;
    document.querySelectorAll('[data-lim]').forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    render();
  }));
  $('txt').addEventListener('input', render);
  $('ejemplo').addEventListener('click', () => {
    $('txt').value = 'Lo que nadie te dice sobre crecer en Instagram 👀\n\nHice una prueba durante 30 días publicando con constancia y estos fueron los 3 cambios que más movieron mis números: gancho en la primera línea, textos cortos y una pregunta al final.\n\n¿Cuál vas a probar primero? Cuéntame en los comentarios 👇 y guarda este post para después 📌\n\n#instagramtips #creadoresdecontenido #ecuador #marketingdigital #reels';
    render();
  });
  $('limpiar').addEventListener('click', () => { $('txt').value = ''; render(); $('txt').focus(); });
  $('espacios').addEventListener('click', () => {
    // Instagram colapsa líneas vacías; un carácter invisible (braille en blanco) las conserva
    $('txt').value = $('txt').value.replace(/\n{2,}/g, (m) => '\n' + '⠀\n'.repeat(m.length - 1));
    render(); JL.toast('Saltos de línea protegidos ✨');
  });
  $('copiar').addEventListener('click', () => JL.copy($('txt').value));
  $('reto').addEventListener('click', () => JL.share({ title: 'Caption Perfecto', text: 'Mi caption sacó ' + nota + '/100 ✍️ ¿Puedes superarme? Pruébalo gratis:', url: url() }));
  $('historia').addEventListener('click', () => {
    const a = analizar($('txt').value);
    const c = JL.storyCard({
      kicker: 'Nota de mi caption', emoji: '✍️', title: nota + '/100',
      sub: a.n + ' caracteres · ' + a.tags + ' hashtags · ' + a.emo + ' emojis. ¿Puedes superarme?',
      cta: 'Revisa el tuyo gratis: juanogloja.github.io/juano/caption-perfecto'
    });
    JL.shareImage(c, 'caption.png', '✍️ Mi caption sacó ' + nota + '/100. Pruébalo en ' + url());
  });
  render();
})();
