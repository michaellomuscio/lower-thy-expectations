/* ===== the group pictures. Every one gives back a drawn sheet. Sizes are in the small dots of the game, three or more of them make one dot of the finished picture ===== */
const at9 = (fl, o = {}) => { const G = newGame({ n: 'Hazel', race: 'human', cls: 'wizard', look: { s: 1, h: 2, st: 1 }, seed: 7, hard: 1, ...o }); G.deep = fl; arrive(G, fl, fl > 1 ? 'down' : 'start'); return G; };
/* a fight with the boss of a floor, put on stage. at: who stands where, seen from the boss. ev: what happens, in the words the rules use. t: pictures until the photo */
const fight9 = (w, h, S, { fl, eye, crew, foes = [], ev, t, dress, seed = 7, cls = 'fighter', race = 'human' }) => {
  const G = at9(fl, { race, cls, seed }), b = G.act.find((a) => a.rank >= 3), who = { boss: b, me: G.hero }, piece = (k, t9) => ({ u: ++G.nu, k, l: 20, t: t9, m: {} }); G.hero.l = 30; G.act = [G.hero, b]; b.mode = 'hunt'; for (const k in dress || {}) G.hero.gear[k] = piece(...dress[k]); changed(G);
  for (const [n, k, x, y] of crew) { if (k === 'me') { G.hero.x = b.x + x; G.hero.y = b.y + y; continue; } let a; if (PAL[k]) { G.pals[k] = { gear: {}, fl }; a = makePal(G, k, b.x + x, b.y + y); } else { const p = newPet(G, k, 30); p.bond = 60; G.pets.push(p); a = makePet(G, p, b.x + x, b.y + y); } who[n] = a; G.act.push(a); }
  for (const [n, k, x, y] of foes) { const m = makeMon(G, k, fl, b.x + x, b.y + y); m.mode = 'hunt'; who[n] = m; G.act.push(m); } G.M.things = G.M.things.filter((q) => abs(q.x - b.x) > 14 || abs(q.y - b.y) > 7 || ['torch', 'column'].includes(q.k));
  return Studio.shot(G, w, h, b.x + eye[0], b.y + eye[1], S, { t: 0, before(V, H) { for (let i = 0; i < 20; i++) { V.seeFog(1); H.tick(1 / 30); V.frame(1 / 30); } H.now = max(H.now, H.end); const T0 = H.now; for (const [n, list] of ev(who, b)) H.play(list, T0 + n / 30); for (let i = 0; i < t; i++) { H.tick(1 / 30); V.frame(1 / 30); } } });
};
const TOMATO = (o) => ({ fl: 9, dress: { main: ['broad', 3], off: ['kite', 3], body: ['plate', 3], head: ['helm', 3], back: ['cloak', 4], feet: ['greaves', 3], hands: ['gauntlets', 3] },
  crew: [['me', 'me', -2, 1], ['hester', 'hester', -5, 0], ['tansy', 'tansy', -6, 1], ['basil', 'basil', -7, 0], ['drake', 'drakelet', -3, -1], ['slime', 'slime', -3, 2]], foes: [['b1', 'beetle', -1, 2], ['b2', 'beetle', 2, 1], ['f1', 'snapper', 3, 0], ['f2', 'wasp', 2, -1]],
  ev: (w, b) => [[0, [{ k: 'mark', id: b.id, tiles: [[-3, 0], [-2, 0], [-4, 0], [-1, 0], [-3, 1], [-2, 1], [-4, 1], [-1, 1]].map(([x, y]) => [b.x + x, b.y + y]), el: 'phys', tx: 'Feelings' }]], [9, [{ k: 'swing', id: w.me.id, to: b.id, x: b.x, y: b.y }, { k: 'hurt', id: b.id, by: w.me.id, d: 348, crit: 1, el: 'phys', hp: 4000 }]], [4, [{ k: 'cast', id: w.hester.id, ab: 'fireball', sh: 'ball', el: 'fire', x: w.b1.x, y: w.b1.y, a: 1 }, { k: 'hurt', id: w.b1.id, by: w.hester.id, d: 212, el: 'fire', hp: 60 }]], [2, [{ k: 'cast', id: w.tansy.id, ab: 'mend', sh: 'one', el: 'holy', x: w.me.x, y: w.me.y }, { k: 'heal', id: w.me.id, d: 96, hp: 900 }]]], ...o });
const POSTERS = {
  /* the fifteen floors, each at its liveliest spot */
  floors() {
    const cw = 208, ch = 124, gap = 4, cols = 3, S = 26, X = Studio.sheet(cols * (cw + gap) + gap, 5 * (ch + gap) + gap);
    for (let fl = 1; fl <= 15; fl++) {
      const G = at9(fl), M = G.M, rx = cw / S / 2, ry = ch / (S * sin(TILT)) / 2; let best = null; for (const r of M.rooms) { if (r.k === 'city' || r.k === 'lair') continue; const cx = r.x + (r.w - 1) / 2, cy = r.y + (r.h - 1) / 2; let v = 0; const kinds = new Set(); for (const t of M.things) if (abs(t.x - cx) < rx && abs(t.y - cy) < ry) { kinds.add(t.k + (t.p || t.g || '')); v += t.k === 'prop' ? 0.6 : t.k === 'port' || t.k === 'stall' ? 0.5 : 1; } for (const a of G.act) if (abs(a.x - cx) < rx - 0.5 && abs(a.y - cy) < ry - 0.5) { v += a.rank ? 6 : 3; kinds.add(a.k); } v += kinds.size * 1.5 + min(r.w * r.h, 70) / 14; if (!best || v > best.v) best = { v, cx, cy, r }; }
      for (const a of G.act) if (a !== G.hero) a.mode = 'hunt'; const cv = Studio.shot(G, cw, ch, best.cx, best.cy, S, { t: 30 }), i = fl - 1, x = gap + (i % cols) * (cw + gap), y = gap + floor(i / cols) * (ch + gap); X.drawImage(cv, x, y); Studio.text(X, `${fl}  ${FLOOR[fl].n}`, x + 6, y + ch - 8, { fat: 0, k: 1, c: '#ffcb3d' });
    }
    return X;
  },
  /* the city boss of every floor, at home */
  bosses() {
    const cw = 126, ch = 118, gap = 2, cols = 5, X = Studio.sheet(cols * (cw + gap) + gap, 3 * (ch + gap) + gap);
    for (let fl = 1; fl <= 15; fl++) {
      const G = at9(fl), b = G.act.find((a) => a.rank >= 3), e = Studio.extent(modelOf(G, b), RANK[b.rank].sc), S = clamp(floor(min((cw - 6) / (e[1] - e[0]), (ch - 22) / (e[3] - e[2])) * (fl === 15 ? 0.76 : 1)), 24, 60), up = (ch - 22) / 2 / S; for (const a of G.act) if (a !== G.hero) a.mode = 'hunt';
      const cv = Studio.shot(G, cw, ch, b.x + (e[0] + e[1]) / 2, b.y - ((e[2] + e[3]) / 2 - 8 / S) / sin(TILT), S, { t: 30 }), i = fl - 1, x = gap + (i % cols) * (cw + gap), y = gap + floor(i / cols) * (ch + gap); X.drawImage(cv, x, y); Studio.text(X, b.n, x + cw / 2, y + ch - 6, { mid: 1, c: '#ffcb3d' });
    }
    return X;
  },
  races() { const L = RACES.map((r, i) => { const c = ['fighter', 'berserker', 'ranger', 'rogue', 'monk', 'necromancer', 'cleric', 'tinkerer', 'bard', 'janitor', 'beastmaster', 'wizard'][i], G = newGame({ n: 'x', race: r, cls: c, look: { s: i % 3, h: i % 4, st: i % 3 }, seed: 3, hard: 1 }), l = heroLook(G.hero); return { key: folkKey(l), n: RACE[r].n }; }); return this.named(L, 6, 80, 1.3, 1.72); },
  classes() { const R = ['human', 'orc', 'goblin', 'elf', 'human', 'dwarf', 'bones', 'catling', 'skink', 'ratling', 'human', 'dwarf', 'capling'], L = CLASSES.map((c, i) => { const G = newGame({ n: 'x', race: R[i], cls: c, look: { s: (i + 1) % 3, h: (i + 2) % 4, st: i % 3 }, seed: 3, hard: 1 }); return { key: folkKey(heroLook(G.hero)), n: CLASS[c].n }; }); return this.named(L, 7, 72, 1.24, 1.78, { stone: '#3f4a5e' }); },
  named(L, cols, S, gap, row, o = {}) { const w = o.w || 640, C = Studio.crowd(L, { w, cols, S, gap, row, top: 1.32, foot: 0.52, ...o }), X = Studio.sheet(w, C.h); X.drawImage(C.cv, 0, 0); L.forEach((q, i) => { const [x, y] = C.at[i]; Studio.text(X, q.n, x, y + 0.37 * S, { mid: 1, c: q.c || '#fff8ea' }); if (q.s) Studio.text(X, q.s, x, y + 0.37 * S + 11, { mid: 1, c: '#b9a8d4' }); }); return X; },
  pets() { const L = PETS.map((k) => ({ key: MODEL['pet_' + k] ? 'pet_' + k : PET[k].b, n: PET[k].n })); return this.named(L, 9, 61, 1.15, 1.6, { stone: '#44543c', top: 1.2 }); },
  friends() { const L = PALS.map((k) => ({ key: palLook(k), n: PAL[k].n })); return this.named(L, 7, 72, 1.24, 1.8, { stone: '#5a4438', top: 1.38 }); },
  boxes() { const L = TIERS.map((t, i) => ({ key: 'box' + i, n: t.n, c: t.col, parts: { lid: [0, 0, 0], lock: [0, 0, 0], body: [0, 0, 0], halo: [0, 0, 0, 0, 0, 0, 0] }, yaw: 0.1 })); return this.named(L, 6, 80, 1.3, 1.6, { stone: '#3c2f4c', top: 1.1 }); },
  /* everybody who lives down there, and everything that lies around */
  monsters() { const L = Object.keys(MON).filter((k) => MODEL[k]).map((k) => [k, 6]); return Studio.wall(L, 15, 41, 44); },
  hoodbosses() { const L = Object.keys(NBOSS).map((k) => [NBOSS[k].b + (NBOSS[k].hat && HAT[NBOSS[k].hat] ? '+' + NBOSS[k].hat : ''), 3]); return Studio.wall(L, 15, 41, 46); },
  goods() { const O = ['potion', 'scroll', 'bomb', 'gadget', 'food', 'treat', 'key', 'ingr', 'mat', 'furn', 'egg', 'book'], L = Object.keys(GOOD).filter((k) => O.includes(GOOD[k].c)).sort((a, b) => O.indexOf(GOOD[a].c) - O.indexOf(GOOD[b].c) || (GOOD[a].t || 0) - (GOOD[b].t || 0)).map((k) => [ITEM.good(k), GOOD[k].t || 0]); return Studio.wall(L, 27, 22, 24, 1); },
  gear() { const L = Object.keys(UNIQ).filter((k) => !UNIQ[k].mw).map((k) => ['i:' + UNIQ[k].b + ':' + 3 + ':' + k, 3]).concat(MASTERS.map((k) => ['i:' + UNIQ[k].b + ':5:' + k, 5])); return Studio.wall(L, 26, 23, 25, 1); },
  /* one's own house, as large as it gets, with all three rooms and every table */
  house() {
    const G = at9(6, { cls: 'wizard' }), R = {}; for (const r of ROOMS) R[r] = 3; G.home.size = 4; G.home.dx = 5; G.home.rooms = R; G.home.tl = { bench: 5, stove: 4, still: 3, desk: 2, enchant: 5, sapper: 1, engin: 4 }; G.home.furn = []; G.home.plants = 3;
    for (const [k, x, y] of [['bed', 0, 0], ['clock', 1, 0], ['bench', 2, 0], ['stove', 4, 0], ['still', 6, 0], ['desk', 7, 0], ['enchant', 8, 0], ['sapper', 9, 0], ['engin', 10, 0], ['rug2', 1, 5], ['fire', 0, 3], ['armchair', 0, 5], ['shelf', 0, 7], ['globe', 0, 8], ['piano', 2, 8], ['rug', 5, 3], ['rug3', 9, 5], ['chair', 9, 3], ['table', 10, 3], ['tank', 11, 5], ['throne', 11, 3], ['armor', 11, 7], ['plant', 11, 8], ['plant2', 8, 8], ['lampf', 3, 5], ['chest', 4, 8], ['juke', 9, 8], ['nest', 11, 6], ['gnome', 7, 8]]) if (furnFits(G, k, x, y)) G.home.furn.push({ k, x, y }); else console.log('no room: ' + k);
    changed(G); enterPlace(G, 'home'); const w = 620, h = 552, S = 27, X = Studio.sheet(w, h), cv = Studio.shot(G, w, h, (G.M.w - 1) / 2, (G.M.h - 1) / 2 - 0.4, S, { t: 60 }); X.drawImage(cv, 0, 0); return X;
  },
  banner(t = 19) { const X = Studio.sheet(800, 320); X.drawImage(fight9(800, 320, 56, TOMATO({ eye: [-2, -0.6], t })), 0, 0); Studio.logo(X, 400, 12, 3); X.k9 = 2; return X; },
  card(t = 19) { const X = Studio.sheet(600, 315); X.drawImage(fight9(600, 315, 50, TOMATO({ eye: [-1.9, -1.6], t })), 0, 0); Studio.logo(X, 300, 10, 3, 1); X.k9 = 2; return X; },
  /* the example of the README: a creature in three lines */
  pudding() { MODEL.pudding = blobM({ c: '#8a4a22+', more(g) { g.ball('#fff2d0', 0, 0.4, 0, 0.1).ball('#e03a4a+', 0, 0.52, 0, 0.05); } }); const C = Studio.crowd([{ key: 'pudding' }, { key: 'slime' }], { w: 320, cols: 2, S: 66, gap: 1.7, row: 1.2, top: 1.05, foot: 0.5 }), X = Studio.sheet(320, C.h); X.drawImage(C.cv, 0, 0); return X; },
  icon() { const n = 64, X = Studio.sheet(n, n, '#2b1c40'); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = hypot(x - 31.5, y - 36) / 40, k = d < 0.38 ? '#8d63d6' : d < 0.6 ? '#6f49b4' : d < 0.84 ? '#523487' : '#3b2563'; X.fillStyle = (x + y) % 2 && (abs(d - 0.38) < 0.04 || abs(d - 0.6) < 0.04 || abs(d - 0.84) < 0.04) ? '#5d3d98' : k; X.fillRect(x, y, 1, 1); } const im = Studio.pics.shoot('mimic', 54, 54, { big: 1, yaw: 0.35, t: 0.2 }), c = document.createElement('canvas'); c.width = 54; c.height = 54; c.getContext('2d').putImageData(im, 0, 0); X.fillStyle = '#2a1a48'; for (let y = 0; y < 7; y++) { const w = round(sqrt(1 - ((y - 3) / 3.6) ** 2) * 25); X.fillRect(32 - w, 49 + y, w * 2, 1); } X.drawImage(c, 5, 4); X.k9 = 8; return X; },
};
