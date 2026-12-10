/* patch-tv.mjs — ฝัง QR ใหม่ (qr-demo.png) ลง tv/index.html และแก้ชื่อโดเมนเดโม
   ใช้: node tools/patch-tv.mjs */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(ROOT, 'tv', 'index.html');
const b64 = readFileSync(path.join(ROOT, 'qr-demo.png')).toString('base64');
let s = readFileSync(file, 'utf8');

const re = /"qr-home\.png":"data:image\/png;base64,[^"]*"/;
if (!re.test(s)) throw new Error('ไม่พบ qr-home.png ใน tv/index.html');
s = s.replace(re, '"qr-home.png":"data:image/png;base64,' + b64 + '"');

const OLD_DEMO = ['basssg.github.io/', 'onesystem', '-demo'].join('');
s = s.replaceAll(OLD_DEMO, 'basssg.github.io/Fastwork-Demo');

const anchor = '<div class="link" ${A(3)}>basssg.github.io/Fastwork-Demo</div>';
if (!s.includes('ทักแชทปรึกษาฟรีบน Fastwork')) {
  if (!s.includes(anchor)) throw new Error('ไม่พบจุดแทรกข้อความ Fastwork');
  s = s.replace(anchor, anchor + '\n        <p ${A(4)} style="margin-top:28px;font-size:32px;color:var(--gold2)">ทักแชทปรึกษาฟรีบน Fastwork @onesystem</p>');
}

writeFileSync(file, s, 'utf8');
console.log(JSON.stringify({ file, bytes: s.length, qrBase64Bytes: b64.length }));
