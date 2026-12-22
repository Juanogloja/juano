(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  // {t} = tema. Cada fórmula es una familia de ganchos.
  const F = {
    curiosidad: { e: '🤔', n: 'Curiosidad', p: [
      'Nadie te cuenta esto de {t}…', 'Lo que descubrí sobre {t} me dejó helado', 'Esto es lo que pasa cuando haces {t} por 30 días',
      'Por qué todos hablan de {t} (y casi nadie lo entiende)', 'Pensé que {t} era fácil, hasta que pasó esto', 'La verdad incómoda sobre {t}'] },
    error: { e: '🚫', n: 'Error común', p: [
      'Deja de hacer {t} así', 'El error número 1 en {t} que te está costando tiempo', 'Si haces {t} de esta forma, lo estás haciendo mal',
      'Yo cometí este error en {t} durante años', 'No empieces {t} sin ver esto primero', '3 errores en {t} que todos cometen'] },
    numero: { e: '🔢', n: 'Número', p: [
      '5 trucos de {t} que ojalá supiera antes', '3 cosas de {t} que cambiaron mi forma de trabajar', 'En 60 segundos te explico {t}',
      '7 ideas de {t} que puedes hacer hoy', 'Lo aprendí en 10 minutos: {t}', '4 pasos para dominar {t}'] },
    contraste: { e: '⚖️', n: 'Antes y después', p: [
      'Antes hacía {t} fatal, ahora lo hago así', 'De cero a hacer {t} como pro, mira cómo', 'Lo que te dicen de {t} vs. lo que realmente funciona',
      'Principiante vs. experto en {t}', 'Hacer {t} caro vs. hacerlo gratis', 'Mi primer intento de {t} vs. hoy'] },
    reto: { e: '🎯', n: 'Reto', p: [
      'Te reto a probar {t} esta semana', 'Si logras esto de {t}, etiquétame', '¿Puedes hacer {t} en menos de un minuto?',
      'Reto de 7 días de {t}: ¿quién se apunta?', 'Apuesto a que no sabías esto de {t}', 'Guarda este video y haz {t} hoy'] },
    secreto: { e: '🤫', n: 'Secreto', p: [
      'El secreto de {t} que nadie quiere decirte', 'Truco escondido de {t} que casi nadie usa', 'Lo que los que saben de {t} no te cuentan',
      'Esto de {t} me lo guardé hasta hoy', 'Atajo para {t} que me ahorró horas', 'Psst… mira lo que hago yo en {t}'] }
  };
  const ORDEN = Object.keys(F);
  let activas = new Set(ORDEN), lote = [], favs = [];
  try { favs = JSON.parse(localStorage.getItem('jl-ganchos-favs') || '[]').filter(x => typeof x === 'string').slice(0, 50); } catch (e) { favs = []; }
  const guardar = () => { try { localStorage.setItem('jl-ganchos-favs', JSON.stringify(favs)); } catch (e) { /* sin almacenamiento */ } };

  const ul = $('formulas');
  ORDEN.forEach(k => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.dataset.k = k; b.setAttribute('aria-pressed', 'true'); b.textContent = F[k].e + ' ' + F[k].n;
    li.appendChild(b); ul.appendChild(li);
  });
  ul.addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return; const k = b.dataset.k;
    if (activas.has(k)) { if (activas.size === 1) return JL.toast('Deja al menos una fórmula'); activas.delete(k); } else activas.add(k);
    b.setAttribute('aria-pressed', activas.has(k));
  });

  const limpio = s => s.replace(/\s+/g, ' ').trim().replace(/[.!?¿¡]+$/g, '');
  const mezclar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  function generar() {
    const t = limpio($('tema').value).toLowerCase();
    if (t.length < 3) { JL.toast('Escribe tu tema primero ✍️'); $('tema').focus(); return; }
    const pool = [];
    activas.forEach(k => mezclar(F[k].p).slice(0, 3).forEach(p => pool.push({ k, txt: cap(p.replace(/\{t\}/g, t)) })));
    lote = mezclar(pool).slice(0, 8);
    pintar(); $('res').hidden = false;
    $('res').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }

  function fila(txt, k, esFav) {
    const li = document.createElement('li'); li.className = 'item';
    const g = document.createElement('button'); g.type = 'button'; g.className = 'gancho';
    const s = document.createElement('small'); s.textContent = k ? F[k].e + ' ' + F[k].n : '♥ Guardado';
    g.appendChild(s); g.appendChild(document.createTextNode(txt));
    g.setAttribute('aria-label', 'Copiar: ' + txt);
    g.addEventListener('click', () => { JL.copy(txt); JL.toast('Gancho copiado ✅'); });
    const f = document.createElement('button'); f.type = 'button'; f.className = 'fav';
    f.setAttribute('aria-pressed', favs.includes(txt)); f.textContent = '♥';
    f.setAttribute('aria-label', favs.includes(txt) ? 'Quitar de favoritos' : 'Guardar en favoritos');
    f.addEventListener('click', () => {
      const i = favs.indexOf(txt); if (i >= 0) favs.splice(i, 1); else favs.unshift(txt);
      favs = favs.slice(0, 50); guardar(); pintar();
    });
    li.appendChild(g); li.appendChild(f); return li;
  }
  function pintar() {
    const l = $('lista'); l.textContent = '';
    lote.forEach(x => l.appendChild(fila(x.txt, x.k)));
    const lf = $('listafav'); lf.textContent = '';
    favs.forEach(t => lf.appendChild(fila(t, null)));
    $('favs').hidden = !favs.length;
  }

  $('gen').addEventListener('click', generar);
  $('otra').addEventListener('click', generar);
  $('tema').addEventListener('keydown', e => { if (e.key === 'Enter') generar(); });
  $('copfav').addEventListener('click', () => { if (!favs.length) return; JL.copy(favs.join('\n')); JL.toast('Favoritos copiados ✅'); });

  const base = () => location.origin + location.pathname;
  $('enlace').addEventListener('click', () => {
    const t = limpio($('tema').value); if (!t) return JL.toast('Escribe tu tema primero');
    JL.share({ title: 'Ganchos 3s', text: 'Mira los ganchos que armé para mi reel sobre «' + t + '» 🪝', url: base() + '?t=' + encodeURIComponent(t) });
  });
  $('historia').addEventListener('click', () => {
    if (!lote.length) return JL.toast('Genera ganchos primero');
    const top = (favs.length ? favs : lote.map(x => x.txt)).slice(0, 4);
    const card = JL.storyCard({
      kicker: 'Ganchos para mi reel', emoji: '🪝', title: 'Frena el scroll en 3 segundos',
      draw: (ctx, b, h) => {
        ctx.fillStyle = 'rgba(255,255,255,.1)'; h.rr(ctx, b.x, b.y, b.w, b.h, 40); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = '700 44px ' + h.F; ctx.textAlign = 'center';
        let y = b.y + 80;
        top.forEach(t => { y += h.wrapText(ctx, '“' + t + '”', b.x + b.w / 2, y, b.w - 100, 56, 3) + 30; });
      },
      drawH: 640, cta: 'Genera los tuyos: juanogloja.github.io/juano/ganchos-3s'
    });
    JL.shareImage(card, 'mis-ganchos.png', 'Mis ganchos para reels 🪝 · ' + base());
  });

  const q = new URLSearchParams(location.search);
  if (q.get('t')) { $('tema').value = limpio(q.get('t')).slice(0, 40); generar(); } else pintar();
})();
