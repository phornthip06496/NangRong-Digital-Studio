// หน้าฟอร์มลูกค้า (index.html)
const form = document.getElementById("intake-form");
const statusEl = document.getElementById("form-status");
const submitBtn = document.getElementById("submit-btn");

const rules = {
  customer_name: (v) => (v.trim().length >= 2 ? "" : "กรุณากรอกชื่อ-นามสกุล"),
  phone: (v) => (/^0\d{8,9}$/.test(v.replace(/[\s-]/g, "")) ? "" : "เบอร์โทรไม่ถูกต้อง เช่น 0812345678"),
  email: (v) => (!v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "รูปแบบอีเมลไม่ถูกต้อง"),
  service_type: (v) => (v ? "" : "กรุณาเลือกประเภทงาน"),
  requirements_detail: (v) => (v.trim().length >= 10 ? "" : "กรุณาอธิบายอย่างน้อย 10 ตัวอักษร"),
};

function validate() {
  let ok = true;
  for (const [name, check] of Object.entries(rules)) {
    const input = form.elements[name];
    const msg = check(input.value);
    input.closest(".field").querySelector(".err").textContent = msg;
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    if (msg) ok = false;
  }
  return ok;
}

function setStatus(type, text) {
  statusEl.className = "status " + type;
  statusEl.textContent = text;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!validate()) {
    setStatus("error", "กรุณาตรวจสอบช่องที่มีข้อความสีแดง");
    return;
  }

  const f = form.elements;
  const handle = f.contact_handle.value.trim();
  const payload = {
    customer_name: f.customer_name.value.trim(),
    company_name: f.company_name.value.trim() || null,
    phone: f.phone.value.replace(/[\s-]/g, ""),
    email: f.email.value.trim() || null,
    contact_channel: f.contact_channel.value + (handle ? `: ${handle}` : ""),
    service_type: f.service_type.value,
    budget_range: f.budget_range.value || null,
    urgency: f.urgency.value,
    requirements_detail: f.requirements_detail.value.trim(),
    status: "pending",
  };

  submitBtn.disabled = true;
  setStatus("loading", "กำลังบันทึก…");

  // ไม่ต่อ .select() เพราะ anon ไม่มีสิทธิ์อ่านข้อมูล (ตาม RLS)
  const { error } = await sb.from("customer_requirements").insert(payload);

  submitBtn.disabled = false;
  if (error) {
    console.error(error);
    setStatus("error", "บันทึกไม่สำเร็จ: " + error.message + " กรุณาลองใหม่อีกครั้ง");
    return;
  }
  form.reset();
  setStatus("success", "ส่งความต้องการเรียบร้อย ทีมงานจะติดต่อกลับโดยเร็วที่สุด");
});
