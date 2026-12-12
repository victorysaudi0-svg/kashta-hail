/* © 2026 كشتة في حائل. التسجيل بخطوات (v63): نموذج «سجّل خدمتك» للإعلان الجديد يصير 3 خطوات قصيرة مع شريط تقدّم.
   تعديل إعلان موجود يبقى صفحة واحدة. لا يغيّر طريقة الحفظ: زر «حفظ بياناتي» الأصلي هو الذي يحفظ في الخطوة الأخيرة. */
(() => {
  const f = document.getElementById("f");
  if (!f) return;
  const kids = [...f.children];
  const panels = kids.filter((k) => k.classList.contains("panel"));
  const agree = kids.find((k) => k.matches("label.ck.plain"));
  const saveDrop = kids.find((k) => k.classList.contains("drop") && k.querySelector("#save"));
  const msg = document.getElementById("msg");
  const photos = panels.find((p) => p.querySelector("#pick"));
  const contact = panels.find((p) => p.querySelector("#phone"));
  const map = panels.find((p) => p.querySelector("#mapUrl"));
  if (!photos || !contact || !map || !saveDrop) return;
  const S = [
    { t: "نشاطك", h: "عرّفنا على نشاطك", els: panels.filter((p) => p !== photos && p !== contact && p !== map) },
    { t: "الصور", h: "أضف صور نشاطك", els: [photos] },
    { t: "التواصل والموقع", h: "كيف يوصلك الزبون؟", els: [contact, map, agree, saveDrop, msg].filter(Boolean) },
  ];
  const top = document.createElement("div");
  top.className = "rg-top";
  top.innerHTML = `<div class="rg-meta"><span>الخطوة <b class="rg-n">١</b> من ٣</span><span>تقريباً دقيقتين</span></div>
    <div class="rg-bar">${S.map(() => "<i></i>").join("")}</div>
    <div class="rg-lbl">${S.map((s) => `<span>${s.t}</span>`).join("")}</div><h2 class="rg-h"></h2>`;
  const nav = document.createElement("div");
  nav.className = "rg-nav";
  nav.innerHTML = '<button type="button" class="btn rg-back">السابق</button><button type="button" class="btn main rg-next">التالي</button><p class="msg rg-err" aria-live="polite"></p>';
  f.prepend(top); f.append(nav);
  let step = 0, on = false;
  const AR = "٠١٢٣٤٥٦٧٨٩";
  const show = () => {
    S.forEach((s, i) => s.els.forEach((el) => el.classList.toggle("rg-hide", on && i !== step)));
    top.hidden = nav.hidden = !on;
    if (!on) return;
    top.querySelector(".rg-n").textContent = AR[step + 1];
    top.querySelectorAll(".rg-bar i").forEach((b, i) => b.classList.toggle("on", i <= step));
    top.querySelectorAll(".rg-lbl span").forEach((b, i) => b.classList.toggle("on", i === step));
    top.querySelector(".rg-h").textContent = S[step].h;
    nav.querySelector(".rg-back").hidden = step === 0;
    const nx = nav.querySelector(".rg-next");
    nx.hidden = step === S.length - 1;
    nx.textContent = step === 0 ? "التالي: الصور" : "التالي: التواصل والموقع";
    nav.querySelector(".rg-err").textContent = "";
  };
  const valid = () => {
    if (step !== 0) return "";
    if (!(document.getElementById("biz")?.value || "").trim()) return "اكتب اسم النشاط.";
    if (!f.querySelector("#svc input:checked")) return "اختر قسماً واحداً على الأقل.";
    if (!(document.getElementById("desc")?.value || "").trim()) return "اكتب وصفاً قصيراً لنشاطك.";
    return "";
  };
  const go = (d) => {
    if (d > 0) { const err = valid(); if (err) { nav.querySelector(".rg-err").textContent = err; return; } }
    step = Math.max(0, Math.min(S.length - 1, step + d)); show();
    top.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  nav.querySelector(".rg-next").addEventListener("click", () => go(1));
  nav.querySelector(".rg-back").addEventListener("click", () => go(-1));
  // steps only for a NEW listing: the «حذف إعلاني» button is hidden until a listing exists
  const del = document.getElementById("del");
  const sync = () => { const neu = !del || del.hidden; if (neu !== on) { on = neu; if (!on) step = 0; show(); } };
  if (del) new MutationObserver(sync).observe(del, { attributes: true, attributeFilter: ["hidden"] });
  // a failed save on step 3 may be about a field on step 1: jump to the first invalid field's step
  f.addEventListener("invalid", (ev) => { if (!on) return; const i = S.findIndex((s) => s.els.some((el) => el.contains(ev.target))); if (i >= 0 && i !== step) { step = i; show(); } }, true);
  on = !del || del.hidden; show();
})();
