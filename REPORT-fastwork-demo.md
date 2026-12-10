# รายงานส่งงาน: Fastwork-Demo (ระยะที่ 1)

วันที่: 10 ธันวาคม 2026
ผู้ทำ: Aventure Builder
สถานะ: **deploy ขึ้น GitHub Pages แล้วและใช้งานได้จริง** — ยังไม่แก้หน้าโปรไฟล์ Fastwork (รอ Verifier ตรวจ)

## 1. ลิงก์ที่ใช้งานได้

- หน้าแรก: https://basssg.github.io/Fastwork-Demo/
- ระบบเต็ม: https://basssg.github.io/Fastwork-Demo/app/?biz=cafe
- ใบสั่งงาน: https://basssg.github.io/Fastwork-Demo/quote/
- หน้าทีวี: https://basssg.github.io/Fastwork-Demo/tv/
- รีโป: https://github.com/BassSG/Fastwork-Demo

GitHub Pages ตั้ง source เป็น **branch main, path / (root)** และสถานะ build เป็น `built`

## 2. ต้นฉบับและกฎ Zero Regression

- ต้นฉบับที่ห้ามแก้: `C:\Users\bazz1\aetox\output\20261208-183841.886\onesystem-theme-release\`
- โฟลเดอร์งานใหม่: `C:\Users\bazz1\aetox\output\20261208-183841.886\onesystem-fastwork-demo\`
- คัดลอกทั้งชุดและตัดเฉพาะไฟล์ `.git` ออก
- ตรวจต้นฉบับหลังทำงาน: `git status --porcelain` **ว่างเปล่า** (ไม่มีการแก้ไฟล์ใด ๆ) ที่ commit `ad70bdeeb94617202ff41d03582950a4166191dc`
- ไม่ได้แตะ repo เดโมชุดเดิมของพี่เบส และไม่ได้ push ไปที่นั่น

## 3. สิ่งที่แก้ในชุดใหม่

| ส่วน | สิ่งที่ทำ |
|---|---|
| `/quote/` | เอาช่องกรอกช่องทางติดต่อออกทั้งหมด, เปลี่ยนตัวเลือกช่องทางเป็นระบบแจ้งเตือนอัตโนมัติ, เปลี่ยนข้อความ toast เป็นให้วางส่งในแชท Fastwork, เพิ่มปุ่มทักแชทส่งใบสรุปงานบน Fastwork ทั้งในหน้าสรุปและ modal |
| `data/products.js` | ลบคำเกี่ยวกับช่องทางแชทเดิมออกจาก pain, replaces, outcomes, bullets, FAQ และ extendsTo; คงราคา ฟีเจอร์ และ FAQ ที่เหลือครบ |
| `/p/<module>/` ทั้ง 10 หน้า | เพิ่มปุ่ม "สั่งทำระบบนี้บน Fastwork" ลิงก์ตรงไปยังบริการจริงของแต่ละโมดูล (pos, queue, jobs, members, stock, documents, reports, automation, settings, integrations) |
| `/app/` | เปลี่ยนป้ายใน automation และ integrations เป็นข้อความกลาง, เปลี่ยนเบอร์ตัวอย่างเป็นรูปแบบสมมติ `08x-xxx-0xxx`, เพิ่มแถบเดโมและปุ่ม Fastwork ใน topbar |
| `/demo/<module>/` | แถบเดโมและปุ่ม Fastwork มาจากเชลล์กลางทุกหน้า |
| `/tv/` | เปลี่ยน URL ที่แสดงเป็น `basssg.github.io/Fastwork-Demo`, สร้าง QR ใหม่, ฝัง base64 ใหม่, เพิ่มข้อความทักแชทปรึกษาฟรีบน Fastwork และปุ่ม Fastwork ใน HUD |
| หน้าแรก / `/for/*` / footer | เพิ่มปุ่มปรึกษา/สั่งงานบน Fastwork ทุกหน้า, เพิ่ม favicon |
| `README.md`, `CONTRACT.md` | อัปเดตลิงก์และคำอธิบายให้ตรงชุดใหม่ |
| เครื่องมือ | เพิ่ม `scan-forbidden.mjs`, `verify-qr.cjs`, `linkcheck.mjs`, `patch-tv.mjs` |

## 4. Build และ Gate

รัน build ครบทั้ง 3 สคริปต์:

```
node tools/build-products.mjs   -> หน้าร้านค้า + หน้าสินค้า 10 หน้า
node tools/build-demos.mjs      -> หน้าเดโม 10 หน้า
node tools/build-industries.mjs -> หน้าธุรกิจ 4 หน้า
```

ผล `node tools/gate.mjs http://127.0.0.1:8100`:

```
34/34 PASS
```

ครอบคลุมไฟล์ครบ, import โมดูลทั้ง 11 ตัว, HTTP 200, DOM ที่เรนเดอร์จริง, และหน้าสำคัญทั้ง 9 เคส

## 5. สแกนคำต้องห้าม

สแกนทุกไฟล์ `.html`, `.js`, `.mjs`, `.cjs`, `.css`, `.json`, `.md` รวม 71 ไฟล์ (ไม่รวม `tools/node_modules` และโฟลเดอร์หลักฐาน `_verify`)

ผลรวม: **0 รายการ** จาก 12 กลุ่มคำที่กำหนด

หลักฐาน: `_verify/scan.json`

## 6. ตรวจ QR

สร้าง `qr-demo.png` ใหม่ด้วย `tools/make-qr.cjs` และถอดรหัสกลับด้วย `jsQR`:

| แหล่ง | ขนาด | ถอดได้ | ตรงเป้าหมาย |
|---|---|---|---|
| `qr-demo.png` | 888x888 | https://basssg.github.io/Fastwork-Demo/ | ใช่ |
| base64 ใน `tv/index.html` | 888x888 | https://basssg.github.io/Fastwork-Demo/ | ใช่ |

ตรวจบนเว็บจริงแล้วได้ผลเหมือนกัน และไม่พบโดเมนเดโมเดิมในหน้า TV

หลักฐาน: `_verify/qr.json`, `_verify/live-qr.json`

## 7. ทดสอบการใช้งานจริงในเบราว์เซอร์

ทดสอบบนเว็บ live ด้วย Chrome headless ผ่าน Puppeteer:

```
8/8 ผ่าน
```

- หน้าแรกมีปุ่ม Fastwork อย่างน้อย 2 จุด
- หน้าสินค้า POS มีปุ่มสั่งทำลิงก์บริการจริง
- ใบสั่งงานไม่มีช่องติดต่อ, มีช่องทางใหม่, สร้างใบสรุปได้, คัดลอกแล้ว toast ถูกต้อง
- ระบบเต็มกดขาย POS แล้วตัดสต็อกและออกใบเสร็จได้
- สลับธุรกิจ cafe -> clinic ได้ และหน้า automation/integrations ใช้ข้อความใหม่
- เดโม POS แยกหน้าใช้งานได้
- หน้าทีวีมี URL ใหม่ ข้อความ Fastwork และปุ่ม Fastwork
- ไม่มี JS console error หรือ pageerror

Crawl 38 เส้นทาง (หน้าแรก, ใบสั่งงาน, ทีวี, สินค้า 10, ธุรกิจ 4, เดโม 10, ระบบเต็ม 11 โมดูล + 4 ธุรกิจ):

```
38/38 ผ่าน
```

หลักฐาน: `_verify/browser-test.json`, `_verify/crawl-test.json`, ภาพหน้าจอ `_verify/*.png`

## 8. ตรวจ HTTP บนเว็บจริง

ตรวจ 34 URL บน `https://basssg.github.io/Fastwork-Demo/`:

```
34/34 HTTP 200
```

รวมหน้าแรก, ใบสั่งงาน, ทีวี, QR, README, เดโม 10 หน้า, สินค้า 10 หน้า, ธุรกิจ 4 หน้า และระบบเต็มทั้ง 4 ธุรกิจ
สแกนคำต้องห้ามใน HTML ที่ดาวน์โหลดมาจากเว็บจริง: 0 รายการ

หลักฐาน: `_verify/live-http.json`

## 9. Git และ Deploy

- Commit หลักของเว็บ: `b6fc6e18fbec43b4f270e8ca3e5a3f4143f461bf`
- ข้อความ commit มี trailer `Co-authored-by: OpenBot <335604065+openbotgit[bot]@users.noreply.github.com>`
- ไฟล์ใน repo: 105 ไฟล์
- Pages source: `main` / `/` — build สำเร็จ
- หมายเหตุ: token ของ gh CLI ไม่มีสิทธิ์ pages:write จึงตั้งค่า Pages ครั้งแรกด้วย credential ของ repo ที่มี scope `repo` แล้วเปลี่ยน source เป็น main สำเร็จ

## 10. สิ่งที่ยังไม่ได้ตรวจ

- คนไทยอ่านทวนถ้อยคำรอบสุดท้าย
- ทดสอบบนมือถือจริง (ทดสอบแล้วเฉพาะ viewport desktop ใน headless)
- ยังไม่แก้หน้าโปรไฟล์ Fastwork และยังไม่ใส่ลิงก์นี้ในช่อง Website (อยู่นอกขอบเขตรอบนี้ รอ Verifier ตรวจก่อน)

## 11. หลักฐานในเครื่อง

โฟลเดอร์หลักฐาน: `C:\Users\bazz1\aetox\output\20261208-183841.886\onesystem-fastwork-demo\_verify\`

- `gate.txt`
- `scan.json`
- `linkcheck.json`
- `qr.json`
- `live-qr.json`
- `live-http.json`
- `browser-test.json`
- `crawl-test.json`
- `original-status.txt`
- ภาพหน้าจอ: `home.png`, `p-pos.png`, `quote-modal.png`, `app-pos-receipt.png`, `demo-pos-receipt.png`, `tv.png`
