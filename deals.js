/* © 2026 كشتة في حائل – جميع الحقوق محفوظة. */
/* «متاح الليلة»: providers post a free night (today … +7 days) with an optional offer; the homepage shows them on top.
   Self-contained add-on: reads window.KASHTA_CONFIG, shares the Supabase session with app.js, needs table public.deals. */
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/+esm";

const C = window.KASHTA_CONFIG || {};
const sb = C.SUPABASE_URL && C.SUPABASE_ANON_KEY ? createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY) : null;
const $ = (s, r = document) => r.querySelector(s);
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// dates in Riyadh time, as YYYY-MM-DD
const riyadh = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
const addDays = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const TODAY = riyadh();
const dayLabel = (iso) => {
  if (iso === TODAY) return "الليلة";
  if (iso === addDays(TODAY, 1)) return "بكرة";
  return new Date(iso + "T12:00:00Z").toLocaleDateString("ar-SA-u-ca-gregory-nu-arab", { weekday: "long", timeZone: "UTC" });
};
const dayShort = (iso) => new Date(iso + "T12:00:00Z").toLocaleDateString("ar-SA-u-ca-gregory-nu-arab", { day: "numeric", month: "numeric", timeZone: "UTC" });
const photoUrl = (p) => (sb && p ? sb.storage.from("photos").getPublicUrl(p).data.publicUrl : "/og.jpg?v=4");
const waNum = (raw) => {
  let e = String(raw || "").replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 1632).replace(/\D/g, "");
  if (e.startsWith("00")) e = e.slice(2);
  if (e.length === 10 && e.startsWith("05")) e = "966" + e.slice(1);
  else if (e.length === 9 && e.startsWith("5")) e = "966" + e;
  return /^9665\d{8}$/.test(e) ? e : null;
};


// ───────── public strip on the directory page ─────────
async function loadStrip() {
  const anchor = $(".days-wrap");
  if (!sb || !anchor) return;
  const { data, error } = await sb.from("deals")
    .select("id,day,offer,provider:providers(id,biz,slug,area,photos,wa,phone,approved)")
    .gte("day", TODAY).lte("day", addDays(TODAY, 7)).order("day").order("created_at", { ascending: false }).limit(20);
  let box = $("#tnStrip");
  // approved listings for everyone; the owner of an unapproved listing also gets their own rows as a private preview
  const rows = (data || []).filter((d) => d.provider && (d.provider.approved || (me && d.provider.id === me.id)));
  if (error || !rows.length) { if (box) box.hidden = true; return; }
  if (!box) {
    box = document.createElement("section");
    box.id = "tnStrip"; box.className = "tn-strip"; box.setAttribute("aria-labelledby", "tnTitle");
    anchor.parentNode.insertBefore(box, anchor);
  }
  const tonight = rows.some((d) => d.day === TODAY);
  box.hidden = false;
  box.innerHTML = `<div class="tn-head"><span class="tn-dot" aria-hidden="true"></span><h2 id="tnTitle">${tonight ? "متاح الليلة 🔥" : "متاح هالأيام 🔥"}</h2></div>
  <div class="tn-row">${rows.map((d) => {
    const p = d.provider, when = dayLabel(d.day), n = waNum(p.wa || p.phone);
    const msg = `السلام عليكم، شفت في ${C.SITE_NAME || "كشتة في حائل"} إنكم متاحين ${when}${d.offer ? ` (${d.offer})` : ""}. نبغى نحجز.`;
    const preview = !p.approved;
    return `<article class="tn-card${preview ? " tn-preview" : ""}">
      <div class="tn-ph"><img src="${esc(photoUrl((p.photos || [])[0]))}" alt="صورة ${esc(p.biz)}" loading="lazy"><span class="tn-day">${esc(when)}</span>${preview ? `<span class="tn-pv">معاينة – ظاهر لك بس</span>` : ""}</div>
      <div class="tn-body"><h3>${esc(p.biz)}</h3>
        ${d.offer ? `<div class="tn-offer">${esc(d.offer)}</div>` : ""}
        ${p.area ? `<p class="tn-meta">${esc(p.area)}</p>` : ""}
        <div class="tn-acts">${n ? `<a class="tn-wa" href="https://wa.me/${n}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">احجز واتساب</a>` : ""}<a class="tn-more" href="/p/${encodeURIComponent(p.slug || p.id)}">التفاصيل</a></div>
      </div></article>`;
  }).join("")}</div>`;
}

// ───────── provider control panel (next to «أيام وأوقات الحجز») ─────────
let me = null, picked = null;
async function whoAmI() {
  const { data: { session } } = await sb.auth.getSession();
  const uid = session?.user?.id;
  me = null;
  if (uid) {
    const { data } = await sb.from("providers").select("id,biz,approved,slug,area,photos").eq("owner_id", uid).limit(1);
    me = data?.[0] || null;
  }
}
async function renderPanel() {
  const busy = $("#busyPanel");
  if (!sb || !busy) return;
  let panel = $("#tnPanel");
  if (!me) { if (panel) panel.hidden = true; return; }
  if (!panel) {
    panel = document.createElement("div");
    panel.className = "panel tnp"; panel.id = "tnPanel";
    busy.parentNode.insertBefore(panel, busy);
  }
  panel.hidden = false;
  const { data: mine } = await sb.from("deals").select("id,day,offer").eq("provider_id", me.id).gte("day", TODAY).order("day");
  const taken = new Set((mine || []).map((d) => d.day));
  const days = Array.from({ length: 8 }, (_, i) => addDays(TODAY, i));
  if (!picked || taken.has(picked) || !days.includes(picked)) picked = days.find((d) => !taken.has(d)) || null;
  panel.innerHTML = `<h2 style="font-size:24px">متاح الليلة 🔥</h2>
  <p class="note m0">عندك ليلة فاضية؟ أعلن عنها وحط عرض لو تبغى، ويظهر إعلانك في أعلى الصفحة الرئيسية لين ينتهي اليوم.</p>
  ${me.approved ? "" : `<p class="msg err" style="margin:8px 0 0">إعلانك للحين غير معتمد: عروضك تظهر لك بس كمعاينة، والناس ما يشوفونها لين يُعتمد الإعلان.</p>`}
  <div class="tn-days" role="group" aria-label="اختر اليوم">${days.map((d) => `<button type="button" data-tnday="${d}" aria-pressed="${d === picked}" ${taken.has(d) ? "disabled title=\"منشور\"" : ""}>${esc(dayLabel(d))}<small>${esc(dayShort(d))}${taken.has(d) ? " · منشور ✓" : ""}</small></button>`).join("")}</div>
  <label class="f">العرض (اختياري)<input class="inp" id="tnOffer" maxlength="70" placeholder="مثال: خصم ١٠٪ لحجز الليلة"></label>
  <div class="drop"><button class="btn main" type="button" id="tnAdd" ${picked ? "" : "disabled"}>انشر «متاح ${esc(picked ? dayLabel(picked) : "")}»</button><p class="msg" id="tnMsg" aria-live="polite"></p></div>
  <div class="tn-mine">${(mine || []).map((d) => `<div><span><b>${esc(dayLabel(d.day))}</b> · ${esc(dayShort(d.day))}${d.offer ? ` · ${esc(d.offer)}` : ""}</span><span style="display:flex;gap:6px"><button class="btn main" type="button" data-tncard="${esc(d.day)}" data-offer="${esc(d.offer || "")}">بطاقة لحالتك</button><button class="btn" type="button" data-tndel="${esc(d.id)}">حذف</button></span></div>`).join("")}</div>`;
}

document.addEventListener("click", async (e) => {
  const dayBtn = e.target.closest("[data-tnday]");
  if (dayBtn && !dayBtn.disabled) {
    picked = dayBtn.dataset.tnday;
    document.querySelectorAll("[data-tnday]").forEach((b) => b.setAttribute("aria-pressed", String(b === dayBtn)));
    const add = $("#tnAdd"); if (add) { add.disabled = false; add.textContent = `انشر «متاح ${dayLabel(picked)}»`; }
    return;
  }
  if (e.target.closest("#tnAdd") && me && picked) {
    const btn = $("#tnAdd"), msg = $("#tnMsg");
    btn.disabled = true;
    const offer = ($("#tnOffer")?.value || "").trim().slice(0, 70) || null;
    const picked0 = picked;
    const { error } = await sb.from("deals").insert({ provider_id: me.id, day: picked, offer });
    if (error) { btn.disabled = false; msg.textContent = "تعذّر النشر، جرّب مرة ثانية."; msg.className = "msg err"; return; }
    await renderPanel(); await loadStrip();
    openCard(picked0, offer); const m = $("#tnMsg"); if (m) { m.textContent = me.approved ? "تم النشر، وصار إعلانك ظاهر في أعلى الصفحة الرئيسية." : "تم النشر كمعاينة: تشوفه في أعلى الصفحة الرئيسية، والناس ما يشوفونه."; m.className = "msg ok"; }
    return;
  }
  const cardBtn = e.target.closest("[data-tncard]");
  if (cardBtn && me) { openCard(cardBtn.dataset.tncard, cardBtn.dataset.offer || null); return; }
  const del = e.target.closest("[data-tndel]");
  if (del) {
    del.disabled = true;
    await sb.from("deals").delete().eq("id", del.dataset.tndel);
    await renderPanel(); await loadStrip();
  }
});

// ───────── story card (1080×1920) for WhatsApp / Snapchat status ─────────
const loadImg = (src) => new Promise((ok) => { if (!src) return ok(null); const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
const cover = (ctx, img, x, y, w, h) => { const r = Math.max(w / img.width, h / img.height), sw = w / r, sh = h / r; ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h); };
const rrect = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
const sadu = (ctx, y, h) => { for (let x = -h; x < 1080 + h; x += 28) { [["#B4471B", 0], ["#1F2D25", 7], ["#F2E8D8", 14], ["#1F2D25", 21]].forEach(([c, o]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x + o, y); ctx.lineTo(x + o + 7, y); ctx.lineTo(x + o + 7 + h, y + h); ctx.lineTo(x + o + h, y + h); ctx.fill(); }); } };
const fitText = (ctx, t, max, size, weight = 800) => { let s = size; do { ctx.font = `${weight} ${s}px Tajawal, sans-serif`; s -= 4; } while (ctx.measureText(t).width > max && s > 24); };

async function drawCard(day, offer) {
  try { await Promise.all(["800 120px Tajawal", "700 48px Tajawal", "600 40px 'IBM Plex Sans Arabic'"].map((f) => document.fonts.load(f))); } catch {}
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1920;
  const ctx = c.getContext("2d"); ctx.direction = "rtl"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
  const g = ctx.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, "#1F2D25"); g.addColorStop(1, "#0F1714"); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
  sadu(ctx, 0, 26); sadu(ctx, 1894, 26);
  const [photo, logo] = await Promise.all([loadImg((me.photos || [])[0] ? photoUrl(me.photos[0]) : null), loadImg("/logo.png")]);
  // photo
  ctx.save(); rrect(ctx, 90, 120, 900, 760, 48); ctx.clip();
  if (photo) cover(ctx, photo, 90, 120, 900, 760); else { ctx.fillStyle = "#2A3B31"; ctx.fillRect(90, 120, 900, 760); ctx.font = "200px serif"; ctx.fillText("⛺", 540, 580); }
  const sh = ctx.createLinearGradient(0, 600, 0, 880); sh.addColorStop(0, "#0000"); sh.addColorStop(1, "#000a"); ctx.fillStyle = sh; ctx.fillRect(90, 600, 900, 280);
  ctx.restore();
  // day badge
  const when = dayLabel(day), head = `متاح ${when} 🔥`;
  ctx.fillStyle = "#E0533A"; rrect(ctx, 290, 820, 500, 120, 60); ctx.fill();
  ctx.fillStyle = "#fff"; fitText(ctx, head, 440, 72); ctx.fillText(head, 540, 905);
  // name, area
  ctx.fillStyle = "#F2E8D8"; fitText(ctx, me.biz || "", 900, 96); ctx.fillText(me.biz || "", 540, 1080);
  if (me.area) { ctx.fillStyle = "#C9BCA6"; ctx.font = "600 44px 'IBM Plex Sans Arabic', sans-serif"; ctx.fillText(`📍 ${me.area} · حائل`, 540, 1160); }
  // offer
  let y = 1240;
  if (offer) { ctx.fillStyle = "#D9A441"; rrect(ctx, 120, y, 840, 150, 36); ctx.fill(); ctx.fillStyle = "#2B1D12"; fitText(ctx, offer, 760, 64); ctx.fillText(offer, 540, y + 98); y += 190; } else y += 40;
  // CTA
  ctx.fillStyle = "#1B7F4B"; rrect(ctx, 170, y + 20, 740, 120, 60); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "800 58px Tajawal, sans-serif"; ctx.fillText("احجز على الواتساب", 540, y + 100);
  const link = `kashtahail.com/p/${me.slug || me.id}`;
  ctx.direction = "ltr"; ctx.fillStyle = "#F2E8D8"; fitText(ctx, link, 860, 46, 700); ctx.fillText(link, 540, y + 220); ctx.direction = "rtl";
  // brand
  if (logo) ctx.drawImage(logo, 540 - 50, 1700, 100, 100);
  ctx.fillStyle = "#C9BCA6"; ctx.font = "700 40px Tajawal, sans-serif"; ctx.fillText("كشتة في حائل · دليلك الشامل", 540, 1860);
  return c;
}

async function openCard(day, offer) {
  if (!me) return;
  let dlg = $("#tnCard");
  if (!dlg) {
    document.head.insertAdjacentHTML("beforeend", `<style>#tnCard{border:0;border-radius:24px;padding:16px;max-width:min(420px,92vw);background:var(--card);color:var(--ink)}#tnCard::backdrop{background:#000a}#tnCard img{width:100%;border-radius:16px;display:block;background:#1F2D25;aspect-ratio:9/16}#tnCard .acts{display:flex;gap:8px;margin-top:12px}#tnCard .acts>*{flex:1;text-align:center}#tnCard p{margin:8px 0 0;font-size:14px;color:var(--muted);text-align:center}</style>`);
    dlg = document.createElement("dialog"); dlg.id = "tnCard"; dlg.setAttribute("aria-label", "بطاقة لحالة الواتساب");
    dlg.innerHTML = `<img alt="بطاقة متاح الليلة"><div class="acts"><button class="btn main" type="button" data-act="share">شارك</button><a class="btn" data-act="save" download="kashta-matah.png">حفظ الصورة</a><button class="btn" type="button" data-act="close">إغلاق</button></div><p>انشرها في حالة الواتساب أو السناب، والزبون يدخل إعلانك مباشرة.</p>`;
    document.body.appendChild(dlg);
    dlg.addEventListener("click", async (ev) => {
      const act = ev.target.closest("[data-act]")?.dataset.act;
      if (act === "close" || ev.target === dlg) dlg.close();
      if (act === "share" && dlg._blob) {
        const f = new File([dlg._blob], "kashta-matah.png", { type: "image/png" });
        if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], text: `kashtahail.com/p/${me.slug || me.id}` }); } catch {} }
        else dlg.querySelector('[data-act="save"]').click();
      }
    });
  }
  const img = dlg.querySelector("img"); img.removeAttribute("src");
  dlg.showModal();
  const c = await drawCard(day, offer);
  c.toBlob((b) => { dlg._blob = b; const u = URL.createObjectURL(b); img.src = u; dlg.querySelector('[data-act="save"]').href = u; }, "image/png");
}

const refresh = async () => { await whoAmI(); await renderPanel(); await loadStrip(); };
if (sb) {
  loadStrip(); // public strip right away, then again once we know whether the visitor owns a listing
  refresh();
  sb.auth.onAuthStateChange(() => setTimeout(refresh, 0));
}
