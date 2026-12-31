(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const fmt = n => Math.round(n).toLocaleString('es-EC');
  const pct = n => (Math.round(n * 10) / 10).toString().replace('.', ',') + '%';
  let ultimo = null;

  function error(t) { const e = $('err'); e.textContent = t; e.hidden = !t; }

  function leer() {
    const n = id => { const v = parseFloat($(id).value); return isFinite(v) ? Math.round(v) : NaN; };
    return { ini: n('ini'), fin: n('fin'), pub: n('pub'), mejor: n('mejor') || 0, nom: $('nom').value.trim().slice(0, 24) };
  }

  function analizar(p) {
    const ganados = p.fin - p.ini;
    const crec = p.ini > 0 ? ganados / p.ini * 100 : (p.fin > 0 ? 100 : 0);
    const porPub = p.pub > 0 ? ganados / p.pub : 0;
    const porSem = p.pub / 52;
    let tipo;
    if (ganados < 0) tipo = ['🔄', 'Año de reinicio', 'Perdiste algunos seguidores, y eso también ordena la comunidad. Con lo aprendido, 2027 es tu año de reinventarte.'];
    else if (crec >= 100 && ganados >= 100) tipo = ['🚀', 'Año cohete', 'Más que duplicaste tu comunidad. Tu contenido encontró audiencia: repite lo que funcionó.'];
    else if (p.pub >= 250) tipo = ['⚙️', 'Máquina constante', 'Publicaste casi a diario. La constancia es tu superpoder: ahora afina qué publicas.'];
    else if (porPub >= 3 && p.pub >= 10) tipo = ['💎', 'Calidad de oro', 'Cada publicación te trajo seguidores. Pocos creadores logran tanto con tan poco.'];
    else if (crec >= 25) tipo = ['🧱', 'Año constructor', 'Creciste firme y sin atajos. Estás levantando una comunidad de verdad.'];
    else if (p.pub >= 80) tipo = ['🌱', 'Año sembrador', 'Sembraste mucho contenido; la cosecha suele llegar después. No pares ahora.'];
    else tipo = ['🧭', 'Año explorador', 'Probaste, tanteaste y aprendiste. Con un ritmo fijo, 2027 puede ser tu salto.'];

    const ins = [];
    if (ganados >= 1000) ins.push('🏆 +1.000 seguidores');
    if (ganados >= 10000) ins.push('👑 +10.000 seguidores');
    if (p.fin >= 1000 && p.ini < 1000) ins.push('🎉 Llegaste a 1K');
    if (p.fin >= 10000 && p.ini < 10000) ins.push('🌟 Llegaste a 10K');
    if (p.pub >= 52) ins.push('📅 1 publicación por semana');
    if (p.pub >= 156) ins.push('🔥 3 por semana');
    if (p.pub >= 365) ins.push('⚡ Casi a diario');
    if (p.mejor >= 10000) ins.push('💥 Publicación viral (10K+)');
    else if (p.mejor > 0 && p.mejor > p.fin) ins.push('📡 Un post llegó a más gente que tus seguidores');
    if (!ins.length) ins.push('🌟 Seguiste creando: eso ya es ganar');

    // meta 2027: ritmo del año +30% (mínimo razonable)
    const base = Math.max(ganados, Math.round(p.fin * 0.15), 25);
    const objetivo = p.fin + Math.round(base * 1.3);
    const meta = 'Con tu ritmo de 2026 (+' + fmt(Math.max(ganados, 0)) + ') y un 30% más de constancia, un objetivo realista es llegar a ' + fmt(objetivo) + ' seguidores en 2027 (+' + fmt(objetivo - p.fin) + '). ' +
      (p.pub > 0 ? 'Eso es publicar ≈ ' + Math.max(1, Math.round(p.pub * 1.2 / 52)) + ' vez/veces por semana.' : '');
    return { ganados, crec, porPub, porSem, tipo, ins, objetivo, meta };
  }

  function resumenTxt(p, a) {
    return a.tipo[0] + ' Mi 2026 como creador fue un «' + a.tipo[1] + '»: pasé de ' + fmt(p.ini) + ' a ' + fmt(p.fin) + ' seguidores (' + (a.ganados >= 0 ? '+' : '') + fmt(a.ganados) + ') con ' + fmt(p.pub) + ' publicaciones. ¿Y tu año?';
  }
  const base = () => location.origin + location.pathname;
  const enlace = p => base() + '?' + new URLSearchParams({ i: p.ini, f: p.fin, p: p.pub, m: p.mejor }).toString();

  function calcular() {
    const p = leer();
    if (!(p.ini >= 0)) return error('Escribe cuántos seguidores tenías el 1 de enero (puede ser 0).'), $('ini').focus();
    if (!(p.fin >= 0)) return error('Escribe cuántos seguidores tienes hoy.'), $('fin').focus();
    if (p.ini === 0 && p.fin === 0) return error('Pon al menos un seguidor hoy para calcular.'), $('fin').focus();
    if (!(p.pub >= 0)) return error('Escribe cuántas publicaciones hiciste (puede ser 0).'), $('pub').focus();
    error('');
    const a = analizar(p); ultimo = { p, a };
    $('temoji').textContent = a.tipo[0]; $('ttitulo').textContent = a.tipo[1]; $('tdesc').textContent = a.tipo[2];
    const st = $('stats'); st.textContent = '';
    [[(a.ganados >= 0 ? '+' : '') + fmt(a.ganados), 'seguidores en el año'], [p.ini > 0 ? pct(a.crec) : '—', 'de crecimiento'],
     [fmt(p.pub), 'publicaciones (≈ ' + (Math.round(a.porSem * 10) / 10).toString().replace('.', ',') + ' por semana)'],
     [p.pub > 0 ? (Math.round(a.porPub * 10) / 10).toString().replace('.', ',') : '—', 'seguidores por publicación']].forEach(([v, t]) => {
      const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span'); b.textContent = v; s.textContent = t; li.append(b, s); st.appendChild(li);
    });
    const ul = $('ins'); ul.textContent = ''; a.ins.forEach(t => { const li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    $('meta').textContent = a.meta;
    $('res').hidden = false;
    $('res').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    if (a.ganados > 0 && JL.confetti) JL.confetti();
  }

  $('calc').addEventListener('click', calcular);
  ['ini', 'fin', 'pub', 'mejor', 'nom'].forEach(i => $(i).addEventListener('keydown', e => { if (e.key === 'Enter') calcular(); }));

  function dibujar(ctx, x, y, w, h, o) {
    const { p, a } = o.d, F = o.F;
    const items = [[(a.ganados >= 0 ? '+' : '') + fmt(a.ganados), 'seguidores'], [p.ini > 0 ? pct(a.crec) : '—', 'crecimiento'], [fmt(p.pub), 'publicaciones']];
    const bw = (w - 40) / 3;
    items.forEach(([v, t], i) => {
      const bx = x + i * (bw + 20);
      ctx.fillStyle = 'rgba(255,255,255,.1)'; o.rr(ctx, bx, y, bw, h * 0.52, 28); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
      let fs = 64; ctx.font = '900 ' + fs + 'px ' + F; while (ctx.measureText(v).width > bw - 30 && fs > 28) { fs -= 4; ctx.font = '900 ' + fs + 'px ' + F; }
      ctx.fillText(v, bx + bw / 2, y + h * 0.26);
      ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.font = '600 32px ' + F; ctx.fillText(t, bx + bw / 2, y + h * 0.40);
    });
    ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.font = '700 44px ' + F; ctx.textAlign = 'center';
    ctx.fillText(fmt(p.ini) + '  →  ' + fmt(p.fin) + ' seguidores', x + w / 2, y + h * 0.78);
    ctx.fillStyle = '#ffd76a'; ctx.font = '700 40px ' + F; ctx.fillText('Meta 2027: ' + fmt(a.objetivo), x + w / 2, y + h * 0.95);
  }

  $('historia').addEventListener('click', () => {
    if (!ultimo) return JL.toast('Calcula tu año primero');
    const { p, a } = ultimo;
    const card = JL.storyCard({
      kicker: 'Mi año creador 2026' + (p.nom ? ' · ' + p.nom : ''), emoji: a.tipo[0], title: a.tipo[1], draw: (ctx, box, o) => dibujar(ctx, box.x, box.y, box.w, box.h, { d: ultimo, F: o.F, rr: o.rr }), drawH: 420,
      value: a.ganados >= 0 ? '+' + fmt(a.ganados) : fmt(a.ganados), valueSize: 190, sub: 'seguidores en 2026 · ¿y tu año?', cta: 'Haz el tuyo: juanogloja.github.io/juano/mi-ano-creador'
    });
    JL.shareImage(card, 'mi-ano-creador-2026.png', resumenTxt(p, a) + ' ' + base());
  });
  $('enlace').addEventListener('click', () => { if (ultimo) JL.share({ title: 'Mi Año Creador 2026', text: resumenTxt(ultimo.p, ultimo.a), url: enlace(ultimo.p) }); });
  $('copiar').addEventListener('click', () => { if (ultimo) { JL.copy(resumenTxt(ultimo.p, ultimo.a) + ' ' + enlace(ultimo.p)); JL.toast('Resumen copiado ✅'); } });

  const q = new URLSearchParams(location.search);
  if (q.get('i') !== null && q.get('f') !== null) {
    const v = k => { const n = parseInt(q.get(k), 10); return n >= 0 && n <= 1e9 ? n : ''; };
    $('ini').value = v('i'); $('fin').value = v('f'); $('pub').value = v('p'); $('mejor').value = v('m') || '';
    if ($('ini').value !== '' && $('fin').value !== '' && $('pub').value !== '') calcular();
  }
})();
