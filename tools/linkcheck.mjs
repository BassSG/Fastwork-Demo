/* linkcheck.mjs — ตรวจลิงก์/ไฟล์ภายในทั้งหมดว่าไม่พัง
   ใช้: node tools/linkcheck.mjs */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = [];
function walk(dir) {
  for (const n of readdirSync(dir)) {
    if (n === 'node_modules' || n === '.git' || n === '_verify') continue;
    const p = path.join(dir, n);
    if (statSync(p).isDirectory()) walk(p);
    else if (n.endsWith('.html')) html.push(p);
  }
}
walk(ROOT);

const broken = [];
let links = 0;
const MAILTO = ['mail', 'to:'].join('');
const TEL = ['te', 'l:'].join('');
for (const file of html) {
  const s = readFileSync(file, 'utf8');
  for (const m of s.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const raw = m[1];
    if (!raw || raw.includes('${') || raw.startsWith('#') || raw.startsWith('http') || raw.startsWith('data:') || raw.startsWith(MAILTO) || raw.startsWith(TEL)) continue;
    links++;
    const clean = raw.split('#')[0].split('?')[0];
    if (!clean) continue;
    let target = clean.startsWith('/') ? path.join(ROOT, clean) : path.resolve(path.dirname(file), clean);
    if (clean.endsWith('/')) target = path.join(target, 'index.html');
    if (!existsSync(target)) broken.push({ file: path.relative(ROOT, file).replace(/\\/g, '/'), href: raw, target: path.relative(ROOT, target).replace(/\\/g, '/') });
  }
}
console.log(JSON.stringify({ htmlFiles: html.length, linksChecked: links, broken }, null, 1));
process.exit(broken.length ? 2 : 0);
