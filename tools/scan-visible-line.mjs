/* scan-visible-line.mjs — ตรวจข้อความที่ผู้ใช้เห็นจริง trênทุกหน้า ว่าไม่มีชื่อแอปแชท
   ใช้: node tools/scan-visible-line.mjs [baseUrl] */
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);
const BASE = process.argv[2] || 'http://127.0.0.1:8100';
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const WORD = new RegExp('\\b' + String.fromCharCode(76, 73, 78, 69) + '\\b', 'i');

const IDS = ['pos', 'queue', 'jobs', 'members', 'stock', 'documents', 'reports', 'automation', 'settings', 'integrations'];
const BIZ = ['cafe', 'clinic', 'auto', 'service'];
const pages = ['/', '/quote/', '/tv/'];
for (const id of IDS) pages.push('/p/' + id + '/');
for (const id of BIZ) pages.push('/for/' + id + '/');
for (const id of IDS) pages.push('/demo/' + id + '/?biz=cafe');
for (const m of ['dashboard', ...IDS]) pages.push('/app/?biz=cafe#/' + m);

function bodyText(html) {
  const body = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  let s = body ? body[1] : html;
  s = s.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ');
  s = s.replace(/<[^>]+>/g, ' ');
  s = s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  return s.replace(/\s+/g, ' ').trim();
}

const hits = [];
for (const p of pages) {
  try {
    const { stdout } = await run(CHROME, ['--headless=new', '--disable-gpu', '--virtual-time-budget=3500', '--dump-dom', BASE + p],
      { maxBuffer: 32 * 1024 * 1024 });
    const text = bodyText(stdout);
    if (WORD.test(text)) {
      const i = text.search(WORD);
      hits.push({ page: p, snippet: text.slice(Math.max(0, i - 60), i + 80) });
    }
  } catch (e) {
    hits.push({ page: p, error: e.message.slice(0, 120) });
  }
}
console.log(JSON.stringify({ pages: pages.length, hits: hits.length, details: hits }, null, 1));
process.exit(hits.length ? 2 : 0);
