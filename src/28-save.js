/* ===== writing a game down, and reading it again. A floor becomes a few thousand letters =====
   pack(G) → { v, g: everything but the floors, m: the map one is on, f: { floor: packed } } */
const runs = (a) => { let s = '', i = 0; while (i < a.length) { let n = 1; while (i + n < a.length && a[i + n] === a[i]) n++; s += (n > 1 ? n.toString(36) : '') + String.fromCharCode(192 + a[i]); i += n; } return s; };
const unruns = (s, len) => { const a = new Uint8Array(len); let i = 0, n = ''; for (const c of s) { const v = c.charCodeAt(0); if (v < 192) { n += c; continue; } const q = n ? parseInt(n, 36) : 1; a.fill(v - 192, i, i + q); i += q; n = ''; } return a; };
const MISC = ['look', 'tune', 'seed', 'nseen', 'dex', 'nsec', 'secrets', 'nch', 'cleared', 'calm', 'inns', 'lit', 'kind', 'under', 'tint', 'club', 'g_', 'at', 'dx', 'dr'];
function packMap(M) { const o = { k: M.k, fl: M.fl, w: M.w, h: M.h, t: runs(M.t), g: runs(M.g), hd: runs(M.hd), rm: runs(M.rm), s: packBits(M.seen), st: M.start, hoods: M.hoods, rooms: M.rooms.map((r) => { const q = { ...r }; delete q.id; return q; }), gate: M.gate, throne: M.throne, locks: M.locks, tried: M.tried }; for (const k of MISC) if (M[k] !== undefined) o[k] = M[k]; const T = {}; for (const t of M.things) { const { k, x, y, ...r } = t; (T[k] = T[k] || []).push(Object.keys(r).length ? [x, y, r] : [x, y]); } o.th = T; return o; }
function openMap(o) { const n = o.w * o.h, M = { k: o.k, fl: o.fl, w: o.w, h: o.h, t: unruns(o.t, n), g: unruns(o.g, n), hd: unruns(o.hd, n), rm: unruns(o.rm, n), seen: openBits(o.s, n), vis: new Uint8Array(n), hoods: o.hoods, rooms: o.rooms.map((r, i) => ({ ...r, id: i })), things: [], start: o.st, gate: o.gate, throne: o.throne, locks: o.locks, tried: o.tried, ver: 1 }; for (const k of MISC) if (o[k] !== undefined) M[k] = o[k]; for (const k of Object.keys(o.th).sort()) for (const [x, y, r] of o.th[k]) M.things.push({ k, x, y, ...(r || {}) }); return M; }
/* a creature is written down as how it differs from a fresh one of its kind */
const SKIPA = new Set(['_m', '_mt', 'dirty', 'id', 'k', 'l', 'x', 'y', 'o_', 'fld']);
const freshOf = (G, k, l, o) => { const d = G.dice, n = G.nid; G.dice = new Dice(1); const a = makeMon(G, k, l, 0, 0, o || {}); G.dice = d; G.nid = n; return a; };
function packActor(G, a) { const o = {}, f = a.side === 1 && MON[a.k] || CBOSS[a.k] ? freshOf(G, a.k, a.l, a.o_) : {}; for (const k in a) if (!SKIPA.has(k) && a[k] !== undefined && JSON.stringify(a[k]) !== JSON.stringify(f[k])) o[k] = a[k]; const r = [a.id, a.k, a.l, a.x, a.y, o]; if (a.o_) r.push(a.o_); return r; }
function openActor(G, r) { const [id, k, l, x, y, o, q] = r, a = (o.side || 1) === 1 && !o.pet && !o.pal && (MON[k] || CBOSS[k]) ? freshOf(G, k, l, q) : { id, k, l, st: {}, cd: {}, tr: [], ab: [] }; Object.assign(a, clone(o)); a.id = id; a.x = x; a.y = y; a.l = l; if (q) a.o_ = q; if (!a.st) a.st = {}; if (!a.cd) a.cd = {}; return a; }
const TRANSIENT = new Set(['ev', 'hstat', '_hf', '_hfk', '_ff', '_ffk', 'M', 'act', 'floors', 'dice', 'strict', 'err', 'hero', 'past']);
const pack = (G) => clone(packed(G));
/* the same without a copy of its own. Floors that were left behind are folded only once: sig tells whether one has changed since */
const floorSig = (F) => (F.z ? F.sig || '0' : [F.t || 0, F.M.ver || 0, F.M.things.length, F.M.nseen || 0, F.act.length].join('.'));
const foldFloor = (G, F) => { if (F.z) return F.z; const s = floorSig(F); if (F.cs !== s) { F.cs = s; F.c = packFloor(G, F); } return F.c; };
function packed(G) {
  const g = {}; for (const k in G) if (!TRANSIENT.has(k) && G[k] !== undefined) g[k] = G[k]; g.dice = G.dice.s; const h = { ...G.hero }; delete h._m; delete h._mt; delete h.dirty; g.hero = h; const f = {}; for (const k in G.floors) f[k] = foldFloor(G, G.floors[k]); return { v: 1, g, m: packMap(G.M), a: G.act.filter((a) => a !== G.hero).map((a) => packActor(G, a)), f };
}
const packFloor = (G, F) => ({ m: packMap(F.M), a: F.act.filter((a) => a.hp > 0).map((a) => packActor(G, a)) });
/* a floor that is still folded up is opened when somebody needs it */
function openFloor(G, fl) { const F = G.floors[fl]; if (!F) return null; if (F.z) { F.M = openMap(F.z.m); F.act = F.z.a.map((r) => openActor(G, r)); delete F.z; } return F; }
function unpack(p) {
  p = clone(p); const G = p.g; G.dice = new Dice(G.dice); G.ev = []; G.floors = {}; for (const k in p.f) G.floors[k] = { z: p.f[k] }; G.M = openMap(p.m); G.act = [G.hero, ...p.a.map((r) => openActor(G, r))]; mend(G); G.modv++; G.hero.dirty = 1; heroStat(G); look(G); G.ev = []; return G;
}
/* things a newer version of the game expects to be there */
function mend(G) { const h = G.hero; for (const [k, v] of [['boxes', []], ['jobs', []], ['zones', []], ['tele', []], ['pals', {}], ['party', []], ['pets', []], ['bosses', {}], ['shops', {}], ['guild', {}], ['clubs', {}], ['dares', {}], ['story', {}], ['know', {}], ['uq', {}], ['cnt', {}], ['feat', {}], ['said', {}]]) if (!G[k]) G[k] = v; for (const k in G.goods) if (!GOOD[k]) delete G.goods[k]; G.bag = G.bag.filter((i) => BASE[i.k]); for (const s in h.gear) if (h.gear[s] && !BASE[h.gear[s].k]) h.gear[s] = null; for (const k in h.ab) if (!ABIL[k]) delete h.ab[k]; for (const k in h.sk) if (!SKILL[k]) delete h.sk[k]; if (!h.quick) h.quick = []; if (G.home.crowns === undefined) { G.home.crowns = 1; let n = 0; for (const b in G.bosses) if (CBOSS[b]) n += CROWNS[CBOSS[b].r] || 0; if (n) G.goods.m_crown = max(n, G.goods.m_crown || 0); } moveIn(G); knowAll(G); }
