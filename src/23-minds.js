/* ===== what everybody but the hero does with a turn. Each answer is the time it took ===== */
/* steps from every tile to the hero, kept as long as the hero stays put */
const heroField = (G) => { const h = G.hero, M = G.M, k = h.x + ',' + h.y + ',' + M.k + ',' + (M.ver || 0); if (!G._hf || G._hfk !== k) { G._hf = flood(M, h.x, h.y, (x, y) => openTile(M, x, y), 46); G._hfk = k; } return G._hf; };
/* is it bad to step there? */
const badTile = (G, a, x, y) => { for (const z of G.zones) if (z.x === x && z.y === y && !((ZONE[z.k].foe || z.s === 0) && sideOf(a) === z.s) && !(ZONE[z.k].h && sideOf(a) === z.s) && (ZONE[z.k].d || ZONE[z.k].st) && !ZONE[z.k].hide) { if (z.k === 'fire' && (modsOf(G, a).r_fire || 0) >= 80) continue; return true; } for (const t of G.tele) if (a.side === 0 && t.s !== 0 && t.tiles.some(([p, q]) => p === x && q === y)) return true; const g = GROUND[GKEY[G.M.g[y * G.M.w + x]]]; if (g && g.hurt && !flies(a) && (modsOf(G, a).r_fire || 0) < 50) return true; const t = thingAt(G.M, x, y); return !!(a.side === 0 && t && t.k === 'trap' && !t.done && !t.hid); };
/* one step down a field of distances. up: away instead */
function stepBy(G, a, f, up) {
  const W = G.M.w; let b = null, bs = 1e9; const cur = f[a.y * W + a.x]; for (let k = 0; k < 8; k++) { const x = a.x + DIRS[k][0], y = a.y + DIRS[k][1]; if (!inMap(G.M, x, y)) continue; const d = f[y * W + x]; if (d < 0 || !canStep(G, a, x, y) || actorAt(G, x, y)) continue; let s = (up ? -d : d) * 10 + (k > 3 ? 1.5 : 0); if (!up && cur >= 0 && d > cur) continue; if (up && d < cur) continue; if (badTile(G, a, x, y)) s += 34; s += G.dice.next(); if (s < bs) { bs = s; b = [x, y]; } } if (!b || (badTile(G, a, b[0], b[1]) && !badTile(G, a, a.x, a.y) && !up && G.dice.chance(0.7))) return 0; moveTo(G, a, b[0], b[1]); return pace(G, a);
}
/* toward somebody, around whatever is in the way */
function approach(G, a, b) {
  if (blocked(a, 'move') || a.ai === 'still') return 0; const M = G.M;
  if (a.tr && (a.tr.includes('phase') || a.tr.includes('fly')) && a.side === 1) { let best = null, bd = 1e9; for (let k = 0; k < 8; k++) { const x = a.x + DIRS[k][0], y = a.y + DIRS[k][1]; if (!canStep(G, a, x, y) || actorAt(G, x, y)) continue; const d = hypot(x - b.x, y - b.y) + (badTile(G, a, x, y) ? 3 : 0); if (d < bd) { bd = d; best = [x, y]; } } if (best && (a.tr.includes('phase') || bd < hypot(a.x - b.x, a.y - b.y))) { moveTo(G, a, best[0], best[1]); return pace(G, a); } }
  const f = b === G.hero ? heroField(G) : flood(M, b.x, b.y, (x, y) => openTile(M, x, y), 16); let c = stepBy(G, a, f); if (!c) { /* stuck behind a friend: shuffle sideways */ const o = DIRS.map(([p, q]) => [a.x + p, a.y + q]).filter(([x, y]) => canStep(G, a, x, y) && !actorAt(G, x, y) && !badTile(G, a, x, y) && cheb(x, y, b.x, b.y) <= cheb(a.x, a.y, b.x, b.y)); if (o.length && G.dice.chance(0.5)) { const p = G.dice.pick(o); moveTo(G, a, p[0], p[1]); c = pace(G, a); } } return c;
}
function backOff(G, a, b) { if (blocked(a, 'move') || a.ai === 'still') return 0; let best = null, bd = cheb(a.x, a.y, b.x, b.y) + 0.5; for (let k = 0; k < 8; k++) { const x = a.x + DIRS[k][0], y = a.y + DIRS[k][1]; if (!canStep(G, a, x, y) || actorAt(G, x, y) || badTile(G, a, x, y)) continue; const d = hypot(x - b.x, y - b.y); if (d > bd) { bd = d; best = [x, y]; } } if (!best) return 0; moveTo(G, a, best[0], best[1]); return pace(G, a); }
const stroll = (G, a) => { const o = DIRS.map(([p, q]) => [a.x + p, a.y + q]).filter(([x, y]) => canStep(G, a, x, y) && !actorAt(G, x, y) && !badTile(G, a, x, y)); if (!o.length) return 0; const p = G.dice.pick(o); moveTo(G, a, p[0], p[1]); return pace(G, a); };

/* a boss at home waits for the hero in person: friends, pets and copies that run ahead neither wake it nor start with it */
const steppedIn = (G, a) => G.hero.hp > 0 && cheb(G.hero.x, G.hero.y, a.hx, a.hy) <= (a.rank > 2 ? 8 : 5), atHome = (a) => a.rank > 1 && a.hx !== undefined && a.mode === 'guard' && a.hp >= a.mhp;
/* does somebody see the hero (or a friend) for the first time? */
function notices(G, a) {
  /* a boss waits at home: it takes no notice of what goes on outside its door */
  if (a.rank > 1 && a.hx !== undefined && a.mode === 'guard' && !steppedIn(G, a)) return false;
  const h = G.hero, m = modsOf(G, h); let best = null; for (const b of G.act) { if (b.hp <= 0 || !foes(a, b) || b.st.veil) continue; const d = cheb(a.x, a.y, b.x, b.y); if (d > 9 || !sees(G, a, b, 9)) continue; const hide = GKEY[G.M.g[b.y * G.M.w + b.x]] === 'tall' ? 0.4 : 1, p = clamp((1.15 - d * 0.1) * (1 - min(85, (b === h ? m.sneak || 0 : 10)) / 100) * hide, 0.02, 1) * (a.mode === 'sleep' ? 0.22 : 0.8); if (G.dice.chance(p)) { best = b; break; } } if (!best) return false;
  if (m.start && !h.st.shield && h.hp > 0 && !G.act.some((o) => o.side === 1 && o.hp > 0 && o.mode === 'hunt' && cheb(o.x, o.y, h.x, h.y) < 12)) give(G, h, 'shield', 25, h, h.mhp * m.start / 100);
  a.mode = 'hunt'; a.lx = best.x; a.ly = best.y; a.lost = 0; say(G, { k: 'notice', id: a.id }); for (const o of G.act) if (o.side === 1 && o !== a && o.gang && o.gang === a.gang && o.mode !== 'hunt' && o.ai !== 'sneak' && cheb(o.x, o.y, a.x, a.y) < 9) { o.mode = 'hunt'; o.lx = best.x; o.ly = best.y; } return true;
}
/* whom to go for */
function pickTarget(G, a, r = 10) {
  if (a.tg && a.tgt > G.t) { const t = actorBy(G, a.tg); if (t && t.hp > 0 && foes(a, t)) return t; } let b = null, bs = 1e9; for (const o of G.act) { if (o === a || o.hp <= 0 || !foes(a, o) || (o.st.veil && cheb(a.x, a.y, o.x, o.y) > 1) || o.hid || (o.mode === 'sleep' && o.side === 1 && a.side === 0 && !(a.pet && a.tg === o.id)) || (a.side === 0 && atHome(o) && !steppedIn(G, o))) continue; const d = cheb(a.x, a.y, o.x, o.y); if (d > r || !sees(G, a, o, r)) continue; const s = d + (o.tr && o.tr.includes('bait') ? -4 : 0) + (o === G.hero ? -0.6 : 0) + (o.id === a.last ? -0.5 : 0) + (a.side === 0 ? o.hp / max(1, o.mhp) * 0.6 - (o.rank ? 0.3 : 0) + (a.pal && o.ai === 'back' ? -1.5 : 0) : 0); if (s < bs) { bs = s; b = o; } } return b;
}

/* ---- announcing: the tiles turn red, and only later it happens. The time is what the hero needs to get out ---- */
function announce(G, a, k, x, y, A) {
  let cx = x, cy = y; if (A.sh === 'ball' && A.a === 1 && cheb(a.x, a.y, x, y) > 0) { /* the hero stands on the rim, not in the middle */ const o = DIRS.map(([p, q]) => [x + p, y + q]).filter(([p, q]) => inMap(G.M, p, q) && tileAt(G.M, p, q) === FLO); if (o.length) [cx, cy] = G.dice.chance(0.55) ? o.sort((p, q) => hypot(p[0] - a.x, p[1] - a.y) - hypot(q[0] - a.x, q[1] - a.y))[0] : G.dice.pick(o); }
  const tiles = areaOf(G, a, A, cx, cy), on = new Set(tiles.map(([p, q]) => p + ',' + q)), h = G.hero; let n = 1; if (on.has(h.x + ',' + h.y)) { const f = flood(G.M, h.x, h.y, (p, q) => openTile(G.M, p, q) && !actorAt(G, p, q), 4); n = 4; for (let i = 0; i < f.length; i++) if (f[i] > 0 && f[i] < n && !on.has((i % G.M.w) + ',' + ((i / G.M.w) | 0))) n = f[i]; n = min(3, n); }
  /* at the pace of the hero, with a little to spare */
  const wait = round(n * max(100, pace(G, h)) + 10); G.tele.push({ a: a.id, ab: k, x: cx, y: cy, tiles, at: G.t + wait, s: sideOf(a) }); say(G, { k: 'mark', id: a.id, ab: k, tiles, n, tx: A.n, el: A.el || a.el || 'phys', hint: A.hint || '' }); return wait;
}
function landIt(G, t) { const a = actorBy(G, t.a); G.tele = G.tele.filter((o) => o !== t); say(G, { k: 'unmark', id: t.a }); if (!a || a.hp <= 0 || blocked(a, 'act')) return; if (t.boom) { say(G, { k: 'boom', x: a.x, y: a.y, el: a.el || 'phys', a: 1 }); const lv = blowOf(G, a); a.hp = 0; say(G, { k: 'die', id: a.id }); for (const b of G.act.slice()) if (b !== a && b.hp > 0 && t.tiles.some(([x, y]) => x === b.x && y === b.y)) hurt(G, a, b, (lv.lo + lv.hi) / 2 * (b.side === a.side ? 0.6 : 1), a.el || 'phys', { env: a.n }); if (a.el === 'pois') for (const [x, y] of t.tiles) addZone(G, 'gas', x, y, 3, a, lv.lo * 0.5); slain(G, a, null, {}, ''); return; } useAbil(G, a, t.ab, t.x, t.y, abilOf(G, a, t.ab), t.tiles); }

/* ---- which ability, if any ---- */
function tryAbil(G, a, b, p) {
  const D = G.dice; if (!a.ab || !a.ab.length || !D.chance(p)) return 0; const quiet = blocked(a, 'cast'), d = b ? cheb(a.x, a.y, b.x, b.y) : 99, L = []; const ks = a.order ? [a.ab[(a.nx || 0) % a.ab.length]] : a.ab;
  for (const q of new Set(ks)) {
    const k = Array.isArray(q) ? q[0] : q; if (Array.isArray(q) && a.l < q[1]) continue; if (a.rank > 1 && ((ABIL[k].h && !ABIL[k].k && (a.nh || 0) > 2) || ((ABIL[k].callin || ABIL[k].sum) && (a.nc || 0) > 3))) continue; if (a.side === 1 && !(a.rank > 1) && ABIL[k].sum && (a.nc || 0) > 1) continue; if ((a.cd[k] || 0) > G.t || (quiet && ABIL[k].k === 's')) continue; const A = abilOf(G, a, k); let ok = 0, x = a.x, y = a.y;
    if (A.aim === 'self') { if (A.sum || A.callin) ok = b && G.act.filter((o) => o.sum === a.id && o.hp > 0).length < (a.rank > 1 ? 5 : 3) ? 1 : 0; else if (A.h && !A.st && !A.hal) ok = a.hp < a.mhp * 0.55 ? 1.5 : 0; else if (A.hal) ok = G.act.some((o) => o.hp > 0 && !foes(a, o) && o.side !== 2 && o.hp < o.mhp * 0.6 && cheb(o.x, o.y, a.x, a.y) < 8) ? 3 : 0; else if (A.hop) ok = b && d < 3 ? 0.8 : 0; else if (A.sh === 'ring' || A.sh === 'far' || A.pull) ok = b && d <= (A.a || 1) && (A.sh !== 'far' || d > 1) ? 1.1 : 0; else if (A.sh === 'cross') ok = b && d <= 7 ? (b.x === a.x || b.y === a.y ? 1.4 : 0.5) : 0; else if (A.sh === 'x') ok = b && d <= 7 ? (abs(b.x - a.x) === abs(b.y - a.y) ? 1.4 : 0.5) : 0; else if (A.twins) ok = b && a.hp < a.mhp * 0.8 ? 0.8 : 0; else ok = b && d < 6 && !(A.me || A.al || []).some(([s]) => a.st[s]) ? 0.7 : 0; }
    else if (A.aim === 'ally') { const w = G.act.filter((o) => o.hp > 0 && !foes(a, o) && o.side !== 2 && o.hp < o.mhp * (a.side === 0 ? 0.65 : 0.6) && cheb(o.x, o.y, a.x, a.y) <= A.r && (!A.only || o.kind === A.only) && sees(G, a, o, A.r)).sort((p1, q1) => p1.hp / p1.mhp - q1.hp / q1.mhp)[0]; if (w) { ok = 3; x = w.x; y = w.y; } }
    else if (b) { x = b.x; y = b.y; if (A.aim === 'adj') ok = d <= 1 ? 1 : 0; else if (A.aim === 'dir') { const n = A.a || 3, al = b.x === a.x || b.y === a.y || abs(b.x - a.x) === abs(b.y - a.y); ok = A.sh === 'cone' ? (d <= n && sees(G, a, b, n) ? 1.2 : 0) : al && d <= n && sees(G, a, b, n) && (!A.dash || d > 1) ? 1.3 : 0; } else ok = d <= (A.r || 6) && sees(G, a, b, A.r || 6) && !(A.leap && d < 2) && !(A.pull && d < 2) ? 1 : 0; if (ok && A.sum && G.act.filter((o) => o.sum === a.id && o.hp > 0).length >= A.sum[1]) ok = 0; if (ok && A.st && !A.k && A.st.every(([s]) => b.st[s])) ok = 0; if (ok && A.cd === 0) ok = 0.6; if (ok && (A.tp && !A.k)) ok = 0; }
    if (ok) L.push([k, A, x, y, ok]);
  }
  if (!L.length) return 0; const c = D.weigh(L, (o) => o[4]), [k, A, x, y] = c; a.cd[k] = G.t + (A.cd || 0) * 100 * (a.side === 0 ? 1.25 : 1); if (a.order) a.nx = (a.nx || 0) + 1; if (A.h && !A.k && a.rank > 1) a.nh = (a.nh || 0) + 1; if ((A.callin || A.sum) && a.side === 1) a.nc = (a.nc || 0) + 1; if (A.tele && a.side === 1 && !a.st.charm) return announce(G, a, k, x, y, A); useAbil(G, a, k, x, y, A); return 100;
}
const strikeIf = (G, a, b) => { const B = blowOf(G, a), d = cheb(a.x, a.y, b.x, b.y); if (d <= (B.r || 1) && (d < 2 || sees(G, a, b, B.r))) return basic(G, a, b); return 0; };

function think(G, a) {
  const D = G.dice, T = G.tele.find((t) => t.a === a.id); if (T) { if (G.t >= T.at) { landIt(G, T); return 60; } return max(20, T.at - G.t); }
  if (a.side === 0 || a.st.charm) return friendTurn(G, a); if (a.side === 2) return 100;
  if (a.st.fear) { const b = pickTarget(G, a, 12) || G.hero; return backOff(G, a, b) || (cheb(a.x, a.y, b.x, b.y) === 1 && b !== a && b.hp > 0 ? basic(G, a, b) : 100); }
  if (a.st.daze && D.chance(0.5)) return stroll(G, a) || 100; if (a.st.hen && D.chance(0.4)) return stroll(G, a) || 100;
  /* waiting in disguise */
  if (a.hid) { const n = G.act.find((b) => b.hp > 0 && b.side === 0 && cheb(a.x, a.y, b.x, b.y) <= 1); if (n && (n === G.hero || D.chance(0.2))) { a.hid = 0; a.mode = 'hunt'; say(G, { k: 'reveal', id: a.id }); if (a.k === 'mimic') { floorSays(G, 'mimic', null, 1); } return 60; } return 100; }
  if (a.mode === 'sleep') { notices(G, a); return 100; } if (a.mode !== 'hunt') { if (notices(G, a)) return a.rank ? 40 : 60; if (a.mode === 'roam') return roam(G, a); return 100; }
  /* bosses do not leave their quarters for long */
  if (a.rank > 1 && a.hx !== undefined && cheb(a.x, a.y, a.hx, a.hy) > 13) { a.away = 14; } if (a.away > 0) { a.away--; if (cheb(a.x, a.y, a.hx, a.hy) < 3 || a.away <= 0) { a.away = 0; if (!sees(G, a, G.hero, 10)) { a.mode = 'guard'; a.hp = min(a.mhp, a.hp + round(a.mhp * 0.5)); return 100; } } else return stepBy(G, a, flood(G.M, a.hx, a.hy, (x, y) => openTile(G.M, x, y), 30)) || 100; }
  const b = pickTarget(G, a, 10); if (!b) { /* where did they go? */ a.lost = (a.lost || 0) + 1; if (a.lost > 14 || a.lx === undefined) { a.mode = a.rank > 1 ? 'guard' : 'roam'; a.lost = 0; a.tx = undefined; if (a.rank > 1) a.away = 20; return 100; } if (a.x === a.lx && a.y === a.ly) return stroll(G, a) || 100; return approach(G, a, a.lost < 5 && G.hero.hp > 0 && !G.hero.st.veil ? G.hero : { x: a.lx, y: a.ly }) || 100; }
  a.lost = 0; a.lx = b.x; a.ly = b.y; a.last = b.id; const d = cheb(a.x, a.y, b.x, b.y), ai = a.ai;
  if (ai === 'boom') { if (d <= 1) { a.boom = 1; const tiles = areaOf(G, a, { sh: 'ball', a: 1 }, a.x, a.y), wait = 110; G.tele.push({ a: a.id, ab: '', x: a.x, y: a.y, tiles, at: G.t + wait, s: 1, boom: 1 }); say(G, { k: 'mark', id: a.id, ab: '', tiles, n: 1, tx: 'About to burst', el: a.el || 'phys' }); return wait; } return approach(G, a, b) || 100; }
  if (ai === 'run') { a.gone = (a.gone || 0) + 1; if (a.gone > 45) { a.hp = 0; say(G, { k: 'gone', id: a.id }); return 100; } const c = d < 9 ? backOff(G, a, b) || (D.chance(0.5) ? stroll(G, a) : 0) : 0; return c || (d <= 1 ? basic(G, a, b) : 100); }
  /* digging: down here, up there */
  if (a.tr.includes('dig') && d > 2 && d < 8 && (a.cd.dig || 0) < G.t && sees(G, a, b, 8)) { a.cd.dig = G.t + 700; const p = nearFree(G, b.x, b.y, 1); if (p) { a.x = p[0]; a.y = p[1]; say(G, { k: 'move', id: a.id, x: p[0], y: p[1], how: 'dig' }); enterTile(G, a, 'tp'); return 100; } }
  if (a.flit > 0) { a.flit--; const c = backOff(G, a, b) || stroll(G, a); if (c) return c; }
  const c = tryAbil(G, a, b, a.rank > 1 ? 0.72 : a.rank ? 0.6 : ai === 'far' || ai === 'still' || ai === 'back' ? 0.85 : 0.42); if (c) return c;
  if (ai === 'far' || ai === 'back') { const w = ai === 'back' ? 5 : 4; if (d < 3 && D.chance(0.62)) { const q = backOff(G, a, b); if (q) return q; } if (d <= 1) return basic(G, a, b); const shot = a.ab.some((k) => ABIL[k].aim === 'foe' && (ABIL[k].cd || 0) < 3); if (d > w || !sees(G, a, b, 8)) return approach(G, a, b) || 100; if (!shot && D.chance(0.4)) return approach(G, a, b) || 100; return 100; }
  const q = strikeIf(G, a, b); if (q) { if (ai === 'flit') a.flit = 2 + D.int(2); if (a.tr.includes('trail') && a.hp > 0) addZone(G, 'glue', a.x, a.y, 4, a, 0); return q; } return approach(G, a, b) || 100;
}
function roam(G, a) { const M = G.M, D = G.dice; if (a.tx === undefined || (a.x === a.tx && a.y === a.ty) || D.chance(0.03)) { const r = D.pick(M.rooms.filter((q) => !q.closed && q.k !== 'city' && q.k !== 'start')), p = r && nearIn(M, r.id, r, r.x + D.int(r.w), r.y + D.int(r.h)); if (!p) return 200; a.tx = p[0]; a.ty = p[1]; a.fld = null; } if (cheb(a.x, a.y, G.hero.x, G.hero.y) > 24) return 300; const f = flood(M, a.tx, a.ty, (x, y) => openTile(M, x, y)); const c = f[a.y * M.w + a.x] < 0 ? 0 : stepBy(G, a, f); if (!c) { a.tx = undefined; return 100; } return c * 1.3; }

/* ---- pets, friends, helpers and the charmed ---- */
function friendTurn(G, a) {
  const h = G.hero, D = G.dice, dh = cheb(a.x, a.y, h.x, h.y); if (a.tr && a.tr.includes('bait')) return 100; if (a.st.fear || (a.st.daze && D.chance(0.4))) return stroll(G, a) || 100;
  /* get out of the red first */
  if (G.tele.some((t) => t.s !== 0 && t.at - G.t < 260 && t.tiles.some(([x, y]) => x === a.x && y === a.y)) && a.ai !== 'still' && !blocked(a, 'move')) { const o = DIRS.map(([p, q]) => [a.x + p, a.y + q]).filter(([x, y]) => canStep(G, a, x, y) && !actorAt(G, x, y) && !badTile(G, a, x, y)); if (o.length && D.chance(0.8)) { const p = D.pick(o); moveTo(G, a, p[0], p[1]); return pace(G, a); } }
  const b = pickTarget(G, a, dh > 7 ? 4 : 7), far = a.role === 'far' || a.role === 'heal' || a.ai === 'far'; if (a.role === 'heal' || !b) { const c = tryAbil(G, a, b, a.role === 'heal' ? 0.95 : 0.5); if (c) return c; }
  if (b && dh < 11) { const c = tryAbil(G, a, b, a.ai === 'still' ? 0.9 : 0.5); if (c) return c; const d = cheb(a.x, a.y, b.x, b.y); if (far) { if (d < 2 && D.chance(0.55)) { const q = backOff(G, a, b); if (q) return q; } if (d <= 6 && sees(G, a, b, 6)) { say(G, { k: 'swing', id: a.id, to: b.id, x: b.x, y: b.y, far: 1, el: a.el || 'phys', shot: 'bolt' }); strike(G, a, b, { d: 0.85 }); return blowOf(G, a).as; } return approach(G, a, b) || 100; } return strikeIf(G, a, b) || approach(G, a, b) || (dh > 2 ? approach(G, a, h) : 0) || 100; }
  if (a.ai === 'still') return 100; if (dh > 15) { const p = nearFree(G, h.x, h.y, 3); if (p) { a.x = p[0]; a.y = p[1]; say(G, { k: 'move', id: a.id, x: p[0], y: p[1], how: 'tp' }); } return 100; } if (dh > 2) return min(100, approach(G, a, h) || 100); if (D.chance(0.12)) return stroll(G, a) || 100; if (a.pal && D.chance(0.006) && G.t - (G.chat || 0) > 3500) { G.chat = G.t; say(G, { k: 'bubble', id: a.id, tx: D.pick(PAL[a.pal].lines) }); } return 100;
}
