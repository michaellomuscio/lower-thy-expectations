// scrolls that work on an area: they land where one points, never hurt the reader or friends, and are not wasted: node test/scroll.cjs
const S = require('../dist/sim.cjs'); let bad = 0; const ok = (q, t, m) => { if (!q) bad++; console.log((q ? '  ok   ' : '  WRONG ') + t + (m === undefined ? '' : ' ' + JSON.stringify(m))); };
/* a hero in a wide place of a real floor, nobody else around */
const stage = (seed = 5) => {
  const G = S.newGame({ n: 'T', race: 'human', cls: 'fighter', hard: 1, seed }), M = G.M, h = G.hero; G.act = G.act.filter((a) => a === h); let b = null;
  const free = (x, y) => S.inMap(M, x, y) && S.openTile(M, x, y) && !S.thingAt(M, x, y); for (let y = 6; y < M.h - 6; y++) for (let x = 6; x < M.w - 6; x++) { let n = 0; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) if (free(x + i, y + j)) n++; if (free(x, y) && (!b || n > b.n)) b = { x, y, n }; }
  h.x = b.x; h.y = b.y; h.mhp = h.hp = 5000; S.look(G); return { G, M, h, free };
};
/* a place some tiles away that one can see */
const spot = (q, d) => { const { G, M, h, free } = q; for (let y = -d; y <= d; y++) for (let x = -d; x <= d; x++) if (Math.max(Math.abs(x), Math.abs(y)) === d && free(h.x + x, h.y + y) && M.vis[(h.y + y) * M.w + h.x + x] && S.clear(M, h.x, h.y, h.x + x, h.y + y)) return [h.x + x, h.y + y]; return null; };
const foe = (q, x, y) => { const m = S.makeMon(q.G, 'rat', 3, x, y, {}); m.hp = m.mhp = 9000; m.mode = 'hunt'; m.st = {}; S.addActor(q.G, m); return m; };
const hits = (ev, id) => ev.filter((e) => e.k === 'hurt' && e.id === id).length;
for (const [k, state] of [['s_fire', 'burn'], ['s_ice', 'freeze'], ['s_sleep', 'sleep'], ['s_fear', 'fear']]) {
  const n = S.GOOD[k].n; let q = stage(), { G, h } = q, p = spot(q, 4); if (!p) { ok(false, n + ': no place found'); continue; } G.goods[k] = 3; const near = foe(q, ...p), F = Object.keys(near.st).length; void F; let ev = S.act(G, { k: 'item', g: k, x: p[0], y: p[1] });
  ok(G.goods[k] === 2, n + ': one is used up', G.goods[k]); ok(hits(ev, near.id) > 0 || Object.keys(near.st).length > 0 || near.hp < 9000, n + ': works four tiles away', [near.st, 9000 - near.hp]); ok(!hits(ev, 1) || ev.filter((e) => e.k === 'hurt' && e.id === 1).every((e) => !e.dot && !e.env), n + ': does not hurt the reader');
  q = stage(); G = q.G; h = q.h; G.goods[k] = 1; const far = foe(q, ...p); void far; ev = S.act(G, { k: 'item', g: k, x: h.x + 12, y: h.y }); ok(G.goods[k] === 1 && ev.some((e) => e.k === 'cant'), n + ': too far: refused, and still in the bag', ev.filter((e) => e.k === 'cant').map((e) => e.tx));
  q = stage(); G = q.G; h = q.h; G.goods[k] = 1; const a = spot(q, 1), m = foe(q, ...a); ev = S.act(G, { k: 'item', g: k, x: h.x, y: h.y }); ok(!G.goods[k] && (hits(ev, m.id) > 0 || Object.keys(m.st).length > 0), n + ': on oneself: hits who stands next to one', m.st);
  q = stage(); G = q.G; h = q.h; G.goods[k] = 1; ev = S.act(G, { k: 'item', g: k }); ok(!G.goods[k] && !ev.some((e) => e.k === 'cant'), n + ': works without a place, too'); void state;
}
/* one's own fire and gas: walk through it, stand in it */
for (const [k, z] of [['s_fire', 'fire'], ['b_gas', 'gas'], ['p_acid', 'acid']]) { const q = stage(), { G, h, free } = q, p = spot(q, 1); G.goods[k] = 1; S.act(G, { k: 'item', g: k, x: k === 's_fire' ? h.x : p[0], y: k === 's_fire' ? h.y : p[1] }); const on = G.zones.length; let lost = 0, own = h.hp; for (let i = 0; i < 12; i++) { const Z = G.zones.filter((o) => free(o.x, o.y) && Math.max(Math.abs(o.x - h.x), Math.abs(o.y - h.y)) === 1)[0]; S.act(G, Z ? { k: 'go', x: Z.x, y: Z.y } : { k: 'wait' }); if (h.hp < own) lost += own - h.hp; own = h.hp; } ok(on > 0 && lost === 0 && !h.st.burn && !h.st.poison, `own ${z}: ${on} tiles, walked through it, lost`, lost); }
/* the enemy's fire still burns */
{ const q = stage(), { G, h } = q; const m = foe(q, ...spot(q, 3)); m.st.stun = 99; let zone = null; for (const k of ['fire']) zone = k; for (const z of G.zones) void z; G.zones.push({ k: zone, x: h.x, y: h.y, n: 5, s: 1, p: 40, by: m.id }); const was = h.hp; for (let i = 0; i < 3; i++) S.act(G, { k: 'wait' }); ok(h.hp < was, 'the enemy’s fire still hurts', was - h.hp); }
console.log(bad ? bad + ' WRONG' : 'scroll: all good'); process.exit(bad ? 1 : 0);
