// every picture of the README, the card and the icon, made by the game itself:  node tools/pictures.mjs   (a minute or two)
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync, spawn } from 'node:child_process'; import { root } from '../test/lib.mjs';
const to = fs.mkdtempSync(path.join(os.tmpdir(), 'lte-pictures-')), tool = (f) => path.join(root, 'tools', f), run = (cmd, ...a) => new Promise((done) => spawn(cmd, a, { stdio: 'inherit', cwd: root }).on('close', done));
if (spawnSync('python3', ['-c', 'import PIL']).status) { console.log('This needs Python with Pillow: pip install pillow'); process.exit(1); }
await run('node', tool('shots.mjs'), to); await run('node', tool('phone.mjs'), to); await run('python3', tool('pack.py'), to); fs.rmSync(to, { recursive: true, force: true });
