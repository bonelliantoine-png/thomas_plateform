/* Visuels des fiches et des articles : en plus des schémas simples de ui.js, des visuels animés
   (forme d'onde, métronome, séquenceur, courbe qui se dessine, jauge) et des schémas (flux, avant/après, tableau, illustration pixel).
   Les animations s'arrêtent d'elles-mêmes quand le visuel quitte la page. */
(function () {
  'use strict';
  const h = (...a) => UI.h(...a);
  const base = UI.visual;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const INK = '#1a1426', ACC = ['#ff4fa0', '#52f2ff', '#ffd84f', '#a66bff', '#ff8f3a', '#7cc46a'];

  /* boucle d'animation liée à un élément : s'arrête quand il n'est plus dans la page */
  function loop(el, draw) {
    let t0 = 0, started = false;
    const f = t => {
      if (started && !el.isConnected) return;
      if (el.isConnected) { started = true; if (!t0) t0 = t; draw((t - t0) / 1000); }
      if (calm && started) return;
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }
  /* toile nette à la taille affichée */
  function canvas(hgt) {
    const c = h('canvas', { class: 'v-cv', style: `height:${hgt}px` });
    const fit = () => { const w = c.clientWidth || 300, d = window.devicePixelRatio || 1; if (c.width !== Math.round(w * d)) { c.width = Math.round(w * d); c.height = Math.round(hgt * d); } return { w, hgt, d, x: c.getContext('2d') }; };
    return { c, fit };
  }
  const svg = (w, hh, inner, cls) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', `0 0 ${w} ${hh}`); s.setAttribute('class', cls || ''); s.innerHTML = inner; return s; };

  const R = {};
  R.wave = v => {
    const shapes = [v.shape].concat(v.vs ? [v.vs] : []);
    const { c, fit } = canvas(shapes.length * 62);
    const fn = { sine: p => Math.sin(p * 2 * Math.PI), square: p => (p % 1) < 0.5 ? 1 : -1, saw: p => 2 * (p % 1) - 1, triangle: p => 1 - 4 * Math.abs((p % 1) - 0.5), noise: p => Math.sin(p * 91.7) * Math.sin(p * 13.3 + 2) * 0.6 + Math.sin(p * 377.1) * 0.4 };
    const NAMES = { sine: 'sinus', square: 'carré', saw: 'dent de scie', triangle: 'triangle', noise: 'bruit' };
    loop(c, t => {
      const { w, d, x } = fit(); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, shapes.length * 62);
      shapes.forEach((s, k) => {
        const y0 = k * 62 + 30; x.strokeStyle = '#d8c6a6'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, y0); x.lineTo(w, y0); x.stroke();
        x.strokeStyle = ACC[k * 3 % ACC.length]; x.lineWidth = 3; x.beginPath();
        for (let i = 0; i <= w; i += 2) { const p = (i / w * 3 + t * 0.8) * (k && v.vs === v.shape ? (v.ratio || 1.12) : 1); const y = y0 - fn[s](p) * 20; i ? x.lineTo(i, y) : x.moveTo(i, y); }
        x.stroke(); x.fillStyle = INK; x.font = '600 11px Inter,system-ui'; x.fillText(NAMES[s], 4, k * 62 + 11);
      });
    });
    return [c, v.label ? h('div', { class: 'v-cap' }, v.label) : null];
  };
  R.metronome = v => {
    const beats = v.beats || 4, { c, fit } = canvas(96);
    loop(c, t => {
      const { w, d, x } = fit(); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, 96);
      const ph = t * v.bpm / 60, a = Math.sin(ph * Math.PI) * 0.5, cx = 60;
      x.fillStyle = '#a06b48'; x.beginPath(); x.moveTo(cx - 26, 90); x.lineTo(cx - 12, 8); x.lineTo(cx + 12, 8); x.lineTo(cx + 26, 90); x.fill();
      x.strokeStyle = INK; x.lineWidth = 2; x.stroke();
      x.strokeStyle = '#efe8dc'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx, 80); x.lineTo(cx + Math.sin(a) * 70, 80 - Math.cos(a) * 70); x.stroke();
      x.fillStyle = '#ffd84f'; x.fillRect(cx + Math.sin(a) * 44 - 5, 80 - Math.cos(a) * 44 - 4, 10, 8);
      const cur = Math.floor(ph) % beats;
      for (let i = 0; i < beats; i++) { const bx = 120 + i * Math.min(42, (w - 140) / beats); x.fillStyle = i === cur ? (i === 0 ? '#ff4fa0' : '#ffd84f') : '#e2d6bf'; x.fillRect(bx, 36, 26, 26); x.strokeStyle = INK; x.lineWidth = 2; x.strokeRect(bx, 36, 26, 26); }
      x.fillStyle = INK; x.font = '700 15px Inter,system-ui'; x.fillText(`${v.bpm} BPM`, 120, 24);
    });
    return [c, v.label ? h('div', { class: 'v-cap' }, v.label) : null];
  };
  R.pattern = v => {
    const grid = h('div', { class: 'v-pat' });
    const cells = v.rows.map((r, k) => { const row = h('div', { class: 'r' }, h('span', {}, r.label)); const cs = [...r.steps].map((s, i) => h('i', { class: (s === 'x' ? 'on' : '') + (i % 4 === 0 ? ' q' : ''), style: s === 'x' ? `background:${ACC[k % ACC.length]}` : '' })); row.append(...cs); grid.append(row); return cs; });
    let last = -1;
    loop(grid, t => { const st = Math.floor(t * v.bpm / 60 * 4) % 16; if (st === last) return; last = st; cells.forEach(cs => cs.forEach((c, i) => c.classList.toggle('ph', i === st))); });
    return [grid, h('div', { class: 'v-cap' }, `${v.bpm} BPM · 16 pas = 1 mesure`)];
  };
  R.curve = v => {
    const W = 320, H = 150, L = 26, B = 20, T = 18, Rr = 8;
    const X = x => L + x / 100 * (W - L - Rr), Y = y => T + (1 - y / 100) * (H - T - B);
    const d = v.points.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' ');
    const area = d + ` L${X(v.points[v.points.length - 1][0])} ${Y(0)} L${X(v.points[0][0])} ${Y(0)} Z`;
    let marks = '';
    (v.marks || []).forEach((m, i) => { const x = X(m.x); marks += `<line x1="${x}" y1="${T - 4}" x2="${x}" y2="${Y(0)}" stroke="#7a6a7a" stroke-dasharray="3 3"/><text x="${Math.min(W - 4, Math.max(L, x))}" y="${i % 2 ? T + 8 : T - 6}" font-size="10" text-anchor="${x > W - 60 ? 'end' : x < 60 ? 'start' : 'middle'}" fill="#1a1426">${esc(m.label)}</text>`; });
    const s = svg(W, H, `<path d="${area}" fill="#ffd84f" opacity=".25" class="v-area"/><line x1="${L}" y1="${Y(0)}" x2="${W - Rr}" y2="${Y(0)}" stroke="#1a1426" stroke-width="2"/><line x1="${L}" y1="${T - 6}" x2="${L}" y2="${Y(0)}" stroke="#1a1426" stroke-width="2"/>${marks}<path d="${d}" fill="none" stroke="#ff4fa0" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round" pathLength="1" class="v-draw"/><text x="${W - Rr}" y="${H - 4}" font-size="10.5" text-anchor="end" fill="#7a6a7a">${esc(v.xLabel || '')}</text><text x="${L - 4}" y="${T + 2}" font-size="10.5" text-anchor="end" fill="#7a6a7a" transform="rotate(-90 ${L - 14} ${T + 30})">${esc(v.yLabel || '')}</text>`, 'v-curve');
    return [s, v.label ? h('div', { class: 'v-cap' }, v.label) : null];
  };
  R.gauge = v => {
    const W = 260, H = 150, cx = 130, cy = 128, r = 96;
    const ang = val => Math.PI + (val - v.min) / (v.max - v.min) * Math.PI;
    const pt = (a, rr) => [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
    const zones = v.zones && v.zones.length ? v.zones : [{ to: v.max }];
    let from = v.min, arcs = '', labs = '';
    const zc = ['#7cc46a', '#ffd84f', '#ff8f3a', '#ff4f6a', '#a66bff'];
    zones.forEach((z, i) => {
      const a0 = ang(from), a1 = ang(Math.min(v.max, z.to)); const [x0, y0] = pt(a0, r), [x1, y1] = pt(a1, r);
      arcs += `<path d="M${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1}" stroke="${z.col || zc[i % zc.length]}" stroke-width="18" fill="none"/>`;
      if (z.label) { const [lx, ly] = pt((a0 + a1) / 2, r + 20); labs += `<text x="${lx}" y="${ly + 3}" font-size="10" text-anchor="middle" fill="#1a1426">${esc(z.label)}</text>`; }
      from = z.to;
    });
    const s = svg(W, H, `${arcs}<path d="M${pt(Math.PI, r + 9).join(' ')} A${r + 9} ${r + 9} 0 0 1 ${pt(0, r + 9).join(' ')}" stroke="#1a1426" stroke-width="2" fill="none"/>${labs}<g class="v-needle" style="transform-origin:${cx}px ${cy}px;transform:rotate(0deg)"><line x1="${cx}" y1="${cy}" x2="${cx - r + 14}" y2="${cy}" stroke="#1a1426" stroke-width="4" stroke-linecap="round"/></g><circle cx="${cx}" cy="${cy}" r="8" fill="#1a1426"/><text x="${cx}" y="${cy - 26}" font-size="20" font-weight="700" text-anchor="middle" fill="#1a1426">${esc(v.value)}${v.unit ? ' ' + esc(v.unit) : ''}</text><text x="${cx - r}" y="${cy + 16}" font-size="10" text-anchor="middle" fill="#7a6a7a">${v.min}</text><text x="${cx + r}" y="${cy + 16}" font-size="10" text-anchor="middle" fill="#7a6a7a">${v.max}</text>`, 'v-gauge');
    const deg = (v.value - v.min) / (v.max - v.min) * 180;
    requestAnimationFrame(() => requestAnimationFrame(() => { const n = s.querySelector('.v-needle'); if (n) n.style.transform = `rotate(${deg}deg)`; }));
    return [s, v.label ? h('div', { class: 'v-cap' }, v.label) : null];
  };
  R.flow = v => {
    const box = h('div', { class: 'v-flow' + (v.loop ? ' loop' : '') });
    v.items.forEach((s, i) => { if (i) box.append(h('b', { class: 'ar' }, '→')); box.append(h('div', { style: `--d:${i * 0.12}s;background:${['#fff', '#fff6d0', '#e2f7ff', '#ffe6f1', '#e8f5df', '#efe6ff'][i % 6]}` }, s)); });
    if (v.loop) box.append(h('b', { class: 'ar' }, '↺'));
    return [box];
  };
  R.beforeafter = v => [h('div', { class: 'v-ba' },
    h('div', { class: 'b' }, h('b', {}, v.before.label), h('ul', {}, v.before.items.map(x => h('li', {}, x)))),
    h('span', { class: 'ar' }, '→'),
    h('div', { class: 'a' }, h('b', {}, v.after.label), h('ul', {}, v.after.items.map(x => h('li', {}, x)))))];
  R.table = v => [h('div', { class: 'v-tab' }, h('table', {}, h('thead', {}, h('tr', {}, v.head.map(x => h('th', {}, x)))), h('tbody', {}, v.rows.map(r => h('tr', {}, r.map(x => h('td', {}, String(x))))))))];
  R.pixel = v => {
    const fnc = window.ART && ART[v.art]; if (!fnc) return [h('div', { class: 'v-cap' }, v.caption || '')];
    let r; try { r = fnc.apply(ART, v.args || []); } catch (e) { r = null; }
    const frames = !r ? [] : r.cv ? [r.cv] : r.frames ? r.frames : Array.isArray(r) ? r : r.width ? [r] : [];
    const src = frames[0]; if (!src) return [h('div', { class: 'v-cap' }, v.caption || '')];
    const k = Math.max(1, Math.min(4, Math.floor(110 / Math.max(src.width, src.height))));
    const c = h('canvas', { class: 'v-px' }); c.width = src.width * k; c.height = src.height * k;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    let last = -1;
    loop(c, t => { const f = frames.length > 1 ? Math.floor(t * 6) % frames.length : 0; if (f === last) return; last = f; x.clearRect(0, 0, c.width, c.height); x.drawImage(frames[f], 0, 0, c.width, c.height); });
    return [h('div', { class: 'v-pxw' }, c), h('div', { class: 'v-cap' }, v.caption || '')];
  };

  UI.visual = function (v) {
    if (!v || !R[v.type]) return base(v);
    const d = h('div', { class: 'vis v-' + v.type + 'w' });
    for (const e of R[v.type](v)) if (e) d.append(e);
    return d;
  };
  UI.VISUAL_TYPES = ['steps', 'scale', 'compare', 'timeline', 'bars', 'cycle'].concat(Object.keys(R));
})();
