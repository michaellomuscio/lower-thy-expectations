// node build.js   ->  dist/index.html (the whole game in one file), docs/index.html (the same page for the web) and dist/sim.cjs (the rules alone, for the robots)
const fs = require('fs'), path = require('path'), vm = require('vm');
const S = path.join(__dirname, 'src'), O = path.join(__dirname, 'dist'); fs.mkdirSync(O, { recursive: true });
const only = process.argv[2] === 'rules'; /* node build.js rules: just dist/sim.cjs */
const files = fs.readdirSync(S).filter((f) => /^\d\d-.*\.js$/.test(f) && (!only || +f.slice(0, 2) < 30)).sort(); let bad = 0; const seen = {};
/* every name declared at the start of a line, also the second and third of "const a = 1, b = 2" and the ones in "const { a, b } = Math" */
function names(c) {
  const out = []; for (const m of c.matchAll(/^(?:class|function\*?|async function)\s+([A-Za-z_$][\w$]*)/gm)) out.push(m[1]);
  for (const m of c.matchAll(/^(?:const|let)\s+/gm)) {
    let i = m.index + m[0].length, depth = 0, want = true, last = '';
    while (i < c.length) {
      const ch = c[i];
      if (want && !depth) { if (ch === '{' || ch === '[') { const e = c.indexOf(ch === '{' ? '}' : ']', i); for (const n of c.slice(i + 1, e).split(',')) { const q = n.split(':').pop().split('=')[0].trim(); if (q) out.push(q); } i = e + 1; want = false; last = 'x'; continue; } const w = /^[A-Za-z_$][\w$]*/.exec(c.slice(i, i + 60)); if (w) { out.push(w[0]); i += w[0].length; want = false; last = 'x'; continue; } }
      if (ch === '/' && c[i + 1] === '/') { i = c.indexOf('\n', i); if (i < 0) break; continue; } if (ch === '/' && c[i + 1] === '*') { i = c.indexOf('*/', i) + 2; continue; }
      if (ch === "'" || ch === '"') { i++; while (c[i] !== ch) i += c[i] === '\\' ? 2 : 1; i++; last = 'x'; continue; }
      if (ch === '`') { i++; let d = 0; while (d || c[i] !== '`') { if (c[i] === '\\') i++; else if (c[i] === '$' && c[i + 1] === '{') { d++; i++; } else if (d && c[i] === '{') d++; else if (d && c[i] === '}') d--; i++; } i++; last = 'x'; continue; }
      if (ch === '/' && /[=(,:[!&|?{};>]/.test(last)) { i++; let k = false; while (k || c[i] !== '/') { if (c[i] === '\\') i++; else if (c[i] === '[') k = true; else if (c[i] === ']') k = false; i++; } i++; last = 'x'; continue; }
      if ('([{'.includes(ch)) depth++; else if (')]}'.includes(ch)) depth--; else if (!depth && ch === ',') want = true; else if (!depth && ch === ';') break; if (!/\s/.test(ch)) last = ch; i++;
    }
  }
  return out;
}
const code = files.map((f) => {
  const c = fs.readFileSync(path.join(S, f), 'utf8'); try { new vm.Script(c, { filename: f }); } catch (e) { bad++; console.log('SYNTAX ' + f + ': ' + e.stack.split('\n').slice(0, 4).join('\n')); return [f, c]; }
  for (const n of names(c)) { if (seen[n]) { bad++; console.log(`TWICE: ${n} in ${seen[n]} and ${f}`); } seen[n] = f; }
  return [f, c];
});
if (bad) process.exit(1);
/* and once all together: a name declared twice further along a line only shows up here */
try { new vm.Script(code.map(([f, c]) => `// ===== ${f}\n${c}`).join('\n'), { filename: 'all' }); } catch (e) { console.log('SYNTAX all together: ' + e.stack.split('\n').slice(0, 5).join('\n').slice(0, 900)); process.exit(1); }
const rules = code.filter(([f]) => +f.slice(0, 2) < 30), pub = Object.keys(seen).filter((n) => +seen[n].slice(0, 2) < 30);
fs.writeFileSync(path.join(O, 'sim.cjs'), rules.map(([f, c]) => `// ===== ${f}\n${c}`).join('\n') + `\nmodule.exports = { ${pub.join(', ')} };\n`);
if (!only && fs.existsSync(path.join(S, 'page.html'))) {
  const css = fs.readFileSync(path.join(S, 'style.css'), 'utf8'), js = code.map(([f, c]) => `// ===== ${f}\n${c}`).join('\n').replace(/<\/script/gi, '<\\/script');
  const part = (f) => fs.readFileSync(path.join(S, 'web', f), 'utf8').trim(), page = (own, head) => { let html = fs.readFileSync(path.join(S, 'page.html'), 'utf8'); for (const [k, v] of [['/*{{html}}*/', own], ['/*{{head}}*/', head], ['/*{{css}}*/', css], ['/*{{js}}*/', js]]) { if (!html.includes(k)) throw new Error('no slot ' + k); html = html.replace(k, () => v); } return html; };
  /* the page for the web: a head that says what this is, and the legal line on the title page (WEB in 70-main.js) */
  const D = path.join(__dirname, 'docs'); fs.mkdirSync(D, { recursive: true }); fs.writeFileSync(path.join(D, 'index.html'), page(' data-web="1"', part('head.html'))); fs.writeFileSync(path.join(D, 'terms.html'), part('terms.html') + '\n'); fs.writeFileSync(path.join(D, '.nojekyll'), '');
  const html = page('', part('head-claude.html')); fs.writeFileSync(path.join(O, 'index.html'), html); console.log(`dist/index.html ${(html.length / 1024).toFixed(0)} KB, ${files.length} files`);
}
