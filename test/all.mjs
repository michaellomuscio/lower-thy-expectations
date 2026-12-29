// many tests in one go, a few at a time.    node test/all.mjs         the rules, only Node is needed (npm test)
//                                          node test/all.mjs page    the page in a hidden browser (npm run test:page)
//                                          node test/all.mjs ways home cloud-two    just these
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), GOOD = /all good|no difference|all whole|\bno errors\b/, BAD = /NOT TRUE|NO BUTTON|PAGE:|STEPS:|\bLOOP\b|stopped after|\d WRONG/;
const RULES = { goods: 'every.cjs goods', spells: 'every.cjs spells', pack: 'pack.cjs fighter,wizard 4', ways: 'ways.cjs 20', whole: 'whole.cjs cleric 8 1', walks: 'walks.cjs 1 15 1', stuck: 'stuck.cjs', scroll: 'scroll.cjs', make: 'every.cjs make', home: 'home.cjs', ways2: 'ways2.cjs', mercy: 'mercy.cjs', lock: 'lock.cjs 40', stories: 'quests.cjs story 1 15 1', friends: 'quests.cjs pals 1 15 1', odd: 'quests.cjs odd 1 15 1', doors: 'quests.cjs doors 1 15 3', jobs1: 'quests.cjs jobs 1 5 1', jobs2: 'quests.cjs jobs 6 10 1', jobs3: 'quests.cjs jobs 11 15 1' };
const PAGE = { tables: ['tables.mjs', { PART: 'tables' }], rooms: ['tables.mjs', { PART: 'rooms' }], furnish: 'furnish.mjs', turn: 'turn.mjs', hand: 'hand.mjs', touch: 'touch.mjs', pick: 'pick.mjs', locked: 'lock.mjs', follow: 'follow.mjs', models: 'models.mjs', ...Object.fromEntries(['two', 'clash', 'late', 'never', 'broken', 'full', 'gone', 'reload'].map((m) => ['cloud-' + m, 'cloud.mjs ' + m])) };
const ALL = { ...RULES, ...PAGE }, ask = process.argv.slice(2), names = !ask.length ? Object.keys(RULES) : ask[0] === 'page' ? Object.keys(PAGE) : ask, odd = names.filter((n) => !ALL[n]); if (odd.length) { console.log('No such test: ' + odd.join(', ') + '. There are: ' + Object.keys(ALL).join(', ')); process.exit(2); }
if (!fs.existsSync(path.join(root, 'dist/index.html'))) { console.log('Build it first: node build.js'); process.exit(2); }
let bad = 0; const again = [], list = [...names], one = (n, last) => new Promise((done) => {
  const [cmd, env = {}] = [].concat(ALL[n]), [f, ...a] = cmd.split(' '), t = Date.now(), p = spawn('node', [path.join(root, 'test', f), ...a], { cwd: root, env: { ...process.env, ...env } }); let o = ''; p.stdout.on('data', (d) => (o += d)); p.stderr.on('data', (d) => (o += d));
  p.on('close', (code) => { const L = o.trim().split('\n'), ok = code === 0 && !BAD.test(o) && L.slice(-4).some((l) => GOOD.test(l)); if (!ok) last ? bad++ : again.push(n); console.log(`${ok ? 'good' : last ? 'BAD ' : 'hm  '}  ${n.padEnd(13)} ${((Date.now() - t) / 1000).toFixed(0).padStart(3)} s  ${ok ? L.at(-1).slice(0, 110) : '\n' + L.slice(-14).join('\n')}`); done(); });
});
const next = async () => { while (list.length) await one(list.shift()); }; await Promise.all(Array.from({ length: Math.min(names.some((n) => PAGE[n]) ? 2 : 3, os.cpus().length) }, next));
/* a busy computer can make a finger come late: whatever went wrong gets one more try, alone */
for (const n of again) await one(n, 1);
console.log(bad ? `${bad} of ${names.length} went wrong` : `all ${names.length} good`); process.exit(bad ? 1 : 0);
