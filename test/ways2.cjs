// after a piece of furniture is put down, moved, improved or stored: no way leads through it. node test/ways2.cjs
const S = require('../dist/sim.cjs'); let bad = 0, n = 0; const ok = (q, t, m = '') => { n++; if (!q) { bad++; console.log('  WRONG ' + t, m); } };
for (let seed = 1; seed <= 12; seed++) {
  const G = S.newGame({ cls: ['fighter', 'wizard', 'cook'][seed % 3], race: 'human', seed }), D = new S.Dice(seed * 77), K = ['stove', 'still', 'desk', 'enchant', 'sapper', 'engin', 'dummy', 'table']; S.enterPlace(G, 'home'); G.home.size = seed % 5; S.refreshHome(G); G.coins = 1e6; for (const k in S.GOOD) if (S.GOOD[k].c === 'mat') S.addGood(G, k, 900, 1); for (const k of K) S.addGood(G, 'h_' + k, 1, 1);
  const [W, H] = S.ROOMSIZE[G.home.size], all = () => { const [ox, oy] = G.M.at; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (ox + x === G.hero.x && oy + y === G.hero.y) continue; const w = S.wayTo(G, ox + x, oy + y, true); if (w) ok(!w.some(([a, b]) => { const t = S.thingAt(G.M, a, b); return t && ['furn', 'part', 'fix', 'sale'].includes(t.k); }), 'a way leads through a piece', [seed, x, y, JSON.stringify(w)]); } };
  all(); for (const k of K) { for (let i = 0; i < 40 && S.hasGood(G, 'h_' + k); i++) S.placeFurn(G, k, D.int(W), D.int(H)); all(); if (S.TABLE[k]) { S.upTable(G, k); all(); } const f = G.home.furn[D.int(G.home.furn.length)]; for (let i = 0; i < 6; i++) S.moveFurn(G, f, D.int(W), D.int(H)); all(); }
  for (const r of S.ROOMS) { G.coins = 1e6; S.buyRoom(G, r); all(); }
}
console.log(bad ? bad + ' of ' + n + ' WRONG' : 'ways2: all good, ' + n + ' ways'); process.exit(bad ? 1 : 0);
