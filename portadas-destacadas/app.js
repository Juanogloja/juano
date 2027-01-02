(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const EMOJIS = ['✈️', '🍕', '🏋️', '🎵', '💄', '👗', '📸', '🎬', '🛍️', '💼', '🐶', '🌴', '❤️', '⭐', '🔥', '📚', '🎮', '☕', '🌙', '🏠', '🎁', '💡', '🎨', '⚽', '🧘', '🚗', '🍰', '🌸', '👶', '🎓', '💪', '📍'];
  const FONDOS = [
    ['Atardecer', '#ff3d81', '#ffa53b'], ['Violeta', '#8b5cff', '#ff3d81'], ['Océano', '#0ea5e9', '#6366f1'], ['Menta', '#10b981', '#22d3ee'],
    ['Noche', '#1e1b4b', '#4338ca'], ['Crema', '#fdf2e9', '#f6d5c0'], ['Negro', '#0b0b10', '#25232f'], ['Blanco', '#ffffff', '#ececf3'],
    ['Rosa pastel', '#ffd1e8', '#e7c6ff'], ['Limón', '#fde047', '#84cc16']
  ];
  const FORMAS = [['n', 'Sin marco'], ['c', 'Círculo'], ['a', 'Anillo']];
  const TINTAS = [['a', 'Automático'], ['b', 'Blanco'], ['k', 'Negro']];
  const MAX = 10, KEY = 'jl_destacadas_v1';
  let d = { i: '✈️', n: '', c: 0, f: 'c', t: 'a', s: 70 };
  let set = [], sel = -1;

  const esEmoji = s => /\p{Extended_Pictographic}/u.test(s);
  const lum = h => { const n = parseInt(h.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
  const limpiar = o => {
    const i = Array.from(String(o.i || '')).slice(0, esEmoji(String(o.i || '')) ? 4 : 2).join('') || '⭐';
    return { i, n: String(o.n || '').slice(0, 14), c: Math.min(FONDOS.length - 1, Math.max(0, parseInt(o.c, 10) || 0)), f: 'nca'.includes(o.f) && o.f ? o.f : 'c', t: 'abk'.includes(o.t) && o.t ? o.t : 'a', s: Math.min(100, Math.max(30, parseInt(o.s, 10) || 70)) };
  };

  // Dibuja la portada completa 1080x1920 en ctx (origen x,y).
  function portada(ctx, o, x, y) {
    const W = 1080, H = 1920, f = FONDOS[o.c], F = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
    ctx.save(); ctx.translate(x, y);
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, f[1]); g.addColorStop(1, f[2]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const claro = (lum(f[1]) + lum(f[2])) / 2 > 0.62;
    const tinta = o.t === 'b' ? '#ffffff' : o.t === 'k' ? '#111118' : (claro ? '#17151f' : '#ffffff');
    const cx = W / 2, cy = H / 2, k = o.s / 70, emo = esEmoji(o.i);
    const fs = (emo ? 400 : (Array.from(o.i).length > 1 ? 330 : 430)) * k;
    const R = Math.min(520, 330 * k);
    if (o.f === 'c') { ctx.fillStyle = claro ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.2)'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); }
    if (o.f === 'a') { ctx.strokeStyle = emo ? (claro ? 'rgba(0,0,0,.45)' : 'rgba(255,255,255,.85)') : tinta; ctx.lineWidth = 18; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = tinta;
    ctx.font = (emo ? '' : '900 ') + Math.round(fs) + 'px ' + (emo ? '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",' : '') + F;
    ctx.fillText(o.i, cx, cy + fs * (emo ? 0.05 : 0.04));
    ctx.restore();
  }
  // Miniatura circular: recorte central cuadrado de la portada, como la ve IG.
  function circulo(cv, o) {
    const t = document.createElement('canvas'); t.width = 1080; t.height = 1920; portada(t.getContext('2d'), o, 0, 0);
    const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(t, 0, 420, 1080, 1080, 0, 0, cv.width, cv.height);
  }

  function pintar() {
    const cv = $('cv'), ctx = cv.getContext('2d'); ctx.clearRect(0, 0, 1080, 1920); portada(ctx, d, 0, 0);
    cv.setAttribute('aria-label', 'Vista previa de la portada: icono ' + d.i + ' sobre fondo ' + FONDOS[d.c][0].toLowerCase() + (d.n ? ', destacada ' + d.n : ''));
  }
  function marcar(ul, v) { ul.querySelectorAll('[aria-pressed]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === String(v)))); }
  function sincronizar() {
    $('ico').value = d.i; $('nom').value = d.n; $('tam').value = d.s; $('tamv').textContent = d.s;
    marcar($('fondos'), d.c); marcar($('forma'), d.f); marcar($('tinta'), d.t); pintar();
    $('actualizar').hidden = sel < 0;
  }
  function estado(t) { $('estado').textContent = t; }

  // controles
  EMOJIS.forEach(e => { const b = document.createElement('button'); b.type = 'button'; b.className = 'em'; b.textContent = e; b.setAttribute('aria-label', 'Usar ' + e); b.addEventListener('click', () => { d.i = e; sincronizar(); }); $('emojis').appendChild(b); });
  FONDOS.forEach((f, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'sw'; b.dataset.k = i; b.style.background = 'linear-gradient(135deg,' + f[1] + ',' + f[2] + ')'; b.setAttribute('aria-label', 'Fondo ' + f[0]); b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => { d.c = i; sincronizar(); }); $('fondos').appendChild(b); });
  const chips = (ul, items, clave) => items.forEach(([k, txt]) => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.dataset.k = k; b.textContent = txt; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => { d[clave] = k; sincronizar(); }); li.appendChild(b); ul.appendChild(li); });
  chips($('forma'), FORMAS, 'f'); chips($('tinta'), TINTAS, 't');
  $('ico').addEventListener('input', () => { const v = $('ico').value.trim(); if (v) { d.i = limpiar({ i: v }).i; pintar(); } });
  $('ico').addEventListener('change', () => { $('ico').value = d.i; });
  $('nom').addEventListener('input', () => { d.n = $('nom').value.slice(0, 14); pintar(); });
  $('tam').addEventListener('input', () => { d.s = parseInt($('tam').value, 10); $('tamv').textContent = d.s; pintar(); });
  $('vguia').addEventListener('change', () => { $('guia').hidden = !$('vguia').checked; });

  const nombreArchivo = o => 'destacada-' + (o.n ? o.n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : 'portada') + '.png';
  const aCanvas = o => { const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; portada(c.getContext('2d'), o, 0, 0); return c; };
  $('descargar').addEventListener('click', () => { JL.download(aCanvas(d), nombreArchivo(d)); });

  // set
  function guardar() { try { localStorage.setItem(KEY, JSON.stringify(set)); } catch (e) { /* sin almacenamiento */ } }
  function dibujarSet() {
    const ul = $('set'); ul.textContent = ''; $('cuenta').textContent = set.length; $('vacio').hidden = set.length > 0;
    set.forEach((o, i) => {
      const li = document.createElement('li'), b = document.createElement('button'), cv = document.createElement('canvas'), sp = document.createElement('span'), x = document.createElement('button');
      cv.width = cv.height = 168; cv.className = 'circ'; circulo(cv, o);
      b.type = 'button'; b.className = 'it'; sp.textContent = o.n || 'Destacada ' + (i + 1); b.append(cv, sp); b.setAttribute('aria-label', 'Editar ' + (o.n || 'destacada ' + (i + 1))); if (i === sel) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', () => { d = Object.assign({}, o); sel = i; sincronizar(); dibujarSet(); });
      x.type = 'button'; x.className = 'x'; x.textContent = '×'; x.setAttribute('aria-label', 'Quitar ' + (o.n || 'destacada ' + (i + 1)));
      x.addEventListener('click', () => { set.splice(i, 1); if (sel === i) sel = -1; else if (sel > i) sel--; guardar(); sincronizar(); dibujarSet(); estado('Portada quitada. Quedan ' + set.length + '.'); });
      li.append(b, x); ul.appendChild(li);
    });
  }
  $('agregar').addEventListener('click', () => {
    if (set.length >= MAX) return JL.toast('Tu set ya tiene ' + MAX + ' portadas');
    set.push(limpiar(d)); sel = set.length - 1; guardar(); sincronizar(); dibujarSet(); estado('Portada agregada. Tu set tiene ' + set.length + '.'); JL.toast('Agregada al set ✅');
  });
  $('actualizar').addEventListener('click', () => { if (sel < 0) return; set[sel] = limpiar(d); guardar(); dibujarSet(); estado('Cambios guardados.'); JL.toast('Cambios guardados ✅'); });
  $('todo').addEventListener('click', async () => {
    const lista = set.length ? set : [limpiar(d)];
    for (let i = 0; i < lista.length; i++) { await JL.download(aCanvas(lista[i]), String(i + 1) + '-' + nombreArchivo(lista[i])); await new Promise(r => setTimeout(r, 450)); }
  });

  const enlace = () => { const q = new URLSearchParams({ i: d.i, c: d.c, f: d.f, t: d.t, s: d.s }); if (d.n) q.set('n', d.n); return location.origin + location.pathname + '?' + q.toString(); };
  $('enlace').addEventListener('click', () => JL.share({ title: 'Portadas de Destacadas', text: '🔆 Mira la portada de destacada que armé para mi perfil de IG. ¡Haz las tuyas gratis!', url: enlace() }));
  $('historia').addEventListener('click', () => {
    const lista = set.length ? set : [limpiar(d)];
    const card = JL.storyCard({
      kicker: 'Mis destacadas de Instagram', emoji: '🔆', title: lista.length > 1 ? 'Set de ' + lista.length + ' portadas a juego' : 'Mi nueva portada',
      sub: 'Hazlas gratis en tu celular y dale estilo a tu perfil', drawH: lista.length > 5 ? 440 : 230,
      draw: (ctx, box) => {
        const dia = 150, gap = 36, filas = Math.ceil(lista.length / 5);
        lista.forEach((o, i) => {
          const r = Math.floor(i / 5), c = i % 5, enFila = r === filas - 1 ? lista.length - r * 5 : 5;
          const ox = box.x + (box.w - (enFila * dia + (enFila - 1) * gap)) / 2 + c * (dia + gap), oy = box.y + r * (dia + gap);
          const t = aCanvas(o); ctx.save(); ctx.beginPath(); ctx.arc(ox + dia / 2, oy + dia / 2, dia / 2, 0, 7); ctx.clip();
          ctx.drawImage(t, 0, 420, 1080, 1080, ox, oy, dia, dia); ctx.restore();
          ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(ox + dia / 2, oy + dia / 2, dia / 2, 0, 7); ctx.stroke();
        });
      },
      cta: 'Crea las tuyas: juanogloja.github.io/juano/portadas-destacadas'
    });
    JL.shareImage(card, 'mis-destacadas.png', '🔆 Así quedan mis destacadas de IG. Crea las tuyas gratis: ' + location.origin + location.pathname);
  });

  // arranque
  try { const g = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(g)) set = g.slice(0, MAX).map(limpiar); } catch (e) { set = []; }
  const q = new URLSearchParams(location.search);
  if (q.get('i')) d = limpiar({ i: q.get('i'), n: q.get('n'), c: q.get('c'), f: q.get('f'), t: q.get('t'), s: q.get('s') });
  sincronizar(); dibujarSet();
})();
