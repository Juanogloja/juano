(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const MAX = 150;
  const NICHOS = {
    fitness: { e: '💪', rol: 'Entrenador/a', frases: ['Rutinas que sí puedes cumplir', 'Cambia tu cuerpo sin excusas', 'Entrena en casa, sin equipo'] },
    comida: { e: '🍳', rol: 'Recetas', frases: ['Cocina fácil, sabor increíble', 'Platos ricos en 15 minutos', 'Del mercado a tu mesa'] },
    viajes: { e: '✈️', rol: 'Viajera/o', frases: ['Destinos, tips y presupuesto real', 'Viaja más gastando menos', 'Rincones que nadie te cuenta'] },
    moda: { e: '👗', rol: 'Estilo', frases: ['Looks reales para tu día a día', 'Moda accesible con personalidad', 'Outfits que sí puedes copiar'] },
    emprendimiento: { e: '🚀', rol: 'Emprendedor/a', frases: ['Te ayudo a vender más en redes', 'Negocios que crecen desde cero', 'Ideas, ventas y constancia'] },
    belleza: { e: '💄', rol: 'Maquillaje', frases: ['Piel y maquillaje sin complicarte', 'Belleza real, productos honestos', 'Tutoriales que sí funcionan'] },
    gaming: { e: '🎮', rol: 'Gamer', frases: ['Partidas, trucos y buen humor', 'Directos y clips épicos', 'Subiendo de rango contigo'] },
    educacion: { e: '📚', rol: 'Profe', frases: ['Aprende fácil, sin aburrirte', 'Explico lo difícil de forma simple', 'Tips de estudio que funcionan'] },
    fotografia: { e: '📸', rol: 'Fotógrafo/a', frases: ['Historias contadas con luz', 'Fotos que se sienten', 'Aprende a fotografiar con tu celular'] },
    mascotas: { e: '🐶', rol: 'Amante de las mascotas', frases: ['Cuidados y ternura diaria', 'Tips para peludos felices', 'Adopta, ama, repite'] },
    musica: { e: '🎵', rol: 'Artista', frases: ['Música original y sin filtros', 'Covers, estudio y escenario', 'Mis canciones, tus historias'] },
    humor: { e: '😂', rol: 'Creador/a de contenido', frases: ['Humor para sobrevivir al lunes', 'Si te reíste, ya me sigues', 'Sketches de la vida real'] }
  };
  const TONOS = {
    cercano: { sep: ' · ', fin: ' 😊', pre: 'Hola, soy tu ' },
    pro: { sep: ' | ', fin: '', pre: '' },
    divertido: { sep: ' ✌️ ', fin: ' 😜', pre: 'Aquí para ' },
    minimal: { sep: ' / ', fin: '', pre: '' }
  };
  const largo = (t) => Array.from(t).length;
  let bios = [], sel = -1;

  Object.keys(NICHOS).forEach((k) => {
    const o = document.createElement('option'); o.value = k; o.textContent = NICHOS[k].e + ' ' + k.charAt(0).toUpperCase() + k.slice(1);
    $('nicho').appendChild(o);
  });

  function recortar(t) {
    if (largo(t) <= MAX) return t;
    return Array.from(t).slice(0, MAX - 1).join('').trimEnd() + '…';
  }
  function generar() {
    const n = NICHOS[$('nicho').value], t = TONOS[$('tono').value];
    const que = $('que').value.trim(), ciu = $('ciudad').value.trim(), cta = $('cta').value;
    const f = n.frases;
    const lugar = ciu ? '📍 ' + ciu : '';
    const mk = (lineas) => recortar(lineas.filter(Boolean).join('\n'));
    const rol = t.pre && $('tono').value === 'cercano' ? t.pre + n.rol.toLowerCase() : n.rol;
    const out = [
      mk([n.e + ' ' + rol + t.fin, f[0] + (que ? ': ' + que : ''), lugar, cta]),
      mk([f[1] + ' ' + n.e, que ? '✔ ' + que : '', lugar, cta]),
      mk([n.e + ' ' + [rol, ciu].filter(Boolean).join(t.sep), f[2], cta]),
      mk([[f[0], que].filter(Boolean).join(t.sep), lugar + (lugar ? '' : n.e), cta]),
      mk([n.e + ' ' + f[1], '✨ ' + (que || f[2]), lugar, cta]),
      mk([rol + ' ' + n.e, f[2] + t.fin, que ? '📌 ' + que : '', cta])
    ];
    const vistos = new Set();
    bios = out.filter((b) => b && !vistos.has(b) && vistos.add(b));
    sel = -1;
    pintar();
    JL.toast('¡Listo! ' + bios.length + ' bios generadas');
  }
  function esc(s) { return s.replace(/[&<>]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m])); }
  function pintar() {
    const ul = $('lista'); ul.innerHTML = '';
    bios.forEach((b, i) => {
      const li = document.createElement('li'); li.className = 'bio' + (i === sel ? ' sel' : '');
      li.innerHTML = '<p>' + esc(b) + '</p><small class="' + (largo(b) > MAX ? 'mal' : '') + '">' + largo(b) + ' / ' + MAX + ' caracteres</small>';
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn sm ' + (i === sel ? 'p' : 'ghost');
      btn.textContent = i === sel ? '✔ Elegida' : 'Elegir esta'; btn.setAttribute('aria-pressed', i === sel);
      btn.addEventListener('click', () => { sel = i; pintar(); });
      li.appendChild(btn); ul.appendChild(li);
    });
    $('prev').innerHTML = sel >= 0 ? esc(bios[sel]) : 'Elige una bio para verla aquí.';
    ['historia', 'copiar', 'reto'].forEach((k) => { $(k).disabled = sel < 0; });
  }
  function url() { return location.href.split('#')[0].split('?')[0]; }
  $('gen').addEventListener('click', generar);
  $('copiar').addEventListener('click', () => { if (sel >= 0) JL.copy(bios[sel]); });
  $('reto').addEventListener('click', () => JL.share({ title: 'Bio Perfecta', text: 'Genera tu bio de Instagram en 10 segundos 🪄', url: url() }));
  $('historia').addEventListener('click', () => {
    if (sel < 0) return;
    const bio = bios[sel];
    const card = JL.storyCard({
      kicker: 'Mi nueva bio de IG', emoji: '🪄', title: 'Así empieza mi perfil',
      draw: (ctx, b, h) => {
        ctx.fillStyle = '#fff'; h.rr(ctx, b.x, b.y, b.w, b.h, 40); ctx.fill();
        ctx.fillStyle = '#111'; ctx.textAlign = 'left'; ctx.font = '600 50px ' + h.F;
        const lines = bio.split('\n'); let y = b.y + 100;
        lines.forEach((l) => { y += h.wrapText(ctx, l, b.x + 50, y, b.w - 100, 64, 3) + 12; });
        ctx.textAlign = 'center';
      },
      drawH: 520, value: '', sub: 'Genera la tuya gratis 👇', cta: 'Bio Perfecta · juanogloja.github.io/juano/bio-perfecta'
    });
    JL.shareImage(card, 'mi-bio-ig.png', 'Mi nueva bio de IG 🪄 Genera la tuya: ' + url());
  });
})();
