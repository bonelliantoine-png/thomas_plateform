/* Monde des possibles · proto jouable · flows.js
 * Clé Faire (GPX, audio, mix, séquenceur, plan, photo, série de photos datées), clé Vivre (déclarer, étayer,
 * QR d'hôte simulé, attestation d'un habitant de niveau supérieur), clé Transmettre (règle n → n-1, simulée). */
(function () {
  'use strict';
  var A = window.App, K = A.K, M = A.M, $ = A.$, $$ = A.$$, esc = A.esc;
  var F = A.flows = {};
  var DAY = 86400000;

  function pill(ok, t) { return '<span class="pill ' + (ok ? 'ok' : 'ko') + '">' + (ok ? A.ICO.check : A.ICO.cross) + t + '</span>'; }
  function fileBtn(id, label, accept, multiple) {
    return '<label class="file"><input type="file" id="' + id + '" accept="' + accept + '"' + (multiple ? ' multiple' : '') + '><span class="btn">' + A.ICO.upload + label + '</span></label>';
  }
  function nodeKicker(n) { return esc(A.view().zones[n.id] === 'known' ? n.name : A.island(n.domain) + ' · territoire dans la brume'); }
  // Fin commune : verdict dans le dialogue, puis animation du monde
  function finish(results, foot, extra) {
    var gained = results.some(function (r) { return r.ok && r.events && r.events.length; });
    foot.innerHTML = (extra || '') + '<button class="btn btn-p" id="f-go">' + (gained ? A.ICO.spark + 'Voir mon monde grandir' : 'Fermer') + '</button>';
    $('#f-go', foot).onclick = function () { A.dlg.close(true); var first = results.filter(function (r) { return r.ok && r.play; })[0]; if (first) first.play(results.filter(function (r) { return r !== first && r.ok; })); else A.refresh(); };
  }
  F.finish = finish;

  /* ═════ Faire ═════ */
  function critText(mk) {
    var c = mk.criteria || {}, g = M.keys.gpxCriteria(c), out = [];
    if (mk.type === 'gpx') {
      if (g.minKm) out.push(g.minKm + ' km au moins'); if (g.minDplus) out.push(g.minDplus + ' m de dénivelé positif'); if (g.minMinutes) out.push(g.minMinutes + ' minutes au moins');
      if (g.night) out.push('de nuit'); if (g.multiDay) out.push('sur plusieurs jours'); out.push('datée de moins de ' + Math.round(g.maxAgeDays / 30.5) + ' mois');
    } else if (mk.type === 'audio' || mk.type === 'mix') {
      var s = c.minSeconds || (c.minMinutes ? c.minMinutes * 60 : 0); if (s) out.push(s >= 60 ? A.fmtMin(s / 60) + ' au moins' : s + ' secondes au moins');
      var r = c.expectedBpmRange || (c.bpmMin ? [c.bpmMin, c.bpmMax] : null); if (r) out.push('tempo entre ' + r[0] + ' et ' + r[1]);
    } else if (mk.type === 'sequencer') {
      if (c.steps) out.push(c.steps + ' pas'); if (c.minTracks) out.push(c.minTracks + ' pistes au moins'); if (c.minHits) out.push(c.minHits + ' notes au moins');
      Object.keys(c).forEach(function (k) { var m = /^(\w+)Hits$/.exec(k); if (m) out.push((A.games.SOUND_L[m[1]] || m[1]) + ' sur les pas ' + c[k].map(function (i) { return i + 1; }).join(', ')); });
    } else if (mk.type === 'plan') {
      if (c.weeks) out.push(c.weeks + ' semaines');
      if (c.mustInclude) out.push('avec ' + c.mustInclude.join(', '));
    } else if (mk.type === 'photo-series') {
      out.push((c.minPhotos || 3) + ' photos au moins', 'sur ' + (c.minDays != null ? c.minDays : 7) + ' jours au moins', 'dates lues dans la photo (EXIF) ou dans le fichier');
    } else if (mk.type === 'photo') out.push('une photo : preuve faible, mais elle compte');
    return out.join(' · ');
  }
  F.critText = critText;
  // Trace de démonstration (boucle en forêt de Fontainebleau), conforme aux critères
  function demoGPX(mk) {
    var g = M.keys.gpxCriteria(mk.criteria || {}), km = (g.minKm || 6) + 1.2, dplus = (g.minDplus || 120) * 1.1 + 40, minutes = Math.max(g.minMinutes || 0, km * 7.5) + 6;
    var start = g.night ? Date.now() - 6 * DAY - (Date.now() % DAY) + 20.5 * 3600000 - 3600000 : Date.now() - 3 * DAY;
    var N = Math.max(240, Math.round(km * 25)), lat0 = 48.404, lon0 = 2.69, R = km * 1000 / (2 * Math.PI), pts = '';
    var k = Math.max(1, Math.round(dplus / 220)), amp = dplus / k / 2;
    for (var i = 0; i < N; i++) {
      var t = i / (N - 1), a = t * 2 * Math.PI, lat = lat0 + (R * Math.sin(a)) / 111320, lon = lon0 + (R * (1 - Math.cos(a))) / (111320 * Math.cos(lat0 * Math.PI / 180));
      var ele = 90 + amp * (1 - Math.cos(t * k * 2 * Math.PI)), time = new Date(start + t * minutes * 60000).toISOString();
      pts += '<trkpt lat="' + lat.toFixed(6) + '" lon="' + lon.toFixed(6) + '"><ele>' + ele.toFixed(1) + '</ele><time>' + time + '</time></trkpt>';
    }
    return '<?xml version="1.0" encoding="UTF-8"?><gpx version="1.1" creator="Monde des possibles (démonstration)"><trk><name>Boucle de démonstration</name><trkseg>' + pts + '</trkseg></trk></gpx>';
  }
  F.demoGPX = demoGPX;
  function gpxCard(a) {
    if (!a || !a.ok) return '<p class="cap">' + esc((a && a.reason) || 'Trace illisible') + '</p>';
    return '<div class="stats"><span><b>' + a.km + ' km</b>distance</span><span><b>' + A.num(a.dplus) + ' m</b>dénivelé positif</span><span><b>' + (a.durationS ? A.fmtMin(a.durationS / 60) : '?') + '</b>durée</span><span><b>' + (a.start ? A.fmtDate(a.start) : 'sans date') + '</b>date</span>' + (a.night ? '<span><b>oui</b>de nuit</span>' : '') + '</div>' +
      (a.issues && a.issues.length ? '<p class="note">' + a.issues.map(esc).join(' · ') + '</p>' : '');
  }
  F.faire = function (id) {
    var n = A.world.nodes[id], mk = n.make; if (!mk) return;
    var art = null, extra = {}, has = M.core.keysOf(A.state, { node: id, type: 'faire' })[0];
    A.dlg.open({
      kicker: nodeKicker(n) + ' · clé Faire', title: esc(A.sheets.MAKE_L[mk.type] || 'Produire'), cls: 'faire-dlg',
      body: '<p class="lead">' + esc(mk.label || '') + '</p><p class="note">Attendu : ' + esc(critText(mk)) + '</p>' + (has ? '<p>' + K.keyChip('faire', { got: true, trust: has.trust }) + ' déjà obtenue' + (has.weak ? ' avec une preuve faible : une production analysée la renforcerait.' : '.') + '</p>' : '') + '<div id="fz"></div><div class="verdict" id="fv" hidden></div>',
      foot: '<button class="btn btn-p" id="f-ok" disabled>Faire vérifier</button>',
      onClose: function () { if (extra.seq) extra.seq.stop(); },
      mount: function (b, foot) {
        var z = $('#fz', b), ok = $('#f-ok', foot);
        function ready(v) { ok.disabled = !v; }
        if (mk.type === 'gpx') {
          z.innerHTML = '<div class="row">' + fileBtn('f-gpx', 'Choisir une trace GPX', '.gpx,application/gpx+xml,application/xml,text/xml') + '<button class="btn btn-s" id="f-demo">Utiliser une trace d’exemple (démonstration)</button></div><div id="f-an" aria-live="polite"></div>';
          var useText = function (txt, name) { var a = M.keys.analyzeGPX(txt); art = { gpx: txt }; $('#f-an', z).innerHTML = '<h4>' + esc(name) + '</h4>' + gpxCard(a); ready(a.ok); };
          $('#f-gpx', z).onchange = function () { var fl = this.files[0]; if (!fl) return; fl.text().then(function (t) { useText(t, fl.name); }); };
          $('#f-demo', z).onclick = function () { useText(demoGPX(mk), 'Boucle de démonstration, forêt de Fontainebleau'); };
        } else if (mk.type === 'audio' || mk.type === 'mix') {
          z.innerHTML = fileBtn('f-au', 'Choisir un fichier audio', 'audio/*,.wav,.mp3,.ogg,.m4a,.flac') + '<div id="f-an" aria-live="polite"></div>';
          $('#f-au', z).onchange = function () {
            var fl = this.files[0]; if (!fl) return; $('#f-an', z).innerHTML = '<p class="note">Analyse en cours dans ton navigateur…</p>';
            M.keys.analyzeAudio(fl).then(function (a) {
              art = { analysis: a };
              $('#f-an', z).innerHTML = '<h4>' + esc(fl.name) + '</h4><div class="stats"><span><b>' + (a.seconds >= 60 ? A.fmtMin(a.seconds / 60) + ' ' + Math.round(a.seconds % 60) + ' s' : Math.round(a.seconds) + ' s') + '</b>durée</span><span><b>' + (a.bpm ? Math.round(a.bpm) : 'non détecté') + '</b>tempo estimé</span>' + (a.confidence ? '<span><b>' + Math.round(a.confidence * 100) + ' %</b>netteté de la pulsation</span>' : '') + '</div>' + (a.silent ? '<p class="cap">Le fichier semble silencieux.</p>' : '');
              ready(true);
            }, function () { $('#f-an', z).innerHTML = '<p class="cap">Fichier illisible par le navigateur. Essaie un WAV ou un MP3.</p>'; });
          };
        } else if (mk.type === 'sequencer') {
          var c = mk.criteria || {}, sounds = (c.tracks || c.requireSounds || []).slice();
          ['kick', 'snare', 'clap', 'hat'].forEach(function (s) { if (sounds.length < Math.max(3, c.minTracks || 0) && sounds.indexOf(s) < 0) sounds.push(s); });
          z.innerHTML = '<div id="f-sq"></div>';
          extra.seq = A.games.sequencer($('#f-sq', z), { sounds: sounds, steps: c.steps || 16, bpm: 124, onChange: function (p) { art = { pattern: p }; ready(true); } });
        } else if (mk.type === 'plan') {
          var cr = mk.criteria || {};
          z.innerHTML = '<div id="f-pl"></div><label class="lab" for="f-txt">Notes libres (facultatif)</label><textarea id="f-txt" class="inp" rows="3" placeholder="Ce que tu veux préciser sur ton plan"></textarea>';
          var types = ['facile', 'sortie longue', 'côtes', 'qualité', 'renforcement'];
          if (/week-end/.test(JSON.stringify(cr))) types.push('week-end enchaîné');
          var ed = A.games.planEditor($('#f-pl', z), { weeks: cr.weeks || 4, types: types, P: cr, mustInclude: cr.mustInclude, template: cr.sessionsPerWeek === 2 ? [null, 'renforcement', null, null, 'renforcement', null, null] : null, onChange: function (p) { art = { plan: p }; ready(true); } });
          art = { plan: ed.plan() }; ready(true);
          $('#f-txt', z).oninput = function () { art.plan.text = this.value; };
        } else if (mk.type === 'photo') {
          z.innerHTML = fileBtn('f-ph', 'Choisir une photo', 'image/*') + '<div id="f-an"></div>';
          $('#f-ph', z).onchange = function () { var fl = this.files[0]; if (!fl) return; art = { photo: { name: fl.name, size: fl.size, type: fl.type } }; $('#f-an', z).innerHTML = '<img class="thumb" alt="Aperçu de ta photo" src="' + URL.createObjectURL(fl) + '"><p class="note">Une photo étaye ta production, sans analyse : preuve faible.</p>'; ready(true); };
        } else if (mk.type === 'photo-series') {
          var photos = [];
          z.innerHTML = fileBtn('f-ps', 'Ajouter des photos', 'image/*,.jpg,.jpeg,.heic,.png', true) + '<p class="note">Choisis plusieurs photos de la même plante ou bouture, prises à des jours différents. Les dates sont lues dans les photos, sinon dans les fichiers.</p><div id="f-an" aria-live="polite"></div>';
          var draw = function () {
            var chk = M.keys.checkPhotoSeries(photos, mk.criteria || {}), s = chk.summary;
            var sorted = photos.slice().sort(function (a, c) { return a.date - c.date; }), t0 = sorted.length ? sorted[0].date : 0, span = Math.max(1, (sorted.length ? sorted[sorted.length - 1].date - t0 : 1));
            $('#f-an', z).innerHTML = '<div class="tl" aria-hidden="true">' + sorted.map(function (p) { return '<i style="left:' + ((p.date - t0) / span * 100) + '%"></i>'; }).join('') + '</div>' +
              '<ul class="plist">' + sorted.map(function (p) { return '<li>' + (p.url ? '<img alt="" src="' + p.url + '">' : '') + '<span><b>' + esc(p.name) + '</b><small>' + A.fmtDate(p.date) + ' · date ' + (p.source === 'exif' ? 'de prise de vue (EXIF)' : 'du fichier') + '</small></span></li>'; }).join('') + '</ul>' +
              '<p>' + A.plural(s.photos, 'photo') + ' sur ' + A.plural(Math.floor(s.days), 'jour') + ' · attendu : ' + s.minPhotos + ' photos sur ' + s.minDays + ' jours</p>';
            art = { photos: photos.map(function (p) { return { name: p.name, date: p.date, source: p.source }; }) }; ready(photos.length > 0);
          };
          $('#f-ps', z).onchange = function () {
            var fls = Array.prototype.slice.call(this.files);
            M.keys.readPhotoDates(fls).then(function (list) { list.forEach(function (p, i) { p.url = /image\/(jpe?g|png|webp|gif)/.test(fls[i].type) ? URL.createObjectURL(fls[i]) : null; photos.push(p); }); draw(); });
          };
        }
        ok.onclick = function () {
          if (!art) return;
          ok.disabled = true;
          A.commit({ type: 'make', node: id, artifact: art }, { defer: true }).then(function (r) {
            var v = $('#fv', b); v.hidden = false;
            if (r.ok) {
              v.className = 'verdict ok';
              v.innerHTML = '<h3>' + A.ICO.check + 'Production vérifiée</h3><p>' + K.keyChip('faire', { got: true, trust: 'etaye' }) + (r.result.key && r.result.key.weak ? ' Étayée, preuve faible.' : ' Étayée par l’analyse de l’app.') + '</p>';
              finish([r], foot); A.Snd.chime(3);
            } else {
              v.className = 'verdict ko';
              v.innerHTML = '<h3>Pas encore conforme</h3><ul class="fb">' + ((r.result && r.result.reasons) || [r.reason]).map(function (x) { return '<li>' + pill(false, esc(x)) + '</li>'; }).join('') + '</ul><p>Corrige et renvoie : rien n’est perdu.</p>';
              ok.disabled = false;
            }
            v.scrollIntoView({ block: 'nearest' });
          });
        };
      }
    });
  };

  /* ═════ Vivre ═════ */
  function scale(name, label, val, words) {
    return '<fieldset class="scale"><legend>' + label + '</legend><div class="scale-b">' + [1, 2, 3, 4, 5].map(function (k) {
      return '<label><input type="radio" name="' + name + '" value="' + k + '"' + (k === val ? ' checked' : '') + '><span><b>' + k + '</b><small>' + words[k - 1] + '</small></span></label>';
    }).join('') + '</div></fieldset>';
  }
  F.scale = scale;
  F.PL = ['bof', 'mitigé', 'bien', 'très bien', 'génial'];
  F.UT = ['inutile', 'un peu', 'utile', 'très utile', 'décisif'];
  F.restitution = function (prefix) {
    return '<div class="resti"><p class="note">Une expérience longue compte double quand tu la restitues en trois questions courtes.</p>' +
      '<label class="lab" for="' + prefix + '-l">Trois lieux que tu recommandes</label><input class="inp" id="' + prefix + '-l" placeholder="Par exemple : un club, une salle, un sentier">' +
      '<label class="lab" for="' + prefix + '-a">Ce que tu as appris</label><input class="inp" id="' + prefix + '-a" placeholder="En une phrase">' +
      '<label class="lab" for="' + prefix + '-t">Ce que tu pourrais transmettre</label><input class="inp" id="' + prefix + '-t" placeholder="En une phrase"></div>';
  };
  F.vivre = function (id, questId) {
    var n = A.world.nodes[id], q = questId ? (M.core.findQuest(A.world, questId) || {}).quest : null, results = [];
    A.dlg.open({
      kicker: nodeKicker(n) + ' · clé Vivre', title: 'Déclarer une expérience', cls: 'vivre-dlg',
      body: A.tip('vivre', 'Le jeu se termine toujours dans la vraie vie. Raconte ce que tu as vécu : <b>ton plaisir</b> fera pousser ton village, <b>l’utilité</b> le construira.') + '<form id="vf" novalidate>' + (q ? '<div class="quest q-in"><b>' + esc(q.title) + '</b><small>' + esc([q.where, q.org, q.price].filter(Boolean).join(' · ')) + '</small></div>' : '') +
        '<label class="lab" for="v-t">Ce que tu as vécu</label><input class="inp" id="v-t" value="' + esc(q ? q.title : '') + '" placeholder="Par exemple : un atelier, une sortie, une course" required>' +
        '<label class="lab" for="v-d">Quand</label><input class="inp" id="v-d" type="date" value="' + A.today() + '" max="' + A.today() + '">' +
        scale('v-p', 'Plaisir : il colore ton village', 4, F.PL) + scale('v-u', 'Utilité : elle y construit', 3, F.UT) +
        '<fieldset class="seg-f"><legend>Durée</legend><div class="seg" role="radiogroup"><label><input type="radio" name="v-l" value="0" checked><span>Ponctuelle</span></label><label><input type="radio" name="v-l" value="1"><span>Longue, un mois ou plus</span></label></div></fieldset>' +
        '<div id="v-long" hidden><label class="lab" for="v-m">Combien de mois</label><input class="inp" id="v-m" type="number" min="1" max="240" value="3" inputmode="numeric">' + F.restitution('v-r') + '</div>' +
        (!A.has('proofs') ? '' : '<fieldset class="seg-f"><legend>Une preuve (facultatif) : ton expérience passe de déclarée à étayée</legend><div class="seg seg-w" role="radiogroup">' +
        [['', 'Aucune'], ['photo', 'Photo'], ['billet', 'Billet'], ['dossard', 'Dossard'], ['lien', 'Lien de résultats']].map(function (p, i) { return '<label><input type="radio" name="v-pr" value="' + p[0] + '"' + (!i ? ' checked' : '') + '><span>' + p[1] + '</span></label>'; }).join('') +
        '</div><div id="v-prf"></div></fieldset>') + '</form><div class="verdict" id="vv" hidden></div><div id="v-next"></div>',
      foot: '<button class="btn btn-p" id="v-ok">Déclarer cette expérience</button>',
      mount: function (b, foot) {
        var proofVal = null;
        A.bindTips(b);
        $$('input[name=v-l]', b).forEach(function (x) { x.onchange = function () { $('#v-long', b).hidden = x.value !== '1' || !x.checked; }; });
        $$('input[name=v-pr]', b).forEach(function (x) {
          x.onchange = function () {
            var t = x.value, box = $('#v-prf', b); proofVal = null;
            box.innerHTML = !t ? '' : t === 'photo' || t === 'billet' ? fileBtn('v-pf', t === 'photo' ? 'Choisir la photo' : 'Photo du billet', 'image/*,.pdf') + '<span id="v-pfn" class="note"></span>' :
              t === 'dossard' ? '<label class="lab" for="v-pv">Numéro de dossard</label><input class="inp" id="v-pv" inputmode="numeric" placeholder="1234">' : '<label class="lab" for="v-pv">Lien vers les résultats (https)</label><input class="inp" id="v-pv" type="url" placeholder="https://">';
            var fi = $('#v-pf', box); if (fi) fi.onchange = function () { var fl = this.files[0]; if (fl) { proofVal = { name: fl.name, size: fl.size }; $('#v-pfn', box).textContent = fl.name; } };
          };
        });
        $('#v-ok', foot).onclick = function () {
          var title = $('#v-t', b).value.trim(); if (!title) { $('#v-t', b).focus(); $('#v-t', b).setAttribute('aria-invalid', 'true'); return; }
          var long = $('input[name=v-l]:checked', b).value === '1', prI = $('input[name=v-pr]:checked', b), prT = prI ? prI.value : '', pv = $('#v-pv', b);
          var proof = prT ? { type: prT, value: pv ? pv.value.trim() : proofVal } : null;
          var act = { type: 'live', node: id, title: title, date: $('#v-d', b).value || A.today(), pleasure: +$('input[name=v-p]:checked', b).value, utility: +$('input[name=v-u]:checked', b).value, long: long, months: long ? +$('#v-m', b).value || 1 : 0, proof: proof };
          if (q) act.quest = q.id;
          if (long) act.restitution = { lieux: $('#v-r-l', b).value, appris: $('#v-r-a', b).value, transmettre: $('#v-r-t', b).value };
          A.commit(act, { defer: true }).then(function (r) {
            if (!r.ok) { A.toast('<b>Pas enregistré</b> · ' + esc(r.reason || 'vérifie la preuve')); return; }
            results.push(r);
            var key = r.result.key;
            $('#vf', b).hidden = true;
            var v = $('#vv', b); v.hidden = false; v.className = 'verdict ok';
            v.innerHTML = '<h3>' + A.ICO.check + 'Expérience ' + (r.result.duplicate ? 'déjà déclarée' : 'déclarée') + '</h3><p>' + K.keyChip('vivre', { got: true, trust: key.trust }) + '</p><p class="note">' + (key.trust === 'declare' ? (A.has('proofs') ? 'Sur l’honneur, elle compte jusqu’au niveau 2. Pour aller plus loin, étaye-la ou fais-la certifier.' : 'Sur l’honneur, elle compte. Regarde ton village.') : 'Étayée : elle lève le plafond du niveau 2.') + '</p>';
            if (A.has('proofs')) certify(key.id, $('#v-next', b), results, foot);
            finish(results, foot);
          });
        };
      }
    });
  };
  // Panneau de certification d'une expérience Vivre : preuve, QR simulé, attestation
  function certify(keyId, box, results, foot) {
    var key = M.keys.findKey(A.state, keyId), n = A.world.nodes[key.node], d = n.domain;
    var att = M.residents.attesters(A.world, A.state, d).map(function (r) { return M.residents.similarity(A.world, A.state, r); }).sort(function (a, b) { return b.score - a.score; }).slice(0, 4);
    var html = '<h3>Faire monter la confiance</h3><div class="trust-steps">' + K.trustChip('declare') + '<span aria-hidden="true">→</span>' + K.trustChip('etaye') + '<span aria-hidden="true">→</span>' + K.trustChip('certifie') + '</div>';
    if (key.trust === 'declare') html += '<div class="opt"><b>Ajouter une preuve</b><small>photo, billet, dossard ou lien de résultats</small><div class="row"><input class="inp" id="c-pv" placeholder="Dossard ou lien https"><button class="btn btn-s" id="c-pb">Ajouter</button>' + fileBtn('c-pf', 'Photo', 'image/*') + '</div></div>';
    if (key.trust !== 'certifie') {
      if (key.quest) {
        var qr = M.keys.issueQR(A.world, { quest: key.quest, date: new Date(Math.min(Date.now(), key.at || Date.now())).toISOString().slice(0, 10) });
        html += '<div class="opt"><b>QR de l’hôte</b><small>Démonstration : sur place, l’hôte affiche ce code et ton téléphone le scanne. La vérification est faite hors ligne, signature comprise.</small>' + (qr.ok ? '<div class="qr-row">' + fakeQR(qr.token) + '<button class="btn btn-s" id="c-qr">' + A.ICO.qr + 'Simuler un QR d’hôte</button></div>' : '') + '</div>';
        box._qr = qr;
      } else html += '<div class="opt"><b>QR de l’hôte</b><small>Pas de quête liée à cette expérience : demande plutôt une attestation.</small></div>';
      html += '<div class="opt"><b>Attestation d’un habitant de niveau supérieur</b><small>Simulée avec les habitants fictifs du prototype.</small>' + (att.length ? att.map(function (x) {
        var r = x.resident; return '<div class="att">' + K.animalIcon(r.animal) + '<span><b>' + esc(r.name) + ' <span class="fict">habitant fictif</span></b><small>niveau ' + r.levels[d] + ' en ' + esc(A.short(d)) + ' · ' + esc(r.quartier) + '</small></span><button class="btn btn-s" data-att="' + esc(r.id) + '">Demander</button></div>';
      }).join('') : '<small>Personne au-dessus de ton niveau pour l’instant.</small>') + '</div>';
    }
    box.innerHTML = html;
    function after(r, msg) {
      if (!r.ok) { A.toast('<b>Refusé</b> · ' + esc(r.reason)); return; }
      results.push(r); A.toast('<b>' + msg + '</b>'); A.Snd.chime(2);
      certify(keyId, box, results, foot); finish(results, foot);
    }
    var pb = $('#c-pb', box); if (pb) pb.onclick = function () {
      var v = $('#c-pv', box).value.trim(); if (!v) return;
      A.commit({ type: 'proof', key: keyId, proof: /^https?:/.test(v) ? { type: 'lien', value: v } : { type: 'dossard', value: v } }, { defer: true }).then(function (r) { after(r, 'Preuve ajoutée : expérience étayée'); });
    };
    var pf = $('#c-pf', box); if (pf) pf.onchange = function () { var fl = this.files[0]; if (!fl) return; A.commit({ type: 'proof', key: keyId, proof: { type: 'photo', value: { name: fl.name, size: fl.size } } }, { defer: true }).then(function (r) { after(r, 'Photo ajoutée : expérience étayée'); }); };
    var qb = $('#c-qr', box); if (qb) qb.onclick = function () {
      qb.disabled = true; qb.innerHTML = A.ICO.qr + 'Lecture du QR…';
      setTimeout(function () { A.commit({ type: 'qr', url: box._qr.url }, { defer: true }).then(function (r) { after(r, 'QR vérifié : expérience certifiée par l’hôte'); }); }, A.RM.matches ? 50 : 700);
    };
    $$('[data-att]', box).forEach(function (b) {
      b.onclick = function () {
        var r = M.residents.byId(A.world, b.getAttribute('data-att')); b.disabled = true; b.textContent = 'Demande envoyée…';
        setTimeout(function () { A.commit({ type: 'attest', key: keyId, attester: { id: r.id, name: r.name, levels: r.levels, fictional: true } }, { defer: true }).then(function (x) { after(x, r.name + ' a attesté ton expérience (simulation)'); }); }, A.RM.matches ? 50 : 900);
      };
    });
  }
  // Motif « QR » décoratif (le jeton réel est vérifié par le moteur)
  function fakeQR(token) {
    var h = M.util.hash(token), r = M.util.rng(h), N = 21, s = '', c = 4;
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      var finder = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
      if (finder) { var fx = x > 13 ? x - 14 : x, fy = y > 13 ? y - 14 : y; if (fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx > 1 && fx < 5 && fy > 1 && fy < 5)) s += 'M' + x * c + ' ' + y * c + 'h' + c + 'v' + c + 'h-' + c + 'z'; }
      else if (r() > 0.52) s += 'M' + x * c + ' ' + y * c + 'h' + c + 'v' + c + 'h-' + c + 'z';
    }
    return '<svg class="qr" viewBox="-4 -4 92 92" role="img" aria-label="QR de démonstration"><rect x="-4" y="-4" width="92" height="92" rx="6" fill="#fff"/><path d="' + s + '" fill="#2f2540"/></svg>';
  }
  F.upgrade = function (keyId) {
    var key = M.keys.findKey(A.state, keyId); if (!key) return;
    var n = A.world.nodes[key.node], results = [];
    A.dlg.open({ kicker: nodeKicker(n) + ' · clé Vivre', title: esc(key.title), body: '<p>' + K.keyChip('vivre', { got: true, trust: key.trust }) + '</p><div id="u-c"></div>', foot: '<button class="btn" id="f-go">Fermer</button>',
      mount: function (b, foot) { $('#f-go', foot).onclick = function () { A.dlg.close(); }; certify(keyId, $('#u-c', b), results, foot); } });
  };

  /* ═════ Transmettre ═════ */
  F.transmettre = function (id) {
    var n = A.world.nodes[id], d = n.domain, me = A.levelOf(d), results = [];
    var cand = M.residents.helpable(A.world, A.state, d).map(function (r) { return M.residents.similarity(A.world, A.state, r); }).sort(function (a, b) { return b.score - a.score; }).slice(0, 5);
    var how = 'attester';
    A.dlg.open({
      kicker: esc(n.name) + ' · clé Transmettre', title: 'Aider un habitant du niveau ' + (me - 1),
      body: '<p class="lead">On transmet à qui se trouve juste en dessous : tu es niveau ' + me + ' en ' + esc(A.short(d)) + ', tu peux aider le niveau ' + (me - 1) + '. La clé compte quand la personne aidée la confirme.</p>' +
        '<fieldset class="seg-f"><legend>Comment</legend><div class="seg seg-w" role="radiogroup">' + [['attester', 'Attester une expérience'], ['animer', 'Animer une sortie ou un atelier'], ['fiche', 'Rédiger une fiche']].map(function (h, i) { return '<label><input type="radio" name="t-h" value="' + h[0] + '"' + (!i ? ' checked' : '') + '><span>' + h[1] + '</span></label>'; }).join('') + '</div></fieldset>' +
        '<h3>Habitants qui pourraient en profiter</h3>' + (cand.length ? cand.map(function (x) {
          var r = x.resident; return '<div class="att">' + K.animalIcon(r.animal) + '<span><b>' + esc(r.name) + ' <span class="fict">habitant fictif</span></b><small>niveau ' + (r.levels[d] || 0) + ' · ' + esc(x.why) + '</small></span><button class="btn btn-s" data-h="' + esc(r.id) + '">Proposer</button></div>';
        }).join('') : '<p class="note">Aucun habitant au niveau ' + (me - 1) + ' pour l’instant.</p>') + '<div id="t-st" aria-live="polite"></div>',
      foot: '<button class="btn" id="f-go">Fermer</button>',
      mount: function (b, foot) {
        $('#f-go', foot).onclick = function () { A.dlg.close(); };
        $$('input[name=t-h]', b).forEach(function (x) { x.onchange = function () { how = x.value; }; });
        $$('[data-h]', b).forEach(function (btn) {
          btn.onclick = function () {
            var r = M.residents.byId(A.world, btn.getAttribute('data-h'));
            A.commit({ type: 'transmit', node: id, helped: { id: r.id, name: r.name, level: r.levels[d] || 0 }, how: how, confirmed: false }, { defer: true }).then(function (x) {
              if (!x.ok) { A.toast('<b>Pas possible</b> · ' + esc(x.reason)); return; }
              results.push(x); btn.disabled = true; btn.textContent = 'Proposé';
              $('#t-st', b).innerHTML = '<div class="verdict"><p>' + K.keyChip('transmettre', { got: false }) + ' en attente de la confirmation de ' + esc(r.name) + '.</p><button class="btn btn-p" id="t-ok">Simuler la confirmation de ' + esc(r.name) + ' (démonstration)</button></div>';
              $('#t-ok', b).onclick = function () {
                A.commit({ type: 'confirm-transmit', key: x.result.key.id, by: r.id }, { defer: true }).then(function (y) {
                  if (!y.ok) return; results.push(y);
                  $('#t-st', b).innerHTML = '<div class="verdict ok"><h3>' + A.ICO.check + esc(r.name) + ' confirme ton aide</h3><p>' + K.keyChip('transmettre', { got: true, trust: 'certifie' }) + '</p></div>';
                  finish(results, foot); A.Snd.chime(3);
                });
              };
            });
          };
        });
      }
    });
  };
})();
