(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const MAX = 15, FORM = [['3:4 (nuevo)', 3 / 4], ['Cuadrado 1:1', 1], ['Vertical 4:5', 4 / 5]];
  let fotos = [], sel = -1, formato = 0, drag = -1, nid = 1;

  // ---- color ----
  function hsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    let h = 0, s = 0;
    if (d) {
      s = d / (1 - Math.abs(2 * l - 1));
      h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h *= 60;
    }
    return { h, s, l };
  }
  function promedio(img) {
    const c = document.createElement('canvas'); c.width = c.height = 16;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, 16, 16);
    const d = x.getImageData(0, 0, 16, 16).data; let r = 0, g = 0, b = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
    const n = d.length / 4; r = Math.round(r / n); g = Math.round(g / n); b = Math.round(b / n);
    return { r, g, b, ...hsl(r, g, b) };
  }
  // nota de armonía: tono parecido, saturación y luz estables
  function armonia(list) {
    if (list.length < 3) return null;
    let sx = 0, sy = 0, w = 0;
    list.forEach(p => { const k = Math.max(p.s, .05); sx += Math.cos(p.h * Math.PI / 180) * k; sy += Math.sin(p.h * Math.PI / 180) * k; w += k; });
    const R = Math.min(1, Math.hypot(sx, sy) / w);            // 1 = mismo tono
    const sd = a => { const m = a.reduce((u, v) => u + v, 0) / a.length; return Math.sqrt(a.reduce((u, v) => u + (v - m) ** 2, 0) / a.length); };
    const sS = sd(list.map(p => p.s)), sL = sd(list.map(p => p.l));
    const grisFrac = list.filter(p => p.s < .12).length / list.length;
    const tono = grisFrac > .7 ? 1 : R;                        // feed casi en grises = coherente
    const pts = 100 * (0.5 * tono + 0.25 * (1 - Math.min(1, sS / .3)) + 0.25 * (1 - Math.min(1, sL / .3)));
    return { nota: Math.round(Math.max(0, Math.min(100, pts))), tono, sS, sL };
  }
  function veredicto(a) {
    if (!a) return ['Sube al menos 3 fotos', ''];
    const n = a.nota;
    const nivel = n >= 85 ? 'Feed de revista ✨' : n >= 70 ? 'Muy armónico 🔥' : n >= 50 ? 'Buen camino 👍' : n >= 30 ? 'Mucho contraste 🎭' : 'Feed caótico 🌪️';
    let c;
    if (a.tono < .5 && a.sL > .2) c = 'Mezclas muchos tonos y luces: prueba «Ordenar por color» o edita con el mismo filtro.';
    else if (a.tono < .5) c = 'Los colores varían mucho: un filtro común o una paleta fija ayudaría.';
    else if (a.sL > .2) c = 'Alterna fotos claras y oscuras con «Alternar claro/oscuro» para dar ritmo.';
    else if (a.sS > .2) c = 'Cuida la saturación: unas fotos muy vivas y otras apagadas rompen la unidad.';
    else c = 'Tus fotos se parecen en color y luz: tu perfil se ve con identidad.';
    return [nivel, c];
  }

  // ---- fotos ----
  function cargar(file) {
    return new Promise(res => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        const m = 640, k = Math.min(1, m / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        c.toBlob(b => {
          const u = URL.createObjectURL(b), im = new Image();
          im.onload = () => res({ id: nid++, url: u, img: im, col: promedio(im), nombre: file.name });
          im.src = u;
        }, 'image/jpeg', .85);
      };
      img.onerror = () => { URL.revokeObjectURL(url); res(null); };
      img.src = url;
    });
  }
  async function agregar(files) {
    const libres = MAX - fotos.length, lista = Array.from(files).filter(f => f.type.startsWith('image/'));
    if (!lista.length) { JL.toast('Elige archivos de imagen'); return; }
    if (libres <= 0) { JL.toast('Máximo ' + MAX + ' fotos'); return; }
    const nuevas = (await Promise.all(lista.slice(0, libres).map(cargar))).filter(Boolean);
    fotos = fotos.concat(nuevas);
    if (lista.length > libres) JL.toast('Solo caben ' + MAX + ' fotos');
    pintar();
  }

  // ---- pintar ----
  function pintar() {
    const m = $('malla'); m.textContent = '';
    m.className = 'malla' + (formato === 1 ? ' r1' : formato === 2 ? ' r2' : '');
    const total = Math.max(9, Math.ceil(fotos.length / 3) * 3);
    for (let i = 0; i < total; i++) {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'listitem');
      const f = fotos[i];
      if (f) {
        b.className = 't' + (i === sel ? ' sel' : ''); b.draggable = true;
        b.setAttribute('aria-label', 'Foto ' + (i + 1) + ' de ' + fotos.length + (i === sel ? ', seleccionada' : ''));
        b.setAttribute('aria-pressed', String(i === sel));
        const im = document.createElement('img'); im.src = f.url; im.alt = ''; b.appendChild(im);
        const n = document.createElement('span'); n.className = 'n'; n.textContent = i + 1; b.appendChild(n);
        b.addEventListener('click', () => { sel = sel === i ? -1 : i; pintar(); });
        b.addEventListener('keydown', e => {
          if (e.key === 'ArrowLeft') { e.preventDefault(); mover(i, -1, true); }
          if (e.key === 'ArrowRight') { e.preventDefault(); mover(i, 1, true); }
          if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); sel = i; quitar(); }
        });
        b.addEventListener('dragstart', e => { drag = i; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', String(i)); } catch (_) {} });
        b.addEventListener('dragover', e => { if (drag >= 0) e.preventDefault(); });
        b.addEventListener('drop', e => { if (drag >= 0) { e.preventDefault(); const x = fotos.splice(drag, 1)[0]; fotos.splice(i, 0, x); sel = i; drag = -1; pintar(); } });
        b.addEventListener('dragend', () => { drag = -1; });
      } else { b.className = 't vacio'; b.disabled = true; b.textContent = '+'; b.setAttribute('aria-label', 'Casilla vacía'); }
      m.appendChild(b);
    }
    $('cuenta').textContent = fotos.length + (fotos.length === 1 ? ' publicación' : ' publicaciones');
    $('izq').disabled = sel <= 0; $('der').disabled = sel < 0 || sel >= fotos.length - 1; $('quitar').disabled = sel < 0;
    const a = armonia(fotos.map(f => f.col)), [nv, cs] = veredicto(a);
    $('num').textContent = a ? a.nota : '–'; $('nivel').textContent = nv; $('cons').textContent = cs; $('bar').style.width = (a ? a.nota : 0) + '%';
    const p = $('pal'); p.textContent = '';
    fotos.forEach(f => { const i = document.createElement('i'); i.style.background = 'rgb(' + f.col.r + ',' + f.col.g + ',' + f.col.b + ')'; p.appendChild(i); });
    if (sel >= 0) { const t = m.children[sel]; if (t && document.activeElement === document.body) t.focus(); }
  }
  function mover(i, d, foco) {
    const j = i + d; if (j < 0 || j >= fotos.length) return;
    const x = fotos[i]; fotos[i] = fotos[j]; fotos[j] = x; sel = j; pintar();
    if (foco) $('malla').children[j].focus();
  }
  function quitar() { if (sel < 0) return; URL.revokeObjectURL(fotos[sel].url); fotos.splice(sel, 1); sel = -1; pintar(); }

  // ---- botones ----
  $('arch').addEventListener('change', e => { agregar(e.target.files); e.target.value = ''; });
  const dz = $('drop');
  ['dragenter', 'dragover'].forEach(n => dz.addEventListener(n, e => { if (drag < 0) { e.preventDefault(); dz.classList.add('on'); } }));
  ['dragleave', 'drop'].forEach(n => dz.addEventListener(n, () => dz.classList.remove('on')));
  dz.addEventListener('drop', e => { if (drag < 0) { e.preventDefault(); agregar(e.dataTransfer.files); } });
  $('izq').addEventListener('click', () => mover(sel, -1)); $('der').addEventListener('click', () => mover(sel, 1));
  $('quitar').addEventListener('click', quitar);
  $('porColor').addEventListener('click', () => {
    if (fotos.length < 2) return;
    fotos.sort((a, b) => (a.col.s < .12 ? 1000 + a.col.l : a.col.h) - (b.col.s < .12 ? 1000 + b.col.l : b.col.h)); sel = -1; pintar(); JL.toast('Ordenadas por color 🌈');
  });
  $('alterna').addEventListener('click', () => {
    if (fotos.length < 3) return;
    const o = fotos.slice().sort((a, b) => a.col.l - b.col.l), r = [];
    let i = 0, j = o.length - 1; while (i <= j) { r.push(o[j--]); if (i <= j) r.push(o[i++]); }
    fotos = r; sel = -1; pintar(); JL.toast('Claro y oscuro alternados ◐');
  });
  $('mezclar').addEventListener('click', () => {
    for (let i = fotos.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [fotos[i], fotos[j]] = [fotos[j], fotos[i]]; }
    sel = -1; pintar();
  });
  $('vaciar').addEventListener('click', () => { fotos.forEach(f => URL.revokeObjectURL(f.url)); fotos = []; sel = -1; pintar(); });

  const ul = $('formato');
  FORM.forEach(([n], i) => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.textContent = n; b.setAttribute('aria-pressed', String(i === formato));
    b.addEventListener('click', () => { formato = i; ul.querySelectorAll('.chip').forEach((c, k) => c.setAttribute('aria-pressed', String(k === i))); pintar(); });
    li.appendChild(b); ul.appendChild(li);
  });

  // ---- imagen ----
  function dibujaMalla(ctx, x, y, w, ratio, gap, max) {
    const lista = fotos.slice(0, max || MAX), cw = (w - gap * 2) / 3, ch = cw / ratio, filas = Math.max(3, Math.ceil(lista.length / 3));
    ctx.fillStyle = '#15131f'; ctx.fillRect(x, y, w, filas * ch + (filas - 1) * gap);
    for (let i = 0; i < filas * 3; i++) {
      const f = lista[i]; if (!f) continue;
      const tx = x + (i % 3) * (cw + gap), ty = y + Math.floor(i / 3) * (ch + gap);
      const iw = f.img.naturalWidth, ih = f.img.naturalHeight, k = Math.max(cw / iw, ch / ih), sw = cw / k, sh = ch / k;
      ctx.drawImage(f.img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, tx, ty, cw, ch);
    }
    return filas * ch + (filas - 1) * gap;
  }
  function previa() {
    const W = 1080, ratio = FORM[formato][1], cw = (W - 4) / 3, filas = Math.max(3, Math.ceil(fotos.length / 3)), H = Math.round(filas * (cw / ratio) + (filas - 1) * 2);
    const c = document.createElement('canvas'); c.width = W; c.height = H; dibujaMalla(c.getContext('2d'), 0, 0, W, ratio, 2); return c;
  }
  function necesita() { if (fotos.length < 3) { JL.toast('Sube al menos 3 fotos 🖼️'); return true; } return false; }
  $('bajar').addEventListener('click', () => { if (necesita()) return; JL.download(previa(), 'previa-de-feed.png'); });
  const url = () => 'https://juanogloja.github.io/juano/previa-de-feed/';
  $('enlace').addEventListener('click', () => JL.share({ title: 'Previa de Feed', text: 'Planifica tu cuadrícula de Instagram y mide su armonía de color 🧩', url: url() }));
  $('historia').addEventListener('click', () => {
    if (necesita()) return;
    const a = armonia(fotos.map(f => f.col)), ratio = FORM[formato][1];
    const card = JL.storyCard({
      kicker: 'La armonía de mi feed', emoji: '🧩', title: veredicto(a)[0].replace(/\s\S+$/, ''), value: a.nota + '/100', valueSize: 200,
      sub: 'Mide la tuya gratis con Previa de Feed',
      draw: (ctx, box, o) => {
        const w = 540, x = box.x + (box.w - w) / 2; ctx.save(); o.rr(ctx, x, box.y, w, box.h, 18); ctx.clip();
        dibujaMalla(ctx, x, box.y, w, ratio, 2, 9); ctx.restore();
      }, drawH: Math.round(Math.max(3, Math.ceil(Math.min(fotos.length, 9) / 3)) * ((540 - 4) / 3 / ratio) + 4),
      cta: 'Pruébalo: juanogloja.github.io/juano/previa-de-feed'
    });
    JL.shareImage(card, 'mi-feed.png', 'La armonía de mi feed: ' + a.nota + '/100 🧩 ' + url());
  });
  pintar();
})();
