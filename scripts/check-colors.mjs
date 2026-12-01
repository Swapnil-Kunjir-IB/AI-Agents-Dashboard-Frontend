// Fails the build if a colour is written directly outside the theme.
// Colours belong in src/theme (tokens.css, chartColors.ts). Pages and components use tokens only.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../src', import.meta.url));
const ALLOWED = ['theme' + sep];
const COLOR = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\(/;

const bad = [];
const walk = dir => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!/\.(tsx?|css)$/.test(name)) continue;
    const rel = relative(ROOT, p);
    if (ALLOWED.some(a => rel.startsWith(a))) continue;
    readFileSync(p, 'utf8').split('\n').forEach((line, i) => { if (COLOR.test(line)) bad.push(`src${sep}${rel}:${i + 1}  ${line.trim()}`); });
  }
};
walk(ROOT);

if (bad.length) {
  console.error('Colours must come from src/theme. Found direct colours in:\n' + bad.join('\n'));
  process.exit(1);
}
console.log('check:colors ✓ no direct colours outside src/theme');
