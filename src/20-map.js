/* ===== making a floor =====
   A map is { k: 'f3' or 'inn3' or 'home' …, fl, w, h, t: tile kinds, g: what is on the ground, hd: neighborhood + 1, rm: room + 1, seen, vis, hoods, rooms, things, look, tune }.
   Things stand on tiles: { k, x, y, … }. Whatever blocks the way is used by walking into it */
const WALL = 0, FLO = 1, DOOR = 2, SECRET = 3, LOCK = 4, GATE = 5, BARS = 6, CRACK = 7;
const GKEY = ['', ...Object.keys(GROUND)], GID = {}; GKEY.forEach((k, i) => { GID[k] = i; });
const CELL = 12;
/* things one cannot walk over */
const SOLID = new Set(['chest', 'barrel', 'crate', 'vase', 'keeper', 'board', 'shrine', 'fount', 'cauld', 'grave', 'coffin', 'bookc', 'cage', 'bell', 'sphinx', 'ped', 'port', 'guest', 'thread', 'rootk', 'bigcry', 'prop', 'furn', 'part', 'fix', 'sale', 'stall', 'wheel', 'bar', 'homedoor', 'exit', 'column', 'cart', 'dummy']);
const TRAPS = { spike: { n: 'Spike trap', el: 'phys', d: 1.5, st: ['bleed', 3], f: 1 }, gas: { n: 'Gas trap', zone: ['gas', 6], a: 1, f: 1 }, net: { n: 'Net trap', st: ['root', 5], f: 1 }, bell: { n: 'Alarm', alarm: 1, f: 1 }, fire: { n: 'Fire trap', el: 'fire', d: 1, st: ['burn', 4], zone: ['fire', 3], a: 1, f: 2 }, ice: { n: 'Frost trap', el: 'ice', d: 0.9, st: ['freeze', 2], f: 3 }, port: { n: 'Trapdoor to elsewhere', tele: 1, f: 2 }, zap: { n: 'Shock plate', el: 'bolt', d: 1.5, st: ['stun', 1], f: 4 }, curse: { n: 'Cursed tile', el: 'dark', d: 0.8, st: ['curse', 40], f: 6 }, bees: { n: 'Beehive, stepped on', zone: ['bees', 6], a: 1, f: 8 }, rock: { n: 'Falling piano', el: 'phys', d: 2.1, st: ['stun', 2], f: 9 } };

const blankMap = (k, fl, w, h) => ({ k, fl, w, h, t: new Uint8Array(w * h), g: new Uint8Array(w * h), hd: new Uint8Array(w * h), rm: new Uint8Array(w * h), seen: new Uint8Array(w * h), vis: new Uint8Array(w * h), hoods: [], rooms: [], things: [], start: [1, 1] });
const inMap = (M, x, y) => x >= 0 && y >= 0 && x < M.w && y < M.h;
const tileAt = (M, x, y) => (inMap(M, x, y) ? M.t[y * M.w + x] : WALL);
/* which thing stands on every tile */
const thingGrid = (M) => { if (!M._g || M._gn !== M.things.length || M._gd) { M._g = new Map(); for (const t of M.things) { const i = t.y * M.w + t.x, o = M._g.get(i); if (!o || (!SOLID.has(o.k) && SOLID.has(t.k))) M._g.set(i, t); } M._gn = M.things.length; M._gd = 0; } return M._g; };
const thingAt = (M, x, y) => thingGrid(M).get(y * M.w + x);
const dropThing = (M, t) => { const i = M.things.indexOf(t); if (i >= 0) M.things.splice(i, 1); M._gd = 1; };
const putThing = (M, t) => { M.things.push(t); M._gd = 1; return t; };
/* may one stand there, leaving creatures out of it */
const openTile = (M, x, y) => { const k = tileAt(M, x, y); if (k !== FLO && k !== DOOR) return false; const g = GROUND[GKEY[M.g[y * M.w + x]]]; if (g && g.no) return false; const t = thingAt(M, x, y); return !(t && SOLID.has(t.k)); };
const blindTile = (M, x, y) => { const k = tileAt(M, x, y); if (k === WALL || k === SECRET || k === LOCK || k === CRACK || k === GATE) return true; if (k === DOOR) return !(M.open && M.open.has(y * M.w + x)); const g = GROUND[GKEY[M.g[y * M.w + x]]]; return !!(g && g.blind); };

let FQ = new Int32Array(0);
/* everything one can reach from a tile, as steps. pass(x, y) says where one may go */
function flood(M, sx, sy, pass, limit = 9999) {
  const W = M.w, H = M.h, T = M.t, N = W * H, d = new Int16Array(N).fill(-1), q = FQ.length < N ? (FQ = new Int32Array(N)) : FQ, ok = new Int8Array(N); let e = 1; q[0] = sy * W + sx; d[q[0]] = 0;
  for (let h = 0; h < e; h++) { const i = q[h], x = i % W, y = (i / W) | 0, n = d[i] + 1; if (n > limit) break; for (let k = 0; k < 8; k++) { const ax = x + DIRS[k][0], ay = y + DIRS[k][1]; if (ax < 0 || ay < 0 || ax >= W || ay >= H) continue; const j = ay * W + ax; if (d[j] >= 0 || !T[j]) continue; if (!ok[j]) ok[j] = pass(ax, ay) ? 1 : -1; if (ok[j] < 0) continue; if (k > 3 && (T[j] === DOOR || T[i] === DOOR || (T[y * W + ax] !== FLO && T[ay * W + x] !== FLO))) continue; d[j] = n; q[e++] = j; } }
  return d;
}

/* ---- rooms ---- */
function carveRoom(M, D, r, style, id) {
  const set = (x, y) => { if (x > 0 && y > 0 && x < M.w - 1 && y < M.h - 1) { M.t[y * M.w + x] = FLO; M.rm[y * M.w + x] = id + 1; } };
  if (style === 'caves' && !r.plain) {
    /* a blob: an ellipse whose edge wanders */
    const cx = r.x + (r.w - 1) / 2, cy = r.y + (r.h - 1) / 2, ph = [D.real(0, TAU), D.real(0, TAU), D.real(0, TAU)];
    for (let y = r.y - 1; y <= r.y + r.h; y++) for (let x = r.x - 1; x <= r.x + r.w; x++) { const a = atan2(y - cy, x - cx), q = 1 + 0.16 * sin(a * 2 + ph[0]) + 0.13 * sin(a * 3 + ph[1]) + 0.1 * sin(a * 5 + ph[2]); if (hypot((x - cx) / (r.w / 2), (y - cy) / (r.h / 2)) < q) set(x, y); } return;
  }
  for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) set(x, y);
  if (r.plain) return; const un = (x, y) => { M.t[y * M.w + x] = WALL; M.rm[y * M.w + x] = 0; }, v = D.int(7);
  if (v === 0 && r.w > 5 && r.h > 5) { /* a corner missing */ const a = D.int(2), b = D.int(2), qw = 2 + D.int(2), qh = 2 + D.int(2); for (let y = 0; y < qh; y++) for (let x = 0; x < qw; x++) un(a ? r.x + r.w - 1 - x : r.x + x, b ? r.y + r.h - 1 - y : r.y + y); }
  else if (v === 1 && r.w > 4 && r.h > 4) { /* cut corners */ for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) un(a ? r.x + r.w - 1 : r.x, b ? r.y + r.h - 1 : r.y); }
  else if (v === 2 && r.w > 6 && r.h > 6) { /* pillars */ for (const px of [r.x + 2, r.x + r.w - 3]) for (const py of [r.y + 2, r.y + r.h - 3]) un(px, py); }
  else if (v === 3 && r.w > 7 && r.h > 6) { /* something in the middle to walk around */ for (let y = r.y + 2; y < r.y + r.h - 2; y++) for (let x = r.x + 3; x < r.x + r.w - 3; x++) un(x, y); }
  else if (style === 'halls' && r.w > 6 && r.h > 5) for (let x = r.x + 2; x < r.x + r.w - 1; x += 3) { un(x, r.y + 1); un(x, r.y + r.h - 2); }
}
/* the tile of a room that is nearest to (tx, ty) */
const nearIn = (M, id, r, tx, ty) => { let b = null, bd = 1e9; for (let y = r.y - 1; y <= r.y + r.h; y++) for (let x = r.x - 1; x <= r.x + r.w; x++) if (inMap(M, x, y) && M.rm[y * M.w + x] === id + 1) { const d = abs(x - tx) + abs(y - ty); if (d < bd) { bd = d; b = [x, y]; } } return b; };

function makeFloor(fl, seed) {
  for (let go = 0; go < 300; go++) { const M = tryFloor(fl, (seed + go * 7919) | 0, go); if (M) return M; }
  throw new Error('no floor ' + fl);
}
function tryFloor(fl, seed) {
  const F = themeOf(fl), D = new Dice(seed), deep = fl > 15, NX = fl < 2 ? 5 : fl < 11 ? 6 : 7, NY = fl < 6 ? NX : fl < 11 ? 7 : 7, W = NX * CELL + 2, H = NY * CELL + 2, M = blankMap('f' + fl, fl, W, H);
  M.look = F.look; M.tune = F.tune; M.seed = seed; const style = F.mk, caves = style === 'caves';
  /* ---- which cells there are, and where the city is ---- */
  const cells = []; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) cells.push({ i, j, id: j * NX + i, ln: [] });
  const at = (i, j) => (i < 0 || j < 0 || i >= NX || j >= NY ? null : cells[j * NX + i]), edge = cells.filter((c) => c.i === 0 || c.j === 0 || c.i === NX - 1 || c.j === NY - 1), start = D.pick(edge.filter((c) => c.j > 0));
  let far = null, fd = -1; for (const c of cells) if (c.i < NX - 1) { const d = min(cheb(c.i, c.j, start.i, start.j), cheb(c.i + 1, c.j, start.i, start.j)) + (c.j === 0 ? 0.6 : 0) + D.next() * 0.9; if (d > fd && (c.j === 0 || c.j === NY - 1 || c.i === 0 || c.i === NX - 2)) { fd = d; far = c; } }
  const twin = at(far.i + 1, far.j); if (far === start || twin === start) return null; far.boss = twin.boss = 1; twin.gone = 1;
  const nb = (c) => [at(c.i + 1, c.j), at(c.i - 1, c.j), at(c.i, c.j + 1), at(c.i, c.j - 1)].filter((o) => o && !o.boss);
  const link = (a, b) => { a.ln.push(b); b.ln.push(a); };
  /* a tree through everything, then some extra links, so there is always another way around */
  const inTree = new Set([start]), list = [start]; while (list.length) { const c = D.chance(0.65) ? list[list.length - 1] : D.pick(list), o = nb(c).filter((x) => !inTree.has(x)); if (!o.length) { list.splice(list.indexOf(c), 1); continue; } const n = D.pick(o); link(c, n); inTree.add(n); list.push(n); }
  const free = cells.filter((c) => !c.boss); if (inTree.size !== free.length) return null;
  for (const c of free) for (const o of nb(c)) if (o.id > c.id && !c.ln.includes(o) && D.chance(0.34)) link(c, o);
  const dist = (from) => { const m = new Map([[from, 0]]), q = [from]; for (const c of q) for (const o of c.ln) if (!m.has(o)) { m.set(o, m.get(c) + 1); q.push(o); } return m; }, dS = dist(start);
  /* the one way into the city */
  const doorTo = D.weigh([...nb(far), ...nb(twin)], (c) => dS.get(c) + 1); doorTo.gate = 1;
  /* ---- neighborhoods: four, as far apart as possible, and the quiet part around the start ---- */
  const seeds = [start], NB = D.shuffle(hoodBossesOf(fl).slice()); while (seeds.length < 5) { let b = null, bd = -1; for (const c of free) { if (seeds.includes(c)) continue; const d = min(...seeds.map((s) => dist(s).get(c))) + D.next() * 0.8; if (d > bd) { bd = d; b = c; } } seeds.push(b); }
  const ds = seeds.map(dist); for (const c of free) { let b = 0, bd = 1e9; ds.forEach((m, k) => { const d = m.get(c) + (k ? 0 : 1.4) + D.next() * 0.2; if (d < bd) { bd = d; b = k; } }); c.hood = b; }
  M.hoods = [{ n: D.pick(QUIET) }, ...NB.map((b) => ({ n: b.hood, boss: b.k }))]; const CB = cityBossOf(fl); M.hoods.push({ n: { 3: 'City Gates', 4: 'The Throne Room', 5: 'The Very Top' }[CB.r], boss: CB.k, city: 1 });
  /* a boss room for every neighborhood: far in, and large */
  const joined = (c0) => { const s = new Set([start]); for (const c of s) for (const o of nb(c)) if (o !== c0 && o.k !== 'lair') s.add(o); return s.size === free.filter((c) => c !== c0 && c.k !== 'lair').length; };
  for (let k = 1; k < 5; k++) { const mine = free.filter((c) => c.hood === k && !c.gate && c !== start && joined(c)); if (mine.length < 2) return null; const c = mine.sort((a, b) => dS.get(b) * 2 + (b.ln.length < 2 ? 2 : 0) - dS.get(a) * 2 - (a.ln.length < 2 ? 2 : 0))[0]; c.k = 'lair'; }
  /* nobody has to go through a boss's room to get anywhere: whatever lies behind one gets a way around */
  { const bare = free.filter((c) => c.k !== 'lair').length, side = () => { const s = new Set([start]); for (const c of s) for (const o of c.ln) if (o.k !== 'lair') s.add(o); return s; }; for (let s = side(); s.size < bare; s = side()) { const o = []; for (const c of s) for (const n of nb(c)) if (n.k !== 'lair' && !s.has(n)) o.push([c, n]); if (!o.length) return null; link(...D.pick(o)); } }
  const dN = dist(start);
  start.k = 'start';
  /* ---- what else there is ---- */
  const plainCells = () => free.filter((c) => !c.k), give = (k, f) => { const o = plainCells().filter((c) => !c.gate); if (!o.length) return null; const c = D.weigh(o, f || (() => 1)); c.k = k; return c; }, leaf = (c) => (c.ln.length < 2 ? 6 : c.ln.length < 3 ? 1.5 : 0.3);
  give('vault', leaf); if (fl > 1) give('arena', (c) => (c.ln.length > 1 ? 2 : 1)); give('cell', (c) => leaf(c) * (dS.get(c) > 2 ? 1 : 0.05)); give('shrine'); give('fount'); if (fl > 1 && D.chance(0.6)) give('sphinx'); if (D.chance(0.75)) give('den', leaf); if (D.chance(0.6)) give('store', leaf);
  if (F.look === 'crypt' || F.look === 'manor' || F.look === 'sands') give('yard'); if (D.chance(0.5)) give('camp');
  /* ---- rooms ---- */
  for (const c of cells) {
    if (c.gone) continue; let r; const X = c.i * CELL + 1, Y = c.j * CELL + 1;
    if (c.boss) r = { x: X + 2, y: Y + 1, w: CELL * 2 - 5, h: CELL - 3, plain: 1, k: 'city' }; else { const big = c.k === 'lair' || c.k === 'arena', w = big ? 10 : D.range(5, caves ? 10 : 9), h = big ? 9 : D.range(5, caves ? 9 : 8); r = { x: X + 1 + D.int(CELL - 1 - w), y: Y + 1 + D.int(CELL - 1 - h), w, h, k: c.k || '' }; if (['vault', 'cell', 'store', 'start'].includes(c.k)) { r.plain = 1; r.w = min(r.w, 7); r.h = min(r.h, 6); } if (c.k === 'lair' || c.k === 'arena') r.plain = !caves; }
    r.id = M.rooms.length; r.hood = c.boss ? 5 : c.hood; r.d = c.boss ? 99 : dN.get(c); c.r = r; M.rooms.push(r); if (twin === c || far === c) twin.r = r; carveRoom(M, D, r, style, r.id);
  }
  /* ---- ways between them ---- */
  const dig = (x, y) => { if (x > 0 && y > 0 && x < W - 1 && y < H - 1 && M.t[y * W + x] === WALL) M.t[y * W + x] = FLO; }, wide = (x, y) => { dig(x, y); if (caves) { dig(x + (D.chance(0.5) ? 1 : 0), y); dig(x, y + (D.chance(0.5) ? 1 : 0)); } };
  const doors = []; const join = (a, b, gate) => {
    const A = a.r, B = b.r, hor = a.j === b.j, mx = hor ? max(a.i, b.i) * CELL + 1 : 0, my = hor ? 0 : max(a.j, b.j) * CELL + 1;
    const pa = nearIn(M, A.id, A, hor ? mx : A.x + D.int(A.w), hor ? A.y + D.int(A.h) : my), pb = nearIn(M, B.id, B, hor ? mx : B.x + D.int(B.w), hor ? B.y + D.int(B.h) : my); if (!pa || !pb) return false;
    let [x, y] = pa; const path = []; const go = (tx, ty) => { while (x !== tx || y !== ty) { if (x !== tx) x += sign(tx - x); else y += sign(ty - y); path.push([x, y]); } };
    if (hor) { go(mx, y); go(mx, pb[1]); go(pb[0], pb[1]); } else { go(x, my); go(pb[0], my); go(pb[0], pb[1]); }
    let first = null, last = null; for (const [px, py] of path) { if (M.t[py * W + px] === WALL) { if (!first) first = [px, py]; last = [px, py]; wide(px, py); } }
    if (gate) { const g = gate === a ? first : last; if (!g) return false; doors.push([g[0], g[1], GATE]); return true; }
    if (!caves) { if (first && D.chance(0.6)) doors.push([...first, DOOR]); if (last && D.chance(0.6)) doors.push([...last, DOOR]); } return true;
  };
  const dn = new Set(); for (const c of free) for (const o of c.ln) { const k = min(c.id, o.id) + '-' + max(c.id, o.id); if (dn.has(k)) continue; dn.add(k); if (!join(c, o)) return null; }
  /* the gate: the way in is dug last, straight into the arena, and nothing else touches it */
  const cityCell = nb(far).includes(doorTo) ? far : twin, R = far.r, gx = { i: cityCell.i, j: cityCell.j, r: R }; let pre = M.t.slice(); if (!join(doorTo, gx, gx)) return null;
  const gd = doors.pop(); for (const [x, y, k] of doors) { const i = y * W + x; if (M.t[i] !== FLO || M.rm[i]) continue; const h = tileAt(M, x - 1, y) !== WALL && tileAt(M, x + 1, y) !== WALL && tileAt(M, x, y - 1) === WALL && tileAt(M, x, y + 1) === WALL, v = tileAt(M, x, y - 1) !== WALL && tileAt(M, x, y + 1) !== WALL && tileAt(M, x - 1, y) === WALL && tileAt(M, x + 1, y) === WALL; if (h || v) M.t[i] = k; }
  /* the arena must be shut: wall up everything around it but the gate */
  let hole = 0; for (let y = R.y - 1; y <= R.y + R.h; y++) for (let x = R.x - 1; x <= R.x + R.w; x++) { if (x >= R.x && x < R.x + R.w && y >= R.y && y < R.y + R.h) continue; const i = y * W + x; if (x === gd[0] && y === gd[1]) { M.t[i] = GATE; hole = 1; } else if (M.t[i] !== WALL) M.t[i] = WALL; } if (!hole) return null; M.gate = [gd[0], gd[1]];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = cells[min(NY - 1, floor(max(0, y - 1) / CELL)) * NX + min(NX - 1, floor(max(0, x - 1) / CELL))]; M.hd[y * W + x] = c.boss && x >= R.x - 1 && x <= R.x + R.w && y >= R.y - 1 && y <= R.y + R.h ? 6 : (c.boss ? doorTo.hood : c.hood) + 1; }
  /* ---- the start ---- */
  const S = start.r; M.start = nearIn(M, S.id, S, S.x + (S.w >> 1), S.y + (S.h >> 1)); if (!M.start) return null; const [sx, sy] = M.start;
  putThing(M, { k: 'up', x: sx, y: sy });
  const step = (x, y) => { if (!openTile(M, x, y)) return false; const g = GROUND[GKEY[M.g[y * W + x]]]; return !(g && (g.hurt || g.zap)); }; const need = () => { const d = flood(M, sx, sy, step); return d; };
  const mustReach = (d) => { for (const r of M.rooms) { if (r.k === 'city' || r.closed) continue; const p = nearIn(M, r.id, r, r.x + (r.w >> 1), r.y + (r.h >> 1)); if (!p || d[p[1] * W + p[0]] < 0) { const any = roomTiles(M, r).some(([x, y]) => d[y * W + x] >= 0); if (!any) return false; } } return tileReach(M, d, M.gate); };
  /* and the same with the bosses' rooms closed: nobody has to go through one */
  const L9 = M.rooms.filter((r) => r.k === 'lair'), inL = (x, y) => L9.some((r) => x >= r.x - 1 && x <= r.x + r.w && y >= r.y - 1 && y <= r.y + r.h), round9 = () => flood(M, sx, sy, (x, y) => step(x, y) && !inL(x, y)), around = (d) => tileReach(M, d, M.gate) && M.rooms.every((r) => r.k === 'city' || r.k === 'lair' || r.closed || roomTiles(M, r).some(([x, y]) => d[y * W + x] >= 0));
  if (!mustReach(need()) || !around(round9())) return null;
  /* every passage and every bit of floor that could be reached before the shelves and the lava came stays within reach: nobody gets locked in */
  let keep = null; const whole = (d) => !keep || keep.every((i) => d[i] >= 0 || !step(i % W, (i / W) | 0));
  furnish(M, D, { fl, F, cells: free, start, doorTo, caves, step, mark: () => { const d = need(); keep = []; for (let i = 0; i < d.length; i++) if (d[i] >= 0) keep.push(i); }, reach: () => { const d = need(); return mustReach(d) && whole(d) && around(round9()); } });
  /* a barrel or a chair that cuts something off goes away again */
  const LOOSE = ['prop', 'barrel', 'crate', 'vase', 'bookc', 'cauld', 'grave', 'coffin'], good = () => { const d = need(); return mustReach(d) && whole(d) && around(round9()); }; let ok9 = good();
  for (let i = 0; i < 5 && !ok9; i++) { const d = need(), e = round9(), cuts = (t, f, on) => { let a = 0, b = 0; for (const [p, q] of DIRS) { const x = t.x + p, y = t.y + q; if (!inMap(M, x, y) || !step(x, y) || !on(x, y)) continue; if (f[y * W + x] >= 0) a = 1; else b = 1; } return a && b; }, out = M.things.filter((t) => LOOSE.includes(t.k) && !t.story && (cuts(t, d, () => 1) || cuts(t, e, (x, y) => !inL(x, y)))); if (!out.length) break; for (const t of out) dropThing(M, t); ok9 = good(); }
  return ok9 ? M : null;
}
const roomTiles = (M, r) => { const o = []; for (let y = r.y - 1; y <= r.y + r.h; y++) for (let x = r.x - 1; x <= r.x + r.w; x++) if (inMap(M, x, y) && M.rm[y * M.w + x] === r.id + 1 && M.t[y * M.w + x] === FLO) o.push([x, y]); return o; };
const tileReach = (M, d, p) => DIRS.slice(0, 4).some(([a, b]) => inMap(M, p[0] + a, p[1] + b) && d[(p[1] + b) * M.w + p[0] + a] >= 0);
/* can something be put here without cutting the way? */
function mayBlock(M, x, y) { if (M.t[y * M.w + x] !== FLO || thingAt(M, x, y) || /* the mat in front of a door */ (thingAt(M, x, y - 1) || {}).k === 'port' || (M.g[y * M.w + x] && GROUND[GKEY[M.g[y * M.w + x]]].no)) return false; const ring = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], o = ring.map(([a, b]) => { if (!openTile(M, x + a, y + b)) return false; const g = GROUND[GKEY[M.g[(y + b) * M.w + x + a]]]; return !(g && (g.no || g.hurt || g.zap)); }); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = tileAt(M, x + a, y + b); if (k !== FLO && k !== WALL) return false; } let ch = 0; for (let i = 0; i < 8; i++) if (o[i] && !o[(i + 1) % 8]) ch++; return ch <= 1; }

const chestLuck = (D, fl) => { const q = D.next() + fl * 0.006; return q > 0.985 ? 4 : q > 0.93 ? 3 : q > 0.74 ? 2 : q > 0.42 ? 1 : 0; };
/* a hidden room: a small one dug into the rock, whose way in looks like a wall. It never opens into another room that is closed. Tries one place */
function hideRoom(M, D, fl) {
  const W = M.w, w = D.range(3, 4), h = 3, x = D.range(2, W - w - 3), y = D.range(3, M.h - h - 3); for (let b = y - 1; b <= y + h; b++) for (let a = x - 1; a <= x + w; a++) if (tileAt(M, a, b) !== WALL || thingAt(M, a, b)) return false;
  const sides = []; for (let a = x; a < x + w; a++) sides.push([a, y - 1, a, y - 2], [a, y + h, a, y + h + 1]); for (let b = y; b < y + h; b++) sides.push([x - 1, b, x - 2, b], [x + w, b, x + w + 1, b]);
  const e = D.shuffle(sides).find(([, , a, b]) => { const i = b * W + a, g = GROUND[GKEY[M.g[i]]]; return tileAt(M, a, b) === FLO && !thingAt(M, a, b) && M.hd[i] !== 6 && !(M.rm[i] && M.rooms[M.rm[i] - 1].closed) && !(g && (g.no || g.hurt || g.zap || g.burn)); }), id = M.rooms.length; if (!e || id > 250) return false;
  const r = { x, y, w, h, k: 'secret', id, hood: M.hd[e[3] * W + e[2]] - 1, d: 0, plain: 1, closed: 1 }, put = (k, o) => { const l = roomTiles(M, r).filter(([a, b]) => mayBlock(M, a, b)); if (l.length) { const p = D.pick(l); putThing(M, { k, x: p[0], y: p[1], ...o }); } }; M.rooms.push(r); for (let b = y; b < y + h; b++) for (let a = x; a < x + w; a++) { M.t[b * W + a] = FLO; M.rm[b * W + a] = id + 1; } M.t[e[1] * W + e[0]] = SECRET; M.secrets++; M.ver = (M.ver || 0) + 1;
  put('chest', { t: min(5, 1 + chestLuck(D, fl)) }); if (D.chance(0.5)) put('barrel'); if (D.chance(0.35)) put('fount'); else if (D.chance(0.5)) put('bookc'); return true;
}

/* ---- everything that stands in the rooms ---- */
function furnish(M, D, o) {
  const { fl, F, caves } = o, W = M.w, byWall = (r) => roomTiles(M, r).filter(([x, y]) => tileAt(M, x, y - 1) === WALL && mayBlock(M, x, y)), spot = (r, f) => { const l = roomTiles(M, r).filter(([x, y]) => mayBlock(M, x, y) && (!f || f(x, y))); return l.length ? D.pick(l) : null; }, room = (k) => M.rooms.filter((r) => r.k === k), mid = (r) => nearIn(M, r.id, r, r.x + (r.w >> 1), r.y + (r.h >> 1));
  const put = (k, p, more) => (p ? putThing(M, { k, x: p[0], y: p[1], ...more }) : null), chestTier = () => chestLuck(D, fl);
  /* doors to rooms one can go into are set into a wall that faces the player */
  const portSpots = (r) => { const l = []; for (let x = r.x; x < r.x + r.w; x++) for (let y = r.y - 1; y < r.y + r.h; y++) if (tileAt(M, x, y) === WALL && tileAt(M, x, y + 1) === FLO && M.rm[(y + 1) * W + x] === r.id + 1 && tileAt(M, x - 1, y) === WALL && tileAt(M, x + 1, y) === WALL && tileAt(M, x, y - 1) === WALL && !thingAt(M, x, y) && !thingAt(M, x - 1, y) && !thingAt(M, x + 1, y) && !thingAt(M, x, y + 1)) l.push([x, y]); return l; };
  const port = (r, to, more) => { const l = portSpots(r); if (!l.length) return null; return put('port', D.pick(l), { to, ...more }); };
  const usable = M.rooms.filter((r) => !['city', 'vault', 'cell', 'lair', 'store', 'den'].includes(r.k)), far = max(...M.rooms.filter((r) => r.k !== 'city').map((r) => r.d));
  /* the inn has a door near the start, one half way and one close to the city */
  const inns = [0.12, 0.5, 0.95].map((w) => w * far); M.inns = 0; for (const w of inns) { const l = usable.slice().sort((a, b) => abs(a.d - w) - abs(b.d - w)); for (const r of l) if (!r.port && port(r, 'inn' + fl, { nr: M.inns })) { r.port = 1; M.inns++; break; } }
  for (const g of hallsOn(fl)) { const l = D.shuffle(usable.filter((r) => !r.port && r.k !== 'start')); for (const r of l) if (port(r, 'g_' + g + fl, { g })) { r.port = 1; break; } }
  for (const c of Object.values(CLUB)) if (c.fl === ((fl - 1) % 15) + 1) { const l = D.shuffle(usable.filter((r) => !r.port && r.k !== 'start')); for (const r of l) { const p = port(r, 'c_' + c.k, { club: c.k }); if (p) { r.port = 1; const b = [[-1, 1], [1, 1]].map(([a, q]) => [p.x + a, p.y + q]).find(([x, y]) => mayBlock(M, x, y)); if (b) put('keeper', b, { role: 'bouncer', club: c.k }); break; } } }
  /* city: the stairs at the back, the boss in front of them */
  const C = M.rooms.find((r) => r.k === 'city'), gLeft = M.gate[0] < C.x + C.w / 2, sxx = gLeft ? C.x + C.w - 2 : C.x + 1; put('down', [sxx, C.y + (C.h >> 1)]); M.throne = [gLeft ? C.x + C.w - 6 : C.x + 5, C.y + (C.h >> 1)];
  for (const [a, b] of [[4, 2], [4, C.h - 3], [C.w - 5, 2], [C.w - 5, C.h - 3], [9, 2], [9, C.h - 3]]) put('column', [C.x + a, C.y + b]);
  /* special rooms */
  for (const r of room('vault')) { r.closed = 1; for (let i = 0, l = [[-2, 0], [0, 0], [2, 0]]; i < 3; i++) { const m = mid(r), x = m[0] + l[i][0], y = m[1]; if (tileAt(M, x, y) === FLO && !thingAt(M, x, y)) put('ped', [x, y], { nr: i }); } shut(M, r, LOCK, 1); }
  for (const r of room('store')) { r.closed = 1; shut(M, r, LOCK); for (let i = 0; i < 2; i++) put('chest', spot(r), { t: min(4, chestTier() + 1) }); for (let i = 0; i < 4; i++) put(D.pick(['barrel', 'crate']), spot(r)); }
  for (const r of room('cell')) { r.closed = 1; shut(M, r, LOCK, 2); put('cage', mid(r), { pal: F.friend }); }
  for (const r of room('arena')) put('bell', mid(r)); for (const r of room('shrine')) put('shrine', mid(r), { el: D.pick(['fire', 'ice', 'bolt', 'pois', 'dark', 'holy']) }); for (const r of room('fount')) put('fount', mid(r)); for (const r of room('sphinx')) put('sphinx', mid(r), { q: D.int(99) });
  for (const r of room('yard')) for (let i = 0; i < 5; i++) put(D.chance(0.5) ? 'grave' : 'coffin', spot(r)); for (const r of room('den')) put('chest', spot(r), { t: min(5, chestTier() + 1), lock: D.chance(0.5) ? 1 : 0 }); for (const r of room('camp')) { put('fire', mid(r)); put('cart', spot(r)); }
  /* secret rooms: a dead end whose way in looks like a wall, or a small room dug into the rock */
  M.secrets = 0; for (let i = 0; i < 900 && M.secrets < 2 + (fl > 5 ? 1 : 0); i++) hideRoom(M, D, fl); const sills = new Set(); for (let i = 0; i < M.t.length; i++) if (M.t[i] === SECRET) for (const [a, b] of DIRS) sills.add(i + b * W + a); for (const t of M.things) if (t.k === 'port') sills.add((t.y + 1) * W + t.x);
  /* ground: patches, taken back when they would cut the floor in two */ o.mark();
  for (const [k, n] of F.terr) { const G0 = GROUND[k], cnt = round(n * M.rooms.length * 0.13 * (0.8 + D.next() * 0.5)); for (let i = 0; i < cnt; i++) { const r = D.pick(M.rooms); if (['city', 'vault', 'cell', 'secret', 'start'].includes(r.k) || (r.k === 'lair' && G0.no)) continue; const old = [], tiles = roomTiles(M, r); if (!tiles.length) continue;
    if (k === 'shelf') { /* rows of shelves with gaps */ const hor = r.w > r.h; for (const [x, y] of tiles) { const a = hor ? x - r.x : y - r.y, b = hor ? y - r.y : x - r.x, L = hor ? r.h : r.w; if (a % 3 === 1 && b > 0 && b < L - 1 && !thingAt(M, x, y) && D.chance(0.92) && !sills.has(y * W + x)) old.push([x, y]); } }
    else { const [cx, cy] = D.pick(tiles), rad = D.real(1.2, k === 'deep' || k === 'lava' || k === 'quick' ? 2.4 : 3.6), rag = D.real(0.5, 1); for (const [x, y] of tiles) if (hypot(x - cx, y - cy) + D.next() * rag < rad && !M.g[y * W + x] && !thingAt(M, x, y) && !((G0.no || G0.hurt || G0.zap || G0.burn) && sills.has(y * W + x))) old.push([x, y]); }
    for (const [x, y] of old) M.g[y * W + x] = GID[k]; if (k === 'deep') for (const [x, y] of old) for (const [a, b] of DIRS) if (tileAt(M, x + a, y + b) === FLO && !M.g[(y + b) * W + x + a] && !thingAt(M, x + a, y + b)) M.g[(y + b) * W + x + a] = GID.water;
    if ((G0.no || G0.hurt || G0.zap) && !o.reach()) for (const [x, y] of old) M.g[y * W + x] = 0; } }
  /* carpets and paths in the big rooms */
  for (const r of M.rooms) if (r.k === 'city' && F.look !== 'fungus') for (let x = r.x + 1; x < r.x + r.w - 1; x++) for (let y = r.y + (r.h >> 1) - 1; y <= r.y + (r.h >> 1) + 1; y++) if (!thingAt(M, x, y)) M.g[y * W + x] = GID.carpet;
  /* chests, barrels, and what the theme likes to have around */
  const plainRooms = M.rooms.filter((r) => !['city', 'vault', 'cell', 'secret', 'start', 'store'].includes(r.k)), nC = round(plainRooms.length * 0.36) + 2; for (let i = 0; i < nC; i++) { const r = D.weigh(plainRooms, (q) => (q.chest ? 0.2 : 1) * (1 + q.d * 0.15)); const p = byWall(r).length && D.chance(0.7) ? D.pick(byWall(r)) : spot(r); if (put('chest', p, { t: chestTier(), lock: D.chance(0.14) ? 1 : 0, mim: D.chance(0.04 + fl * 0.006) ? 1 : 0 })) r.chest = 1; }
  for (const r of room('lair')) put('chest', spot(r), { t: min(5, 1 + chestTier()) });
  const junk = { library: 'crate', garden: 'vase', manor: 'vase', sands: 'vase', fungus: 'barrel' }[F.look] || 0; for (const r of plainRooms) { const n = D.int(4); for (let i = 0; i < n; i++) put(junk && D.chance(0.6) ? junk : D.pick(['barrel', 'crate']), D.chance(0.7) && byWall(r).length ? D.pick(byWall(r)) : spot(r)); }
  for (const r of M.rooms) if (r.k !== 'city') { const n = 1 + D.int(caves ? 5 : 4); for (let i = 0; i < n; i++) { const w = byWall(r), p = w.length && D.chance(0.6) ? D.pick(w) : spot(r, (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => tileAt(M, x + a, y + b) === WALL)); put('prop', p, { p: D.pick(F.dress) }); } }
  if (F.look === 'library') for (let i = 0; i < 6; i++) put('bookc', spot(D.pick(plainRooms))); else if (D.chance(0.7)) put('bookc', spot(D.pick(plainRooms))); for (let i = 0; i < 2; i++) if (D.chance(0.5)) put('cauld', spot(D.pick(plainRooms))); if (!room('camp').length || D.chance(0.3)) put('cart', spot(D.pick(plainRooms)));
  /* what the story of the floor needs */
  for (const s of STORY[((fl - 1) % 15) + 1].st) if (s.t === 'use') for (let i = 0; i < s.n + (s.what === 'coffin' ? 2 : 1); i++) { const l = plainRooms.filter((r) => !r.story), r = D.pick(l.length ? l : plainRooms); r.story = 1; put(s.what, spot(r), { story: 1 }); }
  /* light on the walls */
  for (const r of M.rooms) { const l = []; for (let x = r.x; x < r.x + r.w; x++) for (let y = r.y - 1; y < r.y + r.h; y++) if (tileAt(M, x, y) === WALL && tileAt(M, x, y + 1) === FLO && !thingAt(M, x, y)) l.push([x, y]); D.shuffle(l); const n = r.k === 'city' ? 6 : r.k === 'lair' ? 3 : 1 + D.int(2); for (let i = 0, c = 0; i < l.length && c < n; i++) { if (M.things.some((t) => t.k === 'torch' && cheb(t.x, t.y, l[i][0], l[i][1]) < 3)) continue; put('torch', l[i]); c++; } }
  /* traps, hidden */
  const kinds = Object.keys(TRAPS).filter((k) => TRAPS[k].f <= fl), nT = round(5 + M.rooms.length * 0.3 + fl * 0.5); for (let i = 0; i < nT; i++) { const x = D.range(1, W - 2), y = D.range(1, M.h - 2), k = y * W + x; if (M.t[k] !== FLO || M.hd[k] === 6 || M.g[k] || !mayBlock(M, x, y) || cheb(x, y, M.start[0], M.start[1]) < 6) { i -= 0.8; continue; } put('trap', [x, y], { tr: D.pick(kinds), hid: 1 }); }
}
/* closes every way into a room. gold: the vault, 2: a cell */
function shut(M, r, kind, lv) { for (let y = r.y - 1; y <= r.y + r.h; y++) for (let x = r.x - 1; x <= r.x + r.w; x++) { if (M.rm[y * M.w + x] === r.id + 1) continue; const k = tileAt(M, x, y); if (k === FLO || k === DOOR) { M.t[y * M.w + x] = kind; M.locks = M.locks || {}; M.locks[y * M.w + x] = lv || 0; const t = thingAt(M, x, y); if (t) dropThing(M, t); } } }
