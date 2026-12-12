/* © 2026 كشتة في حائل. صفحة المزوّد v2 على الجوال: الصورة في الأعلى بعرض الشاشة، زر إغلاق فوقها، عدّاد الصور، وشريط واتساب ثابت في الأسفل (التواصل واتساب فقط، بدون زر اتصال). */
(() => {
  const dlg = document.getElementById("dlg"), body = document.getElementById("dBody");
  if (!dlg || !body) return;
  const mobile = () => matchMedia("(max-width:600px)").matches;
  let busy = false;
  const bar = document.createElement("div");
  bar.className = "dbar"; bar.hidden = true;
  bar.innerHTML = '<button type="button" class="dbar-wa"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M21 12a9 9 0 0 1-13.3 7.9L3 21l1.2-4.5A9 9 0 1 1 21 12z"/></svg>تواصل واتساب</button>';
  dlg.appendChild(bar);
  bar.querySelector(".dbar-wa").addEventListener("click", () => { const w = document.getElementById("dWa"); if (w) w.click(); });

  const apply = () => {
    if (busy) return; busy = true;
    try {
      const on = mobile();
      dlg.classList.toggle("pv2", on);
      const wa = document.getElementById("dWa");
      bar.hidden = !on || !wa;
      if (!on) return;
      const big = body.querySelector(":scope > .big"), head = body.querySelector(":scope > .dlg-head");
      if (big && head && (head.compareDocumentPosition(big) & Node.DOCUMENT_POSITION_FOLLOWING)) {
        head.before(big);
        const th = body.querySelector(":scope > .thumbs"); if (th) head.before(th);
      }
      if (big) {
        const btns = body.querySelectorAll(".thumbs button"), cur = [...btns].findIndex((b) => b.getAttribute("aria-current") === "true");
        let n = big.querySelector(".pv-count");
        if (btns.length > 1) { if (!n) { n = document.createElement("span"); n.className = "pv-count"; big.appendChild(n); } n.textContent = `${cur + 1} / ${btns.length}`; }
      }
      body.classList.toggle("no-big", !big);
    } finally { busy = false; }
  };
  new MutationObserver(apply).observe(body, { childList: true });
  addEventListener("resize", apply);
  dlg.addEventListener("close", () => { bar.hidden = true; });
})();
