/* « J'en veux plus ! » : article illustré d'un concept, chargé à la demande depuis content/articles/<région>.js */
(function () {
  'use strict';
  const h = (...a) => UI.h(...a);
  const REGIONS = ['musique-mixer', 'trail-courir'];       // régions dont les articles sont rédigés
  const loaded = new Map();
  const regionOf = it => it && (it.regionId || (GAME.R && GAME.R.id));
  function load(rid) {
    if (loaded.has(rid)) return loaded.get(rid);
    const p = new Promise(res => { const s = document.createElement('script'); s.src = `content/articles/${rid}.js`; s.onload = () => res(true); s.onerror = () => res(false); document.head.append(s); });
    loaded.set(rid, p); return p;
  }
  UI.hasArticle = it => !!(it && it.kind === 'concept' && REGIONS.includes(regionOf(it)) && (load(regionOf(it)), !window.UARTICLES || UARTICLES[it.id] || !Object.keys(UARTICLES).some(k => k.startsWith('c-' + regionOf(it).split('-')[1]))));
  UI.article = async function (it) {
    const rid = regionOf(it);
    const ok = await load(rid);
    const A = ok && window.UARTICLES && UARTICLES[it.id];
    if (!A) { UI.toast('Article bientôt disponible'); return; }
    const c = it.data;
    const body = h('div', { class: 'art' });
    if (c.kicker) body.append(h('p', { class: 'kick' }, c.kicker));
    A.sections.forEach((s, i) => {
      const sec = h('section', { class: 'art-s' }, h('h3', {}, h('i', {}, String(i + 1)), s.h), h('p', {}, s.text));
      const v = UI.visual(s.visual); if (v) sec.append(v);
      body.append(sec);
    });
    body.append(h('div', { class: 'acts', style: 'padding-left:0' }, h('button', { class: 'btn', onclick: () => { UI.closeFull(); UI.openItem(it); } }, '← Retour à la fiche')));
    const words = A.sections.reduce((n, s) => n + s.text.split(/\s+/).length, 0);
    UI.full(it.title, body, { tools: h('span', { class: 'chip' }, `${Math.max(1, Math.round(words / 200))} min`) });
    AUDIO.blip('open');
    if (UI.music && UI.music.preview) UI.music.preview(it);
  };
})();
