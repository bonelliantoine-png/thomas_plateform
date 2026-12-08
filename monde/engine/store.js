/* Monde des possibles · moteur · store.js
 * Persistance : localStorage (ou mémoire), et capacité db de claude.ai si window.claude existe.
 *   const db = await claude.use('db'); const user = await claude.use('user'); const id = await user.id();
 *   document data/users/<id>/monde (collection 'data/users/<id>', document 'monde')
 * Repli local si l'hôte est absent, refuse ou ne répond pas. Écritures regroupées (délai) et une seule à la fois :
 * un enregistrement demandé pendant une écriture est fusionné dans la suivante (le dernier état gagne).
 * Le document distant est { version, updatedAt, json } : l'état sérialisé tient dans une chaîne.
 */
(function (root) {
  'use strict';
  var M = root.Monde = root.Monde || {};
  var C = M.core;

  var FATAL = ['revoked', 'not_granted', 'capability_disabled', 'capability_removed', 'invalid_argument', 'quota_exceeded'];

  function memoryStorage() { var m = {}; return { getItem: function (k) { return k in m ? m[k] : null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; } }; }
  function defaultStorage() {
    try { var s = root.localStorage; var t = '__monde_test__'; s.setItem(t, '1'); s.removeItem(t); return { s: s, kind: 'local' }; }
    catch (e) { return { s: memoryStorage(), kind: 'memory' }; }
  }
  function withTimeout(p, ms) {
    return new Promise(function (ok, ko) {
      var t = setTimeout(function () { ko({ code: 'timeout' }); }, ms);
      p.then(function (v) { clearTimeout(t); ok(v); }, function (e) { clearTimeout(t); ko(e); });
    });
  }
  function docRef(db, userId, name) {
    var path = 'data/users/' + userId;
    if (db.collection) return db.collection(path).doc(name);
    if (db.doc) return db.doc(path + '/' + name);
    throw { code: 'invalid_argument' };
  }

  /* open({ key, storage, claude, debounceMs, timeoutMs, docName, onStatus }) → store */
  function open(opts) {
    opts = opts || {};
    var key = opts.key || 'monde.state.v1', st = opts.storage ? { s: opts.storage, kind: 'local' } : defaultStorage();
    var cl = opts.claude !== undefined ? opts.claude : root.claude;
    var S = { mode: cl && typeof cl.use === 'function' ? 'connecting' : st.kind, ref: null, userId: null, timer: 0, writing: false, pending: null, last: null, writes: 0, latest: null, waiters: [] };
    function status(m, detail) { S.mode = m; if (opts.onStatus) try { opts.onStatus(m, detail || ''); } catch (e) { /* rendu */ } }
    function readLocal() { try { var s = st.s.getItem(key); return s ? C.deserialize(s) : null; } catch (e) { return null; } }
    function writeLocal(str) { try { st.s.setItem(key, str); return true; } catch (e) { return false; } }

    var ready = !(cl && typeof cl.use === 'function') ? Promise.resolve(S.mode) : withTimeout(Promise.all([cl.use('db'), cl.use('user')]), opts.timeoutMs || 10000)
      .then(function (r) {
        var db = r[0], user = r[1];
        if (!db || !user || typeof user.id !== 'function') throw { code: 'hors-compte' };
        return user.id().then(function (id) {
          if (!id) throw { code: 'hors-compte' };
          S.userId = id; S.ref = docRef(db, id, opts.docName || 'monde');
          status('db', 'compte relié');
          return 'db';
        });
      }).catch(function (e) { status(st.kind, 'repli local : ' + ((e && e.code) || 'hôte indisponible')); return S.mode; });

    // Chargement : le plus récent du compte et de l'appareil
    function load() {
      return ready.then(function () {
        var local = readLocal();
        if (S.mode !== 'db') return local;
        return S.ref.get().then(function (snap) {
          if (!snap || !snap.exists) return local;
          var doc = snap.data(), remote = null;
          try { remote = doc && doc.json ? C.deserialize(doc.json) : doc && doc.version !== undefined ? C.deserialize(doc) : null; } catch (e) { remote = null; }
          if (!remote) return local;
          S.last = doc.json || null;
          if (!local || (remote.updatedAt || 0) >= (local.updatedAt || 0)) { if (S.userId && !remote.id) remote.id = S.userId; return remote; }
          return local;
        }, function () { return local; });
      });
    }
    // Enregistrement regroupé : renvoie une promesse résolue après l'écriture effective
    function save(state) {
      S.latest = state;
      clearTimeout(S.timer);
      var p = new Promise(function (ok) { S.waiters.push(ok); });
      S.timer = setTimeout(flush, opts.debounceMs == null ? 800 : opts.debounceMs);
      return p;
    }
    function settle(v) { var w = S.waiters; S.waiters = []; w.forEach(function (f) { f(v); }); }
    function flush() {
      S.timer = 0;
      if (!S.latest) { settle({ ok: true, mode: S.mode, skipped: true }); return Promise.resolve(); }
      var str = C.serialize(S.latest), okL = writeLocal(str);
      return ready.then(function () {
        if (S.mode !== 'db') { settle({ ok: okL, mode: S.mode }); return; }
        if (str === S.last) { settle({ ok: true, mode: 'db', unchanged: true }); return; }
        if (S.writing) { S.pending = true; return; }
        S.writing = true;
        var waiters = S.waiters; S.waiters = [];
        S.writes++;
        return S.ref.set({ version: M.STATE_VERSION, updatedAt: S.latest.updatedAt || C.now(), json: str }).then(function () {
          S.last = str; waiters.forEach(function (f) { f({ ok: true, mode: 'db' }); });
        }, function (err) {
          if (FATAL.indexOf(err && err.code) >= 0) status(st.kind, 'compte indisponible : ' + err.code);
          waiters.forEach(function (f) { f({ ok: okL, mode: S.mode, error: err && err.code }); });
        }).then(function () {
          S.writing = false;
          if (S.pending) { S.pending = false; return flush(); }
        });
      });
    }
    function clear() { try { st.s.removeItem(key); } catch (e) { /* rien */ } }
    return { get mode() { return S.mode; }, get writes() { return S.writes; }, ready: ready, load: load, save: save, flush: flush, clear: clear, storageKind: st.kind };
  }

  M.store = { open: open, memoryStorage: memoryStorage, FATAL: FATAL };
})(typeof window !== 'undefined' ? window : globalThis);
