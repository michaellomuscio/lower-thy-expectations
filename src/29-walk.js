/* ===== finding the way for the hero: tap somewhere far away, or let the hero look around alone ===== */
/* a boss that would be a hard fight and has not noticed anybody can wait. Its room stays closed for walking and exploring alone as long as there is something else to look at or a way around */
const laterBoss = (G, a) => a.side === 1 && a.rank > 1 && a.hp > 0 && a.hp >= a.mhp && a.mode !== 'hunt' && foeStrength(G, a) > 1.05 * strength(G);
let SHUT = null; const inRect = (r, x, y) => x >= r.x - 1 && x <= r.x + r.w && y >= r.y - 1 && y <= r.y + r.h;
const laterRooms = (G, F = G) => (F.M.k[0] !== 'f' ? [] : F.act.filter((a) => a.hx !== undefined && laterBoss(G, a)).map((a) => F.M.rooms.find((r) => a.hx >= r.x && a.hx < r.x + r.w && a.hy >= r.y && a.hy < r.y + r.h)).filter(Boolean)), shutRooms = (G) => laterRooms(G).filter((r) => !inRect(r, G.hero.x, G.hero.y));
const withShut = (R, f) => { SHUT = R; try { return f(); } finally { SHUT = null; } };
/* where the hero would walk of their own accord: nothing that hurts, nobody in the way */
const badZone = (G, x, y) => { for (const z of G.zones) if (z.x === x && z.y === y && z.s !== 0 && (ZONE[z.k].d || ZONE[z.k].st) && !ZONE[z.k].h) return true; return false; };
function walkable(G, x, y, through) { const M = G.M; if (!M.seen[y * M.w + x] || (SHUT && SHUT.some((r) => inRect(r, x, y)))) return false; const k = tileAt(M, x, y); if (k !== FLO && k !== DOOR) return false; const g = GROUND[GKEY[M.g[y * M.w + x]]], h = G.hero; if (g && g.no) return false; if (g && (g.hurt || g.zap || g.burn) && !flies(h) && through !== 2) return false; const t = thingAt(M, x, y); if (t && ((SOLID.has(t.k) && !(through && (t.k === 'barrel' || t.k === 'crate' || t.k === 'vase'))) || (t.k === 'trap' && !t.hid && !t.done))) return false; if (!through && badZone(G, x, y)) return false; const a = actorAt(G, x, y); /* what is rooted in a doorway is in the way only while one sees it: then one deals with it */ return !(a && a !== h && (a.side === 2 || (a.ai === 'still' && !through) || (a.side === 1 && !a.hid && M.vis[y * M.w + x]))); }
/* steps from the hero to every tile they would walk to */
const heroFlood = (G, limit, through) => { through = through || (badZone(G, G.hero.x, G.hero.y) ? 1 : 0); const k = [G.t, G.turn, G.hero.x, G.hero.y, G.M.k, G.M.ver, G.M.nseen, G.zones.length, G.act.length, through, limit || 0, SHUT ? SHUT.map((r) => r.x + '.' + r.y).join('/') : ''].join(); if (G._ffk !== k) { G._ff = flood(G.M, G.hero.x, G.hero.y, (x, y) => walkable(G, x, y, through), limit); G._ffk = k; } return G._ff; };
/* the best tile to stand on for reaching something that one cannot walk onto: [x, y, steps] or null */
function besides(M, f, tx, ty) { let b = null; for (const [a, c] of DIRS) { const x = tx + a, y = ty + c; if (!inMap(M, x, y) || f[y * M.w + x] < 0) continue; if (a && c && (tileAt(M, tx, ty) !== FLO || tileAt(M, x, y) !== FLO || (tileAt(M, tx, y) !== FLO && tileAt(M, x, ty) !== FLO))) continue; const d = f[y * M.w + x] + (a && c ? 0.4 : 0); if (!b || d < b[2]) b = [x, y, d]; } return b; }
/* the way to a tile as a list of steps, or null. near: stopping next to it is enough */
function wayTo(G, tx, ty, near) { const R = SHUT ? [] : shutRooms(G).filter((r) => !inRect(r, tx, ty)), w = R.length ? withShut(R, () => wayBy(G, tx, ty, near) || wayBy(G, tx, ty, near, 1)) : null; if (w) return w; return wayBy(G, tx, ty, near) || wayBy(G, tx, ty, near, 1) || wayBy(G, tx, ty, near, 2); }
function wayBy(G, tx, ty, near, through) {
  const M = G.M, h = G.hero, f = heroFlood(G, undefined, through), goal = f[ty * M.w + tx] >= 0 && !near ? [tx, ty] : besides(M, f, tx, ty); return goal ? wayBack(M, f, h.x, h.y, goal) : null;
}
/* from a tile back to where the steps were counted from, turned around: the list of steps */
function wayBack(M, f, x0, y0, goal) {
  const W = M.w, path = []; let [x, y] = goal, guard = 0; while ((x !== x0 || y !== y0) && guard++ < 4000) { path.push([x, y]); const d = f[y * W + x]; let n = null; for (let k = 0; k < 8 && !n; k++) { const px = x - DIRS[k][0], py = y - DIRS[k][1]; if (!inMap(M, px, py) || f[py * W + px] !== d - 1) continue; if (k > 3 && (tileAt(M, x, y) === DOOR || tileAt(M, px, py) === DOOR || (tileAt(M, x, py) !== FLO && tileAt(M, px, y) !== FLO))) continue; n = [px, py]; } if (!n) return null; [x, y] = n; } return path.reverse();
}
/* what one opens or picks up in passing. The three things in a vault: one walks up to them once, and is asked */
const HANDY = (G, t) => (t.k === 'chest' && (!t.lock || hasGood(G, 'k_iron'))) || t.k === 'lost' || t.k === 'drop' || (!t.done && (t.k === 'bookc' || t.k === 'cauld' || t.k === 'cage' || (t.k === 'ped' && !t.saw)));
/* the next thing to walk to when one just looks around: { x, y, use } or null when all is seen */
function exploreGoal(G, through) {
  if (!through && !SHUT) { const R = shutRooms(G), g = R.length ? withShut(R, () => exploreGoal(G)) : null; if (g) return g; } const M = G.M, W = M.w, f = heroFlood(G, undefined, through);
  let b = null, bs = 1e9, b8 = null, bd = 1e9; for (const t of M.things) { const i = t.y * W + t.x; if ((!M.seen[i] && !t.known) || !HANDY(G, t)) continue; let d = 1e9; if (SOLID.has(t.k)) { const q = besides(M, f, t.x, t.y); if (q) d = q[2]; } else if (f[i] >= 0) d = f[i]; if (d < 1e8 && d - 7 < bs) { bs = d - 7; b = { x: t.x, y: t.y, use: SOLID.has(t.k) ? 1 : 0, t }; } }
  /* a locked door gets tried, and opened as soon as there is a key for it */
  for (const k in M.locks || {}) { const i = +k, x = i % W, y = (i / W) | 0; if (M.t[i] !== LOCK || !M.seen[i] || !worthTry(G, i)) continue; const q = besides(M, f, x, y); if (q && q[2] - 3 < bs) { bs = q[2] - 3; b = { x, y, use: 1, door: 1 }; } }
  for (let i = 0; i < f.length; i++) { if (f[i] < 0 || f[i] >= bs) continue; const x = i % W, y = (i / W) | 0; if (!f[i]) continue; let un = 0; for (let k = 0; k < 4; k++) { const a = x + DIRS[k][0], c = y + DIRS[k][1]; if (inMap(M, a, c) && !M.seen[c * W + a]) { un = 1; break; } } if (un) { const c = f[i]; if (c < bs) { bs = c; b = { x, y, use: 0 }; } } else if (!b && f[i] < bd) for (let k = 4; k < 8; k++) { /* around a corner, past the lava */ const a = x + DIRS[k][0], c = y + DIRS[k][1]; if (inMap(M, a, c) && !M.seen[c * W + a] && (M.t[y * W + a] === FLO || M.t[c * W + x] === FLO)) { bd = f[i]; b8 = { x, y, use: 0 }; break; } } } if (!b) b = b8; if (!b && !through && G.zones.length) { const w = exploreGoal(G, 1); if (w) return { ...w, wait: 1 }; } if (!b && !through && G.act.some((a) => a.ai === 'still' && a.side === 1 && a.hp > 0)) { const w = exploreGoal(G, 1); if (w) return w; } if (!b && through !== 2 && !SHUT && seenShare(G) < 0.92) { const w = exploreGoal(G, 2); if (w) return { ...w, hot: 1 }; } return b;
}
/* is there anything to look at besides the rooms of bosses that can wait? */
const moreToSee = (G) => G.M.k[0] === 'f' && !!withShut(laterRooms(G), () => exploreGoal(G));
/* how much of the floor has been walked, 0 to 1 */
const seenShare = (G) => clamp((G.M.nseen || 0) / max(1, walkTiles(G.M)), 0, 1);
/* what is worth knowing about on the map */
const MARKS = { port: 1, chest: 1, down: 1, up: 1, shrine: 1, fount: 1, sphinx: 1, bell: 1, cart: 1, cage: 1, ped: 1, bookc: 1, cauld: 1, lost: 1, keeper: 1, grave: 1, coffin: 1, guest: 1, thread: 1, rootk: 1, bigcry: 1 };
