/* verify-qr.cjs — ถอดรหัส QR จาก qr-demo.png และจาก base64 ใน tv/index.html
   ใช้: node tools/verify-qr.cjs "https://basssg.github.io/Fastwork-Demo/" */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const jsQR = require('jsqr');

const target = process.argv[2] || 'https://basssg.github.io/Fastwork-Demo/';
const ROOT = path.resolve(__dirname, '..');

function decodePng(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error('ไม่ใช่ PNG');
  let off = 8, w = 0, h = 0, bit = 0, color = 0, interlace = 0;
  const idat = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString('ascii', off + 4, off + 8);
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === 'IHDR') {
      w = data.readUInt32BE(0); h = data.readUInt32BE(4);
      bit = data[8]; color = data[9]; interlace = data[12];
    } else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    off += 12 + len;
  }
  if (bit !== 8 || color !== 0 || interlace !== 0) throw new Error('รองรับเฉพาะ PNG เทา 8 บิต ไม่ interlace');
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = w + 1;
  if (raw.length !== stride * h) throw new Error('ขนาดข้อมูล PNG ไม่ตรง');
  const px = Buffer.alloc(w * h);
  for (let y = 0; y < h; y++) {
    const f = raw[y * stride];
    if (f !== 0) throw new Error('ไม่รองรับตัวกรอง PNG แบบ ' + f);
    raw.copy(px, y * w, y * stride + 1, y * stride + 1 + w);
  }
  const rgba = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    rgba[i * 4] = rgba[i * 4 + 1] = rgba[i * 4 + 2] = px[i];
    rgba[i * 4 + 3] = 255;
  }
  return { w, h, rgba };
}

function decode(file, buf) {
  const { w, h, rgba } = decodePng(buf);
  const r = jsQR(rgba, w, h);
  return { file, size: w + 'x' + h, decoded: r ? r.data : null, match: !!r && r.data === target };
}

const out = [];
out.push(decode('qr-demo.png', fs.readFileSync(path.join(ROOT, 'qr-demo.png'))));

const tv = fs.readFileSync(path.join(ROOT, 'tv', 'index.html'), 'utf8');
const m = tv.match(/"qr-home\.png":"data:image\/png;base64,([^"]*)"/);
if (!m) throw new Error('ไม่พบ base64 qr-home.png ใน tv/index.html');
out.push(decode('tv/index.html#qr-home.png', Buffer.from(m[1], 'base64')));

console.log(JSON.stringify({ target, results: out }, null, 1));
if (out.some(x => !x.match)) process.exit(2);
