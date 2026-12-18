# NangRong Digital Studio – Customer Requirement Intake

เว็บรับความต้องการลูกค้า (HTML/CSS/JS + Supabase) เผยแพร่ผ่าน GitHub Pages

## โครงสร้างไฟล์
```
index.html          ฟอร์มลูกค้า
admin.html          หน้าเจ้าหน้าที่ (ล็อกอิน, ดู/แก้ไข/ลบ/ค้นหา/กรอง)
css/style.css
js/supabase-client.js   ใส่ URL + anon key ที่นี่
js/app.js               ตรรกะฟอร์มลูกค้า
js/admin.js             ตรรกะหน้าแอดมิน
sql/setup.sql           สร้างตาราง + RLS + Realtime
```

## ตั้งค่า Supabase
1. สร้างโปรเจกต์ที่ https://supabase.com
2. เมนู **SQL Editor** → วางเนื้อหา `sql/setup.sql` → Run
3. เมนู **Authentication → Users → Add user** สร้างบัญชีเจ้าหน้าที่ (อีเมล + รหัสผ่าน)
   แล้วไปที่ **Authentication → Sign In / Providers** ปิด "Allow new users to sign up"
   (ไม่เช่นนั้นใครก็สมัครเป็นเจ้าหน้าที่ได้)
4. เมนู **Project Settings → API** คัดลอก `Project URL` และ `anon public key`
   ไปใส่ใน `js/supabase-client.js`

## รันทดสอบในเครื่อง
ติดตั้งส่วนขยาย **Live Server** ใน VS Code → คลิกขวา `index.html` → *Open with Live Server*
เปิด DevTools (F12) → Console ต้องไม่มี Error

## เผยแพร่บน GitHub Pages
1. สร้าง repository แล้ว push โค้ดทั้งหมดขึ้น branch `main`
2. **Settings → Pages → Build and deployment → Deploy from a branch → main / (root)**
3. เปิดลิงก์ `https://<username>.github.io/<repo>/`
4. ไม่ต้องตั้งค่า CORS เพิ่ม Supabase อนุญาตการเรียกจากเบราว์เซอร์อยู่แล้ว
   ทุกลิงก์ในโปรเจกต์เป็น relative path (`css/style.css`, ไม่ขึ้นต้นด้วย `/`) จึงไม่พังบน sub-path ของ GitHub Pages

## ความปลอดภัย (anon key + RLS)
- `anon public key` ออกแบบให้อยู่ในโค้ดฝั่งเบราว์เซอร์ได้ ความปลอดภัยจริงมาจาก **RLS**
- นโยบายที่ใช้:
  - ลูกค้า (`anon`) **เพิ่มข้อมูลได้อย่างเดียว** และต้องเป็นสถานะ `pending`
  - เจ้าหน้าที่ (`authenticated`) อ่าน แก้ไข ลบได้
- **ห้ามใส่ `service_role` key ในโค้ด Frontend** เพราะข้ามทุกนโยบาย RLS
- ข้อมูลที่แสดงในหน้าแอดมินถูก escape ก่อนใส่ HTML เพื่อป้องกัน XSS

## Checklist
- [ ] Live Server ไม่มี Error ใน Console และเพิ่ม-ดู-แก้-ลบได้จริง
- [ ] Push ขึ้น GitHub พร้อม README และเปิด GitHub Pages แล้ว
- [ ] ใช้เฉพาะ anon key + RLS

## ฟีเจอร์โบนัสที่ทำแล้ว
- ปุ่ม **คัดลอกสรุป** ในแต่ละคำขอ
- Realtime: มีคำขอใหม่แล้วหน้าแอดมินอัปเดตและแจ้งเตือนทันที

**ลิงก์เว็บ:** _ใส่ลิงก์ GitHub Pages ที่นี่_
