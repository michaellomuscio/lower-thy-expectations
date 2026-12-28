// nobody is ever locked in: node test/stuck.cjs
const S = require('../dist/sim.cjs'); let bad = 0; const ok = (q, t, m) => { if (!q) { bad++; console.log('WRONG', t, m === undefined ? '' : JSON.stringify(m)); } };
for (let s = 0; s < 40; s++) {
  const G = S.newGame({ n: 'T', race: S.RACES[s % 12], cls: S.CLASSES[s % 13], look: { s: 0, h: 0, st: 0 }, hard: 1, seed: 300 + s }); const h = G.hero, M = G.M; ok(!S.cutOff(G), 'not cut off at the start', s);
  /* a ring of shelves around the hero */ const shelf = S.GID.shelf; let n = 0; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if ((x || y) && S.tileAt(M, h.x + x, h.y + y) === S.FLO) { M.g[(h.y + y) * M.w + h.x + x] = shelf; n++; } G.act = G.act.filter((a) => a === h); const o = [h.x, h.y]; M.start = [h.x, h.y];
  /* the start itself is inside the ring: look for another place to call the mainland */ const far = M.things.find((t) => t.k === 'port'); M.start = [far.x, far.y + 1]; ok(S.cutOff(G), 'shelves all around', [s, n]); ok(S.freeHero(G), 'moved over', s); ok(!S.cutOff(G), 'and free again', s); ok(S.cheb(h.x, h.y, ...o) < 5, 'not far', [o, [h.x, h.y]]);
}
/* teleports never end in a pocket */
let t = 0, c = 0; for (let s = 0; s < 14; s++) { const G = S.newGame({ n: 'T', race: 'elf', cls: 'wizard', look: { s: 0, h: 0, st: 0 }, hard: 1, seed: 900 + s }); for (let fl = 2; fl <= 15; fl += 2) { S.arrive(G, fl, 'down'); for (let i = 0; i < 12; i++) { G.hero.hp = G.hero.mhp; S.teleport(G, G.hero); G.ev = []; t++; if (S.cutOff(G)) c++; } } } ok(c === 0, 'teleports', [c, t]);
console.log(bad ? bad + ' WRONG' : 'stuck: all good, ' + t + ' teleports');
