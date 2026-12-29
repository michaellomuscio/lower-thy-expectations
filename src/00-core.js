/* ===== small helpers. Files numbered under 30 are the rules: no page, no clock, no Math.random. All chance comes out of a Dice whose one number is saved with the game ===== */
const { min, max, abs, floor, ceil, round, sqrt, sin, cos, tan, atan2, hypot, pow, exp, sign, PI } = Math, TAU = PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, inv = (a, b, v) => clamp((v - a) / (b - a), 0, 1);
const mul32 = (s) => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return [s, ((t ^ (t >>> 14)) >>> 0) / 4294967296]; };
class Dice {
  constructor(seed) { this.s = seed | 0; }
  next() { const [s, v] = mul32(this.s); this.s = s; return v; } int(n) { return floor(this.next() * n); } range(a, b) { return a + floor(this.next() * (b - a + 1)); } real(a, b) { return a + this.next() * (b - a); }
  pick(a) { return a[floor(this.next() * a.length)]; } chance(p) { return this.next() < p; } shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = floor(this.next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  /* one of the list, the likelier the larger f(it) */
  weigh(a, f) { let s = 0; const w = a.map((x) => { const v = max(0, f(x)); s += v; return v; }); if (!s) return a.length ? this.pick(a) : undefined; let r = this.next() * s; for (let i = 0; i < a.length; i++) if ((r -= w[i]) < 0) return a[i]; return a[a.length - 1]; }
}
const seedOf = (text) => { let h = 2166136261; for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); } return h | 0; };
const clone = (o) => JSON.parse(JSON.stringify(o));
/* the six tiers, for boxes and for everything inside them */
const TIERS = [{ id: 'common', n: 'Common', col: '#a9713f' }, { id: 'bronze', n: 'Bronze', col: '#d3823c' }, { id: 'silver', n: 'Silver', col: '#c9d3e0' }, { id: 'gold', n: 'Gold', col: '#ffcb3d' }, { id: 'platinum', n: 'Platinum', col: '#9ff0ea' }, { id: 'celestial', n: 'Celestial', col: '#c79bff' }];
/* how numbers grow: seven and a half percent a level. A level 45 hero hits 24 times as hard as on the first day */
const GROW = Array.from({ length: 140 }, (_, i) => pow(1.075, max(0, i - 1))), grow = (l) => GROW[clamp(round(l), 0, 139)];
/* the eight directions, straight ones first */
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [-1, -1], [1, -1]];
const cheb = (ax, ay, bx, by) => max(abs(ax - bx), abs(ay - by));
/* 1240 -> 1,240 */
const nice = (n) => String(round(n)).replace(/\B(?=(\d{3})+$)/g, ',');
const plural = (n, s, p) => (n > 999 ? nice(n) : n) + ' ' + (n === 1 ? s : p || s + 's'), cap1 = (s) => s[0].toUpperCase() + s.slice(1), aAn = (s) => (/^[aeiou]/i.test(s) && !/^(uni|one\b|eu)/i.test(s) ? 'an ' : 'a ') + s;
/* a set of yes/no for every tile, as short text for the save */
const packBits = (a) => { let s = ''; for (let i = 0; i < a.length; i += 6) { let v = 0; for (let k = 0; k < 6; k++) if (a[i + k]) v |= 1 << k; s += String.fromCharCode(v < 26 ? 65 + v : v < 52 ? 71 + v : v < 62 ? v - 4 : v === 62 ? 45 : 95); } return s; };
const openBits = (s, n) => { const a = new Uint8Array(n); for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i), v = c === 45 ? 62 : c === 95 ? 63 : c < 58 ? c + 4 : c < 91 ? c - 65 : c - 71; for (let k = 0; k < 6; k++) if (i * 6 + k < n) a[i * 6 + k] = (v >> k) & 1; } return a; };
