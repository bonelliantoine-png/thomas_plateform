/* Habitants et animaux : promeneurs, danseurs, DJ, gens assis, curieux qui fouillent les bacs,
   pigeons qui s'envolent, canards, chats. */
(function () {
  'use strict';
  const { T } = TER;
  const NPC = window.NPC = { actors: [] };
  /* personnages : image ART.CHAR (40 × 64), pieds sur l'ancre (ax, ay) ; ombre large comme les épaules */
  const CH = ART.CHAR;
  const SH = () => ART.shadow(10, 3);
  const drawShadow = (ctx, x, y, a) => { ctx.globalAlpha = a; ctx.drawImage(SH(), x - 11, y - 3); ctx.globalAlpha = 1; };
  /* haut visible du personnage (cheveux, chapeau, crête) au-dessus des pieds, pour les bulles et les marqueurs */
  const headTop = (spr) => (spr && spr.top != null ? CH.ay - spr.top : CH.ay - CH.top);

  NPC.init = function (R) {
    NPC.actors = [];
    NPC.R = R;
    for (const n of R.npcs) {
      const look = n.look || ART.randomLook(n.seed || PX.strSeed(n.id || String(Math.random())));
      const a = {
        type: 'actor', id: n.id, x: n.x * T, y: n.y * T, home: { x: n.x * T, y: n.y * T }, dir: n.dir || 'down', pose: n.pose || 'idle', role: n.role || 'stand',
        f: 0, ft: Math.random() * 4, spr: ART.character(look), look, area: n.area, wait: Math.random() * 3, speed: n.speed || 34, bubble: n.bubble || null, bt: Math.random() * 8, def: n
      };
      if (n.item) { n.item.npc = a; a.item = n.item; n.item.x = a.x; n.item.y = a.y; n.item.h = headTop(a.spr) - 4; R.items.push(n.item); }
      NPC.actors.push(a);
    }
    for (const an of R.animals) {
      const n = an.n || 1;
      for (let i = 0; i < n; i++) {
        const a = { type: 'actor', animal: an.kind, x: an.x * T + (Math.random() - 0.5) * (an.spread || 20), y: an.y * T + (Math.random() - 0.5) * (an.spread || 10), home: null, f: 0, ft: Math.random() * 4, dir: Math.random() < 0.5 ? 'left' : 'right', state: 'idle', wait: Math.random() * 3, area: an.area, col: an.col };
        a.home = { x: a.x, y: a.y };
        NPC.actors.push(a);
      }
    }
  };

  function wanderTarget(a) {
    const R = NPC.R, ar = a.area;
    for (let k = 0; k < 12; k++) {
      const x = ar ? (ar[0] + Math.random() * ar[2]) * T : a.home.x + (Math.random() - 0.5) * 220;
      const y = ar ? (ar[1] + Math.random() * ar[3]) * T : a.home.y + (Math.random() - 0.5) * 160;
      const tx = Math.floor(x / T), ty = Math.floor(y / T);
      if (tx < 0 || ty < 0 || tx >= R.W || ty >= R.H || R.nav[ty * R.W + tx]) continue;
      const p = WORLD.path(R, a.x, a.y, x, y, 1500);
      if (p && p.length > 1) return p.slice(1);
    }
    return null;
  }

  NPC.update = function (dt, t) {
    const P = GAME.player;
    for (const a of NPC.actors) {
      a.ft += dt;
      const dP = Math.hypot(a.x - P.x, a.y - P.y);
      if (a.animal) { updAnimal(a, dt, dP); continue; }
      // faire face au joueur quand il s'approche pour parler
      if (a.item && dP < 44 && (a.role === 'stand' || a.role === 'wander' || a.role === 'browse')) {
        a.moving = false; a.path = null;
        const dx = P.x - a.x, dy = P.y - a.y;
        a.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
        a.pose = 'idle'; a.f = 0;
        continue;
      }
      if (a.role === 'wander') {
        if (a.path && a.path.length) {
          const wp = a.path[0]; const dx = wp.x - a.x, dy = wp.y - a.y, d = Math.hypot(dx, dy);
          if (d < 2) a.path.shift();
          else {
            const sp = a.speed * dt; a.x += dx / d * Math.min(sp, d); a.y += dy / d * Math.min(sp, d);
            a.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
            a.moving = true; a.pose = 'walk'; a.f = Math.floor(a.ft * 7) % 4;
          }
          if (!a.path.length) { a.path = null; a.wait = 1 + Math.random() * 4; }
        } else {
          a.moving = false; a.pose = 'idle'; a.f = 0;
          a.wait -= dt; if (a.wait <= 0) { a.path = wanderTarget(a); a.wait = 2; }
        }
      } else if (a.role === 'run' && a.def.route) {
        // coureur : boucle sur un itinéraire, au pas de course
        const rt = a.def.route; a.ri = a.ri || 0;
        const wp = rt[a.ri % rt.length]; const tx = wp[0] * TER.T, ty = wp[1] * TER.T;
        const dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy);
        if (d < 4) a.ri++;
        else { const sp = (a.def.speed || 95) * dt; a.x += dx / d * Math.min(sp, d); a.y += dy / d * Math.min(sp, d); a.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); }
        a.pose = 'run'; a.f = Math.floor(a.ft * 10) % 4;
      } else if (a.role === 'dancer') { a.pose = 'dance'; a.dir = 'down'; a.f = Math.floor((t * 124 / 60) * 2 + (a.def.phase || 0)) % 4; }
      else if (a.role === 'dj') { a.pose = 'dj'; a.f = Math.floor(t * 124 / 60 * 2) % 2; }
      else if (a.role === 'sit') { a.pose = 'sit'; a.dir = 'down'; }
      else if (a.role === 'browse') { a.pose = 'idle'; a.dir = a.def.dir || 'up'; if (Math.floor(a.ft) % 6 === 0) a.dir = 'up'; }
      else { a.pose = 'idle'; a.dir = a.def.dir || 'down'; }
      if (a.item) { a.item.x = a.x; a.item.y = a.y; }
    }
  };

  function updAnimal(a, dt, dP) {
    if (a.animal === 'pigeon') {
      if (a.state !== 'fly' && dP < 40) { a.state = 'fly'; a.vx = (a.x - GAME.player.x) > 0 ? 70 : -70; a.vy = -55; a.dir = a.vx > 0 ? 'right' : 'left'; AUDIO.flap && AUDIO.flap(); }
      if (a.state === 'fly') {
        a.x += a.vx * dt; a.y += a.vy * dt; a.z = -2000;
        if (Math.abs(a.x - a.home.x) > 420) { a.state = 'gone'; a.wait = 12 + Math.random() * 10; }
        return;
      }
      if (a.state === 'gone') { a.wait -= dt; if (a.wait <= 0 && dP > 160) { a.x = a.home.x; a.y = a.home.y; a.state = 'idle'; a.z = 0; } return; }
      a.wait -= dt;
      if (a.wait <= 0) { a.wait = 0.4 + Math.random() * 2; a.state = Math.random() < 0.5 ? 'peck' : 'idle'; if (Math.random() < 0.3) { const nx = a.x + (Math.random() - 0.5) * 16; if (Math.abs(nx - a.home.x) < 30) { a.dir = nx > a.x ? 'right' : 'left'; a.x = nx; } } }
    } else if (a.animal === 'duck') {
      a.wait -= dt;
      if (a.wait <= 0) { a.wait = 2 + Math.random() * 4; a.vx = (Math.random() - 0.5) * 14; a.vy = (Math.random() - 0.5) * 6; }
      const nx = a.x + (a.vx || 0) * dt, ny = a.y + (a.vy || 0) * dt;
      if (TER.matAt(NPC.R, nx - 8, ny) === TER.M.WATER && TER.matAt(NPC.R, nx + 8, ny) === TER.M.WATER && TER.matAt(NPC.R, nx, ny - 6) === TER.M.WATER && TER.matAt(NPC.R, nx, ny + 4) === TER.M.WATER) { a.x = nx; a.y = ny; if (a.vx) a.dir = a.vx > 0 ? 'right' : 'left'; }
      else { a.vx = -(a.vx || 0); a.vy = -(a.vy || 0); }
    } else if (a.animal === 'cat' || a.animal === 'cow') {
      // un chat dort, se réveille parfois et fait trois pas
      a.wait -= dt;
      if (a.state === 'walk') {
        a.x += (a.dir === 'right' ? 1 : -1) * 18 * dt;
        if (a.wait <= 0 || !WORLD.free(NPC.R, a.x + (a.dir === 'right' ? 8 : -8), a.y)) { a.state = 'idle'; a.wait = 8 + Math.random() * 12; }
      } else if (a.wait <= 0) {
        if (Math.random() < 0.5) { a.state = 'walk'; a.dir = Math.abs(a.x - a.home.x) > 30 ? (a.x > a.home.x ? 'left' : 'right') : (Math.random() < 0.5 ? 'left' : 'right'); a.wait = 1.5 + Math.random() * 2; }
        else { a.state = 'idle'; a.wait = 6 + Math.random() * 10; }
      }
    }
  }

  NPC.draw = function (ctx, a, cx, cy, t) {
    if (a.player) {
      const P = GAME.player; const s = P.spr[P.dir];
      // même règle que le moteur pour savoir si l'on court (Maj, joystick à fond, long trajet)
      const run = P.moving && s.run && (GAME.keys.has('Shift') || (GAME.joy && GAME.joy.mag > 0.92) || (GAME.path && GAME.path.length > 6));
      const img = P.moving ? (run ? s.run : s.walk)[P.f % 4] : s.idle[0];
      const x = Math.round(P.x - cx), y = Math.round(P.y - cy);
      drawShadow(ctx, x, y, 0.38);
      ctx.drawImage(img, x - CH.ax, y - CH.ay);
      return;
    }
    const x = Math.round(a.x - cx), y = Math.round(a.y - cy);
    if (a.animal) {
      if (a.state === 'gone') return;
      let img;
      if (a.animal === 'pigeon') { const p = ART.pigeon(); img = a.state === 'fly' ? p.fly[Math.floor(t * 10) % 2] : a.state === 'peck' ? p.peck : p.stand; }
      else if (a.animal === 'duck') img = ART.duck()[Math.floor(t * 2) % 2];
      else if (a.animal === 'cat') { const fr = ART.cat(a.col || '#2c2c3a', a.state === 'walk' ? 'walk' : 'sleep'); img = fr[Math.floor(t * (a.state === 'walk' ? 6 : 0.8)) % 2]; }
      else if (a.animal === 'cow') { const fr = ART.cow(); img = fr[a.state === 'walk' ? Math.floor(t * 3) % 2 : 0]; if (a.dir === 'left') img = flipped(img); }
      if (!img) return;
      if (a.state !== 'fly' && a.animal !== 'duck') { ctx.globalAlpha = 0.3; ctx.drawImage(ART.shadow(5, 2), x - 6, y - 3); ctx.globalAlpha = 1; }
      if (a.dir === 'left' && a.animal !== 'cat' && a.animal !== 'cow') img = flipped(img);
      if (a.dir === 'left' && a.animal === 'cat' && a.state === 'walk') img = flipped(img);
      ctx.drawImage(img, x - Math.round(img.width / 2), y - img.height + 1);
      return;
    }
    const D = a.spr[a.dir] || a.spr.down;
    const set = D[a.pose] || (a.pose === 'run' && D.walk) || a.spr.down[a.pose] || D.idle;
    const img = set[a.f % set.length];
    drawShadow(ctx, x, y, 0.33);
    ctx.drawImage(img, x - CH.ax, y - CH.ay);
  };
  const flipCache = new WeakMap();
  function flipped(img) { let f = flipCache.get(img); if (!f) { f = PX.flipCanvas(img); flipCache.set(img, f); } return f; }

  /* bulles : note de musique pour les danseurs, points de suspension pour les bavards */
  const BUB = {};
  function bubble(kind) {
    if (BUB[kind]) return BUB[kind];
    const b = PX.buf(13, 12);
    b.rect(1, 1, 11, 8, PX.hex('#fff6e8')); b.set(4, 9, PX.hex('#fff6e8')); b.set(3, 10, PX.hex('#fff6e8'));
    if (kind === 'note') { const c = PX.hex('#ff4fa0'); b.vline(7, 2, 6, c); b.set(8, 3, c); b.ellipse(5.5, 6.5, 1.6, 1.2, c); }
    else if (kind === 'talk') { for (const x of [4, 6, 8]) b.set(x, 5, PX.hex('#1a1426')); }
    else if (kind === 'heart') { const c = PX.hex('#e25a5a'); b.set(4, 3, c); b.set(5, 3, c); b.set(7, 3, c); b.set(8, 3, c); b.hline(3, 9, 4, c); b.hline(4, 8, 5, c); b.hline(5, 7, 6, c); b.set(6, 7, c); }
    else if (kind === 'bang') { const c = PX.hex('#ff8f3a'); b.vline(6, 2, 5, c); b.set(6, 7, c); }
    b.outline(PX.hex('#120f17'));
    return (BUB[kind] = b.canvas());
  }
  NPC.drawBubbles = function (ctx, cx, cy, t) {
    for (const a of NPC.actors) {
      if (a.animal) continue;
      let kind = null;
      if (a.item && !SAVE.seen(a.item.id)) kind = 'bang';
      else if (a.bubble && ((t + a.bt) % 7) < 2.2) kind = a.bubble;
      if (!kind) continue;
      const x = Math.round(a.x - cx), y = Math.round(a.y - cy - headTop(a.spr) - 15 + Math.sin(t * 4 + a.bt) * 1);
      if (x < -20 || y < -20 || x > GAME.vw + 20 || y > GAME.vh + 20) continue;
      if (a.item && GAME.near === a.item) continue;
      ctx.drawImage(bubble(kind), x - 6, y);
    }
  };
})();
