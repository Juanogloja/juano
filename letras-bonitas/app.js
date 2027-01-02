(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', a = 'abcdefghijklmnopqrstuvwxyz', D = '0123456789';
  const cp = n => String.fromCodePoint(n);
  // alfabeto matemático: bases de mayúsculas, minúsculas y dígitos (0 = sin cambio), con excepciones
  function alfa(U, L, N, exc) {
    const m = {};
    for (let i = 0; i < 26; i++) { if (U) m[A[i]] = cp(U + i); if (L) m[a[i]] = cp(L + i); }
    for (let i = 0; i < 10; i++) if (N) m[D[i]] = cp(N + i);
    return Object.assign(m, exc || {});
  }
  const mapa = (U, L, N, exc) => { const m = alfa(U, L, N, exc); return s => m[s] || s; };
  const circ = s => { const i = A.indexOf(s), j = a.indexOf(s), k = D.indexOf(s); return i >= 0 ? cp(0x24B6 + i) : j >= 0 ? cp(0x24D0 + j) : k === 0 ? cp(0x24EA) : k > 0 ? cp(0x2460 + k - 1) : s; };
  const cuad = s => { const i = A.indexOf(s.toUpperCase()); return i >= 0 ? cp(0x1F130 + i) : s; };
  const neg = s => { const i = A.indexOf(s.toUpperCase()); return i >= 0 ? cp(0x1F170 + i) : s; };
  const SC = { a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ꜰ', g: 'ɢ', h: 'ʜ', i: 'ɪ', j: 'ᴊ', k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ', q: 'ǫ', r: 'ʀ', s: 'ꜱ', t: 'ᴛ', u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x', y: 'ʏ', z: 'ᴢ' };
  const versal = s => SC[s.toLowerCase()] || s;
  const ancho = s => { const c = s.codePointAt(0); return c >= 33 && c <= 126 ? cp(c + 0xFEE0) : s === ' ' ? '\u3000' : s; };
  const comb = m => s => /\s/.test(s) ? s : s + m;
  const DS = { C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ' };
  const ESTILOS = [
    ['Negrita', mapa(0x1D5D4, 0x1D5EE, 0x1D7EC)],
    ['Negrita serif', mapa(0x1D400, 0x1D41A, 0x1D7CE)],
    ['Cursiva', mapa(0x1D608, 0x1D622, 0)],
    ['Negrita cursiva', mapa(0x1D63C, 0x1D656, 0)],
    ['Caligrafía', mapa(0x1D4D0, 0x1D4EA, 0)],
    ['Gótica', mapa(0x1D56C, 0x1D586, 0)],
    ['Doble trazo', mapa(0x1D538, 0x1D552, 0x1D7D8, DS)],
    ['Máquina de escribir', mapa(0x1D670, 0x1D68A, 0x1D7F6)],
    ['Burbujas', circ],
    ['Cuadrados', cuad],
    ['Cuadrados negros', neg],
    ['Versalitas', versal],
    ['Ancho completo', ancho],
    ['Tachado', comb('\u0336')],
    ['Subrayado', comb('\u0332')]
  ];
  const ADORNOS = [['Ninguno', t => t], ['✨ brillos', t => '✨ ' + t + ' ✨'], ['Corazones', t => '♡ ' + t + ' ♡'], ['Estela', t => '・:*:・゜' + t + '゜・:*:・'], ['Marco', t => '⟦ ' + t + ' ⟧']];
  let adorno = 0, activo = -1;

  function convertir(i, texto) {
    const f = ESTILOS[i][1];
    // separa tildes (á → a + ´) para poder transformar la letra y conservar el acento
    return ADORNOS[adorno][1](Array.from(texto.normalize('NFD')).map(c => /[\u0300-\u036f]/.test(c) ? c : f(c)).join('').normalize('NFC'));
  }
  const base = () => $('txt').value.trim() || 'Juano Labs';
  function pintar() {
    const t = base(), ul = $('lista'); ul.textContent = '';
    ESTILOS.forEach(([nombre], i) => {
      const li = document.createElement('li'), b = document.createElement('button'), s = document.createElement('small'), sp = document.createElement('span');
      b.type = 'button'; b.className = 'est'; s.textContent = nombre; sp.textContent = convertir(i, t);
      b.setAttribute('aria-pressed', String(i === activo));
      b.setAttribute('aria-label', 'Copiar estilo ' + nombre);
      b.addEventListener('click', () => copiar(i));
      b.append(s, sp); li.appendChild(b); ul.appendChild(li);
    });
  }
  function copiar(i) {
    activo = i; const t = convertir(i, base());
    JL.copy(t, 'Copiado ✓ pégalo en tu bio');
    $('aviso').textContent = 'Copiado: estilo ' + ESTILOS[i][0] + ' (' + Array.from(t).length + ' caracteres).';
    $('lista').querySelectorAll('.est').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  }
  const enlace = () => {
    const u = new URL(location.href); u.search = ''; u.hash = '';
    const t = $('txt').value.trim().slice(0, 40);
    if (t) u.searchParams.set('t', t);
    if (activo >= 0) u.searchParams.set('s', activo);
    return 'https://juanogloja.github.io/juano/letras-bonitas/' + u.search;
  };

  $('txt').addEventListener('input', () => { try { localStorage.setItem('jl-letras', $('txt').value); } catch (_) {} pintar(); });
  $('limpiar').addEventListener('click', () => { $('txt').value = ''; try { localStorage.removeItem('jl-letras'); } catch (_) {} activo = -1; pintar(); $('txt').focus(); });
  $('enlace').addEventListener('click', () => {
    const i = activo >= 0 ? activo : 0;
    JL.share({ title: 'Letras Bonitas', text: 'Mira cómo me quedó mi bio: ' + convertir(i, base()) + ' ✨ ¿Y la tuya?', url: enlace() });
  });
  $('historia').addEventListener('click', () => {
    const i = activo >= 0 ? activo : 0, t = convertir(i, base());
    const card = JL.storyCard({
      kicker: 'Mi bio con otra letra', emoji: '🔤', title: ESTILOS[i][0], value: '', sub: 'Copia 15 estilos de letra para tu bio, gratis',
      draw: (ctx, box, o) => {
        o.rr(ctx, box.x, box.y + 10, box.w, 230, 28); ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fill();
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = '700 64px ' + o.F;
        let txt = t.length > 24 ? Array.from(t).slice(0, 23).join('') + '…' : t;
        ctx.fillText(txt, box.x + box.w / 2, box.y + 142, box.w - 40);
      }, drawH: 260,
      cta: 'Hazlo gratis: juanogloja.github.io/juano/letras-bonitas'
    });
    JL.shareImage(card, 'letras-bonitas.png', 'Mi bio con letras bonitas ✨ ' + enlace());
  });

  const ul = $('adorno');
  ADORNOS.forEach(([n], i) => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.textContent = n; b.setAttribute('aria-pressed', String(i === adorno));
    b.addEventListener('click', () => { adorno = i; ul.querySelectorAll('.chip').forEach((c, k) => c.setAttribute('aria-pressed', String(k === i))); pintar(); });
    li.appendChild(b); ul.appendChild(li);
  });
  const q = new URLSearchParams(location.search);
  try { const g = localStorage.getItem('jl-letras'); if (g) $('txt').value = g; } catch (_) {}
  if (q.get('t')) $('txt').value = q.get('t').slice(0, 300);
  const s = parseInt(q.get('s'), 10); if (s >= 0 && s < ESTILOS.length) activo = s;
  pintar();
})();
