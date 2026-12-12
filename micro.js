/* © 2026 كشتة في حائل – جميع الحقوق محفوظة. */
/* Tap feedback only: a soft ripple on the gold / WhatsApp buttons (press-down is pure CSS in enhance.css).
   Removed on 2026-11-23 for stability and speed: card tilt, scroll rise-in, and page fade-out/fade-in. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".btn.main,.btn.gold,.btn.wa,.tn-wa,.tab.cta");
    if (!b) return;
    const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height);
    if (getComputedStyle(b).position === "static") b.style.position = "relative";
    b.style.overflow = "hidden";
    const i = document.createElement("span"); i.className = "mx-rip";
    i.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    b.appendChild(i); setTimeout(() => i.remove(), 550);
  }, { passive: true });
})();
