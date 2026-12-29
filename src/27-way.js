/* ===== what a quest still needs, step by step, and where that is. One truth for the pages, the trail on the floor and test/quests.cjs.
   A quest is { id, k: 'story' | 'job' | 'pal', fl, j: the job, p: the friend }.
   planOf(G, q) → { L: steps, at: which one is next, s: that step, T: its targets, the nearest first, where, fl }
   A step is { tx, sh: two words for the sign on the screen, have, n, ok, how, fl, who: which creatures count, what: which things count, aim: () => targets, if those are something else }
   A target is { x, y, a: creature, t: thing, d: tiles to walk, known } ===== */

/* ---- a floor, and where one stands: on it, or at the door one went in by ---- */
function floorOf(G, fl) {
  const on = !!G.M && G.M.k === 'f' + fl, o = on ? G : openFloor(G, fl); if (!o) return null; const M = o.M, d = (G.outAt || {})[fl], h = G.hero, p = on ? G._at || [h.x, h.y] : d && openTile(M, d.x, d.y + 1) ? [d.x, d.y + 1] : M.start;
  return { fl, M, act: o.act, on, x: p[0], y: p[1] };
}
/* does something on a floor one has left, as if one stood at the door one would come out of */
function onFloor(G, fl, f) {
  const F = floorOf(G, fl); if (!F) return null; if (F.on) return f(); const o = G.floors[fl], was = [G.M, G.act, G.fl]; G.M = o.M; G.act = o.act; G.fl = fl; G._at = [F.x, F.y]; try { return f(); } finally { delete G._at; o.act = G.act; o.M.ver = (o.M.ver || 0) + 1; [G.M, G.act, G.fl] = was; }
}
/* steps from there to every tile, seen or not. sure 2: around everything that hurts and around bosses that would be hard, 1: around what hurts, 0: wherever one can go at all */
function landOf(G, F, sure, to) {
  const M = F.M, W = M.w, L = sure > 1 ? laterRooms(G, F).filter((r) => !inRect(r, F.x, F.y) && !(to && inRect(r, to.x, to.y))) : [], fly = flies(G.hero);
  return flood(M, F.x, F.y, (x, y) => { if (!openTile(M, x, y)) return false; if (!sure) return true; const g = GROUND[GKEY[M.g[y * W + x]]]; if (g && !fly && (g.hurt || g.zap || g.burn)) return false; const t = thingAt(M, x, y); return !(t && t.k === 'trap' && !t.hid && !t.done) && !L.some((r) => inRect(r, x, y)); });
}
const stepsTo = (M, f, t) => { const i = t.y * M.w + t.x; if (f[i] >= 0) return f[i]; const b = besides(M, f, t.x, t.y); return b ? b[2] + 1 : -1; };
/* the nearest first, and nothing one cannot get to. more: what is better left for later */
function sorted(G, F, L) {
  const M = F.M, out = []; for (const q of L) { let d = stepsTo(M, F.f2 || (F.f2 = landOf(G, F, 2)), q); if (d < 0) { d = stepsTo(M, F.f0 || (F.f0 = landOf(G, F, 0)), q); if (d < 0) continue; q.odd = 1; } q.d = d; q.o = d + (q.more || 0) + (q.odd ? 300 : 0); q.known = q.a ? F.on && !!M.vis[q.y * M.w + q.x] && !q.a.hid : !!(M.seen[q.y * M.w + q.x] || (q.t && q.t.known)); out.push(q); } return out.sort((a, b) => a.o - b.o);
}
const things = (G, F, f) => sorted(G, F, F.M.things.filter((t) => !t.done && f(t)).map((t) => ({ x: t.x, y: t.y, t, more: t.k === 'chest' && t.lock && !hasGood(G, 'k_iron') ? 400 : 0 })));
/* does this creature count for that? */
const wanted = (a, key, kind) => a.side === 1 && a.hp > 0 && !(a.sum && !a.ar) && !a.st.charm && (a.rank || 0) < 2 && (kind ? a.kind : a.k) === key;
const prey = (G, F, f) => sorted(G, F, F.act.filter(f).map((a) => ({ x: a.x, y: a.y, a, more: (a.rank === 1 ? 60 : 0) + (a.hid ? 90 : 0) })));

/* ---- words ---- */
const KINDS = { beast: 'beasts', undead: 'undead', made: 'made things', folk: 'folk', goo: 'goos and plants' };
const listed = (L, and = 'and') => (L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' ' + and + ' ' + L[L.length - 1]);
const compass = (dx, dy) => { const a = abs(dx), b = abs(dy), v = b > a * 0.42 ? (dy < 0 ? 'north' : 'south') : '', h = a > b * 0.42 ? (dx < 0 ? 'west' : 'east') : ''; return v && h ? v + '-' + h : v || h; };
const hoodAt = (M, x, y) => ((M.hoods[(M.hd[y * M.w + x] || 1) - 1] || {}).n || '');
function whereTx(F, t) { const dx = t.x - F.x, dy = t.y - F.y, d = max(abs(dx), abs(dy)), c = compass(dx, dy), n = hoodAt(F.M, t.x, t.y); return n + (n ? ', ' : '') + (d < 5 ? 'very close' : d < 15 ? 'close by, to the ' + c : d > 36 ? 'far to the ' + c : 'to the ' + c); }
/* what the story asks one to do with a thing, in plain words: [do, one of them, how] */
const USEIT = { coffin: ['Open', 'coffin', 'Walk into a coffin to open it. Now and then somebody is at home.'], thread: ['Cut', 'anchor thread', 'Walk into a thread to cut it. Spiders come out.'], rootk: ['Chop through', 'thick root', 'Walk into a root to chop it. Some hit back.'], bigcry: ['Break', 'humming crystal', 'Walk into a crystal to break it off.'], guest: ['Free', 'dinner guest', 'Walk up to a guest to show them the door.'] };
/* who drops something on a floor */
const whoDrops = (fl, k) => themeOf(fl).mon.filter((m) => MON[m].drop === k);

/* ---- where things are ---- */
const portsTo = (G, F, f) => sorted(G, F, F.M.things.filter((t) => t.k === 'port' && f(String(t.to))).map((t) => ({ x: t.x, y: t.y, t }))), innDoors = (G, F) => portsTo(G, F, (k) => k.startsWith('inn'));
const hoodsWon = (M) => M.hoods.filter((h) => h.boss && !h.city && h.done).length, ofRank = (lo, hi) => (a) => a.rank >= lo && a.rank <= hi && a.hp > 0 && a.side === 1;
/* hidden doors one could stand next to */
const hiddenDoors = (G, F) => { const M = F.M, L = []; for (let i = 0; i < M.t.length; i++) if (M.t[i] === SECRET) L.push({ x: i % M.w, y: (i / M.w) | 0, hidden: 1 }); return sorted(G, F, L); };
/* the bell of the arena can be rung until somebody has won there */
const bellOf = (M) => M.things.find((t) => t.k === 'bell' && !t.won), cellDoors = (G, F) => sorted(G, F, Object.keys(F.M.locks || {}).map(Number).filter((i) => F.M.locks[i] === 2 && F.M.t[i] === LOCK).map((i) => ({ x: i % F.M.w, y: (i / F.M.w) | 0, door: 1 })));
const cellKey = (G, F) => !!((G.keys || {})[F.fl] || hoodsWon(F.M) > 1);

/* ---- steps ---- */
const sealSteps = (G, F, n, tx, how) => [{ tx, sh: 'A boss', have: min(n, hoodsWon(F.M)), n, how, who: ofRank(2, 2) }];
const BOSSHOW = 'They wait in the big rooms, one in every neighborhood.';
function citySteps(G, F, had = 0) {
  const M = F.M, n = sealsNeed(F.fl), C = cityBossOf(F.fl), shut9 = M.gate && tileAt(M, M.gate[0], M.gate[1]) === GATE, L = had >= n ? [] : sealSteps(G, F, n, `Beat ${n} neighborhood bosses. Each has a seal, and ${n} seals open the city gate.`, BOSSHOW);
  if (M.cleared) for (const s of L) s.ok = 1; return [...L, { tx: `Go through the city gate and beat ${C.n}.`, sh: shut9 ? 'City gate' : 'City boss', have: M.cleared ? 1 : 0, n: 1, how: 'The city boss is the strongest one on the floor.', who: ofRank(3, 9), aim: shut9 ? () => sorted(G, F, [{ x: M.gate[0], y: M.gate[1], door: 1 }]) : null }];
}
function cellSteps(G, F) {
  const M = F.M, cage = M.things.find((t) => t.k === 'cage' && !t.done), key = cellKey(G, F), L = sealSteps(G, F, 2, 'Beat two neighborhood bosses. The second one has the key to the cell.', BOSSHOW); if (key || !cage) L[0].ok = 1;
  return [...L, { tx: 'Unlock the cell and open the cage.', sh: 'The cell', have: cage ? 0 : 1, n: 1, how: 'You have the key. Walk into the door, then into the cage.', aim: () => { const d = things(G, F, (t) => t.k === 'cage'); return d.length ? d : cellDoors(G, F); } }];
}
function huntStep(G, F, key, n, have, kind, more) {
  const hides = !kind && MON[key].ai === 'sneak', who = kind ? themeOf(F.fl).mon.filter((k) => MON[k].kind === key).map((k) => many(MON[k].n)) : []; return { tx: `Beat ${n} ${kind ? KINDS[key] : many(MON[key].n)}.${more || ''}`, have, n, how: hides ? `They hide. What looks like a ${MON[key].as_} may be one: walk into it.` : who.length ? `Down here those are ${listed(who)}.` : '', who: (a) => wanted(a, key, kind) };
}
const chestStep = (G, F, n, have, more) => ({ tx: `Open ${n} chests.${more || ''}`, have, n, how: 'Locked ones need an iron key or some luck.', what: (t) => t.k === 'chest' && !inRoom(F.M, t, 'secret') });
function storySteps(G, F) {
  const s = G.story[F.fl], S = storyOf(F.fl); let had = 0; return S.st.flatMap((q, i) => {
    const past = s.done || i < s.s, have = past ? q.n || 1 : i === s.s ? s.have : 0, one = q.q && q.q.toLowerCase(), done = (o) => (past ? { ...o, ok: 1, have: o.n } : o);
    if (q.t === 'city') return citySteps(G, F, had).map(done); if (q.t === 'hood') { had = q.n; return sealSteps(G, F, q.n, `Beat ${q.n} neighborhood bosses.`, BOSSHOW).map(done); }
    if (q.t === 'item') return [done(huntStep(G, F, q.from, q.n, have, 0, ` Every one of them has ${aAn(one)}.`))]; if (q.t === 'chest') return [done(chestStep(G, F, q.n, have, ` In each of them you find ${aAn(one)}.`))];
    const U = USEIT[q.what]; return [done({ tx: `${U[0]} ${q.n} ${U[1]}s.`, have, n: q.n, how: U[2], what: (t) => t.k === q.what })];
  });
}
const lostOne = (id) => (t) => t.k === 'lost' && t.job === id;
/* something one has to bring: who drops it, and who sells it */
function bringSteps(G, F, k, n, last) {
  const have = min(n, hasGood(G, k)), W = whoDrops(F.fl, k), nm = many(GOOD[k].n);
  return [{ tx: `Get ${n} ${nm}.`, have, n, how: `${W.length ? cap1(listed(W.map((m) => many(MON[m].n)))) + ' drop them now and then. ' : ''}Every innkeeper has some for you while you are looking.`, buy: 1, who: (a) => W.includes(a.k) && wanted(a, a.k), aim: () => innDoors(G, F) }, last];
}
function jobSteps(G, F, j) {
  const { n, have } = j; switch (j.t) {
    case 'kill': return [huntStep(G, F, j.key, n, have)]; case 'kind': return [huntStep(G, F, j.key, n, have, 1)];
    case 'block': return [{ tx: 'Beat a block boss.', sh: 'Block boss', have, n, how: 'Somebody with a name and a gang. They walk about.', who: ofRank(1, 1) }];
    case 'fetch': return [{ tx: `Find ${j.key} and pick it up.`, sh: 'Find it', have, n, how: 'It lies on the ground. Walk over it.', what: lostOne(j.id) }];
    case 'bring': return bringSteps(G, F, j.key, n, { tx: 'Hand them in at a notice board. Any inn or guild hall has one.', sh: 'Hand in', have: 0, n: 1, how: 'The board hangs on the back wall.', board: 1, aim: () => portsTo(G, F, (k) => k.startsWith('inn') || k.startsWith('g_')) });
    case 'deliver': { const f = +j.key.slice(3), K = (G.doors || {})[j.key], q = INN[((f - 1) % 15) + 1], last = { tx: `Go into ${q.room} on floor ${f}. ${q.n} takes it from there.`, sh: 'The inn', have: 0, n: 1, fl: f, how: K ? 'Your own room has a door that leads there.' : 'It is the inn of that floor.', aim: (F2) => innDoors(G, F2) }; return f === F.fl || K || G.deep >= f ? [last] : [...citySteps(G, F), { tx: `Take the stairs down to floor ${f}.`, sh: 'Stairs', have: 0, n: 1, how: 'They are right behind the city boss.', what: (t) => t.k === 'down' }, last]; }
    case 'chest': return [chestStep(G, F, n, have)];
    case 'secret': return [{ tx: 'Find a hidden door.', sh: 'Hidden door', have, n, how: 'It looks like a wall. Stand next to it and wait a few turns.', aim: () => hiddenDoors(G, F) }];
    case 'cast': return [{ tx: `Use your abilities ${n} times.`, have, n, how: 'Every one of them counts, anywhere, at anybody or nobody.', any: 1 }];
    case 'brew': return [{ tx: `Make ${n} things at your potion table.`, have, n, how: `Two of ${many(GOOD.i_herb.n)} make a potion. Every innkeeper has some for you while you have this job.`, any: 1 }];
    case 'arena': { const go = G.arena && F.on; return [{ tx: 'Go to the arena and ring the bell.', sh: 'The arena', have: go ? 1 : 0, n: 1, how: 'If it goes wrong, ring it again.', what: (t) => t.k === 'bell' && !t.won, aim: () => { const t = bellOf(F.M); return t ? sorted(G, F, [{ x: t.x, y: t.y, t }]) : []; } }, { tx: 'Beat three waves of them.', have: go ? G.arena.w - 1 : 0, n: 3, how: 'The next wave comes as soon as the last one has fallen.', who: (a) => a.ar && a.hp > 0 }]; }
    case 'free': return cellSteps(G, F);
  } return [];
}
function palSteps(G, F, k) {
  const P = PAL[k], w = P.want, asked = w && (G.wants || {})[k], keeper = (t) => t.k === 'keeper' && t.pal === k, talk = (tx) => ({ tx, sh: P.n.split(' ')[0], have: 0, n: 1, how: 'Walk up to them.', room: P.how === 'job' ? 'inn' + P.fl : '', aim: () => { const d = things(G, F, keeper); return d.length ? d : innDoors(G, F); } });
  if (P.how === 'cell') { const L = cellSteps(G, F), out = F.M.things.some(keeper); if (out) for (const s of L) s.ok = 1; return [...L, talk(`Talk to ${P.n}, who would like to come along.`)]; } if (P.how === 'lost') return [talk(`Find ${P.n} and talk to them.`)];
  const room = INN[((F.fl - 1) % 15) + 1].room, back = talk(`Talk to ${P.n} at ${room}.`); if (!asked) return [back]; if (w.t === 'fetch') return [{ tx: `Find ${w.thing} and pick it up.`, sh: 'Find it', have: asked.have, n: w.n, how: 'It lies on the ground. Walk over it.', what: lostOne('w:' + k) }, back]; if (w.t === 'hood') return [...sealSteps(G, F, w.n, `Beat ${w.n > 1 ? w.n + ' neighborhood bosses' : 'a neighborhood boss'}.`, BOSSHOW), back]; return bringSteps(G, F, w.g, w.n, back);
}

/* ---- all quests that are open ---- */
const palOpen = (G, k) => { const P = PAL[k], F = P.fl <= G.deep && !G.pals[k] ? floorOf(G, P.fl) : null; if (!F) return false; if ((G.wants || {})[k]) return true; const M = F.M, t = M.things.find((q) => (q.k === 'cage' && P.how === 'cell' && !q.done) || (q.k === 'keeper' && q.pal === k)); return P.how === 'job' ? !!(G.doors || {})['inn' + P.fl] : !!t && (!!M.seen[t.y * M.w + t.x] || (P.how === 'cell' ? cellKey(G, F) : (M.nseen || 0) > 0.6 * walkTiles(M))); };
function openQuests(G) {
  const L = [], here = (q) => (q.fl === G.fl ? 0 : 1); for (const f in G.story) if (!G.story[f].done && +f < 16) L.push({ id: 's' + f, k: 'story', fl: +f }); for (const j of G.jobs) L.push({ id: 'j' + j.id, k: 'job', fl: j.fl, j }); for (const k in PAL) if (palOpen(G, k)) L.push({ id: k, k: 'pal', fl: PAL[k].fl, p: k }); return L.map((q, i) => [here(q), i, q]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((q) => q[2]);
}
const questBy = (G, id) => openQuests(G).find((q) => q.id === id) || null;
/* the one that is on the screen: chosen, or the first there is */
const tracked = (G) => { const L = openQuests(G); return L.find((q) => q.id === G.track) || L[0] || null; };

/* how to get to another floor: { tx, T } */
function wayOut(G, F, fl) {
  const doors = innDoors(G, F), M = F.M, stairs = sorted(G, F, M.things.filter((t) => t.k === (fl < F.fl ? 'up' : 'down')).map((t) => ({ x: t.x, y: t.y, t }))), to = `floor ${fl}, ${floorName(fl)}`; if ((G.doors || {})['inn' + fl] && G.M.k === 'home') return { tx: `That is on ${to}. The door of this room leads there.`, T: doors }; if ((G.doors || {})['inn' + fl] && doors.length) { if (abs(fl - F.fl) === 1 && stairs.length && (fl < F.fl || M.cleared) && stairs[0].d + 8 < doors[0].d) return { tx: `That is on ${to}. The stairs lead there.`, T: stairs }; return { tx: `That is on ${to}. Go through your own room: it has a door to every inn you know.`, T: doors }; }
  if (fl < F.fl || M.cleared) return { tx: `That is on ${to}. The stairs lead there.`, T: stairs }; const c = citySteps(G, F).find((s) => !s.ok && s.have < s.n); return { tx: `That is on ${to}. The stairs are behind the city boss.`, T: c ? c.aim() : [] };
}
/* all steps, and which one is next. Costs next to nothing */
function stepsOf(G, F, q) { const L = q.k === 'story' ? storySteps(G, F) : q.k === 'job' ? jobSteps(G, F, q.j) : palSteps(G, F, q.p); for (const s of L) s.ok = s.ok || s.have >= s.n ? 1 : 0; const at = L.findIndex((s) => !s.ok); return { L, at: at < 0 ? L.length - 1 : at }; }
/* who and what counts on this floor for anything one has promised: two questions */
function countsNow(G) { const F = G.M && G.M.k[0] === 'f' ? floorOf(G, G.fl) : null, A = [], T = []; if (F) for (const q of openQuests(G)) { if (q.fl !== G.fl) continue; const { L, at } = stepsOf(G, F, q), s = L[at]; if (s.who) A.push(s.who); if (s.what) T.push(s.what); } return { a: (a) => A.some((f) => f(a)), t: (t) => !t.done && T.some((f) => f(t)) }; }
/* the whole plan */
function planOf(G, q) {
  const F = floorOf(G, q.fl); if (!F) return null; const { L, at } = stepsOf(G, F, q), s = L[at], P = { q, L, at, s, T: [], where: '', place: '', fl: s.fl || q.fl };
  if (s.any) return P; const on = G.M.k[0] === 'f' ? G.fl : 0, F2 = P.fl === q.fl ? F : floorOf(G, P.fl);
  /* it is on another floor than the one one is on, or outside the door of the wrong one */
  if ((on || G.fl) !== P.fl || !F2) { const H = floorOf(G, G.fl); if (!H) return P; const o = wayOut(G, H, P.fl); P.where = o.tx; P.place = `On floor ${P.fl}, ${floorName(P.fl)}`; P.T = on ? o.T : []; P.off = 1; return P; }
  if ((s.board && (G.M.kind === 'inn' || G.M.kind === 'guild')) || (s.buy && G.M.kind === 'inn') || (s.room && s.room === G.M.k)) { P.where = s.board ? 'The board is right here.' : s.buy ? 'The innkeeper here has them.' : 'Right here in this room.'; P.place = P.where; P.here = 1; return P; }
  P.T = s.aim ? s.aim(F2) : s.who ? prey(G, F2, s.who) : s.what ? things(G, F2, s.what) : []; const t = P.T[0]; if (t) { P.where = (on ? '' : 'Outside: ') + whereTx(F2, t); if (t.a && t.a.rank > 1 && laterBoss(G, t.a)) P.hard = 1; } else P.where = on ? 'Somewhere on this floor.' : 'Outside, on this floor.'; P.place = P.where; return P;
}

/* ---- the way there, over the real floor. Whoever follows it goes as far as they can see, and from there on they see further ---- */
function trailTo(G, t) {
  if (G.M.k[0] !== 'f') return null; const M = G.M, F = floorOf(G, G.fl), solid = (t.t && SOLID.has(t.t.k)) || t.a || t.door || t.hidden; for (const sure of [2, 1, 0]) { const f = landOf(G, F, sure, t), i = t.y * M.w + t.x, goal = f[i] >= 0 && !solid ? [t.x, t.y] : besides(M, f, t.x, t.y); if (!goal) continue; const w = wayBack(M, f, F.x, F.y, goal); if (w) return w; } return null;
}
/* where to go now: { t: the target, w: the whole way, x, y: how far one knows it, end: that is all of it } */
function leadTo(G, q, P = planOf(G, q)) {
  if (!P || G.M.k[0] !== 'f') return null; const M = G.M; for (const t of P.T.slice(0, 5)) { const w = trailTo(G, t); if (!w) continue; let n = w.findIndex(([x, y]) => !M.seen[y * M.w + x]); if (n === 0) continue; const end = n < 0; n = end ? w.length : n; const [x, y] = n ? w[n - 1] : [G.hero.x, G.hero.y]; return { t, w, x, y, end, P }; } return null;
}

/* ===== nothing that has been promised may become impossible ===== */
/* where somebody could move in, or something could lie: out of sight, within reach, and not on the doorstep */
function quietSpots(G, hood, far, solid) {
  const M = G.M, f = landOf(G, floorOf(G, G.fl), 2), R = M.rooms.filter((r) => !r.closed && !['start', 'city', 'lair', 'secret', 'vault', 'cell', 'store', 'arena', 'camp'].includes(r.k) && (hood === undefined || r.hood === hood)), out = [];
  for (const r of R) { const l = roomTiles(M, r).filter(([x, y]) => { const i = y * M.w + x, g = GROUND[GKEY[M.g[i]]]; return f[i] >= far && !M.vis[i] && !thingAt(M, x, y) && !actorAt(G, x, y) && !(g && (g.hurt || g.zap || g.burn)) && (!solid || mayBlock(M, x, y)); }); if (l.length) out.push({ r, l, d: min(...l.map(([x, y]) => f[y * M.w + x])) }); } return out;
}
const pickSpot = (G, hood, solid) => { for (const far of [12, 6, 1]) { const L = quietSpots(G, hood, far, solid); if (L.length) return G.dice.weigh(L, (q) => 1 / (12 + q.d)); } return null; };
/* a few creatures of a kind that is wanted, asleep or on guard somewhere */
function newcomers(G, k, n) {
  const D = G.dice; let left = n; for (let go = 0; go < 6 && left > 0; go++) { const s = pickSpot(G); if (!s) return n - left; const g = (G.gangs = (G.gangs || 0) + 1), T = D.shuffle(s.l.slice()), m = min(left, 1 + D.int(3)); for (let i = 0; i < m && T.length; i++) { const [x, y] = T.pop(), a = makeMon(G, k, floorLevel(G.fl, D.next()), x, y); a.gang = g; a.late = 1; a.mode = D.chance(0.45) ? 'sleep' : 'guard'; if (a.ai === 'sneak') { a.hid = 1; a.as_ = MON[k].as_; } addActor(G, a); left--; } } return n - left;
}
/* a lost thing, in that neighborhood if there is room for it. Returns the name of the neighborhood it lies in, or '' */
function placeLost(G, n, job, hood) {
  return onFloor(G, G.fl, () => { const s = (hood !== undefined && pickSpot(G, hood)) || pickSpot(G); if (!s) return ''; const p = G.dice.pick(s.l); putThing(G.M, { k: 'lost', x: p[0], y: p[1], n, job }); G.M.ver = (G.M.ver || 0) + 1; return G.M.hoods[s.r.hood].n; }) || '';
}
/* what an innkeeper keeps under the counter for somebody who has promised to bring something: [good, how many are missing] */
function askedFor(G) {
  const o = {}, add = (k, n) => { if (n > 0) o[k] = max(o[k] || 0, n); }; for (const j of G.jobs) { if (j.t === 'bring') add(j.key, j.n - hasGood(G, j.key)); if (j.t === 'brew') add('i_herb', 2 * (j.n - j.have) - hasGood(G, 'i_herb')); } for (const k in G.wants || {}) { const w = PAL[k] && !G.pals[k] && PAL[k].want; if (w && w.t === 'bring') add(w.g, w.n - hasGood(G, w.g)); } return Object.entries(o);
}
/* can this still be done, or has somebody been there already? */
function doable(G, j) {
  const F = floorOf(G, j.fl); if (!F) return true; const M = F.M; if (j.t === 'kill') return !!MON[j.key] && MON[j.key].ai !== 'sneak'; if (j.t === 'arena') return !!bellOf(M); if (j.t === 'free') return M.things.some((t) => t.k === 'cage' && !t.done); if (j.t === 'secret') return hiddenDoors(G, F).length > 0; if (j.t === 'brew') return ownTab(G, 'still'); return true;
}
/* ---- doors ---- */
const busyAt = (G) => (x, y) => !!actorAt(G, x, y);
/* nothing may stand in front of the door of an inn */
const clearMat = (G, t) => makeRoom(G.M, t.x, t.y + 1, busyAt(G));
/* a floor from before: each room with a lock gets its one door, what has been unlocked stays open and leads inside, and nobody opens a door and stands in front of a wall, a shelf or a pool of lava */
function mendDoors(G) {
  const M = G.M; if (M.dr || M.k[0] !== 'f') return; M.dr = 1; const busy = busyAt(G), W = M.w, S4 = DIRS.slice(0, 4), at = (x, y) => y * W + x, used = (x, y) => G.act.some((a) => a.hp > 0 && a.x === x && a.y === y) || !!thingAt(M, x, y); M.locks = M.locks || {};
  for (const r of M.rooms) {
    if (!(r.k in LOCKED)) continue; const ring = edgeOf(r), inside = (x, y) => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h && calmTile(M, x, y), out = (x, y) => !inWall(r, x, y) && calmTile(M, x, y), through = ([x, y]) => S4.some(([a, b]) => inside(x + a, y + b)) && S4.some(([a, b]) => out(x + a, y + b)), mine = ring.filter(([x, y]) => M.t[at(x, y)] === DOOR || M.t[at(x, y)] === FLO), wall = (L) => { for (const [x, y] of L) if (M.t[at(x, y)] === LOCK) { M.t[at(x, y)] = WALL; delete M.locks[at(x, y)]; } };
    if (mine.some(through)) { r.closed = 0; wall(ring); continue; }
    /* unlocked at a corner, and behind it was a wall: that wall goes, and the door leads into the room */
    let ok = 0; for (const [x, y] of mine) { for (const [a, b] of S4) { const u = x + a, v = y + b, [p, q] = [[b, a], [-b, -a]].find(([p, q]) => inside(u + p, v + q)) || []; if (p === undefined || !out(x - a, y - b) || M.t[at(u - p, v - q)] !== WALL) continue; const t = thingAt(M, u, v); if (t) dropThing(M, t); wall(ring); M.t[at(u, v)] = FLO; M.g[at(u, v)] = 0; M.rm[at(u, v)] = r.id + 1; ok = 1; break; } if (ok) break; } if (ok) { r.closed = 0; continue; }
    const was = new Set(ring.filter(([x, y]) => M.t[at(x, y)] === LOCK).map(([x, y]) => at(x, y))), stand = mine.filter(([x, y]) => used(x, y)); if (mine.length) r.closed = 0; if (shut(M, r, keyless(M), (i) => was.has(i), mine.length ? DOOR : LOCK, 40)) { for (const [x, y] of stand) M.t[at(x, y)] = FLO; continue; } for (const i of was) M.t[i] = DOOR; r.closed = 0;
  }
  for (let i = 0; i < M.t.length; i++) { const k = M.t[i], x = i % W, y = (i / W) | 0; if (k === WALL || k === FLO || k === CRACK) continue; aroundDoor(M, x, y).forEach((s, j) => { if (s === -1) { const u = x + S4[j][0], v = y + S4[j][1]; clearWay(M, u, v, (a, b) => calmTile(M, a, b) && !(a === x && b === y), { not: i, busy }); } }); if (k === DOOR && !straight(aroundDoor(M, x, y))) M.t[i] = FLO; }
  /* a hidden room nobody can get to does not count */
  const all = flood(M, M.start[0], M.start[1], (x, y) => openTile(M, x, y)); for (let i = 0; i < M.t.length; i++) if (M.t[i] === SECRET && !S4.some(([a, b]) => all[i + b * W + a] >= 0)) { M.t[i] = WALL; M.secrets = max(0, (M.secrets || 0) - 1); if (M.secrets && M.nsec >= M.secrets) dareDone(G, 'secrets'); }
  const land = keyless(M); for (const t of M.things.slice()) if (t.k === 'port') { const q = thingAt(M, t.x, t.y + 2); clearMat(G, t); if (q && SPARE.includes(q.k) && M.t[at(t.x, t.y + 1)] === FLO) dropThing(M, q); if (land[at(t.x, t.y + 1)] < 0) clearWay(M, t.x, t.y + 1, (a, b) => land[at(a, b)] >= 0, { busy }); }
  openWays(M, busy); M.ver = (M.ver || 0) + 1;
}
/* what is asked for has to be there. all: one has just arrived or promised something, so there may be a few more at once.
   Whoever is wanted moves in, what is missing is put back, a boss without a boss gets one */
function tend(G, all) {
  const M = G.M, fl = G.fl, D = G.dice; if (!M || M.k !== 'f' + fl) return; let F9 = null; const F = () => F9 || (F9 = floorOf(G, fl)), J = G.jobs.filter((j) => j.fl === fl), s = fl < 16 ? storyStep(G, fl) : null, alive = (f) => G.act.some((a) => a.side === 1 && a.hp > 0 && f(a));
  if (all) mendDoors(G); for (const t of M.things.slice()) if (t.k === 'port') clearMat(G, t); if (G.arena && (G.arena.fl === undefined || G.arena.fl === fl) && !alive((a) => a.ar)) all ? callOff(G) : nextWave(G);
  /* bosses the gate, a cell or a story waits for */
  for (const r of M.rooms) if (r.k === 'lair') { const H = M.hoods[r.hood] || {}; if (H.boss && !H.done && !alive((a) => a.boss === H.boss)) lairBoss(G, r); } if (!M.cleared && !alive((a) => a.rank > 2)) throneBoss(G);
  /* creatures */
  const need = []; if (s && s.t === 'item') need.push([s.from, 0, s.n - G.story[fl].have]); for (const j of J) if (j.t === 'kill' || j.t === 'kind') need.push([j.key, j.t === 'kind', j.n - j.have]);
  for (const [key, kind, left] of need) { if (left < 1) continue; const n = prey(G, F(), (a) => wanted(a, key, kind)).filter((q) => !q.a.rank && !q.odd && (!q.a.hid || !kind)).length, low = min(left, 2); if (n >= (all ? min(left, 4) : low)) continue; const own = themeOf(fl).mon.filter((k) => MON[k].kind === key && MON[k].w > 0 && !['still', 'sneak'].includes(MON[k].ai)), k = !kind ? key : own.length ? D.pick(own) : Object.keys(MON).find((q) => MON[q].kind === key && MON[q].w > 0 && MON[q].ai === 'melee'); newcomers(G, k, min(left, 4) - n); }
  if (J.some((j) => j.t === 'block') && !prey(G, F(), (a) => a.rank === 1 && a.side === 1 && a.hp > 0).length) { const q = pickSpot(G); if (q) blockBoss(G, [q.r], q.l); }
  /* things to open, to cut, to find */
  const put = (k, o) => { const q = pickSpot(G, undefined, 1); if (!q) return false; const p = D.pick(q.l); putThing(M, { k, x: p[0], y: p[1], ...o }); M.ver = (M.ver || 0) + 1; F9 = null; return true; }, open = (k) => things(G, F(), (t) => t.k === k && !t.mim && !(k === 'chest' && ((t.lock && !hasGood(G, 'k_iron')) || inRoom(M, t, 'secret')))).length;
  if (s && s.t === 'use') for (let n = s.n - G.story[fl].have - open(s.what); n > 0; n--) if (!put(s.what, { story: 1 })) break; const lids = max(0, s && s.t === 'chest' ? s.n - G.story[fl].have : 0, ...J.filter((j) => j.t === 'chest').map((j) => j.n - j.have)); if (lids) for (let n = lids - open('chest'); n > 0; n--) if (!put('chest', { t: 0 })) break;
  const lies = (id) => things(G, F(), lostOne(id)).length; for (const j of J) if (j.t === 'fetch' && !lies(j.id)) { for (const t of M.things.filter((q) => q.k === 'lost' && q.job === j.id)) dropThing(M, t); lostAgain(G, j); } for (const k in G.wants || {}) { const P = PAL[k], w = P && P.fl === fl && !G.pals[k] && P.want; if (w && w.t === 'fetch' && G.wants[k].have < w.n && !lies('w:' + k)) { for (const t of M.things.filter((q) => q.k === 'lost' && q.job === 'w:' + k)) dropThing(M, t); placeLost(G, w.thing, 'w:' + k); } }
  /* somebody who would like to come along, and has not turned up */
  const P = PAL[themeOf(fl).friend]; if (P && P.how === 'lost' && fl < 16 && !G.pals[P.k] && !M.things.some((t) => t.k === 'keeper' && t.pal === P.k)) lostPal(G, P.k);
  /* a hidden room for whoever has promised to find one. If there is no room for a room, the job counts as done */
  if (all) { if (!M.secrets) { for (let i = 0; i < 600 && !M.secrets; i++) hideRoom(M, D, fl); } for (const j of J) if (j.t === 'secret' && !hiddenDoors(G, F()).length) { const n = M.secrets; for (let i = 0; i < 600 && M.secrets === n; i++) hideRoom(M, D, fl); F9 = null; if (!hiddenDoors(G, F()).length) payJob(G, j); } if (M.nch) lidsUp(G); }
}
/* a game from yesterday: every floor somebody has something to do on */
function tendAll(G) { for (const fl of new Set(openQuests(G).map((q) => q.fl).concat(G.fl))) onFloor(G, fl, () => tend(G, 1)); }
/* the paper says where it was lost: if it has to lie somewhere else, the paper says that */
function lostAgain(G, j) { const was = (floorMap(G, j.fl).hoods[j.h] || {}).n, n = placeLost(G, j.key, j.id, j.h); if (n && was && n !== was) { j.tx = j.tx.replace(was, n); j.h = floorMap(G, j.fl).hoods.findIndex((h) => h.n === n); } return n; }
