// หน้าเจ้าหน้าที่ (admin.html): ล็อกอิน + อ่าน/แก้ไข/ลบ คำขอ
const $ = (id) => document.getElementById(id);
const TABLE = "customer_requirements";
let allRows = [];

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove("show"), 2500);
}

/* ---------- Auth ---------- */
async function showView() {
  const { data } = await sb.auth.getSession();
  const signedIn = !!data.session;
  $("login-view").hidden = signedIn;
  $("dash-view").hidden = !signedIn;
  $("logout-btn").hidden = !signedIn;
  if (signedIn) {
    buildFilters();
    await loadRows();
    subscribeRealtime();
  }
}

$("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const st = $("login-status");
  st.className = "status loading";
  st.textContent = "กำลังเข้าสู่ระบบ…";
  const { error } = await sb.auth.signInWithPassword({
    email: $("login-email").value.trim(),
    password: $("login-pass").value,
  });
  if (error) {
    st.className = "status error";
    st.textContent = "เข้าสู่ระบบไม่สำเร็จ: อีเมลหรือรหัสผ่านไม่ถูกต้อง";
    return;
  }
  st.textContent = "";
  showView();
});

$("logout-btn").addEventListener("click", async () => {
  await sb.auth.signOut();
  location.reload();
});

/* ---------- Read ---------- */
async function loadRows() {
  const st = $("list-status");
  st.className = "status loading";
  st.textContent = "กำลังโหลดข้อมูล…";
  const { data, error } = await sb.from(TABLE).select("*").order("created_at", { ascending: false });
  if (error) {
    console.error(error);
    st.className = "status error";
    st.textContent = "โหลดข้อมูลไม่สำเร็จ: " + error.message;
    return;
  }
  st.textContent = "";
  allRows = data;
  render();
}

let channel;
function subscribeRealtime() {
  if (channel) return;
  channel = sb
    .channel("requirements-changes")
    .on("postgres_changes", { event: "*", schema: "public", table: TABLE }, (p) => {
      if (p.eventType === "INSERT") toast("มีคำขอใหม่เข้ามา");
      loadRows();
    })
    .subscribe();
}

/* ---------- Filters + stats ---------- */
function buildFilters() {
  if ($("filter-status").options.length) return;
  $("filter-status").innerHTML =
    `<option value="">ทุกสถานะ</option>` +
    Object.entries(STATUS_LABELS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
  $("filter-service").innerHTML =
    `<option value="">ทุกประเภทงาน</option>` +
    ["เว็บไซต์องค์กร", "ระบบจองคิว / ขายของออนไลน์", "แดชบอร์ดจัดการข้อมูล", "อื่นๆ"]
      .map((s) => `<option>${s}</option>`).join("");
  ["search", "filter-status", "filter-service"].forEach((id) => $(id).addEventListener("input", render));
}

function renderStats() {
  const count = (s) => allRows.filter((r) => r.status === s).length;
  const items = [["ทั้งหมด", allRows.length], ...Object.entries(STATUS_LABELS).map(([k, v]) => [v, count(k)])];
  $("stats").innerHTML = items.map(([l, n]) => `<div class="stat"><strong>${n}</strong><span>${l}</span></div>`).join("");
}

function filtered() {
  const q = $("search").value.trim().toLowerCase();
  const st = $("filter-status").value;
  const sv = $("filter-service").value;
  return allRows.filter(
    (r) =>
      (!st || r.status === st) &&
      (!sv || r.service_type === sv) &&
      (!q || [r.customer_name, r.company_name, r.service_type].some((v) => (v || "").toLowerCase().includes(q)))
  );
}

function render() {
  renderStats();
  const rows = filtered();
  $("list").innerHTML = rows.length
    ? rows.map(card).join("")
    : `<p class="empty">ไม่พบรายการที่ตรงกับเงื่อนไข</p>`;
}

function card(r) {
  const date = new Date(r.created_at).toLocaleString("th-TH", { dateStyle: "medium", timeStyle: "short" });
  const opts = Object.entries(STATUS_LABELS)
    .map(([k, v]) => `<option value="${k}" ${r.status === k ? "selected" : ""}>${v}</option>`).join("");
  return `
  <article class="card req u-${esc(r.urgency)}" data-id="${r.id}">
    <div class="req-head">
      <div>
        <h2>${esc(r.customer_name)}${r.company_name ? ` <span class="muted">· ${esc(r.company_name)}</span>` : ""}</h2>
        <p class="muted">${date} | ความเร่งด่วน: ${esc(URGENCY_LABELS[r.urgency] || r.urgency)}</p>
      </div>
      <span class="badge s-${esc(r.status)}">${esc(STATUS_LABELS[r.status] || r.status)}</span>
    </div>
    <dl>
      <dt>ประเภทงาน</dt><dd>${esc(r.service_type)}</dd>
      <dt>งบประมาณ</dt><dd>${esc(r.budget_range || "ไม่ระบุ")}</dd>
      <dt>โทรศัพท์</dt><dd>${esc(r.phone)}</dd>
      <dt>อีเมล</dt><dd>${esc(r.email || "-")}</dd>
      <dt>ติดต่อทาง</dt><dd>${esc(r.contact_channel || "-")}</dd>
    </dl>
    <p class="detail">${esc(r.requirements_detail)}</p>
    <div class="req-actions">
      <label>สถานะ <select class="js-status">${opts}</select></label>
      <label class="grow">โน้ตภายใน <textarea class="js-note" rows="2">${esc(r.internal_note || "")}</textarea></label>
      <div class="btns">
        <button class="btn small js-save">บันทึก</button>
        <button class="btn small ghost js-copy">คัดลอกสรุป</button>
        <button class="btn small danger js-del">ลบ</button>
      </div>
    </div>
  </article>`;
}

/* ---------- Update / Delete / Copy ---------- */
$("list").addEventListener("click", async (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const el = btn.closest(".req");
  const id = Number(el.dataset.id);
  const row = allRows.find((r) => r.id === id);

  if (btn.classList.contains("js-save")) {
    btn.disabled = true;
    const { error } = await sb
      .from(TABLE)
      .update({ status: el.querySelector(".js-status").value, internal_note: el.querySelector(".js-note").value.trim() || null })
      .eq("id", id);
    btn.disabled = false;
    toast(error ? "บันทึกไม่สำเร็จ: " + error.message : "บันทึกแล้ว");
    if (!error) loadRows();
  }

  if (btn.classList.contains("js-del")) {
    if (!confirm(`ลบคำขอของ "${row.customer_name}" ใช่หรือไม่? การลบไม่สามารถกู้คืนได้`)) return;
    const { error } = await sb.from(TABLE).delete().eq("id", id);
    toast(error ? "ลบไม่สำเร็จ: " + error.message : "ลบแล้ว");
    if (!error) loadRows();
  }

  if (btn.classList.contains("js-copy")) {
    const text = [
      `คำขอ #${row.id} (${STATUS_LABELS[row.status] || row.status})`,
      `ลูกค้า: ${row.customer_name}${row.company_name ? " / " + row.company_name : ""}`,
      `ติดต่อ: ${row.phone} | ${row.email || "-"} | ${row.contact_channel || "-"}`,
      `งาน: ${row.service_type} | งบ: ${row.budget_range || "ไม่ระบุ"} | ความเร่งด่วน: ${URGENCY_LABELS[row.urgency] || row.urgency}`,
      `รายละเอียด: ${row.requirements_detail}`,
      row.internal_note ? `โน้ตทีม: ${row.internal_note}` : "",
    ].filter(Boolean).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      toast("คัดลอกสรุปแล้ว");
    } catch {
      toast("คัดลอกไม่ได้ กรุณาเปิดผ่าน https หรือ localhost");
    }
  }
});

showView();
