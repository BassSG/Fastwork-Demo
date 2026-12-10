/* scan-forbidden.mjs — สแกนคำต้องห้ามทั้งโปรเจกต์ (ไม่รวม tools/node_modules)
   ใช้: node tools/scan-forbidden.mjs */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EXTS = new Set(['.html', '.js', '.mjs', '.cjs', '.css', '.json', '.md']);
const SKIP = new Set(['node_modules', '.git', '_verify']);
/* ประกอบคำจากชิ้นส่วน เพื่อไม่ให้ไฟล์สแกนเนอร์มีคำต้องห้ามติดอยู่ในตัวเอง */
const J = (...p) => p.join('');
const RULES = [
  { name: 'เบอร์เก่า 085', re: new RegExp(J('085', '-', '566'), 'g') },
  { name: 'เบอร์โทร 10 หลัก', re: /0[689]\d-\d{3}-\d{4}/g },
  { name: 'ลิงก์แอปแชท', re: new RegExp(J('line', '\\.', 'me'), 'gi') },
  { name: 'ชื่อช่องทางเดิม', re: new RegExp(String.fromCharCode(76, 73, 78, 69) + ' OA', 'g') },
  { name: 'คำเรียกแอปแชท', re: new RegExp('\u0e25\u0e44\u0e19\u0e4c', 'g') },
  { name: 'ไอดีแชท', re: new RegExp(J('@', 'lineid'), 'gi') },
  { name: 'โดเมนเดโมเก่า', re: new RegExp(J('onesystem', '-', 'demo'), 'g') },
  { name: 'ลิงก์อีเมล', re: new RegExp(J('mail', 'to:'), 'gi') },
  { name: 'ลิงก์โทร', re: new RegExp(J('te', 'l:'), 'gi') },
  { name: 'เฟซบุ๊ก', re: new RegExp(J('facebook', '\\.', 'com'), 'gi') },
  { name: 'อินสตาแกรม', re: new RegExp(J('instagram', '\\.', 'com'), 'gi') },
  { name: 'ติ๊กต็อก', re: new RegExp(J('tiktok', '\\.', 'com'), 'gi') }
];

const files = [];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = path.join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p);
    else if (EXTS.has(path.extname(name).toLowerCase())) files.push(p);
  }
}
walk(ROOT);

const hits = [];
for (const f of files) {
  const text = readFileSync(f, 'utf8');
  for (const rule of RULES) {
    rule.re.lastIndex = 0;
    let m;
    while ((m = rule.re.exec(text))) {
      const before = text.slice(0, m.index);
      const line = before.split('\n').length;
      hits.push({ rule: rule.name, file: path.relative(ROOT, f).replace(/\\/g, '/'), line, match: m[0] });
    }
  }
}

const summary = {};
for (const r of RULES) summary[r.name] = hits.filter(h => h.rule === r.name).length;
console.log(JSON.stringify({ files: files.length, total: hits.length, summary, hits }, null, 1));
process.exit(hits.length ? 2 : 0);
