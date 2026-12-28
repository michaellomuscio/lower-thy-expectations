// shared by the picture tests: opens a hidden Chrome window, takes pictures, never stays open for long
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process';
const req = createRequire(import.meta.url); export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); export const { chromium } = req('playwright-core');
/* which Chrome: CHROME=<path>, or the one that belongs to playwright-core, or any headless shell that Playwright has put on this computer before */
const shell = () => {
  if (process.env.CHROME) return process.env.CHROME; try { if (fs.existsSync(chromium.executablePath())) return undefined; } catch (e) { /* none: look around */ }
  const home = os.homedir(), at = [process.env.PLAYWRIGHT_BROWSERS_PATH, path.join(home, 'Library/Caches/ms-playwright'), path.join(home, '.cache/ms-playwright'), path.join(process.env.LOCALAPPDATA || home, 'ms-playwright')].filter((d) => d && fs.existsSync(d));
  for (const d of at) for (const n of fs.readdirSync(d).filter((x) => x.startsWith('chromium_headless_shell-')).sort().reverse()) for (const sub of fs.readdirSync(path.join(d, n))) for (const f of ['headless_shell', 'chrome-headless-shell', 'headless_shell.exe', 'chrome-headless-shell.exe']) { const p = path.join(d, n, sub, f); if (fs.existsSync(p)) return p; }
  return undefined;
};
export const open = async () => chromium.launch({ executablePath: shell(), args: [...(process.platform === 'darwin' ? ['--use-angle=metal'] : []), '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
export const limit = (s = 90) => { const t = setTimeout(() => { console.log('stopped after ' + s + ' s'); process.exit(2); }, s * 1000); t.unref(); };
/* where tests put pictures, logs and heroes to load: SP=<folder>, or lte-test in the temporary folder */
export const tmp = process.env.SP || path.join(os.tmpdir(), 'lte-test'), out = process.env.OUT || path.join(tmp, 'pics'); fs.mkdirSync(out, { recursive: true });
/* A phone draws 60 or 120 pictures a second. A hidden browser draws so slowly that several things which only happen between two pictures never happen in a test. quick: a screen with that many pictures a second, call it before the page opens */
export const quick = (page, n = 120) => page.addInitScript((ms) => { window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), ms); }, Math.floor(1000 / n));
/* a page with all source files and a script of one's own, without the game starting */
export const bare = (script, css = '') => { const S = path.join(root, 'src'), files = fs.readdirSync(S).filter((f) => /^\d\d-.*\.js$/.test(f) && !/^(7[05]-)/.test(f)).sort(); return `<!DOCTYPE html><meta charset="utf-8"><style>html,body{margin:0;background:#1a1420;color:#fff}${css}</style><body><script>${files.map((f) => fs.readFileSync(path.join(S, f), 'utf8')).join('\n')}\n${script}</script>`; };
export const watch = (page, log = []) => { page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) log.push(m.type() + ': ' + m.text().slice(0, 400)); }); page.on('pageerror', (e) => log.push('PAGE: ' + (e.stack || e.message).slice(0, 600))); return log; };
/* which page: PAGE=docs/index.html, or a whole address, or the one that was just built */
export const url = /^https?:/.test(process.env.PAGE || '') ? process.env.PAGE : 'file://' + path.resolve(root, process.env.PAGE || 'dist/index.html');
/* a hero who has come some way, made once by the test player: hero('wizard', 9, 302) gives the file */
export const hero = (cls, floors, seed) => { const f = path.join(tmp, `h-${cls}-${floors}-${seed}.json`); if (!fs.existsSync(f)) { console.log('making a hero: ' + cls + ' on floor ' + floors); execFileSync('node', [path.join(root, 'test/state.cjs'), cls, String(floors), String(seed), f], { stdio: 'inherit' }); } return f; };
