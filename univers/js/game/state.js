/* Sauvegarde locale : apparence, éléments vus, états des sujets (Vu, Compris, Vécu), objets, village, réglages. */
(function () {
  'use strict';
  const KEY = 'udp-save-v1';
  const DEF = () => ({
    v: 1, name: '', look: { skin: '#e6b48f', hair: 'short', hairC: '#2a1d1f', top: '#ff9a4a', topStyle: 'hoodie', bot: '#2c2c3a', bottom: 'pants', shoe: '#f3ead6', hat: 'headphones', hatC: '#2c2c3a', acc: '#52f2ff', mouth: 'smile' },
    seen: {}, nodes: {}, collected: [], village: [], settings: { sound: true, admin: false }, pos: {}, created: Date.now(), hour: 17.4
  });
  const SAVE = window.SAVE = { data: DEF() };
  try { const raw = localStorage.getItem(KEY); if (raw) SAVE.data = Object.assign(DEF(), JSON.parse(raw)); } catch (e) { }
  if (new URLSearchParams(location.search).get('admin') === '1') SAVE.data.settings.admin = true;
  if (new URLSearchParams(location.search).get('fresh') === '1') SAVE.data = DEF();
  let dirty = false, acc = 0;
  SAVE.save = () => { dirty = true; };
  SAVE.flush = () => { try { localStorage.setItem(KEY, JSON.stringify(SAVE.data)); } catch (e) { } dirty = false; };
  SAVE.tick = dt => { acc += dt; if (acc > 3) { acc = 0; if (window.GAME && GAME.R) { SAVE.data.pos[GAME.R.id] = { x: GAME.player.x, y: GAME.player.y }; SAVE.data.hour = GAME.hour; dirty = true; } if (dirty) SAVE.flush(); } };
  window.addEventListener('pagehide', () => SAVE.flush());
  SAVE.seen = id => !!SAVE.data.seen[id];
  SAVE.markSeen = id => { if (!SAVE.data.seen[id]) { SAVE.data.seen[id] = Date.now(); SAVE.save(); return true; } return false; };
  SAVE.node = id => SAVE.data.nodes[id] || (SAVE.data.nodes[id] = { vu: 0, compris: 0, vecu: 0 });
  SAVE.setNode = (id, k) => { const n = SAVE.node(id); if (n[k]) return false; n[k] = Date.now(); if (k !== 'vu' && !n.vu) n.vu = n[k]; SAVE.save(); return true; };
  SAVE.has = id => SAVE.data.collected.includes(id);
  SAVE.collect = id => { if (SAVE.has(id)) return false; SAVE.data.collected.push(id); SAVE.save(); return true; };
  SAVE.admin = () => !!SAVE.data.settings.admin;
  /* un sujet est ouvert si sa racine, ou si son parent est « Compris » */
  SAVE.unlocked = function (node) {
    if (SAVE.admin() || !node || !node.parent) return true;
    return !!SAVE.node(node.parent).compris;
  };
  SAVE.reset = () => { SAVE.data = DEF(); SAVE.flush(); };
})();
