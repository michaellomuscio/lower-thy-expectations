/* ===== the kit for everything that is not the battle itself: elements, buttons, sheets, sizes ===== */
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
/* el('div.name.other', {text, html, on: {click}, style, data}, ...children) */
function el(q, o, ...kids) {
  const [tag, ...cls] = q.split('.'), e = document.createElement(tag || 'div'); if (cls.length) e.className = cls.join(' '); if (o && (o.nodeType || typeof o === 'string' || Array.isArray(o))) { kids.unshift(o); o = null; }
  for (const k in o || {}) { const v = o[k]; if (v === undefined || v === null) continue; if (k === 'on') for (const n in v) e.addEventListener(n, v[n]); else if (k === 'text') e.textContent = v; else if (k === 'style') for (const s in v) s[0] === '-' ? e.style.setProperty(s, v[s]) : (e.style[s] = v[s]); else if (k === 'cls') e.className += ' ' + v; else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v); }
  for (const c of kids.flat(3)) if (c !== null && c !== undefined && c !== false) e.append(c); return e;
}
/* new contents. What is null is left out */
const refill = (e, ...kids) => e.replaceChildren(...kids.flat(3).filter((k) => k !== null && k !== undefined && k !== false));
/* more contents, lists too */
const addTo = (e, ...kids) => { e.append(...kids.flat(3).filter((k) => k !== null && k !== undefined && k !== false)); return e; };
/* a small icon made of dots */
const ico = (n, k = 1) => { const p = icoUrl(n); return el('i.ico', { style: { backgroundImage: p.u, width: `calc(var(--d)*${p.w * k})`, height: `calc(var(--d)*${p.h * k})` }, 'aria-hidden': 'true' }); };
/* a button. f: what it does. o.icon, o.cls, o.sound */
function btn(text, f, o = {}) { const b = el('button.b', { cls: o.cls, type: 'button', title: o.title, 'aria-label': o.say || text || o.title, on: { click: (e) => { e.stopPropagation(); b.blur(); if (b.classList.contains('dead')) return Snd.play('no'); Snd.wake(); Snd.play(o.sound || 'tap'); try { f && f(e, b); } catch (x) { oops('button ' + text, x); } } } }, o.icon ? ico(o.icon, o.big || 1) : null, text ? el('span', { text }) : null); if (o.sound === 'back' || text === 'Good') b.dataset.back = 1; return b; }
/* one step back, at the bottom of a sheet */
const backBtn = (s) => btn('Back', () => s.shut(), { cls: 'plain wide', sound: 'back' });
/* the wall behind every page */
const brickUrl = () => { const c = document.createElement('canvas'), R = new Dice(8); c.width = 64; c.height = 48; const x = c.getContext('2d'); x.fillStyle = '#150c1e'; x.fillRect(0, 0, 64, 48); for (let r = 0; r < 4; r++) for (let k = -1; k < 3; k++) { const X = k * 32 + (r % 2) * 16, Y = r * 12, v = R.next() * 10; x.fillStyle = `rgb(${32 + v},${21 + v * 0.7},${45 + v})`; x.fillRect(X + 1, Y + 1, 30, 10); x.fillStyle = `rgb(${42 + v},${29 + v},${58 + v})`; x.fillRect(X + 1, Y + 1, 30, 1); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(X + 1, Y + 10, 30, 1); for (let i = 0; i < 5; i++) x.fillRect(X + 2 + R.int(27), Y + 2 + R.int(8), 1 + R.int(2), 1); } return `url(${c.toDataURL()})`; };
/* one line in the log for every different mistake; the game goes on */
const oops = (where, e) => { const k = where + String((e && e.message) || e); oops.n = oops.n || new Map(); const n = (oops.n.get(k) || 0) + 1; oops.n.set(k, n); if (n === 1) console.error(where, (e && e.stack) || e); return null; };
const safely = (where, f) => { try { return f(); } catch (e) { return oops(where, e); } };
/* a sign of 11 by 11 dots in a color */
const gly = (n, c, k = 1) => { const p = signUrl(n, c); return el('i.ico.gly', { style: { backgroundImage: p.u, width: `calc(var(--d)*${p.w * k})`, height: `calc(var(--d)*${p.h * k})` }, 'aria-hidden': 'true' }); };
/* a small picture of a model. w, h in dots */
const pic = (key, w, h, o) => App.pics.fill(el('i.pic', { style: { width: `calc(var(--d)*${w})`, height: `calc(var(--d)*${h})` } }), key, w, h, o);
/* what the page holds. G is the game that is being played */
const App = { view: null, show: null, room: null, pics: null, gpu: null, mode: 'boot', set: { sfx: 0.8, mus: 0.7, calm: 0, fast: 0, talk: 1, zoom: 0 } };
let G = null;
/* a number that runs to its new value */
function runTo(e, a, b, ms = 420) { const t0 = performance.now(), my = (e.run = (e.run || 0) + 1), go = () => { if (e.run !== my) return; const q = clamp((performance.now() - t0) / ms, 0, 1); e.textContent = nice(a + (b - a) * (1 - (1 - q) * (1 - q))); if (q < 1) requestAnimationFrame(go); }; go(); }
/* one number for how strong the hero is, and what the last change was worth */
function mightBox(o = {}) { let v = strength(G); const num = el('b', { text: nice(v) }), diff = el('i.diff'), box = el('button.might', { type: 'button', cls: o.cls, 'aria-label': 'Strength', on: { click: (e) => { e.stopPropagation(); box.blur(); Snd.wake(); Snd.play('tap'); UI.toast('Strength: gear, level, skills, pets and friends in one number. Bigger is better.', { ms: 5000, key: 'might' }); } } }, ico('sword', o.k || 1.6), num, diff); box.redo = () => { const n = strength(G), d = n - v; if (!d) return; runTo(num, v, n); v = n; diff.textContent = (d > 0 ? '+' : '−') + nice(abs(d)); diff.className = 'diff ' + (d > 0 ? 'up' : 'dn'); void diff.offsetWidth; diff.classList.add('on'); }; return box; }
/* a bar with a filling. set(part, text) */
function meter(cls, o = {}) { const f = el('i.fill'), g = el('i.ghost'), t = el('b'), e = el('div.meter.' + cls, g, f, t); e.set = (q, tx) => { q = clamp(q, 0, 1); if (e.q !== q) { e.q = q; f.style.transform = `scaleX(${q})`; g.style.transform = `scaleX(${q})`; } if (tx !== undefined && e.tx !== tx) { e.tx = tx; t.textContent = tx; } return e; }; if (o.v !== undefined) e.set(o.v, o.t || ''); return e; }
/* a line of a list: something in front, words, something behind */
function rowOf(front, title, sub, back, f, o = {}) { const e = el(f ? 'button.line' : 'div.line', { cls: o.cls, type: f ? 'button' : undefined, on: f ? { click: () => { e.blur(); if (e.classList.contains('dead')) return Snd.play('no'); Snd.wake(); Snd.play(o.sound || 'tap'); safely('line', () => f(e)); } } : undefined }, front, el('div.grow', el('b', { text: title, style: o.col ? { color: o.col } : {} }), sub && (typeof sub === 'string' ? el('span.dim', { text: sub }) : sub)), back); return e; }
const UI = {
  /* sizes: d is one dot of the letters in css pixels, always a whole number of real pixels */
  size() {
    const vv = window.visualViewport, w = (this.w = round(innerWidth)), h = (this.h = round((vv && vv.scale === 1 && vv.height) || innerHeight)), dpr = (this.dpr = max(1, devicePixelRatio || 1)), want = w < h ? clamp(w / 296, 1, 2.2) : clamp(min(w / 640, h / 330), 1, 2.4), n = max(1, floor(want * dpr + (w < h ? 0.5 : 0.35))); this.d = n / dpr; const s = document.documentElement.style; s.setProperty('--d', this.d + 'px'); s.setProperty('--e', max(n > 3 ? n + 1 : n, ceil(1.25 * dpr)) / dpr + 'px'); s.setProperty('--vh', h + 'px'); this.wide = w >= h; document.body.classList.toggle('wide', this.wide); this.touch = matchMedia('(pointer: coarse)').matches; document.body.classList.toggle('touch', this.touch);
    const q = getComputedStyle($('#safe')); this.safe = { t: parseFloat(q.paddingTop) || 0, b: parseFloat(q.paddingBottom) || 0, l: parseFloat(q.paddingLeft) || 0, r: parseFloat(q.paddingRight) || 0 }; return this;
  },
  /* a sheet over everything. Tapping beside it closes it, if that is allowed, and so does a button at the bottom: its own, or "Back" */
  sheet(cls, o, ...kids) { const s = el('div.over', { cls: 'o-' + cls }), box = el('div.sheet.' + cls, ...kids); s.append(box); const shut = () => { if (s.gone) return; s.gone = 1; s.remove(); if (o.shut) safely('close', o.shut); }; s.shut = shut; s.box = box; s.free = o.free !== false || !!o.esc; /* a tap next to it closes it, once the finger is up again, and the glass keeps the rest of the tap from whatever lies under it */ if (o.free !== false) { let mine = 0; s.addEventListener('pointerdown', (e) => { mine = e.target === s; }); s.addEventListener('pointerup', (e) => { if (!mine || e.target !== s) return; mine = 0; Snd.play('back'); shut(); this.cover($('#over'), 100, 1); }); } if (o.free !== false && (cls === 'card' || cls === 'got') && kids.length && !box.querySelector('[data-back]')) box.append(backBtn(s)); $('#over').append(s); this.glass(s); return s; },
  /* a window that opens under a finger, or the moment it goes: browsers press whatever is there when the finger comes up (Safari on a phone if it was down for less than half a second). So the window lies under glass until that is over. A finger that never comes up does not keep it closed: the next one takes the glass away */
  fingers: new Set(), lift: -1e9,
  feel() { const F = this.fingers; addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch') return; if (e.isPrimary) F.clear(); F.add(e.pointerId); }, true); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => { if (F.delete(e.pointerId)) this.lift = performance.now(); }, true); },
  glass(s) { if (this.fingers.size) this.cover(s); else if (performance.now() - this.lift < 80) this.cover(s, 100, 1); },
  /* ms: so long and no longer. soft: or until the next finger */
  cover(s, ms, soft) { const c = el('div.cover'), ends = ['pointerup', 'pointercancel'], off = () => { for (const n of ends) removeEventListener(n, up, true); removeEventListener('pointerdown', off, true); c.remove(); }, up = () => setTimeout(off, 100); s.append(c); if (!ms) for (const n of ends) addEventListener(n, up, true); if (!ms || soft) addEventListener('pointerdown', off, true); setTimeout(off, ms || 4000); return c; },
  /* everything that lies on top of the page or the game */
  sheets() { for (const s of [...$('#over').children].reverse()) if (s.shut) s.shut(); },
  /* where one was in a page that is opened again and again: the tab, and how far down in each of them */
  kept: {},
  /* a page over the whole game: a head, perhaps tabs, a list that scrolls, and buttons at the bottom under the thumb. draw(P) fills P.body and P.foot */
  page(o) {
    if (UI.open) UI.open.shut(1); const head = el('div.head'), tabs = el('div.tabs'), body = el('div.list'), foot = el('div.foot'), e = el('div.scr.page', { cls: 'p-' + o.n }, head, body, foot, o.tabs && tabs), T = o.tabs && o.tabs().map((t) => t[0]), K = (o.keep && (UI.kept[o.n] = UI.kept[o.n] || { y: {} })) || { y: {} }, P = { e, body, foot, head, o, tab: o.tab || (T && (T.includes(K.tab) ? K.tab : T[0])) }, here = () => { K.tab = P.tab; K.y[P.tab] = body.scrollTop; };
    P.redraw = (top) => { if (P.gone) return; const y = top ? K.y[P.tab] || 0 : body.scrollTop; refill(head, el('div.gapbox', o.icon && gly(o.icon, '#ffcb3d', 1.6)), el('div.h1', { text: typeof o.title === 'function' ? o.title(P) : o.title }), btn('', () => P.shut(), { icon: 'x', big: 1.6, say: 'Close', sound: 'back', cls: 'plain shutx' })); if (o.tabs) refill(tabs, o.tabs().map(([k, n, i, badge]) => { const b = el('button.tab', { type: 'button', cls: k === P.tab ? 'on' : '', 'aria-label': n, on: { click: () => { b.blur(); Snd.wake(); Snd.play('page'); here(); P.tab = k; P.redraw(1); } } }, i && gly(i, k === P.tab ? '#ffcb3d' : '#cfc6de'), el('span', { text: n }), badge ? el('i.badge', { text: badge === true ? '!' : badge }) : null); return b; })); refill(foot); safely('page ' + o.n, () => o.draw(P)); foot.classList.toggle('none', !foot.children.length); body.scrollTop = y; };
    P.shut = (quick) => { if (P.gone) return; P.gone = 1; here(); e.remove(); if (UI.open === P) UI.open = null; if (o.shut) safely('shut', () => o.shut(quick)); if (!UI.open) $('#hud').classList.remove('off'); }; UI.open = P; $('#screen').append(e); $('#hud').classList.add('off'); P.redraw(1); UI.glass(e); return P;
  },
  /* one question, two answers */
  ask(text, yes, f, o = {}) { let did = 0; const s = UI.sheet('ask', { shut: () => { if (!did && o.no) o.no(); } }, o.top, el('div.say.none', { text }), el('div.row.two', btn(o.back || 'No', () => s.shut(), { cls: 'plain', sound: 'back' }), btn(yes, () => { did = 1; s.shut(); f(); }, { cls: o.cls || 'go' }))); return s; },
  /* a short note at the edge that goes away by itself */
  /* key: there is only one of these at a time, and it goes with the page */
  toast(text, o = {}) { if (o.key) $$('#toasts [data-k]').forEach((x) => x.remove()); const t = el('div.toast', { cls: o.cls, 'data-k': o.key }, o.icon && ico(o.icon), el('span', { text })); $('#toasts').append(t); while ($('#toasts').children.length > 3) $('#toasts').firstChild.remove(); setTimeout(() => t.classList.add('out'), o.ms || 2200); setTimeout(() => t.remove(), (o.ms || 2200) + 400); },
  /* letters appear one after the other, as in old games */
  type(e, text, ms = 22, done) { e.textContent = ''; const all = el('span', { text }), a = el('span'), b = el('span.hid', { text }); e.append(a, b); void all; let i = 0; const go = () => { if (!e.isConnected) return; i = min(text.length, i + max(1, ceil(text.length / 50))); a.textContent = text.slice(0, i); b.textContent = text.slice(i); if (i % 2 && text[i - 1] !== ' ') Snd.play('talk'); if (i < text.length) e.timer = setTimeout(go, /[.,?!…]/.test(text[i - 1]) ? ms * 6 : ms); else if (done) done(); }; clearTimeout(e.timer); go(); return { get t() { return e.timer; }, all: () => { clearTimeout(e.timer); i = text.length; a.textContent = text; b.textContent = ''; if (done) done(); } }; },
};
