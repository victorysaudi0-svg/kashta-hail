/* © 2026 كشتة في حائل. أزرار الأقسام السريعة في أعلى الصفحة: تفتح المجموعة المطلوبة وتنزل لها. */
(() => {
  document.querySelectorAll(".quick a[data-w]").forEach((a) => a.addEventListener("click", (ev) => {
    const w = document.querySelector(`.world[data-w="${a.dataset.w}"]`);
    if (!w) return;
    ev.preventDefault();
    if (w.getAttribute("aria-expanded") !== "true") w.click();
    w.scrollIntoView({ behavior: "smooth", block: "start" });
  }));
})();
