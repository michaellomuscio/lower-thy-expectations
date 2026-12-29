/* ===== one's own home: tables that can be made better, the rooms behind the north wall, and what one can do in them ===== */
/* how good a table is, 0 to 5, and whether one has it */
const tabLv = (G, k) => min(5, (G.home.tl || {})[k] || 0), hasTab = (G, k) => G.home.furn.some((f) => f.k === k), ownTab = (G, k) => hasTab(G, k) || hasGood(G, 'h_' + k) > 0 || ((G.store || {}).goods || {})['h_' + k] > 0;
const roomLv = (G, r) => min(3, (G.home.rooms || {})[r] || 0);
function buyTable(G, k) { const T = TABLE[k]; if (!T || !T.v || ownTab(G, k) || !canPay(G, { coins: T.v })) return false; pay(G, { coins: T.v }); addGood(G, 'h_' + k, 1, 1); return true; }
function upTable(G, k) { const l = tabLv(G, k); if (l > 4 || !hasTab(G, k)) return false; const c = tabCost(k, l); if (!canPay(G, c)) return false; pay(G, c); (G.home.tl = G.home.tl || {})[k] = l + 1; count(G, 'tabup'); reach(G, 'tabtop', l + 1); practise(G, 'smith', 10 + 10 * l); changed(G); reach(G, 'strength', strength(G)); refreshHome(G); return true; }
/* a better table is worth as many levels of skill */
const craftSkill = (G, st) => (G.hero.sk[TABLE[TABLEOF[st]].sk] || { l: 0 }).l + tabLv(G, TABLEOF[st]);
const recipeOpen = (r, G, st) => (r[4] || 0) <= tabLv(G, TABLEOF[st]) && (r[3] || 0) <= craftSkill(G, st);
/* what it takes this time: things that last forever become dearer with every one made */
const recipeNeed = (G, r, n = 1) => { const o = {}; for (const k in r[2]) o[k] = k === 'coins' ? round(r[2][k] * pow(1 + (r[5] || 0), ((G.home.cnt || {})[r[0]] || 0)) / 50) * 50 * n : r[2][k] * n; return o; };
const extraOdds = (G, st, r) => (r[5] ? 0 : min(0.8, (G.hero.sk[TABLE[TABLEOF[st]].sk] || { l: 0 }).l * 0.02 + tabLv(G, TABLEOF[st]) * 0.06));
const CRAFTED = { brew: 'brews', cook: 'cooks', desk: 'writes', sap: 'bangs', eng: 'tinkers' };
function brewUp(G, st, i, n = 1) {
  const r = RECIPE[st][i], sk = TABLE[TABLEOF[st]].sk, g = GOOD[r[0]]; if (r[5]) n = 1; const need = recipeNeed(G, r, n); if (!recipeOpen(r, G, st) || !canPay(G, need)) return 0; pay(G, need); const m = r[1] * n + (G.dice.chance(extraOdds(G, st, r)) ? 1 : 0);
  addGood(G, r[0], m, 1); if (r[5]) { const c = (G.home.cnt = G.home.cnt || {}); c[r[0]] = (c[r[0]] || 0) + 1; } count(G, CRAFTED[st], n); if (g.t > 4 || g.rare) count(G, 'finest', n); jobTick(G, 'brew', st, n); practise(G, sk, (4 + (r[3] || 0) * 1.5 + (r[4] || 0) * 3) * n); return m;
}

/* ---- the workbench ---- */
const upMax = (G, it) => UPMAX[it.t] + BENCHUP[tabLv(G, 'bench')];
const madeTier = (G, q) => { const sk = G.hero.sk.smith ? G.hero.sk.smith.l : 0, U = MAKEUP[q], up = floor(U) + (G.dice.chance(U % 1) ? 1 : 0) - 0.01; return clamp(rollTier(G, max(0.99, up), luckOf(G)) + (G.dice.chance(sk * 0.03) ? 1 : 0), MAKEMIN[q], 5); };
function makeNew(G, k, q) {
  const l = G.hero.l, lv = tabLv(G, 'bench'); q = min(lv, q === undefined ? lv : q); const c = makeCost(BASE[k], l, q); if (!canPay(G, c)) return null; pay(G, c);
  const it = newGear(G, { k, l, t: madeTier(G, q) }); takeGear(G, it); count(G, 'made'); practise(G, 'smith', 12 + 6 * q); return it;
}
/* a masterwork: each of them once */
const masterOpen = (G) => tabLv(G, 'bench') > 4;
function makeMaster(G, k) { const U = UNIQ[k]; if (!U || !U.mw || G.uq[k] || !masterOpen(G) || !canPay(G, U.mw)) return null; pay(G, U.mw); const it = newGear(G, { un: k, l: G.hero.l, t: 5 }); takeGear(G, it); count(G, 'master'); practise(G, 'smith', 200); return it; }

/* ---- the enchanting table: cheaper with every level, and more and more it can do ---- */
const enchOff = (G, c, half) => { const f = (1 - 0.08 * tabLv(G, 'enchant')) * (half && tabLv(G, 'enchant') > 4 ? 0.5 : 1), o = {}; for (const k in c) o[k] = max(1, k === 'coins' ? round(c[k] * f) : ceil(c[k] * f)); return o; };
const liftNow = (G, it) => enchOff(G, liftCost(it), 1), rerollNow = (G, it) => enchOff(G, rerollCost(it)), levelNow = (G, it) => enchOff(G, levelCost(it, G.hero.l)), liftTo = (G) => LIFTTO[tabLv(G, 'enchant')];
const newMagic = (G, it) => { const S = affixSlot(BASE[it.k]), a = G.dice.weigh(AFFIX.filter((q) => q[4].includes(S) && !it.m[q[0]]), (x) => x[5]); if (a) it.m[a[0]] = max(1, round(a[3] * G.dice.real(0.85, 1.2) * (a[6] ? rise(it.l) : 0.85 + 0.007 * it.l) * (1 + 0.1 * it.t))); return a; };
/* free: a letter of recommendation. It goes as far as platinum, and named pieces listen to it, too */
function liftTier(G, it, free) { if (free ? it.t > 3 : it.t >= liftTo(G) || it.un) return false; if (!free) { const c = liftNow(G, it); if (!canPay(G, c)) return false; pay(G, c); } it.t++; newMagic(G, it); changed(G); practise(G, 'arc', 6); if (it.t === 5) count(G, 'gear5'); reach(G, 'strength', strength(G)); return true; }
/* new numbers for a piece, without putting them on it */
function shuffled(G, it) { const n = makeGear(G.dice, { k: it.k, l: it.l, t: it.un ? 4 : it.t, e: it.e }), q = Object.keys(it.m).length; return it.un ? Object.fromEntries(Object.entries(n.m).slice(0, max(1, q))) : (() => { const m = n.m; while (Object.keys(m).length < q) { const o = { k: it.k, l: it.l, t: it.t, m }; if (!newMagic(G, o)) break; } return m; })(); }
function reroll(G, it, freeOf) { if (it.un && !Object.keys(it.m).length) return false; if (!freeOf) { const c = rerollNow(G, it); if (!canPay(G, c)) return false; pay(G, c); } it.m = shuffled(G, it); changed(G); return true; }
/* from silver on one sees the new numbers first */
function rerollLook(G, it) { if (it.un && !Object.keys(it.m).length) return null; const c = rerollNow(G, it); if (!canPay(G, c)) return null; pay(G, c); practise(G, 'arc', 3); return shuffled(G, it); }
function levelGear(G, it, freeOf) { const l = G.hero.l; if (it.l >= l) return false; if (!freeOf) { const c = levelNow(G, it); if (!canPay(G, c)) return false; pay(G, c); } const f = rise(l) / rise(it.l); for (const k in it.m) if (AFX[k] && AFX[k].g) it.m[k] = max(it.m[k], round(it.m[k] * f)); it.l = l; changed(G); return true; }
const ELS = ['fire', 'ice', 'bolt', 'pois', 'dark', 'holy', 'arc'];
const elCost = (G, it) => enchOff(G, { coins: round((60 + 12 * it.l) * TIERPRICE[it.t] * 0.45), m_dust: 6 + 3 * it.t, m_gem: 1 + floor(it.t / 2) });
function changeEl(G, it, el) { if (tabLv(G, 'enchant') < 1 || BASE[it.k].slot !== 'main' || elOfGear(it) === el) return false; const c = elCost(G, it); if (!canPay(G, c)) return false; pay(G, c); it.fe = el; changed(G); practise(G, 'arc', 8); return true; }
const magicCost = (G, it) => enchOff(G, { coins: round((60 + 14 * it.l) * TIERPRICE[it.t] * 0.9), m_dust: 15 + 6 * it.t, m_gem: 4 + 2 * it.t, m_core: 2 + it.t });
function addMagic(G, it) { if (tabLv(G, 'enchant') < 3 || it.xm) return false; const c = magicCost(G, it); if (!canPay(G, c)) return false; if (!newMagic(G, it)) return false; pay(G, c); it.xm = 1; changed(G); practise(G, 'arc', 20); reach(G, 'strength', strength(G)); return true; }
const awakeMax = (G) => max(0, tabLv(G, 'enchant') - 3), awakeCost = (G, it) => { const n = 1 + (it.aw || 0); return enchOff(G, { coins: round((80 + 16 * it.l) * TIERPRICE[it.t] * n), m_dust: 60 * n, m_gem: 12 * n, m_core: 6 * n, i_star: n }); };
function awaken(G, it) { if ((it.aw || 0) >= awakeMax(G)) return false; const c = awakeCost(G, it); if (!canPay(G, c)) return false; pay(G, c); it.aw = (it.aw || 0) + 1; count(G, 'awoken'); changed(G); practise(G, 'arc', 40); reach(G, 'strength', strength(G)); return true; }

/* ---- the writing desk: hours of study ---- */
const studyOpen = (G) => tabLv(G, 'desk') > 1, studyCost = (G, k) => ({ coins: round((150 + 22 * G.hero.l + 90 * (G.hero.ab[k] || { l: 1 }).l) / 10) * 10, m_cloth: 2, i_ink: 1 });
function study(G, k) { const a = G.hero.ab[k]; if (!studyOpen(G) || !a || a.gear || a.l >= ABILMAX) return false; const c = studyCost(G, k); if (!canPay(G, c)) return false; pay(G, c); count(G, 'studies'); drillUp(G, k, 14); practise(G, 'arc', 6); changed(G); return true; }

/* ---- the engineer's table: parts that stay in their place whatever one wears there ---- */
const partsFor = (slot) => Object.keys(PART).filter((k) => PART[k].at.includes(slot)), partMax = (G) => (hasTab(G, 'engin') ? min(6, tabLv(G, 'engin') + 1) : 0);
const partMods = (p) => Object.fromEntries(Object.entries(PART[p.k].v).map(([m, v]) => [m, v[p.l - 1]]));
/* what the next step costs, or what another kind of part costs */
function partNow(G, slot, k) { const p = (G.hero.rig || {})[slot]; if (!p) return { l: 1, c: partCost(0) }; if (p.k === k) return p.l < partMax(G) ? { l: p.l + 1, c: partCost(p.l) } : null; return { l: p.l, c: partCost(p.l - 1, 1), swap: 1 }; }
function fitPart(G, slot, k) { if (!PART[k] || !PART[k].at.includes(slot) || !partMax(G)) return false; const n = partNow(G, slot, k); if (!n || !canPay(G, n.c)) return false; pay(G, n.c); (G.hero.rig = G.hero.rig || {})[slot] = { k, l: n.l }; count(G, 'parts'); practise(G, 'smith', 10 + 8 * n.l); changed(G); reach(G, 'strength', strength(G)); return true; }

/* ---- rooms ---- */
function buyRoom(G, r) { const l = roomLv(G, r); if (l > 2) return false; const c = ROOM[r].cost[l]; if (!canPay(G, c)) return false; pay(G, c); (G.home.rooms = G.home.rooms || {})[r] = l + 1; if (r === 'kit') fillIce(G); if (r === 'gym') G.home.ses = (G.home.ses || 0) + LESSONS[l + 1]; reach(G, 'rooms', ROOMS.filter((q) => roomLv(G, q)).length); count(G, 'roomup'); changed(G); reach(G, 'strength', strength(G)); refreshHome(G); return true; }
/* once for every new floor: the icebox fills, the coach has time again */
function homeFloor(G) { if (roomLv(G, 'kit')) fillIce(G); if (roomLv(G, 'gym')) G.home.ses = min(LESSONS[roomLv(G, 'gym')] * 3, (G.home.ses || 0) + LESSONS[roomLv(G, 'gym')]); G.home.loo = 0; }
function fillIce(G) { const l = roomLv(G, 'kit'), I = (G.home.ice = G.home.ice || {}), have = Object.values(I).reduce((a, b) => a + b, 0), n = min(ICEN[l], ICEN[l] * 3 - have), d = min(15, G.deep || 1), from = l > 2 ? max(1, d - 4) : l > 1 ? max(1, d - 7) : 1; for (let i = 0; i < n; i++) { const k = i % 4 === 3 ? G.dice.pick(['i_herb', 'i_blue']) : G.dice.pick(INGR[G.dice.range(from, d)]); I[k] = (I[k] || 0) + 1; } }
function takeIce(G) { const I = G.home.ice || {}, L = Object.entries(I).map(([g, n]) => ({ g, n })); for (const f of L) addGood(G, f.g, f.n, 1); G.home.ice = {}; return L; }
const LONGER = [0, 900, 1200, 1600];
function takeShower(G, x, y) { const l = roomLv(G, 'bath'), h = G.hero; if (!l) return false; for (const a of G.act) if (a.side === 0) washAll(G, a); give(G, h, 'clean', LONGER[l], h, l); freshAllies(G); count(G, 'showers'); say(G, { k: 'shower', id: h.id, x: x === undefined ? h.x : x, y: y === undefined ? h.y : y, l }); return true; }
function warmUp(G, x, y) { const l = roomLv(G, 'gym'), h = G.hero; if (!l) return false; give(G, h, 'warm', LONGER[l], h, l); freshAllies(G); count(G, 'workouts'); say(G, { k: 'workout', id: h.id, x: x === undefined ? h.x + 1 : x, y: y === undefined ? h.y : y, l }); return true; }
/* one lesson is a whole level of a skill. Two of them, with the best coach, are a point of an attribute */
function trainSkill(G, sk) { const o = (G.hero.sk[sk] = G.hero.sk[sk] || { l: 0, x: 0 }); if (!SKILL[sk] || !roomLv(G, 'gym') || (G.home.ses || 0) < 1 || o.l >= SKILLMAX) return false; G.home.ses--; o.l++; o.x = min(o.x, practice(o.l) - 1); count(G, 'lessons'); skillUp(G, sk); return true; }
function trainAttr(G, k) { if (!ATTR[k] || roomLv(G, 'gym') < 3 || (G.home.ses || 0) < 2) return false; G.home.ses -= 2; G.hero.attr[k]++; count(G, 'lessons', 2); changed(G); reach(G, 'strength', strength(G)); return true; }
/* sitting down for a meal: it is better, it lasts, and everybody eats along */
const DINEM = [0, 1.5, 1.75, 2], DINEN = [0, 2, 2.5, 3], canDine = (k) => !!(GOOD[k].use && GOOD[k].use.eat);
/* what a meal is worth at the dinner table */
const dineMods = (G, k) => { const o = {}, m = GOOD[k].use.m, l = roomLv(G, 'kit'); for (const q in m) { const v = m[q] * DINEM[l]; o[q] = COUNTED.has(q) || m[q] < 0 || !l ? m[q] : abs(v) < 5 ? round(v * 10) / 10 : round(v); } return o; };
function dine(G, k) { const l = roomLv(G, 'kit'), g = GOOD[k], h = G.hero; if (!l || !canDine(k) || !hasGood(G, k)) return false; const u = g.use, m = dineMods(G, k); addGood(G, k, -1); h.hp = h.mhp; h.meal = { k, n: round(u.eat * DINEN[l] * (1 + (heroStat(G).m.food || 0) / 100)), m, all: l }; count(G, 'eats'); count(G, 'dines'); practise(G, 'cook', 6); for (const p of petsOut(G)) bondUp(G, p, 2); changed(G); for (const a of G.act) if (a.side === 0) a.hp = a.mhp; say(G, { k: 'dine', id: h.id, g: k }); return true; }
/* everything one does before leaving the house */
function routine(G) { sleep(G); if (roomLv(G, 'bath')) takeShower(G); if (roomLv(G, 'gym')) warmUp(G); }
/* once for every new floor there is something behind the toilet */
function searchLoo(G) { if (G.home.loo) return null; G.home.loo = 1; const q = G.dice.next(); if (q < 0.4) { const n = max(5, round(purse(G) * G.dice.real(0.5, 1.5))); G.coins += n; count(G, 'coins', n); return { c: n }; } const g = q < 0.7 ? G.dice.pick(['b_marble', 'b_oldegg', 'p_pond', 'f_pickle']) : randGood(G, 'potion', 0, 1); addGood(G, g, 1, 1); return { g, n: 1 }; }

/* ---- the plan of the house. The main room lies in the south, with a door to the north from the first day on ---- */
const HOMEY = 16;
/* can one get from the way out to the door in the north wall? more: tiles that would be taken as well, skip: a piece that would be gone */
function homeWay(G, dx, more, skip) {
  const [w, h] = ROOMSIZE[G.home.size], v = new Uint8Array(w * h), q = [dx], take = (a, b) => { if (a >= 0 && b >= 0 && a < w && b < h) v[b * w + a] = 1; }; for (const f of G.home.furn) if (f !== skip && !FURN[f.k].flat) for (const [a, b] of furnTiles(f)) take(a, b); for (const [a, b] of more || []) take(a, b); if (v[dx]) return false; v[dx] = 1;
  for (let i = 0; i < q.length; i++) { const x = q[i] % w, y = (q[i] / w) | 0; if (x === w >> 1 && y === h - 1) return true; for (const [a, b] of DIRS) { const p = x + a, r = y + b; if (p >= 0 && r >= 0 && p < w && r < h && !v[r * w + p]) { v[r * w + p] = 1; q.push(r * w + p); } } } return false;
}
/* where the door in the north wall is: wherever nothing stands in front of it and one can get there */
function pickDoor(G) {
  const H = G.home, [w, h] = ROOMSIZE[H.size], way = (dx) => homeWay(G, dx);
  for (const x of [2, 1, 3, 4, 5, 0]) if (way(x)) return x;
  /* everything is full. What stands in the way goes back into the bag, what cannot moves over */
  H.dx = 2; for (const f of H.furn.slice().reverse()) { if (way(2)) break; if (FURN[f.k].flat) continue; if (!FURN[f.k].free) { H.furn.splice(H.furn.indexOf(f), 1); addGood(G, 'h_' + f.k, 1, 1); } }
  for (const f of H.furn) if (!way(2) && furnTiles(f).some(([a, b]) => a === 2 && b === 0)) search: for (let y = 0; y < h; y++) for (let x = w - 1; x >= 0; x--) if (x !== 2 && furnFits(G, f.k, x, y, f)) { f.x = x; f.y = y; break search; }
  return 2;
}
/* the things that belong to a room and cannot be moved: [what, x, y in the room, how wide] */
const FIXED = {
  bath: [['shower', 0, 0], ['sink', 2, 0], ['loo', 4, 0]], kit: [['icebox', 0, 0], ['range', 1, 0, 2], ['counter', 3, 0], ['shelf', 5, 0], ['diner', 3, 2, 2]], gym: [['rack', 0, 0], ['heavy', 1, 1], ['coach', 4, 0], ['dummy', 6, 1]],
};
const ROOMAT = { bath: [-7, 10], kit: [3, 10], gym: [-3, 3] }, ROOMDOOR = { bath: [-2, 12], kit: [2, 12], gym: [0, 8] }, ROOMSIGN = { bath: [-1, 12], kit: [1, 12], gym: [0, 9] };
function homeMap(G) {
  const H = G.home; if (H.dx === undefined) H.dx = pickDoor(G); const [w, h] = ROOMSIZE[H.size], dx = H.dx, ox = max(2, 9 - dx), oy = HOMEY, X = ox + dx, M = blankMap('home', 0, max(X + 8, ox + w - 1) + 3, oy + h + 2), D = new Dice(seedOf('home') ^ G.seed), put = (k, x, y, o) => putThing(M, { k, x, y, ...o });
  M.lit = 1; M.kind = 'home'; M.look = 'home'; M.tune = 'home'; M.at = [ox, oy]; M.dx = X;
  const lay = (k, x0, y0, w0, h0, g) => { M.rooms.push({ x: x0, y: y0, w: w0, h: h0, k, id: M.rooms.length, hood: 0, d: 0 }); for (let y = y0; y < y0 + h0; y++) for (let x = x0; x < x0 + w0; x++) { const i = y * M.w + x; M.t[i] = FLO; M.rm[i] = M.rooms.length; if (g) M.g[i] = GID[g]; } }, tile = (x, y, t) => { M.t[y * M.w + x] = t; };
  lay('home', ox, oy, w, h); const ex = ox + (w >> 1); tile(ex, oy + h, FLO); put('exit', ex, oy + h, { to: '' }); M.start = [ex, oy + h - 1];
  /* the landing: a door, two steps, and three offers */
  lay('hall', X - 1, 9, 3, 5); tile(X, 14, FLO); tile(X, 15, DOOR); for (let y = 10; y < 15; y++) M.g[y * M.w + X] = GID.carpet;
  for (const x of [1, w - 2]) put('torch', ox + x + (x === dx ? (x > 1 ? -1 : 1) : 0), oy - 1);
  for (const r of ROOMS) {
    const l = roomLv(G, r), [sx, sy] = ROOMSIGN[r]; if (!l) { put('sale', X + sx, sy, { r }); continue; } const [ax, ay] = ROOMAT[r], R = ROOM[r], x0 = X + ax, [px, py] = ROOMDOOR[r]; lay(r, x0, ay, R.w, R.h, { bath: 'tiles', kit: 'checker', gym: 'boards' }[r]); tile(X + px, py, DOOR);
    if (r === 'gym') for (let y = 2; y < 4; y++) for (let x = 2; x < 6; x++) M.g[(ay + y) * M.w + x0 + x] = GID.mat; for (const [f, x, y, n] of FIXED[r]) { put('fix', x0 + x, ay + y, { f, l }); for (let i = 1; i < (n || 1); i++) put('part', x0 + x + i, ay + y, { f: 'fix', px: x0 + x, py: ay + y }); } for (const x of [1, R.w - 2]) put('torch', x0 + x, ay - 1);
  }
  if (roomLv(G, 'gym')) { put('prop', X - 1, 9, { p: 'candle' }); put('prop', X + 1, 9, { p: 'candle' }); } else { put('torch', X - 1, 8); put('torch', X + 1, 8); }
  for (const f of H.furn) { const F = FURN[f.k], o = { f: f.k }; if (f.r) o.r = f.r; if (TABLE[f.k] && tabLv(G, f.k)) o.l = tabLv(G, f.k); put(F.flat ? 'flat' : 'furn', ox + f.x, oy + f.y, o); if (!F.flat) for (const [a, b] of furnTiles(f).slice(1)) put('part', ox + a, oy + b, { f: f.k, px: ox + f.x, py: oy + f.y }); }
  for (const p of G.pets) if (p.u !== G.pet && p.u !== G.pet2) { const q = homeSpot(G, M, D); if (q) put('keeper', q[0], q[1], { role: 'pet', u: p.u }); } for (const k in G.pals) if (!G.party.includes(k)) { const q = homeSpot(G, M, D); if (q) put('keeper', q[0], q[1], { role: 'friend', pal: k }); } return M;
}
/* where somebody may stand about at home without being in the way */
const homeSpot = (G, M, D) => { const R = M.rooms.filter((r) => r.k !== 'hall'); for (let i = 0; i < 80; i++) { const r = i % 3 ? R[0] : D.pick(R), x = r.x + D.int(r.w), y = r.y + D.int(r.h); if (mayBlock(M, x, y) && !(x === M.start[0] && abs(y - M.start[1]) < 2) && !(x === M.dx && abs(y - HOMEY) < 2)) return [x, y]; } return null; };
/* a home from an earlier version of the game: the plan is new, and whoever stands in it keeps their place */
function moveIn(G) { const H = G.home; H.tl = H.tl || {}; H.rooms = H.rooms || {}; if (H.dx === undefined) H.dx = pickDoor(G); if (G.M && G.M.k === 'home' && !G.M.at) { const M = homeMap(G), [a, b] = [M.at[0] - 2, M.at[1] - 3]; G.M = M; for (const q of G.act) { q.x += a; q.y += b; } for (const q of G.act) if (!openTile(M, q.x, q.y)) { const p = nearFree(G, clamp(q.x, 1, M.w - 2), clamp(q.y, 1, M.h - 2), 9) || M.start; q.x = p[0]; q.y = p[1]; } } }
