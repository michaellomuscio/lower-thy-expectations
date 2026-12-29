/* ===== the game itself. G holds everything and can be written down as plain text.
   G = { v, seed, dice, t: time in ticks (100 = one turn), hero, fl, M: the map one is on, act: creatures on it, zones, tele: what is about to land, floors: the floors one has left, bag, goods, … }
   act(G, order) lets the hero do one thing and then everybody else. It returns what happened as a list for the picture to play ===== */
/* an ordinary monster of a level: [level, health, blow]. Measured on what heroes of that level usually wear, so that it takes two or three blows, and hurts */
const FOE = [[1, 14, 3], [4, 34, 5.8], [7, 80, 11], [10, 150, 19], [13, 225, 31], [16, 300, 47], [19, 520, 80], [22, 760, 121], [25, 1060, 180], [28, 1400, 256], [31, 1850, 366], [34, 2350, 540], [37, 2900, 795], [40, 3450, 1180], [43, 4600, 1750], [46, 6600, 2600], [50, 11000, 4500], [60, 30000, 13500]];
const foeCurve = (l, k) => { let i = 0; while (i < FOE.length - 2 && l > FOE[i + 1][0]) i++; const a = FOE[i], b = FOE[i + 1]; return a[k] * pow(b[k] / a[k], (l - a[0]) / (b[0] - a[0])); }, foeHp = (l) => foeCurve(l, 1), foeHit = (l) => foeCurve(l, 2);
const xpNeed = (l) => round(20 * pow(l, 1.6)), LEVELMAX = 50, unitXp = (l) => xpNeed(l) * 3 / 150;
const HARD = [{ n: 'Friendly', tx: 'More health for you, softer blows. For the story.', d: 0.7, hp: 0.85, cap: 0.5 }, { n: 'Fair', tx: 'The way The Floor likes it.', d: 1, hp: 1, cap: 0.7 }, { n: 'Fierce', tx: 'They hit harder. The finds are better.', d: 1.3, hp: 1.2, cap: 0.9, luck: 25 }];

const say = (G, e) => { G.ev.push(e); return e; };
const floorSays = (G, k, o, always) => { const l = SAYS[k]; if (!l) return; if (!always && G.t - (G.said[k] || -9999) < 4000) return; G.said[k] = G.t; const d = G.dice, i = d.int(l.length); say(G, { k: 'floor', tx: fill(l[i], o || {}) }); };
const count = (G, c, n = 1) => { G.cnt[c] = (G.cnt[c] || 0) + n; const L = FEATBY[c]; if (L) for (const f of L) if (!G.feat[f.k] && G.cnt[c] >= f.v) { G.feat[f.k] = 1; addBox(G, f.box[0], f.box[1], f.k); say(G, { k: 'feat', f: f.k }); } };
/* a count that is a height, not a sum */
const reach = (G, c, v) => { if (v > (G.cnt[c] || 0)) count(G, c, v - (G.cnt[c] || 0)); };

/* ---- creatures ---- */
const actorAt = (G, x, y) => G.act.find((a) => a.x === x && a.y === y && a.hp > 0);
const actorBy = (G, id) => G.act.find((a) => a.id === id);
const foes = (a, b) => (a.st.charm ? 1 - a.side : a.side) !== (b.st.charm ? 1 - b.side : b.side) && a.side !== 2 && b.side !== 2;
const sideOf = (a) => (a.st.charm ? 1 - a.side : a.side);
const free = (G, x, y) => openTile(G.M, x, y) && !actorAt(G, x, y);
const newId = (G) => ++G.nid;

/* a monster of level l. o: { rank, boss: key of NBOSS or CBOSS, name, extra: numbers, x, y, sum } */
function makeMon(G, k, l, x, y, o = {}) { /* rooms farther from the stairs are a little harder: levels stay whole numbers */ l = max(1, round(l || 1));
  const N = o.boss ? NBOSS[o.boss] : null, C = o.boss && !N ? CBOSS[o.boss] : null, B = C || MON[N ? N.b : k], R = RANK[o.rank || (N ? 2 : C ? C.r : 0)] || null, a = { id: newId(G), k: C ? o.boss : N ? N.b : k, n: o.name || (N || C || B).n, x, y, l, side: 1, st: {}, cd: {}, at: G.t + G.dice.int(100), mode: 'sleep', ab: [] };
  a.m = addMods(addMods(addMods({}, B.m || {}), (N && N.m) || {}), o.extra || {}); a.ab = [...(C || N ? (C || N).ab : B.ab || []), ...(o.ab || [])]; if (R) { a.rank = o.rank || (N ? 2 : C.r); a.boss = o.boss || ''; } if (N && N.el) a.el = N.el; else if (B.el) a.el = B.el;
  a.kind = B.kind; a.ai = B.ai; a.sp = B.sp || 100; a.as = B.as || 100; a.tr = (B.tr || []).slice ? (Array.isArray(B.tr) ? B.tr.slice() : []) : []; a.dg = B.dg || 0; a.armf = B.arm || 0; if (R) { a.ai = B.ai === 'still' || B.ai === 'sneak' || B.ai === 'boom' || B.ai === 'run' || B.ai === 'flit' || B.ai === 'back' ? 'melee' : B.ai; a.sp = max(a.sp, 80); a.tr = a.tr.filter((t) => !['split', 'rise', 'puff', 'coward', 'hatch', 'engulf', 'blow', 'dig'].includes(t)); }
  const h = HARD[G.hard]; a.hpf = (C ? C.hp : max(0.85, B.hp ** (R ? 0.45 : 1))) * (R ? R.hp : 1) * h.hp; a.df = (C ? C.d : R ? max(0.9, B.d ** 0.5) : B.d) * (R ? R.d : 1) * h.d; a.mhp = a.hp = max(1, round(foeHp(l) * a.hpf * (1 + (a.m.hpp || 0) / 100))); if (o.sum) a.sum = o.sum; const P = C || N; if (P) { if (P.call) a.call = P.call; if (P.pool) a.pool = P.pool; if (P.order) a.order = 1; } if (o.rank || o.boss || o.name || o.extra || o.ab || o.sum) a.o_ = { rank: o.rank, boss: o.boss, name: o.name, extra: o.extra, ab: o.ab, sum: o.sum }; return a;
}
const addActor = (G, a) => { G.act.push(a); return a; };
const monBase = (a) => CBOSS[a.k] || MON[a.k] || {};
/* the nearest open tile around a place */
function nearFree(G, x, y, r = 3, f) { if (free(G, x, y) && (!f || f(x, y))) return [x, y]; for (let d = 1; d <= r; d++) { const l = []; for (let b = -d; b <= d; b++) for (let a = -d; a <= d; a++) if (max(abs(a), abs(b)) === d && inMap(G.M, x + a, y + b) && free(G, x + a, y + b) && G.M.t[(y + b) * G.M.w + x + a] !== DOOR && (!f || f(x + a, y + b))) l.push([x + a, y + b]); if (l.length) return l.sort((p, q) => hypot(p[0] - x, p[1] - y) - hypot(q[0] - x, q[1] - y))[0]; } return null; }

/* ---- seeing. Shadows are cast in eight directions ---- */
const OCT = [[1, 0, 0, 1], [0, 1, 1, 0], [0, -1, 1, 0], [-1, 0, 0, 1], [-1, 0, 0, -1], [0, -1, -1, 0], [0, 1, -1, 0], [1, 0, 0, -1]];
function castSight(M, ox, oy, r, mark) {
  mark(ox, oy); const cast = (row, s, e, xx, xy, yx, yy) => { if (s < e) return; let ns = s; for (let j = row; j <= r; j++) { let blocked = false; for (let dx = -j, dy = -j; dx <= 0; dx++) { const X = ox + dx * xx + dy * xy, Y = oy + dx * yx + dy * yy, l = (dx - 0.5) / (dy + 0.5), rr = (dx + 0.5) / (dy - 0.5); if (s < rr) continue; if (e > l) break; if (dx * dx + dy * dy <= (r + 0.5) * (r + 0.5) && inMap(M, X, Y)) mark(X, Y); const b = !inMap(M, X, Y) || blindTile(M, X, Y); if (blocked) { if (b) { ns = rr; continue; } blocked = false; s = ns; } else if (b && j < r) { blocked = true; cast(j + 1, s, l, xx, xy, yx, yy); ns = rr; } } if (blocked) break; } };
  for (const [a, b, c, d] of OCT) cast(1, 1, 0, a, b, c, d);
}
function look(G) {
  const M = G.M, h = G.hero, W = M.w; M.open = new Set(G.act.filter((a) => a.hp > 0 && M.t[a.y * W + a.x] === DOOR).map((a) => a.y * W + a.x)); M.vis.fill(0);
  if (M.lit) { M.vis.fill(1); M.seen.fill(1); return; } let fresh = 0; const r = heroSight(G); castSight(M, h.x, h.y, r, (x, y) => { const i = y * W + x; M.vis[i] = 1; if (!M.seen[i]) { M.seen[i] = 1; if (M.t[i] === FLO || M.t[i] === DOOR) fresh++; } }); if (fresh) { M.nseen = (M.nseen || 0) + fresh; if (!M.dex && M.nseen >= 0.9 * walkTiles(M)) { M.dex = 1; dareDone(G, 'explore'); } }
}
const walkTiles = (M) => { if (!M.nwalk) { let n = 0; for (let i = 0; i < M.t.length; i++) if ((M.t[i] === FLO || M.t[i] === DOOR) && !(M.rm[i] && M.rooms[M.rm[i] - 1].k === 'secret')) n++; M.nwalk = n; } return M.nwalk; };
/* a free line between two tiles */
function clear(M, x0, y0, x1, y1) { let dx = abs(x1 - x0), dy = abs(y1 - y0), sx = sign(x1 - x0), sy = sign(y1 - y0), e = dx - dy, x = x0, y = y0; for (let i = 0; i < 60; i++) { if (x === x1 && y === y1) return true; if ((x !== x0 || y !== y0) && blindTile(M, x, y)) return false; const e2 = 2 * e; if (e2 > -dy) { e -= dy; x += sx; } if (e2 < dx) { e += dx; y += sy; } } return false; }
const sees = (G, a, b, r = 9) => cheb(a.x, a.y, b.x, b.y) <= r && (clear(G.M, a.x, a.y, b.x, b.y) || clear(G.M, b.x, b.y, a.x, a.y));
const visible = (G, a) => !!G.M.vis[a.y * G.M.w + a.x] && !(a.tr && a.hid);
/* foes the hero can see */
const inSight = (G) => G.act.filter((a) => a.hp > 0 && a.side === 1 && !a.st.charm && !a.hid && visible(G, a));
const danger = (G) => inSight(G).some((a) => a.mode !== 'sleep' || a.rank);

/* ---- states ---- */
const immune = (G, a, s) => { const S = STATE[s]; if (!S || !S.bad) return false; if (a.rank > 1 && ['freeze', 'stun', 'sleep', 'fear', 'hen', 'charm', 'root', 'daze', 'up', 'dance'].includes(s)) return !['root', 'stun', 'freeze', 'up', 'dance'].includes(s) || a.tough > G.t; if (a.rank === 1 && ['charm', 'hen'].includes(s)) return true; if (a.kind === 'undead' && (s === 'poison' || s === 'bleed')) return true; if (a.kind === 'made' && (s === 'poison' || s === 'bleed' || s === 'sleep')) return true; if (a.k === 'hero' && RACE[a.race].no && RACE[a.race].no.includes(s)) return true; if (a.kind === 'goo' && s === 'bleed') return true; if ((a.tr || []).includes('fly') && s === 'root' && !a.rank) return false; return false; };
/* puts somebody into a state. by: who did it, pow: for damage over time and shields */
function give(G, a, s, turns, by, pow) {
  if (a.hp <= 0 || !STATE[s]) return false; const S = STATE[s]; if (immune(G, a, s)) { say(G, { k: 'no', id: a.id, s }); return false; } const m = modsOf(G, a);
  if (S.bad) { turns = max(1, round(turns * clamp(1 - (m.bad || 0) / 100, 0.2, 2))); if (a.rank > 1 && ['root', 'stun', 'freeze', 'up', 'dance'].includes(s)) { turns = 1; a.tough = G.t + 700; } else if (a.rank > 1 && (s === 'paused' || s === 'tiny')) turns = ceil(turns / (s === 'tiny' ? 3 : 2)); } else if (a.side === 0) turns = round(turns * (1 + (G.hstat ? G.hstat.m.dur || 0 : 0) / 100));
  const o = a.st[s]; if (s === 'soak' && a.st.burn) { delete a.st.burn; } if (s === 'burn' && a.st.soak) { delete a.st.soak; say(G, { k: 'no', id: a.id, s: 'burn' }); return false; } if (s === 'burn' && a.st.freeze) delete a.st.freeze;
  a.st[s] = { n: max(o ? o.n : 0, turns), p: max(o ? o.p || 0 : 0, pow || 0) }; if (by) a.st[s].by = by.id; a.dirty = 1; say(G, { k: 'st', id: a.id, s, n: turns }); if (s === 'sleep' && a.side === 1) a.mode = 'hunt'; if (by && by.side === 0 && a.side === 1) count(G, { burn: 'burned', freeze: 'frozen', stun: 'stunned', poison: 'poisoned', hen: 'henned', charm: 'charmed' }[s] || 'x'); return true;
}
const lose = (G, a, s) => { if (a.st[s]) { delete a.st[s]; a.dirty = 1; say(G, { k: 'stoff', id: a.id, s }); } };
const washAll = (G, a) => { for (const s in a.st) if (STATE[s].bad) lose(G, a, s); };
/* all numbers of a creature, with what its states change. Kept until something changes */
function modsOf(G, a) {
  if (a._m && !a.dirty && a._mt === G.modv) return a._m; const m = {}; addMods(m, a.k === 'hero' ? heroMods(G) : a.m || {}); if (a.side === 0 && a.k !== 'hero') allyMods(G, a, m); for (const s in a.st) { const S = STATE[s]; if (S && S.m) addMods(m, S.m); if (S && S.lv) addMods(m, S.lv[clamp(round(a.st[s].p || 1), 1, S.lv.length) - 1]); } if (m.all) for (const k of ATTRS) m[k] = (m[k] || 0) + m.all; if (a.k === 'hero') { for (const k of ATTRS) { const n = m[k] || 0; for (const p in ATTR[k].per) m[p] = (m[p] || 0) + ATTR[k].per[p] * n; } if (a.cls === 'bard' || a.cls === 'beastmaster') { m.spl = (m.spl || 0) + 1.6 * (m.cha || 0); m.mel = (m.mel || 0) + 0.8 * (m.cha || 0); } } a._m = m; a._mt = G.modv; a.dirty = 0; return m;
}
const blocked = (a, w) => { for (const s in a.st) if (STATE[s] && STATE[s].no && STATE[s].no[w]) return s; return ''; };

/* ---- moving ---- */
/* pace: ticks for a step */
const pace = (G, a) => { const m = modsOf(G, a), g = GROUND[GKEY[G.M.g[a.y * G.M.w + a.x]]] || {}; return round(100 / clamp((a.sp || 100) / 100 * (1 + (m.spd || 0) / 100), 0.3, 3) * (g.slow && !flies(a) ? 1 + 0.5 * g.slow : 1)); };
const flies = (a) => !!((a.tr && a.tr.includes('fly')) || a.st.float);
const canStep = (G, a, x, y) => { const M = G.M; if (!inMap(M, x, y)) return false; if (a.tr && a.tr.includes('phase') && a.side === 1) { if (x < 1 || y < 1 || x >= M.w - 1 || y >= M.h - 1 || M.hd[y * M.w + x] === 6) return false; const t = thingAt(M, x, y); return !(t && SOLID.has(t.k)); } if (tileAt(M, x, y) === DOOR || tileAt(M, a.x, a.y) === DOOR) { if (x !== a.x && y !== a.y) return false; } else if (x !== a.x && y !== a.y && tileAt(M, x, a.y) !== FLO && tileAt(M, a.x, y) !== FLO) return false; if (openTile(M, x, y)) return true; const g = GROUND[GKEY[M.g[y * M.w + x]]]; return !!(tileAt(M, x, y) === FLO && g && g.no && !g.blind && flies(a) && a.k !== 'hero' && !thingAt(M, x, y)); };
function moveTo(G, a, x, y, how) {
  const M = G.M, fx = a.x, fy = a.y; a.x = x; a.y = y; if (x !== fx) a.face = sign(x - fx); say(G, { k: 'move', id: a.id, x, y, fx, fy, how: how || '' }); if (tileAt(M, x, y) === DOOR) say(G, { k: 'door', x, y }); enterTile(G, a, how);
}
/* what happens to somebody who has just arrived on a tile */
function enterTile(G, a, how) {
  const M = G.M, i = a.y * M.w + a.x, g = GKEY[M.g[i]], gr = GROUND[g]; if (a.hp <= 0) return;
  if (gr && !flies(a)) { if (gr.st) { if (gr.hurt) { if (a.side === 0 || !(modsOf(G, a).r_fire > 50)) give(G, a, gr.st[0], gr.st[1], null, foeHit(G.fl ? floorLevel(G.fl) : 1) * 0.6); } else if (!a.st[gr.st[0]] || g === 'water') give(G, a, gr.st[0], gr.st[1]); } if (gr.zap && G.dice.chance(0.25)) { hurt(G, null, a, foeHit(floorLevel(G.fl)) * 0.6, 'bolt', { env: 'Loose wires' }); } }
  const t = thingAt(M, a.x, a.y); if (t && t.k === 'trap' && !t.done && !flies(a) && (a.side === 0 ? a.k === 'hero' || G.dice.chance(0.25) : !t.hid ? false : G.dice.chance(0.12) && a.mode === 'hunt')) springTrap(G, t, a); for (const z of G.zones) if (z.x === a.x && z.y === a.y) zoneOn(G, z, a, true); if (a.k === 'hero') heroStep(G);
}
/* pushes somebody away from a place, or pulls them toward it */
function shove(G, a, fx, fy, n) {
  if (a.hp <= 0 || a.ai === 'still' || (a.rank > 1 && a.k !== 'hero')) return 0; const dx = sign(a.x - fx) || 0, dy = sign(a.y - fy) || 0; let k = 0, x = a.x, y = a.y; for (; k < n; k++) { const nx = x + dx, ny = y + dy; if (!canStep(G, { ...a, x, y }, nx, ny) || actorAt(G, nx, ny)) break; x = nx; y = ny; } if (k) { a.x = x; a.y = y; say(G, { k: 'move', id: a.id, x, y, how: 'push' }); enterTile(G, a, 'push'); }
  if (k < n && !actorAt(G, x + dx, y + dy) && tileAt(G.M, x + dx, y + dy) !== FLO && n > 1) { hurt(G, null, a, foeHit(a.l || 1) * 0.5, 'phys', { env: 'a wall' }); give(G, a, 'stun', 1); } return k;
}
function drag(G, a, tx, ty, n) { if (a.hp <= 0 || a.ai === 'still' || (a.rank > 1 && a.k !== 'hero')) return; let x = a.x, y = a.y; for (let k = 0; k < n; k++) { if (cheb(x, y, tx, ty) <= 1) break; const nx = x + sign(tx - x), ny = y + sign(ty - y); if (free(G, nx, ny)) { x = nx; y = ny; } else break; } if (x !== a.x || y !== a.y) { a.x = x; a.y = y; say(G, { k: 'move', id: a.id, x, y, how: 'pull' }); enterTile(G, a, 'push'); } }

/* ---- zones ---- */
function addZone(G, k, x, y, n, by, pow) { if (!inMap(G.M, x, y) || tileAt(G.M, x, y) !== FLO) return; const gk = GKEY[G.M.g[y * G.M.w + x]]; if (k === 'fire' && (gk === 'water' || gk === 'deep')) return; const o = G.zones.find((z) => z.x === x && z.y === y && z.k === k); if (o) { o.n = max(o.n, n); o.p = max(o.p, pow || 0); return; } G.zones.push({ k, x, y, n, by: by ? by.id : 0, s: by ? sideOf(by) : 2, p: pow || 0 }); say(G, { k: 'zone', z: k, x, y, n }); }
/* first: somebody just walked in */
function zoneOn(G, z, a, first) {
  const Z = ZONE[z.k]; if (a.hp <= 0 || z.n <= 0) return; const mine = sideOf(a) === z.s; if (Z.blast) { if (!mine && a.side !== 2) blast(G, z); return; } if (Z.h && mine) { if (!first) healBy(G, a, a.mhp * Z.h); return; } if (Z.foe && mine) return; if (flies(a) && ['snare', 'slick', 'glue', 'caltrop', 'shock', 'web', 'acid'].includes(z.k)) return; /* what the hero's side leaves on the ground never hurts it: walking goes straight through */ if (Z.all && mine && z.s === 0) return;
  if (first && !Z.once && !Z.d && !Z.st) return; const by = actorBy(G, z.by) || null; if (Z.d && (!first || Z.once)) hurt(G, by, a, z.p * Z.d * (mine ? 0.5 : 1) * (Z.once && by === G.hero ? 1 + (modsOf(G, by).trapd || 0) / 100 : 1), Z.el || 'phys', { dot: 1, env: Z.n, zone: z.k }); if (Z.st && a.hp > 0 && G.dice.chance(Z.st[2] || 1)) { if (z.k === 'slick' && a.st.stun) return; give(G, a, Z.st[0], Z.st[1], by, z.p); } if (Z.once) { z.n = 0; say(G, { k: 'zoneoff', x: z.x, y: z.y, z: z.k }); if (a.side === 1 && a.hp <= 0) count(G, 'trapkill'); }
}

/* somebody has stepped on it */
function blast(G, z) {
  const Z = ZONE[z.k], by = actorBy(G, z.by) || null, m = by === G.hero ? modsOf(G, by) : {}; z.n = 0; say(G, { k: 'zoneoff', x: z.x, y: z.y, z: z.k }); say(G, { k: 'boom', x: z.x, y: z.y, el: Z.el, a: Z.blast });
  for (const b of G.act.slice()) { if (b.hp <= 0 || b.side === 2 || sideOf(b) === z.s || hypot(b.x - z.x, b.y - z.y) >= Z.blast + 0.6 || !clear(G.M, z.x, z.y, b.x, b.y)) continue; hurt(G, by, b, z.p * Z.d * G.dice.real(0.85, 1.15) * (1 + ((m.trapd || 0) + (m.bomb || 0)) / 100), Z.el, { env: Z.n }); if (b.hp > 0 && Z.st) give(G, b, Z.st[0], Z.st[1], by, z.p); if (b.side === 1 && b.hp <= 0) count(G, 'trapkill'); }
}

/* ---- traps ---- */
function springTrap(G, t, a) {
  const T = TRAPS[t.tr], l = floorLevel(G.fl), m = modsOf(G, a), p = foeHit(l) * (T.d || 1) * 1.3 * (a.side === 0 ? 1 - min(75, m.trap || 0) / 100 : 2.2); t.hid = 0; t.done = 1; say(G, { k: 'trap', x: t.x, y: t.y, tr: t.tr, id: a.id }); if (a.k === 'hero') { count(G, 'traps'); floorSays(G, 'trap'); }
  if (T.el) hurt(G, null, a, p, T.el, { env: T.n, sure: 1 }); if (T.st && a.hp > 0) give(G, a, T.st[0], T.st[1], null, p); if (T.zone) for (let y = -(T.a || 0); y <= (T.a || 0); y++) for (let x = -(T.a || 0); x <= (T.a || 0); x++) addZone(G, T.zone[0], t.x + x, t.y + y, T.zone[1], null, p); if (T.tele && a.hp > 0) teleport(G, a); if (T.alarm) for (const o of G.act) if (o.side === 1 && cheb(o.x, o.y, t.x, t.y) < 16 && !(o.rank > 1)) { o.mode = 'hunt'; o.lx = t.x; o.ly = t.y; }
}
/* somewhere else on this floor, not next to anybody */
/* the part of a floor that hangs together with the stairs one came down */
const mainland = (G) => flood(G.M, G.M.start[0], G.M.start[1], (x, y) => openTile(G.M, x, y));
function teleport(G, a, r) { const M = G.M, D = G.dice, land = a.side === 0 && M.k[0] === 'f' ? mainland(G) : null, here = land && land[a.y * M.w + a.x] >= 0; for (let i = 0; i < 400; i++) { const x = r ? a.x + D.range(-r, r) : D.range(1, M.w - 2), y = r ? a.y + D.range(-r, r) : D.range(1, M.h - 2); if (!inMap(M, x, y) || !free(G, x, y) || M.hd[y * M.w + x] !== M.hd[a.y * M.w + a.x] && (M.hd[y * M.w + x] === 6 || M.hd[a.y * M.w + a.x] === 6) || (M.rm[y * M.w + x] && M.rooms[M.rm[y * M.w + x] - 1].closed)) continue; if (here && land[y * M.w + x] < 0) continue; if (r && !clear(M, a.x, a.y, x, y)) continue; if (!r && G.act.some((o) => o.side === 1 && o.hp > 0 && cheb(o.x, o.y, x, y) < 7)) continue; a.x = x; a.y = y; say(G, { k: 'move', id: a.id, x, y, how: 'tp' }); enterTile(G, a, 'tp'); if (a.k === 'hero') gather(G); return true; } return false; }
/* no way back to the stairs or the inn: somebody is behind something. The Floor moves over a little */
const cutOff = (G) => G.M.k[0] === 'f' && G.hero.hp > 0 && mainland(G)[G.hero.y * G.M.w + G.hero.x] < 0 && !(G.M.hd[G.hero.y * G.M.w + G.hero.x] === 6 && G.M.t[G.M.gate[1] * G.M.w + G.M.gate[0]] !== GATE);
function freeHero(G) { const M = G.M, h = G.hero; if (!cutOff(G)) return false; const d = mainland(G); let b = null, bd = 1e9; for (let y = 1; y < M.h - 1; y++) for (let x = 1; x < M.w - 1; x++) { if (d[y * M.w + x] < 0 || M.t[y * M.w + x] !== FLO || !free(G, x, y)) continue; const g = GROUND[GKEY[M.g[y * M.w + x]]]; if (g && (g.hurt || g.zap)) continue; const c = hypot(x - h.x, y - h.y); if (c < bd) { bd = c; b = [x, y]; } } if (!b) return false; h.x = b[0]; h.y = b[1]; say(G, { k: 'move', id: h.id, x: h.x, y: h.y, how: 'tp' }); gather(G); look(G); floorSays(G, 'stuck', null, 1); return true; }
/* friends and pets come along */
function gather(G) { const h = G.hero; for (const a of G.act) if (a.side === 0 && a !== h && a.hp > 0 && !a.st.charm) { const p = nearFree(G, h.x, h.y, 4); if (p) { a.x = p[0]; a.y = p[1]; say(G, { k: 'move', id: a.id, x: a.x, y: a.y, how: 'tp' }); } } }

/* ---- what goes on every turn, for everybody ---- */
function tick(G) {
  G.turn++; const M = G.M;
  for (const z of G.zones) if (z.n > 0) { for (const a of G.act) if (a.x === z.x && a.y === z.y && a.hp > 0) zoneOn(G, z, a, false); z.n--; if (z.n <= 0) say(G, { k: 'zoneoff', x: z.x, y: z.y, z: z.k }); } if (G.zones.some((z) => z.n <= 0)) G.zones = G.zones.filter((z) => z.n > 0);
  for (const a of G.act.slice()) { if (a.hp <= 0 || (a.side === 1 && a.mode === 'sleep' && !Object.keys(a.st).length)) continue; for (const s of Object.keys(a.st)) { const S = STATE[s], o = a.st[s]; if (!o || !S) { delete a.st[s]; continue; } if (S.dot && a.hp > 0) hurt(G, actorBy(G, o.by) || null, a, max(1, (o.p || 1) * S.dot), S.el, { dot: 1, env: S.n }); if (S.hot && a.hp > 0) healBy(G, a, a.mhp * S.hot, 1); if (S.pool && o.p <= 0) o.n = 0; if (S.aura && a.hp > 0) auraTurn(G, a, S.aura); if (--o.n <= 0 && a.st[s]) { lose(G, a, s); if (S.end && a.hp > 0) stateOver(G, a, S.end, o); if (S.lv && a.k === 'hero') freshAllies(G); } if (a.hp <= 0) break; }
    if (a.hp > 0 && a.tr && a.tr.includes('mend') && !a.st.burn && a.hp < a.mhp) healBy(G, a, a.mhp * 0.035, 1); if (a.life && --a.life <= 0 && a.hp > 0) { a.hp = 0; say(G, { k: 'gone', id: a.id }); } if (a.tr && a.tr.includes('hatch') && a.hp > 0 && a.mode === 'hunt' && !a.mute) { a.hatch = (a.hatch || 0) + 1; if (a.hatch > 5) { a.hp = 0; say(G, { k: 'die', id: a.id }); summon(G, a, 'spiderling', 3, 0); } } }
  if (G.tele.length) for (const t of G.tele.slice()) { const a = actorBy(G, t.a); if (t.mine) { if (!a || a.hp <= 0) { G.tele.splice(G.tele.indexOf(t), 1); say(G, { k: 'unmark', id: t.mine }); } else if (G.t >= t.at) { G.tele.splice(G.tele.indexOf(t), 1); say(G, { k: 'unmark', id: t.mine }); useAbil(G, a, t.ab, t.x, t.y, { ...t.A, later: 0 }, t.tiles); } continue; } if (!a || a.hp <= 0 || t.at < G.t - 300) { G.tele.splice(G.tele.indexOf(t), 1); say(G, { k: 'unmark', id: t.a }); } }
  { const h = G.hero; G.past = G.past || []; G.past.push([h.x, h.y, h.hp, h.mp, M.k]); if (G.past.length > 12) G.past.shift(); }
  for (const a of G.act) if (a.side === 0 && a.hp > 0) regen(G, a); if (G.hero.hp > 0) heroTurn(G);
  if (M.k[0] === 'f' && G.turn % 60 === 0) wander(G); if (M.k[0] === 'f' && (G.due || G.turn % 15 === 0)) { delete G.due; tend(G); } if (G.act.some((a) => a.hp <= 0 && a !== G.hero)) G.act = G.act.filter((a) => a.hp > 0 || a === G.hero);
}
/* a state that strikes those around: a cloud, bees, a halo. It leaves sleepers alone */
function auraTurn(G, a, u) {
  let L = G.act.filter((b) => b.hp > 0 && foes(a, b) && !b.hid && cheb(a.x, a.y, b.x, b.y) <= u.r && (b.mode === 'hunt' || a.side === 1 || cheb(a.x, a.y, b.x, b.y) < 2) && sees(G, a, b, u.r)); if (!L.length) return; if (L.length > u.n) L = G.dice.shuffle(L).slice(0, u.n); const p = a.k === 'hero' ? heroStat(G).spell : (blowOf(G, a).lo + blowOf(G, a).hi) / 2; say(G, { k: 'aura', id: a.id, el: u.el, ids: L.map((b) => b.id), r: u.r });
  for (const b of L) { if (b.hp <= 0 || a.hp <= 0) continue; const d = strike(G, a, b, { k: 's', d: u.d, el: u.el, sure: 1, quiet: 1 }); if (d && b.hp > 0 && u.st && G.dice.chance(u.st[2] || 1)) give(G, b, u.st[0], u.st[1], a, p); }
}
/* some states have a last word */
function stateOver(G, a, w, o) {
  if (w === 'fall') { say(G, { k: 'fell', id: a.id }); hurt(G, actorBy(G, o.by) || null, a, max((o.p || 0) * 1.1, a.mhp * (a.rank ? 0.02 : 0.08)), 'phys', { env: 'the way down' }); }
  if (w === 'pay') { const d = min(a.hp - 1, round(a.mhp * 0.4)); if (d > 0) { a.hp -= d; say(G, { k: 'hurt', id: a.id, d, el: 'arc', by: 0, hp: a.hp, env: 'the collector' }); } }
}
function regen(G, a) { const m = modsOf(G, a), calm = !G.fight; a.rg = (a.rg || 0) + a.mhp * (a.k === 'hero' ? 0.0042 : 0.007) * (1 + (m.reg || 0) / 100) * (calm ? 2 : 1); if (a.rg >= 1 && a.hp < a.mhp) { const n = floor(a.rg); a.hp = min(a.mhp, a.hp + n); } a.rg %= 1; if (a.k === 'hero') { const S = heroStat(G); a.rm = (a.rm || 0) + S.mmp * 0.011 * (1 + (m.mreg || 0) / 100) * (calm ? 2 : 1); if (a.rm >= 1) a.mp = min(S.mmp, a.mp + floor(a.rm)); a.rm %= 1; } }
/* now and then somebody new wanders in, so a floor is never quite empty */
function wander(G) { const M = G.M, D = G.dice, n = G.act.filter((a) => a.side === 1 && !a.rank).length; if (n >= 14 || !D.chance(0.5) || M.calm) return; const F = themeOf(G.fl); for (let i = 0; i < 60; i++) { const x = D.range(1, M.w - 2), y = D.range(1, M.h - 2); if (!free(G, x, y) || M.vis[y * M.w + x] || M.hd[y * M.w + x] === 6 || cheb(x, y, G.hero.x, G.hero.y) < 14 || (M.rm[y * M.w + x] && M.rooms[M.rm[y * M.w + x] - 1].closed)) continue; const k = D.pick(F.mon.filter((q) => !['still', 'sneak', 'run'].includes(MON[q].ai))), a = makeMon(G, k, floorLevel(G.fl, D.next()), x, y); a.mode = 'roam'; a.late = 1; addActor(G, a); return; } }

/* ---- one order of the hero, and then everybody else ---- */
function act(G, o) {
  G.ev = []; if (G.over) return G.ev; const h = G.hero; let cost = 0; h.busy = 0; const b = blocked(h, 'act');
  try { if (b) { say(G, { k: 'held', s: b }); cost = 100; } else cost = heroDo(G, o); } catch (e) { G.err = String(e && e.stack || e); if (G.strict) throw e; say(G, { k: 'err', tx: G.err }); cost = 0; }
  if (cost > 0) { h.at = G.t + cost; pass(G); } look(G); const f = inSight(G).some((a) => a.mode === 'hunt' || a.rank); if (f) { G.fight = 1; G.quiet = 0; } else if (G.fight && ++G.quiet > 3) { G.fight = 0; endFight(G); } return G.ev;
}
function pass(G) {
  const h = G.hero; let guard = 0; while (guard++ < 4000) {
    let a = null; for (const x of G.act) if (x.hp > 0 && x !== h && (!a || x.at < a.at)) a = x; const next = min(G.nt, h.hp > 0 ? h.at : 1e15); if (h.hp <= 0) break;
    if (a && a.at < next) { G.t = max(G.t, a.at); if (a.side === 1 && a.mode === 'sleep' && cheb(a.x, a.y, h.x, h.y) > 12) { a.at = G.t + 200; continue; } let c = 100; const b = blocked(a, 'act'); if (b) c = 100; else c = max(20, think(G, a) || 100); a.at = G.t + round(c); continue; }
    if (G.nt <= h.at) { G.t = G.nt; G.nt += 100; tick(G); continue; } G.t = h.at; break;
  }
  if (h.hp <= 0) fallen(G);
}
