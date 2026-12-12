/* © 2026 كشتة في حائل. زر «استخدم موقعي الحالي» في نموذج التسجيل: يكتب الإحداثيات في خانة الموقع حتى يظهر النشاط على الخريطة. */
(() => {
  const inp = document.getElementById("mapUrl");
  if (!inp || !navigator.geolocation || document.getElementById("geoPick")) return;
  const wrap = document.createElement("div");
  wrap.style.cssText = "display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:8px";
  const b = document.createElement("button");
  b.type = "button"; b.id = "geoPick"; b.className = "btn";
  const label = "📍 استخدم موقعي الحالي";
  b.textContent = label;
  const note = document.createElement("small");
  note.style.cssText = "color:var(--muted);font-size:13px";
  note.textContent = "اضغطه وأنت في موقع نشاطك، ويظهر نشاطك على الخريطة بدقة.";
  wrap.append(b, note);
  inp.insertAdjacentElement("afterend", wrap);
  b.addEventListener("click", () => {
    b.disabled = true; b.textContent = "جاري تحديد موقعك…";
    navigator.geolocation.getCurrentPosition((p) => {
      inp.value = p.coords.latitude.toFixed(6) + ", " + p.coords.longitude.toFixed(6);
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      inp.dispatchEvent(new Event("change", { bubbles: true }));
      b.disabled = false; b.textContent = "✓ تم تحديد موقعك";
      note.textContent = "لا تنسَ تضغط «حفظ بياناتي».";
    }, () => {
      b.disabled = false; b.textContent = label;
      note.textContent = "ما قدرنا نحدد موقعك. اسمح للمتصفح بالوصول للموقع، أو الصق رابط الخرائط.";
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 });
  });
})();
