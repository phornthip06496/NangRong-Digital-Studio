// ตั้งค่า Supabase: Project Settings > API
// ใช้ได้เฉพาะ "Project URL" และ "anon public key" เท่านั้น
// ห้ามนำ service_role key มาใส่ในไฟล์ฝั่ง Frontend เด็ดขาด
const SUPABASE_URL = "https://YOUR-PROJECT-ID.supabase.co";
const SUPABASE_ANON_KEY = "YOUR-ANON-PUBLIC-KEY";

// ไลบรารีถูกโหลดจาก CDN ใน HTML ก่อนไฟล์นี้ (ตัวแปร global ชื่อ supabase)
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const STATUS_LABELS = {
  pending: "รอตรวจสอบ",
  reviewing: "กำลังประเมินราคา",
  quoted: "เสนอราคาแล้ว",
  completed: "เสร็จสิ้น",
};
const URGENCY_LABELS = { normal: "ปกติ", urgent: "ด่วน", asap: "ด่วนมาก" };
