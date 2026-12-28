/* ===== remembering. On this device always; and, when the page is open inside Claude, privately with the person's account, so that every device knows the same heroes =====
   a hero is written down as one text for the hero and the place one is in, and one for every floor left behind.
   In the account: 'save' is the list of heroes, 'h_<id>' one hero, 'h_<id>_<a|b|c…>' four floors at a time */
const Box = { m: new Map(), get(k) { try { const s = localStorage.getItem(k); if (s !== null) return s; } catch (e) { oops('read', e); } return this.m.has(k) ? this.m.get(k) : null; }, put(k, s) { try { localStorage.setItem(k, s); this.m.delete(k); return true; } catch (e) { oops('write', e); this.m.set(k, s); return false; } }, del(k) { this.m.delete(k); try { localStorage.removeItem(k); } catch (e) { oops('drop', e); } } };
const freshId = () => Date.now().toString(36) + floor(Math.random() * 46656).toString(36);
const fourOf = (fl) => String.fromCharCode(97 + floor((fl - 1) / 4)), BIG = 245000;
const Save = {
  K: 'lte', list: [], gone: {}, cur: '', dev: '', d: 0, at: 0, hot: 0, ready: 0, doc: null, far: null, sent: {}, wrote: new Map(), busy: 0, hold: 1, tries: 0, sentF: {},
  key: (id, fl) => 'lte:' + id + (fl ? ':' + fl : ''),
  of(id) { return this.list.find((e) => e.id === id); },
  /* which of two states of the same hero has come further */
  newer: (a, b) => (a.turn || 0) - (b.turn || 0) || (a.at || 0) - (b.at || 0),
  /* ----- this device ----- */
  read() { let s = null; try { s = JSON.parse(Box.get(this.K) || 'null'); } catch (e) { oops('read', e); } if (s && s.v === 1) { this.list = (Array.isArray(s.list) ? s.list : []).filter((e) => e && e.id && RACE[e.race] && CLASS[e.cls]); this.gone = s.gone || {}; this.cur = s.cur || ''; this.dev = s.dev || ''; this.sent = s.sent || {}; Object.assign(App.set, s.set || {}); } if (!this.dev) this.dev = freshId(); return this.list.length > 0; },
  index() { Box.put(this.K, JSON.stringify({ v: 1, list: this.list, gone: this.gone, cur: this.cur, dev: this.dev, sent: this.sent, set: App.set })); },
  set() { clearTimeout(this.t2); this.t2 = setTimeout(() => this.index(), 500); },
  mark(now) { this.d = 1; if (now) this.hot = 1; },
  /* writes when there is something to write and the picture has a moment */
  tick() { if (!this.d || !G || !G.id) return; const t = performance.now() - this.at; if (t > (this.hot ? 250 : 4000) && (!App.show.busy || t > 9000)) safely('save', () => this.put()); },
  entry(g) { const h = g.hero, had = this.of(g.id) || {}; return { ...had, id: g.id, n: h.n, race: h.race, cls: h.cls, spec: h.spec || '', key: folkKey(heroLook(h)), l: h.l, fl: g.fl, deep: g.deep, might: strength(g), hard: g.hard, once: g.once || 0, won: g.won ? 1 : 0, over: g.over ? { by: g.killer || '', fl: g.fl } : 0, sec: round(g.sec || 0), turn: g.turn + (g.bump || 0), at: Date.now(), dev: this.dev, far: 0 }; },
  put() {
    if (!G || !G.id) return; this.d = this.hot = 0; this.at = performance.now(); const id = G.id, e = this.entry(G), i = this.list.findIndex((q) => q.id === id); if (i >= 0) this.list[i] = e; else this.list.push(e); this.cur = id;
    if (G.over) { this.wipe(id); this.index(); this.later(1); return; } const p = packed(G), fs = {}; for (const fl in p.f) { const s = floorSig(G.floors[fl]); fs[fl] = s; const k = this.key(id, fl); if (this.wrote.get(k) !== s) { this.wrote.set(k, s); Box.put(k, JSON.stringify({ s, z: p.f[fl] })); } }
    Box.put(this.key(id), JSON.stringify({ v: 1, at: e.at, turn: e.turn, g: p.g, m: p.m, a: p.a, fs })); this.index(); this.later();
  },
  wipe(id) { const m = this.main(id); if (m) for (const fl in m.fs) { Box.del(this.key(id, fl)); this.wrote.delete(this.key(id, fl)); } Box.del(this.key(id)); Box.del(this.key(id) + ':b'); },
  main(id) { try { return JSON.parse(Box.get(this.key(id)) || 'null'); } catch (e) { oops('main', e); return null; } },
  /* a hero comes back to life. If the last state is damaged, there is one from the visit before */
  open(id) {
    const go = (text) => { const m = JSON.parse(text || 'null'); if (!m || !m.g) return null; const f = {}, sg = {}; for (const fl in m.fs || {}) { const s = safely('floor', () => JSON.parse(Box.get(this.key(id, fl)) || 'null')); if (s && s.s === m.fs[fl]) { f[fl] = s.z; sg[fl] = s.s; } } const g = unpack({ v: m.v, g: m.g, m: m.m, a: m.a, f }); for (const fl in g.floors) { g.floors[fl].sig = sg[fl]; this.wrote.set(this.key(id, fl), sg[fl]); } g.id = id; return g; };
    const text = Box.get(this.key(id)); let g = safely('open', () => go(text)); if (g) Box.put(this.key(id) + ':b', text); else g = safely('open old', () => go(Box.get(this.key(id) + ':b'))); return g;
  },
  remove(id) { this.gone[id] = Date.now(); this.wipe(id); this.list = this.list.filter((e) => e.id !== id); delete this.sent[id]; if (this.cur === id) this.cur = (this.sorted()[0] || { id: '' }).id; this.index(); this.later(1); if (this.doc) this.erase(id); },
  sorted() { return [...this.list].sort((a, b) => !!a.over - !!b.over || (b.at || 0) - (a.at || 0)); },

  /* ----- the account ----- */
  /* On a weak line it answers late, or only at the second or third try. ready: it has answered, or there is none here */
  async link() {
    if (this.linking || this.doc) return; this.linking = 1; clearTimeout(this.t3); const C = window.claude, n = (this.tries += 1), known = () => { if (this.ready) return; this.ready = 1; if (this.heard) safely('heard', this.heard); }, again = (sec) => { this.doc = null; this.hold = 1; if (n > 2) known(); if (n < 15) this.t3 = setTimeout(() => this.link(), sec * 1000); };
    try {
      if (!C || !C.use) { known(); if (n < 4) again(2); return; } const [db, user] = await Promise.all([C.use('db'), C.use('user')]), id = user && user.id ? await user.id() : null; if (!db || !id) { known(); if (n < 4) again(20); return; }
      if (this.off) { safely('unlink', this.off); this.off = null; } this.db = db; this.root = 'data/users/' + id + '/'; const doc = db.doc(this.root + 'save'); let dead = 0;
      const off = doc.onSnapshot((s) => { if (dead || (s.metadata && s.metadata.fromCache)) return; const mine = s.metadata && s.metadata.hasPendingWrites; this.doc = doc; this.tries = 0; if (!mine) { this.far = s.exists ? clone(s.data()) : null; safely('merge', () => this.merge()); } this.hold = 0; known(); this.later(); }, () => { if (dead) return; dead = 1; again(min(60, 3 * n)); }); this.off = typeof off === 'function' ? off : null;
    } catch (e) { oops('link', e); again(min(60, 3 * n)); } finally { this.linking = 0; }
  },
  /* what the account knows and this device does not: heroes, and later states of the same hero. Nobody is ever overwritten by an earlier state */
  merge() {
    const F = this.far; if (!F || !Array.isArray(F.list)) return; const was = JSON.stringify([this.list, this.cur]); for (const k in F.gone || {}) this.gone[k] = max(this.gone[k] || 0, F.gone[k]); const playing = G && G.id;
    this.list = this.list.filter((e) => { if (!this.gone[e.id] || e.id === playing) return true; this.wipe(e.id); return false; }); for (const e of F.list) { if (!e || !e.id || this.gone[e.id] || !RACE[e.race] || !CLASS[e.cls]) continue; const L = this.of(e.id); if (!L) this.list.push({ ...e, far: 1 }); else if (e.dev !== this.dev && this.newer(e, L) > 0) { if (e.id === playing && App.mode !== 'title') { this.clash = e; continue; } Object.assign(L, e, { far: 1 }); } }
    if (!this.of(this.cur)) this.cur = (this.sorted()[0] || { id: '' }).id; else if (App.mode === 'title') { const T = this.sorted()[0]; if (T && !T.over && T.far) this.cur = T.id; } if (JSON.stringify([this.list, this.cur]) === was) return; this.index(); if (App.mode === 'title') Title.heard();
  },
  /* the same hero has gone further on another device. The person decides, once */
  ask() { const e = this.clash; if (!e || !G || G.id !== e.id) return (this.clash = null); this.clash = null; this.hold = 1; UI.ask(`${e.n} has gone on without this device: level ${e.l}, floor ${e.fl}. Continue from there?`, 'From there', () => { this.hold = 0; const L = this.of(e.id); Object.assign(L, e, { far: 1 }); this.d = 0; Title.open(e.id, 1); }, { back: 'Stay here', no: () => { this.hold = 0; G.bump = e.turn - G.turn + 1; this.mark(1); } }); return 1; },
  /* fetches a hero that lies only in the account */
  async fetch(id) {
    if (!this.db) return false; const wait = (p) => Promise.race([p, new Promise((r, j) => setTimeout(() => j(new Error('too slow')), 15000))]);
    try { const s = await wait(this.db.doc(this.root + 'h_' + id).get()); if (!s.exists) return false; const D = s.data(), m = JSON.parse(D.j), C = [...new Set(Object.keys(m.fs || {}).map((fl) => fourOf(+fl)))], T = await wait(Promise.all(C.map((c) => this.db.doc(this.root + 'h_' + id + '_' + c).get()))); for (const t of T) { if (!t.exists) continue; const f = t.data().f || {}; for (const fl in f) if (m.fs[fl]) { Box.put(this.key(id, fl), f[fl]); } } Box.put(this.key(id), D.j); const L = this.of(id); if (L) { L.far = 0; if (D.at) L.at = max(L.at || 0, 0); } this.sent[id] = L ? L.at : 0; this.index(); return true; } catch (e) { oops('fetch', e && e.code ? e.code : e); return false; }
  },
  erase(id) { const m = 'abcdefghij', L = [this.root + 'h_' + id, ...[...m].map((c) => this.root + 'h_' + id + '_' + c)]; (async () => { for (const p of L) { try { const s = await this.db.doc(p).get(); if (s.exists) await this.db.doc(p).delete(); } catch (e) { oops('erase', e && e.code ? e.code : e); } } })(); },
  /* hold: the account holds something this page has not taken in yet. Whoever writes then would wipe it out */
  later(now) { if (!this.doc || this.hold) return; if (!this.open9()) return; clearTimeout(this.timer); const since = performance.now() - (this.last || -1e9); this.timer = setTimeout(() => this.up(), now ? 300 : max(2500, 20000 - since)); },
  /* what the account does not know yet */
  open9() { return this.list.some((e) => !e.far && (this.sent[e.id] || 0) < (e.at || 0)) || JSON.stringify(this.gone) !== JSON.stringify((this.far && this.far.gone) || {}); },
  /* one write at a time, and only what is different: floors first, then the hero, then the list that points to it */
  async up() {
    if (!this.doc || this.hold || !this.open9()) return; if (this.busy) { this.more = 1; return; } this.busy = 1; this.last = performance.now(); clearTimeout(this.timer);
    try {
      /* a hero who is further elsewhere waits for the person's answer: nothing here may write over that */
      const held = (this.clash || {}).id; for (const e of this.list) {
        if (e.id === held || e.far || (this.sent[e.id] || 0) >= (e.at || 0)) continue; const at = e.at, text = Box.get(this.key(e.id)), m = text && !e.over ? JSON.parse(text) : null; if (m) { const by = {}; for (const fl in m.fs) (by[fourOf(+fl)] = by[fourOf(+fl)] || []).push(fl); for (const c in by) { const sig = by[c].map((fl) => fl + '=' + m.fs[fl]).join(), k = e.id + c; if (this.sentF[k] === sig) continue; const f = {}; let n = 0; for (const fl of by[c]) { const s = Box.get(this.key(e.id, fl)); if (s && n + s.length < BIG) { f[fl] = s; n += s.length; } } await this.db.doc(this.root + 'h_' + k.slice(0, -1) + '_' + c).set({ v: 1, f }); this.sentF[k] = sig; } if (text.length < BIG) await this.db.doc(this.root + 'h_' + e.id).set({ v: 1, at: m.at, j: text }); else oops('save', new Error('too large for the account: ' + text.length)); } this.sent[e.id] = at;
      }
      const L = this.list.filter((e) => !e.far && e.id !== held).map((e) => ({ ...e, far: 0 })), far = ((this.far && this.far.list) || []).filter((e) => !this.gone[e.id] && !L.some((q) => q.id === e.id)), out = clone({ v: 1, list: [...L, ...far], gone: this.gone, at: Date.now() }); await this.doc.set(out); this.far = out; this.fails = 0; this.index();
    } catch (e) { this.fails = (this.fails || 0) + 1; oops('account', e && e.code ? e.code : e); if (this.fails < 6) setTimeout(() => this.later(), 8000 * this.fails); } this.busy = 0; if (this.more) { this.more = 0; this.later(); }
  },
};
