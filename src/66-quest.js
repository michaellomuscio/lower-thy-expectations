/* ===== what there is to do. One quest is on the screen: a sign says how far it is, a card says how it goes and where, and a trail on the floor leads there.
   Everything here comes from the plans in 27-way.js. G.track: the quest on the screen. G.lead: the same one, if the hero is being led there ===== */
const Way = {
  q: null, P: null, L: null, c: null, tt: [], was: {}, k9: '',
  name: (q) => (q.k === 'story' ? storyOf(q.fl).n : q.k === 'job' ? q.j.nm : PAL[q.p].n), icon: (q) => (q.k === 'story' ? 'book' : q.k === 'job' ? Board.icon(q.j) : 'heart'), col: (q) => (q.k === 'job' ? (q.j.g ? GUILD[q.j.g].col : '#ffcb3d') : q.k === 'pal' ? '#ff9ad0' : '#ffd97a'),
  from: (q) => (q.k === 'story' ? 'The Floor asks' : q.k === 'pal' ? 'Would like to come along' : q.j.g ? GUILD[q.j.g].n : 'Notice board') + ', floor ' + q.fl,
  tx: (q) => (q.k === 'story' ? storyOf(q.fl).tx : q.k === 'job' ? q.j.tx : cap1(PAL[q.p].tag) + '. ' + PAL[q.p].tx), job: (j) => ({ id: 'j' + j.id, k: 'job', fl: j.fl, j }),
  /* how far it is, in a word or two */
  short: (P) => (P.here ? 'Right here' : P.off ? 'Floor ' + P.fl : P.s.n > 1 ? `${min(P.s.have, P.s.n)} of ${P.s.n}` : P.s.sh || 'Look'),
  begin() { this.was = {}; this.q = this.P = this.L = this.c = null; this.tt = []; this.k9 = ''; App.view.tips = (v) => this.tips(v); safely('tend', () => tendAll(G)); },
  /* thinks about it anew. After every turn */
  look() {
    this.q = this.P = this.L = null; this.tt = []; if (!G || G.over || App.mode !== 'play') return; const q = (this.q = tracked(G)); this.c = countsNow(G); if (G.M.k[0] === 'f') this.tt = G.M.things.filter(this.c.t); if (G.lead && (!q || G.lead !== q.id)) G.lead = ''; if (!q) return;
    this.P = planOf(G, q); if (G.lead) this.L = leadTo(G, q, this.P);
  },
  /* a step is done, or there is somebody to look after: what comes next. One of these at a time is enough, the list has them all */
  tell() {
    const T = (G.told = G.told || {}), fresh = []; for (const q of openQuests(G)) {
      const F = q.k === 'pal' || q.fl === G.fl || (q.j && q.j.t === 'bring') ? floorOf(G, q.fl) : null; if (!F) continue; const { L, at } = stepsOf(G, F, q), o = this.was[q.id]; this.was[q.id] = at;
      if (q.k === 'pal' && !T[q.p]) { T[q.p] = 1; if (PAL[q.p].how !== 'job') fresh.push([PAL[q.p].how === 'cell' && cellKey(G, F) ? 0 : q.fl === G.fl ? 1 : 2, q]); } else if (o !== undefined && at > o) newsPop(this.icon(q), this.col(q), this.name(q), 'Next: ' + L[at].tx, 5500, () => this.card(q));
    }
    if (!fresh.length) return; const [k, q] = fresh.sort((a, b) => a[0] - b[0])[0], P = planOf(G, q); newsPop(k ? 'heart' : 'key', '#ff9ad0', k ? 'Somebody is waiting for you' : 'You have the key to a cell', k ? P.place || P.where : P.off ? `Somebody is locked up on floor ${P.fl}, ${floorName(P.fl)}.` : `Somebody is locked up here. ${P.where}`, 6500, () => this.card(q));
  },
  /* the names of the quests this creature or thing counts for */
  counts(o) { const F = G.M.k[0] === 'f' && (o.hp === undefined || o.side === 1) ? floorOf(G, G.fl) : null; return F ? openQuests(G).filter((q) => { if (q.fl !== G.fl) return false; const { L, at } = stepsOf(G, F, q), f = o.hp !== undefined ? L[at].who : !o.done && L[at].what; return f && f(o); }).map((q) => this.name(q)) : []; },

  /* ----- the sign under the small map, and the dot on it ----- */
  sign(e) {
    const q = this.q, P = this.P, on = !!G.lead, hand = q && q.k === 'job' && canHand(G, q.j), k = q && P ? [q.id, this.short(P), on, hand].join() : ''; if (k === this.k9) return; this.k9 = k; e.style.display = k ? '' : 'none'; if (!k) return; e.classList.toggle('on', on); refill(e, gly(on ? 'feet' : this.icon(q), on ? '#2a1608' : this.col(q), 1), el('span', { text: this.short(P) }));
  },
  dot(e, M, x0, y0, n) { const t = M === G.M && M.k[0] === 'f' && this.P && this.P.T[0]; e.style.display = t ? '' : 'none'; if (!t) return; const p = (v) => `calc(var(--d)*${((clamp(v, 1, n - 2) + 0.5) * 66) / n})`; e.style.left = p(t.x - x0); e.style.top = p(t.y - y0); },

  /* ----- being led ----- */
  lead(q) { G.track = G.lead = q.id; UI.sheets(); if (UI.open) UI.open.shut(); Play.auto = null; Play.gk = ''; this.look(); Hud.soon = 1; Save.mark(); if (Play.free() && !Play.target()) Play.main(0, 1); },
  /* on the sign, without being led */
  show(q) { G.track = q.id; if (G.lead !== q.id) G.lead = ''; Play.gk = ''; this.look(); Hud.soon = 1; Save.mark(); },
  stop() { G.lead = ''; Play.gk = ''; Play.halt(); this.look(); Hud.soon = 1; Save.mark(); },
  /* indoors: who or what one has come for, or the door that is on the way */
  room() { const P = this.P, s = P && P.s, M = G.M; if (!P || M.k[0] === 'f') return null; const at = P.here ? (t) => (s.board ? t.k === 'board' : t.k === 'keeper' && (s.buy ? t.role === 'inn' : t.pal === this.q.p)) : G.lead && P.off && M.kind === 'inn' && (G.doors || {})['inn' + P.fl] ? (t) => t.k === 'homedoor' : null; return (at && M.things.find(at)) || null; },
  /* for the big button. A boss that would be a hard fight: up to its door, and then it is one's own decision */
  goal() { if (!G.lead || G.M.k[0] !== 'f') return null; this.look(); const L = this.L, t = L && L.t; if (!t || (this.P.hard && t.a && G.M.vis[t.y * G.M.w + t.x])) return null; return { k: 'lead', n: !L.w.length && t.hidden ? 'Search' : 'Follow', i: !L.w.length && t.hidden ? 'eye' : 'feet', x: t.x, y: t.y }; },
  /* the next step. last: after this one it is up to somebody else */
  step(a) {
    this.look(); const L = this.L, t = L && L.t, h = G.hero; if (!t || (this.P.hard && t.a && G.M.vis[t.y * G.M.w + t.x])) return null; if (L.w.length) return { k: 'go', x: L.w[0][0], y: L.w[0][1] }; if (t.hidden) { if ((a.s = (a.s || 0) + 1) > 60) return null; return { k: 'wait' }; }
    if (t.x === h.x && t.y === h.y) { const s = thingAt(G.M, h.x, h.y); if (s && (s.k === 'down' || s.k === 'up')) Play.todo.push(() => Town.stairs(s.k)); return null; } if (t.a && !t.a.hid && Play.reach(t.a)) return { k: 'hit', id: t.a.id, last: 1 }; return { k: 'go', x: t.x, y: t.y, last: 1 };
  },
  /* the trail: as far as one can see */
  trail(out) {
    const W = this.L, M = G.M, h = G.hero; if (!G.lead || !W || M.k[0] !== 'f' || Play.hunted()) return; const i = W.w.findIndex(([x, y]) => x === h.x && y === h.y), T = []; for (let j = i + 1; j < W.w.length; j++) { const [x, y] = W.w[j], [a, b] = W.w[j + 1] || (W.t.x === x && W.t.y === y ? [2 * x - (W.w[j - 1] || [h.x])[0], 2 * y - (W.w[j - 1] || [0, h.y])[1]] : [W.t.x, W.t.y]); if (T.length > 15 || !M.seen[y * M.w + x]) break; T.push([x, y, a - x, b - y]); } if (T.length) out.push({ tiles: T, k: 'go', c: [1, 0.8, 0.25] }); if (W.end && !W.t.hidden) out.push({ tiles: [[W.t.x, W.t.y]], k: 'rim', c: [1, 0.8, 0.25], fast: 4 });
  },
  /* a small arrow over everybody and everything that counts */
  tips(v) {
    if (!G || App.mode !== 'play' || !this.c || Play.aim || Build.on) return; const M = G.M; if (M.k[0] !== 'f') { const t = this.room(); if (t) v.tip(t.x, t.k === 'keeper' ? 1.5 : 1.4, t.y); return; }
    for (const a of G.act) { if (a.side !== 1 || a.hp <= 0 || a.hid || !this.c.a(a)) continue; const u = App.show.U.get(a.id); if (u && !u.dead && !u.gone && u.show > 0.6 && v.inside(a, 1)) v.tip(u.x, u.top + (a.hp < a.mhp || a.rank || a.mode === 'sleep' ? 0.34 : 0.12), u.y); }
    for (const t of this.tt) if (!t.done && t.k !== 'keeper' && t.k !== 'cage' && v.inside(t) && v.known(t.x, t.y) && thingAt(M, t.x, t.y) === t) v.tip(t.x, TIPTOP[t.k] || 0.8, t.y);
  },

  /* ----- the card ----- */
  /* what one is looking for: [model, only its outline] */
  face(q, P) {
    const s = P.s, t = P.off ? null : P.T[0], j = q.j || {}, w = (q.p && PAL[q.p].want) || {}, S = q.k === 'story' ? storyStep(G, q.fl) : null, thing = (k) => (k === 'keeper' ? palLook(q.p || themeOf(q.fl).friend, {}) : THINGLOOK[k] ? THINGLOOK[k]({ t: 1, to: 'inn' }) : ''); if (s.buy || s.board) return [goodPic(j.key || w.g)]; if (j.t === 'kill') return [modelOf(G, { k: j.key })]; if (S && S.t === 'item') return [modelOf(G, { k: S.from })];
    if (t && t.a) return [modelOf(G, t.a), t.a.boss && !(G.met || {})[t.a.boss]]; if (t && t.t) return [t.t.k === 'chest' ? 'box1' : thing(t.t.k)]; if (q.k === 'pal') return [palLook(q.p, {})]; if (t && t.door) return ['prop:cage']; return [{ chest: 'box1', fetch: 'thing:lost', free: 'prop:cage', arena: 'prop:bell' }[j.t] || (S && S.t === 'use' && thing(S.what)) || ''];
  },
  steps: (P) => el('div.panel', P.L.map((s, i) => { const done = s.ok || i < P.at, now = i === P.at && !done; return el('div.row', { cls: done ? 'good' : now ? '' : 'dim' }, el('span.stepi', done ? ico('tick') : now ? ico('go') : el('i.stepd')), el('div.grow', el('div', { text: s.tx }), now && s.n > 1 ? el('div.row', { style: { marginTop: 'calc(var(--d)*2)' } }, el('div.grow', meter('sk', { v: s.have / s.n })), el('span.gold', { text: `${min(s.have, s.n)} of ${s.n}` })) : null)); })),
  where(P) { const L = (i, c, tx, cls) => (tx ? el('div.row', { cls }, el('span.stepi', gly(i, c, 1)), el('div.grow', { text: tx })) : null); return [L('map', '#ffcb3d', P.where), P.off ? null : L('eye', '#8fd0ff', P.s.how), P.hard ? L('skull', '#ff9a4a', 'A hard fight for you right now. Another level or better gear first would help.', 'badt') : null]; },
  prize: (q) => (q.k === 'job' ? Board.reward(q.j) : q.k === 'story' ? el('div.row', { style: { color: tierCol(storyOf(q.fl).rw.box[0]) } }, pic('box' + storyOf(q.fl).rw.box[0], 24, 20), `${TIERS[storyOf(q.fl).rw.box[0]].n} ${BOXKIND[storyOf(q.fl).rw.box[1]].n}`) : el('div.row', { style: { color: '#ff9ad0' } }, gly('heart', '#ff9ad0'), 'A friend who fights at your side')),
  /* o.offer: [board, job], not taken yet. o.redo: the list behind it */
  card(q, o = {}) {
    if (!q) return; if (Play.auto) Play.halt(); const redo = () => { if (o.redo) o.redo(); }, s = UI.sheet('card', {}), draw = () => {
      const q9 = o.offer ? q : questBy(G, q.id), P = q9 && planOf(G, q9); if (!P) return s.shut(); const [key, veil] = this.face(q9, P), on = !o.offer && G.lead === q9.id, hand = q9.k === 'job' && !o.offer && canHand(G, q9.j) && P.here, go = !o.offer && !P.s.any && !P.here && (P.T.length > 0 || G.M.k[0] !== 'f'), map = !o.offer && !P.off && P.T.length > 0;
      refill(s.box, el('div.top', key ? liveCv(76, 68, key, (t) => ({ yaw: 0.2 + sin(t * 0.7) * 0.5, shade: veil ? 1 : 0 })) : gly(this.icon(q9), this.col(q9), 4), el('div.grow', el('div.h2', { text: this.name(q9), style: { color: this.col(q9) } }), el('div.dim', { text: this.from(q9) }))), el('div.dim', { text: this.tx(q9) }), this.steps(P), this.where(P), this.prize(q9),
        hand ? btn('Hand in', () => { s.shut(); Play.do(() => handIn(G, q9.j)); redo(); }, { cls: 'go wide' }) : null, o.offer ? btn('Take this job', () => { s.shut(); Board.take(...o.offer); redo(); }, { cls: 'go wide' }) : null, on ? btn('Stop leading me', () => { this.stop(); draw(); redo(); }, { cls: 'plain wide' }) : go ? btn('Lead me there', () => { Guide.did('lead'); this.lead(q9); }, { cls: 'go wide' }) : P.s.any && !o.offer && this.q && this.q.id !== q9.id ? btn('Keep count on the screen', () => { this.show(q9); s.shut(); redo(); }, { cls: 'go wide' }) : null,
        map || (q9.k === 'job' && !o.offer) ? el('div.row.two', map ? btn('Show on the map', () => { this.show(q9); UI.sheets(); if (UI.open) UI.open.shut(); Pages.map('map', q9.id); }, { cls: 'plain', sound: 'page' }) : null, q9.k === 'job' && !o.offer ? btn('Give up', () => UI.ask(`Give up “${this.name(q9)}”?`, 'Give up', () => { dropJob(G, q9.j); Save.mark(); Hud.soon = 1; s.shut(); redo(); }, { cls: 'bad' }), { cls: 'plain' }) : null) : null, backBtn(s));
    }; draw(); return s;
  },
  /* a line in a list. A tap shows the card */
  row(q, redo, o = {}) {
    const P = planOf(G, q); if (!P) return null; const s = P.s, hand = q.k === 'job' && !o.offer && canHand(G, q.j) && P.here, on = !o.offer && G.lead === q.id, line = o.offer ? this.tx(q) : s.tx, where = o.offer ? (['bring', 'cast', 'brew'].includes(q.j.t) ? s.how : ['deliver', 'fetch'].includes(q.j.t) ? '' : P.place || P.where) : P.place || P.where;
    return rowOf(q.k === 'pal' ? pic(palLook(q.p, {}), 34, 32, { zoom: 1.5, top: 1 }) : gly(this.icon(q), this.col(q), 1.7), this.name(q), el('div', el('div', { text: line }), where ? el('div.gold', { text: where }) : null, !o.offer && s.n > 1 ? el('div.row', el('div.grow', meter('sk', { v: s.have / s.n })), el('span', { text: `${min(s.have, s.n)} of ${s.n}` })) : null, o.offer ? el('div', { style: { paddingTop: 'calc(var(--d)*3)' } }, Board.reward(q.j)) : null),
      hand ? btn('Hand in', () => { Play.do(() => handIn(G, q.j)); redo(); }, { cls: 'go' }) : o.offer ? btn('Take', () => { Board.take(...o.offer); redo(); }, { cls: 'go' }) : on ? gly('feet', '#ffcb3d', 1.3) : ico('go'), () => this.card(q, { redo, offer: o.offer }), { cls: hand || on ? 'hot' : '' });
  },
};
/* how high the arrow floats over a thing */
const TIPTOP = { chest: 0.85, coffin: 0.95, thread: 1.6, rootk: 1.05, bigcry: 1.35, guest: 1.5, lost: 0.75, bell: 1.55, down: 0.6 };
const TIPDOTS = ['wwwwwwwww', '.wwwwwww.', '..wwwww..', '...www...', '....w....'];
/* a golden arrow that points down at somebody */
View.prototype.tip = function (x, y, z) { const [a, b] = this.at(x, y + abs(sin(this.time * 3.4)) * 0.09, z), fx = this.fx, X = round(a) - 4, Y = round(b) + 5; TIPDOTS.forEach((r, j) => { const i = r.indexOf('w'), n = 9 - 2 * i; fx.box(X + i - 1, Y - j - 1, n + 2, 3, [0.1, 0.05, 0.14], 1, 0, -1); }); TIPDOTS.forEach((r, j) => { const i = r.indexOf('w'), n = 9 - 2 * i; fx.box(X + i, Y - j, n, 1, j ? [1, 0.8, 0.22] : [1, 0.93, 0.55], 1, 0.35, -1); }); };
