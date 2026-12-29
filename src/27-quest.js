/* ===== what comes of a victory, jobs, the story, dares, guilds, and falling down ===== */
const many = (n) => { if (/(folk|Hands|Wood|Cloth|Meat|Silk|Ink|Sugar|Spice|Oil|Red|Dust|Bread|Melt)$/.test(n)) return n; if (/Leaf$/.test(n)) return n.replace(/f$/, 'ves'); if (/ of | with /.test(n)) return n.replace(/^(\S+)/, (w) => many(w)); const w = n.split(' '), l = w.pop(); w.push(/^(Wolf)$/i.test(l) ? 'Wolves' : /[^aeiou]y$/.test(l) ? l.slice(0, -1) + 'ies' : /man$/.test(l) && !/hu?man$/.test(l) ? l.slice(0, -3) + 'men' : /(s|x|ch|sh)$/.test(l) ? l + 'es' : l + 's'); return w.join(' '); };
/* the map of a floor, wherever one is */
const floorMap = (G, fl = G.fl) => (G.M && G.M.k === 'f' + fl ? G.M : openFloor(G, fl) ? G.floors[fl].M : null);
const onceBig = { undead: 'undead', beast: 'beasts', goo: 'goos', made: 'mades', folk: 'folks' };

/* a creature of the other side is gone */
function slain(G, a, by, o, el) {
  const h = G.hero, M = G.M, R = RANK[a.rank || 0], fl = G.fl || 1, mine = !by || sideOf(by) === 0; if (by === h && h.hp > 0) { const m = modsOf(G, h); if (m.kheal) healBy(G, h, h.mhp * m.kheal / 100, 1); if (m.kmana) h.mp = min(heroStat(G).mmp, h.mp + round(m.kmana)); } if (a.sum && !a.ar && !a.rank) { if (mine) count(G, 'kills'); return; }
  if (mine || a.rank) { const u = (R ? R.xp : 1) * (a.late || a.half ? 0.35 : 1) * (a.ar ? 0.6 : 1); gainXp(G, unitXp(a.l) * u); count(G, 'kills'); if (a.kind && onceBig[a.kind]) count(G, onceBig[a.kind]); if (a.k === 'mimic') count(G, 'mimics'); G.kl = G.kl || {}; G.kl[fl] = (G.kl[fl] || 0) + 1; if (G.kl[fl] >= DARES[1].v) dareDone(G, 'kills'); for (const p of petsOut(G)) if (G.act.some((q) => q.pet === p.u && q.hp > 0)) bondUp(G, p, a.rank ? 3 : 0.45); for (const e of G.home.eggs || []) if (e.n > 0 && --e.n <= 0) say(G, { k: 'note', tx: 'You feel something hatching in your own room.', i: 'egg' }); G.seenK = G.seenK || {}; G.seenK[a.boss || a.k] = (G.seenK[a.boss || a.k] || 0) + 1; }
  if (!mine && !a.rank) return; const L = dropOf(G, a); if (L.length) gain(G, L.map((f) => (f.g && !f.n ? { ...f, n: amount(G, f.g) } : f)), a.x, a.y, a.rank ? 'boss' : '');
  if (a.rank === 1) { count(G, 'block'); say(G, { k: 'bossdown', id: a.id, r: 1, n: a.n }); jobTick(G, 'block', '', 1); addBox(G, min(4, floor(fl / 5) + G.dice.int(2)), 'gua', 'block'); }
  if (a.rank === 2) hoodDone(G, a); if (a.rank > 2) cityDone(G, a);
  storyTick(G, 'item', a); jobTick(G, 'kill', a, 1); G.due = 1; if (a.ar && G.arena && !G.act.some((b) => b.ar && b.hp > 0)) nextWave(G);
}
function hoodDone(G, a) {
  const M = G.M, H = M.hoods.find((h) => h.boss === a.boss); if (H) H.done = 1; G.bosses[a.boss] = G.fl; const n = sealsHave(G), need = sealsNeed(G.fl); count(G, 'hood'); for (const b of G.act) if (b.side === 1 && b.hp > 0 && b.mode === 'hunt' && !b.rank) give(G, b, 'fear', 6);
  addBox(G, min(5, 1 + floor(G.fl / 4)), G.dice.pick(['boss', 'wpn', 'arm', 'jwl', 'spl', 'boss']), a.boss); const keys = []; if (n === 1) { addGood(G, 'k_gold', 1, 1); keys.push('gold'); } else if (n === 2) { G.keys = G.keys || {}; G.keys[G.fl] = 1; if (M.things.some((t) => t.k === 'cage')) keys.push('cell'); } else gain(G, [{ g: 'k_iron' }], a.x, a.y);
  say(G, { k: 'bossdown', id: a.id, r: 2, n: a.n, boss: a.boss, have: n, need, keys }); floorSays(G, 'bosswin', null, 1); jobTick(G, 'boss', a.boss, 1); if (n >= M.hoods.filter((h) => h.boss && !h.city).length) dareDone(G, 'hoods'); storyCheck(G);
}
function cityDone(G, a) {
  const M = G.M; const H = M.hoods.find((h) => h.city); if (H) H.done = 1; G.bosses[a.boss] = G.fl; M.cleared = 1; count(G, 'city'); if (a.rank === 4) count(G, 'kingdom'); if (a.rank === 5) count(G, 'under'); addBox(G, RANK[a.rank].tier, 'boss', a.boss); if (a.rank > 3) addBox(G, RANK[a.rank].tier, 'adv', a.boss); say(G, { k: 'bossdown', id: a.id, r: a.rank, n: a.n, boss: a.boss }); floorSays(G, 'bosswin', null, 1); if (!G.wet) dareDone(G, 'dry'); if (!(G.ko && G.ko[G.fl])) dareDone(G, 'stand'); G.wet = 0; G.act = G.act.filter((b) => !(b.side === 1 && b.sum)); storyCheck(G); if (a.rank === 5) { G.won = (G.won || 0) + 1; say(G, { k: 'won' }); }
}
const stairsOpen = (G) => !!(G.M && G.M.cleared);

/* ---- knocked out ---- */
function fallen(G) {
  const h = G.hero; if (G.over) return; callOff(G); G.brink = 0; if (G.once) { G.over = 1; say(G, { k: 'over', by: G.killer || '' }); return; }
  const lost = round(G.coins * [0.05, 0.12, 0.2][G.hard]); G.coins -= lost; count(G, 'knocked'); G.ko = G.ko || {}; G.ko[G.fl] = 1; h.st = {}; h.hp = h.mhp; h.dirty = 1; G.fallen = []; if (G.bless) G.bless = null; if (h.meal && h.meal.k === 'shrine') h.meal = null; G.act = G.act.filter((a) => a.hp > 0 || a === h); /* a boss that has won is a little weaker the next time: The Floor has had a word */ let soft = ''; for (const a of G.act) if (a.side === 1 && a.rank > 1 && a.mode === 'hunt' && !a.twin && (a.soft || 0) < 5) { const k = 1 - [0.1, 0.08, 0.05][G.hard]; a.soft = (a.soft || 0) + 1; a.hpf *= k; a.df *= k; a.mhp = max(1, round(a.mhp * k)); a.hp = min(a.hp, a.mhp); soft = a.n; } say(G, { k: 'knocked', by: G.killer || '', lost, soft }); if (G.M.k[0] === 'f') enterPlace(G, 'inn' + G.fl); else h.hp = h.mhp;
}

/* ---- dares and the story ---- */
function dareDone(G, k) { const fl = G.fl, D = (G.dares[fl] = G.dares[fl] || {}); if (D[k] || !G.M || G.M.k[0] !== 'f') return; D[k] = 1; const d = DARES.find((q) => q.k === k); addBox(G, min(5, d.box[0] + floor((fl - 1) / 6)), d.box[1], 'dare'); count(G, 'dares'); say(G, { k: 'dare', d: k }); }
const storyOf = (fl) => STORY[((fl - 1) % 15) + 1], storyStep = (G, fl = G.fl) => { const s = G.story[fl]; return s && !s.done && fl < 16 ? storyOf(fl).st[s.s] : null; };
function storyTick(G, t, x) {
  if (!G.M || G.M.k[0] !== 'f') return; const s = G.story[G.fl], q = storyStep(G); if (!q || q.t !== t) return; if ((t === 'item' && x.k !== q.from) || (t === 'use' && x !== q.what)) return; s.have++; say(G, { k: 'story', have: s.have, n: q.n, q: q.q }); storyCheck(G);
}
function storyCheck(G) {
  const fl = G.fl, s = G.story[fl], S = storyOf(fl), M = floorMap(G, fl); if (!s || s.done || !M || fl > 15) return; for (let i = 0; i < 4; i++) { const q = S.st[s.s]; if (!q) break; const n = q.t === 'hood' ? hoodsWon(M) : q.t === 'city' ? (M.cleared ? 1 : 0) : s.have; s.have = n; if (n < (q.n || 1)) break; s.s++; s.have = 0; say(G, { k: 'storystep', fl, s: s.s }); }
  if (s.s >= S.st.length) { s.done = 1; count(G, 'story'); addBox(G, S.rw.box[0], S.rw.box[1], 'story'); gainXp(G, unitXp(floorLevel(fl)) * 10); say(G, { k: 'storydone', fl }); }
}

/* ---- jobs ---- */
const boardSize = (g) => (g ? 3 : 3), JOBMAX = 6;
/* what hangs on the board of a place. New ones after a while, or when all are taken */
function offers(G, key) { G.board = G.board || {}; const b = G.board[key], g = key.startsWith('g_') ? key.replace(/^g_|\d+$/g, '') : ''; if (b && (b.list.length || G.turn - b.at < 500) && G.turn - b.at < 5000) { /* what cannot be done any more comes down, and something else goes up */ const n = b.list.length, L = b.list.filter((j) => doable(G, j)); if (L.length < n) { b.list.splice(0, n, ...L); pinUp(G, b.list, g, n); } return b.list; } G.board[key] = { at: G.turn, list: pinUp(G, [], g, boardSize(g)) }; return G.board[key].list; }
function pinUp(G, list, g, n) { const pool = g ? GUILD[g].jobs : ['kill', 'kind', 'block', 'fetch', 'bring', 'chest', 'kill', 'secret', 'free', 'arena']; for (let i = 0; i < 12 && list.length < n; i++) { const j = makeJob(G, G.dice.pick(pool), g); if (j && !list.some((q) => q.t === j.t && (q.key || '') === (j.key || ''))) list.push(j); } return list; }
function makeJob(G, t, g) {
  const fl = G.fl, D = G.dice, M = floorMap(G, fl), F = themeOf(fl), j = { id: ++G.nu, g, fl, t, n: 1, have: 0 }, o = {}, usual = F.mon.filter((k) => MON[k].w > 3 && !['run', 'still', 'sneak'].includes(MON[k].ai)); if (!M) return null; let w = 1;
  if (t === 'arena' && !bellOf(M)) t = j.t = 'kill'; if (t === 'free' && !M.things.some((q) => q.k === 'cage' && !q.done)) t = j.t = 'kill'; if (t === 'secret' && !hiddenDoors(G, floorOf(G, fl)).length) t = j.t = 'chest'; if (t === 'fetch' && G.jobs.filter((q) => q.t === 'fetch').length > 2) t = j.t = 'kill';
  if (t === 'brew' && !hasTab(G, 'still')) t = j.t = 'kill';
  if (t === 'kill') { j.key = D.pick(usual); j.n = 5 + D.int(4); o.M = many(MON[j.key].n); o.n = j.n; } else if (t === 'kind') { j.key = MON[D.pick(usual)].kind; j.n = 9 + D.int(5); o.K = KINDS[j.key]; o.n = j.n; w = 1.1; } else if (t === 'block') { w = 1.2; } else if (t === 'fetch') { o.thing = j.key = D.pick(LOSTTHING); o.Thing = cap1(o.thing); j.h = 1 + D.int(4); o.hood = M.hoods[j.h].n; w = 1.1; }
  else if (t === 'bring') { const k = D.pick([...(INGR[((fl - 1) % 15) + 1] || []), 'i_herb', ...(g === 'college' ? ['m_dust', 'i_ink'] : g === 'ledger' ? ['m_iron', 'm_cloth', 'm_leather'] : ['p_heal', 'f_bread', 'm_wood'])].filter((q) => GOOD[q])); j.key = k; j.n = GOOD[k].c === 'mat' ? 5 + D.int(4) : GOOD[k].v > 25 ? 2 : 3 + D.int(3); o.G = many(GOOD[k].n).replace(/^(\w)/, (c) => c.toUpperCase()); o.n = j.n; w = 0.9; } else if (t === 'deliver') { const f = fl < 15 ? fl + 1 : fl; j.key = 'inn' + f; o.to = INN[((f - 1) % 15) + 1].n + ' at ' + INN[((f - 1) % 15) + 1].room + ', floor ' + f; w = 1; }
  else if (t === 'chest') { j.n = 3 + D.int(3); o.n = j.n; w = 0.8; } else if (t === 'cast') { j.n = 15 + D.int(3) * 5; o.n = j.n; w = 0.9; } else if (t === 'brew') { j.n = 2 + D.int(3); o.n = j.n; } else if (t === 'arena') w = 1.3; else if (t === 'secret') w = 1; else if (t === 'free') w = 1;
  const T = D.pick(JOBTEXT[t]); j.nm = fill(T[0], o); j.tx = fill(T[1], o); j.rw = { c: round(coinsFor0(G) * 11 * w), xp: 7 * w, st: g ? (w > 1.05 ? 2 : 1) : 0 }; if (D.chance(0.45)) j.rw.box = [clamp(floor((fl - 1) / 5) + D.int(2), 0, 4), g ? D.pick(['gua', { blunt: 'wpn', quiet: 'jwl', college: 'spl', rites: 'pot', leash: 'pet', cup: 'pot', ledger: 'gua' }[g]]) : D.pick(['adv', 'pot', 'food', 'home', 'wpn', 'arm'])]; else j.rw.g = [randGood(G, D.pick(['potion', 'scroll', 'bomb', 'mat', 'potion']), 1), 2]; return j;
}
function takeJob(G, key, j) { const b = G.board && G.board[key]; if (!b || !b.list.includes(j) || G.jobs.length >= JOBMAX) return false; if (!doable(G, j)) { offers(G, key); return false; } b.list.splice(b.list.indexOf(j), 1); G.jobs.push(j); onFloor(G, j.fl, () => tend(G, 1)); jobTick(G, 'have', '', 0); if (!G.lead) G.track = 'j' + j.id; return true; }
function dropJob(G, j) { const i = G.jobs.indexOf(j); if (i >= 0) G.jobs.splice(i, 1); const M = floorMap(G, j.fl); if (M && j.t === 'fetch') for (const t of M.things.slice()) if (t.k === 'lost' && t.job === j.id) { dropThing(M, t); M.ver = (M.ver || 0) + 1; } }
/* something has happened that a job may have been waiting for */
function jobTick(G, t, x, n) {
  if (t === 'fetch' && typeof x === 'string') { const w = (G.wants || {})[x.slice(2)]; if (w) { w.have += n; say(G, { k: 'note', tx: 'Found. ' + PAL[x.slice(2)].n + ' will be pleased.', i: 'heart' }); } return; }
  for (const j of G.jobs.slice()) { if (j.t === 'bring') { j.have = min(j.n, hasGood(G, j.key)); continue; } const here = j.fl === G.fl; let ok = false; if (j.t === t) ok = t === 'fetch' ? j.id === x : t === 'chest' || t === 'block' || t === 'arena' || t === 'secret' || t === 'free' ? here : t === 'cast' ? true : t === 'brew' ? x === 'brew' : t === 'deliver' ? j.key === x : t === 'kill' ? x && x.k === j.key : false; else if (t === 'kill' && j.t === 'kind') ok = x && x.kind === j.key; if (!ok) continue; j.have = min(j.n, j.have + n); if (j.have >= j.n) payJob(G, j); else if (t !== 'cast' || j.have % 5 === 0) say(G, { k: 'job', nm: j.nm, have: j.have, n: j.n }); }
}
/* jobs that want something brought are paid at any board */
const canHand = (G, j) => j.t === 'bring' && hasGood(G, j.key) >= j.n;
function handIn(G, j) { if (!canHand(G, j)) return false; addGood(G, j.key, -j.n, 1); j.have = j.n; payJob(G, j); return true; }
function payJob(G, j) {
  const i = G.jobs.indexOf(j); if (i >= 0) G.jobs.splice(i, 1); const L = [{ c: j.rw.c }]; if (j.rw.g) L.push({ g: j.rw.g[0], n: j.rw.g[1] }); say(G, { k: 'jobdone', nm: j.nm, g: j.g, rw: j.rw }); gain(G, L, G.hero.x, G.hero.y, 'job'); if (j.rw.box) addBox(G, j.rw.box[0], j.rw.box[1], 'job'); gainXp(G, unitXp(floorLevel(G.fl)) * j.rw.xp); count(G, 'jobs'); if (j.g) standing(G, j.g, j.rw.st); const J = (G.jl = G.jl || {}); J[j.fl] = (J[j.fl] || 0) + 1; if (J[j.fl] === DARES[7].v) { const D = (G.dares[j.fl] = G.dares[j.fl] || {}); if (!D.jobs) { D.jobs = 1; addBox(G, min(5, 1 + floor((j.fl - 1) / 6)), 'home', 'dare'); count(G, 'dares'); say(G, { k: 'dare', d: 'jobs' }); } }
}

/* ---- guilds ---- */
function standing(G, g, n) { const o = G.guild[g]; if (!o) return; const r = guildRank(o.st); o.st += n; const q = guildRank(o.st); if (q > r) { changed(G); reach(G, 'grank', q); addBox(G, min(5, q), 'gua', g); say(G, { k: 'rank', g, r: q }); } }
function joinGuild(G, g) { if (G.guild[g]) return false; G.guild[g] = { st: 0, learned: [] }; if (!G.badge) G.badge = g; count(G, 'guilds'); changed(G); return true; }
function wearBadge(G, g) { G.badge = g; changed(G); }
/* what the master would teach now */
const lessons = (G, g) => { const o = G.guild[g]; if (!o) return []; const r = guildRank(o.st); return GUILD[g].teach.map((k, i) => ({ k, r: [2, 4][i], ok: r >= [2, 4][i], done: o.learned.includes(k) })); };
function lesson(G, g, k) { const l = lessons(G, g).find((q) => q.k === k); if (!l || !l.ok || l.done) return false; G.guild[g].learned.push(k); learn(G, k, 1); changed(G); return true; }
/* a guild master also trains skills for coins */
const trainCost = (G, sk) => round(coinsFor0(G) * (4 + ((G.hero.sk[sk] || { l: 0 }).l) * 1.5)), GUILDSK = { blunt: ['blunt', 'axe', 'pole', 'shield', 'tough'], quiet: ['dagger', 'sneak', 'dodge', 'search', 'bow'], college: ['fire', 'ice', 'bolt', 'arc', 'wand'], rites: ['holy', 'dark', 'blade', 'tough'], leash: ['beast', 'nature', 'fist', 'pole'], cup: ['brew', 'cook', 'bombs', 'nature'], ledger: ['haggle', 'lead', 'smith', 'search'] };
function train(G, g, sk) { const c = trainCost(G, sk), o = G.hero.sk[sk] = G.hero.sk[sk] || { l: 0, x: 0 }; if (G.coins < c || o.l >= SKILLMAX || !GUILDSK[g].includes(sk) || o.l >= 4 + 3 * guildRank(G.guild[g].st)) return false; G.coins -= c; count(G, 'spent', c); practise(G, sk, practice(o.l) + 0.01 - o.x); return true; }
