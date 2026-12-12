/* © 2026 كشتة في حائل – جميع الحقوق محفوظة. */
/* «الأقسام» as seven worlds + a card for the places and routes.
   app.js still draws the section buttons in #chips and filters the providers when one is pressed; this script only
   moves those same buttons (listeners intact) into the open world, sections with providers first. Styles in enhance.css. */
(() => {
  const chips = document.getElementById("chips");
  if (!chips) return;
  const W = [
    { id: "barr", name: "عدّة البر", sub: "سيارات تجهيز، مخيمات، بيوت شعر، حطب", c: "#B4471B", ic: "camp", cats: ["car", "camp", "majlis", "fire", "light", "move"] },
    { id: "stay", name: "الإقامة", sub: "استراحات، شاليهات، شقق مفروشة", c: "#2F5D46", ic: "rest", cats: ["rest", "resort", "flat"] },
    { id: "food", name: "الأكل والضيافة", sub: "مطاعم ومقاهي، طبخ، أكلات شعبية، قهوة", c: "#B07A18", ic: "cook", cats: ["cafe", "cook", "food", "bake", "coffee", "dates"] },
    { id: "drive", name: "التنقل والسلامة", sub: "دفع رباعي، سطحات وإنقاذ", c: "#35505E", ic: "suv", cats: ["suv", "tow"] },
    { id: "fun", name: "تجارب وجولات", sub: "مرشدون، خيل وهجن، دبابات", c: "#7A4A22", ic: "guide", cats: ["guide", "ride", "atv"] },
    { id: "events", name: "المناسبات", sub: "تنظيم وكوش، تصوير، توزيعات", c: "#8A3A55", ic: "event", cats: ["event", "photo", "gift"] },
    { id: "made", name: "صنع حائل", sub: "أسر منتجة، سدو، عسل وسمن", c: "#8A2E2E", ic: "sadu", cats: ["homemade", "sadu", "local"] },
  ];
  const AR = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  const num = (b) => { const t = (b.querySelector(".cat-n")?.textContent || "").replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 1632); const m = t.match(/\d+/); return m ? +m[0] : 0; };
  const btn = (f) => chips.querySelector(`.cat[data-f="${f}"]`);
  const PIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.6"/></svg>';

  const box = document.createElement("div");
  box.className = "worlds"; box.id = "worlds";
  box.innerHTML = W.map((w) => `<button type="button" class="world" data-w="${w.id}" aria-expanded="false" style="--wc:${w.c}">
      <span class="w-ic"></span><span class="w-name">${w.name}</span><span class="w-sub">${w.sub}</span><span class="w-badge"></span></button>`).join("") +
    `<a class="world w-places" href="/hail/places/"><span class="w-ic">${PIN}</span><span class="w-txt"><span class="w-name">الأماكن والمسارات</span><span class="w-sub">جبة، النفود، أجا، القلاع… ومسارات جاهزة</span></span><span class="w-go" aria-hidden="true">←</span></a>`;
  chips.before(box);
  box.appendChild(chips);                                // inside the grid, so it can open under the tapped row
  chips.classList.add("w-panel");

  let open = null;
  const paint = () => {
    W.forEach((w) => {
      const el = box.querySelector(`[data-w="${w.id}"]`);
      const ic = btn(w.ic)?.querySelector(".cat-ic svg");
      if (ic && !el.querySelector(".w-ic svg")) el.querySelector(".w-ic").innerHTML = ic.outerHTML;
      const live = w.cats.filter((f) => btn(f) && num(btn(f)) > 0).length;
      el.querySelector(".w-badge").textContent = !live ? "كن أول مزوّد" : live === 1 ? "قسم متاح" : live === 2 ? "قسمين متاحين" : `${AR(live)} أقسام متاحة`;
      el.classList.toggle("is-live", !!live);
    });
    [...chips.children].forEach((b) => {
      const f = b.dataset.f, w = W.find((x) => x.cats.includes(f));
      b.hidden = !open || !w || w.id !== open;          // only the open world's sections are shown
      b.classList.toggle("w-empty", num(b) === 0);
    });
    if (open) {                                          // sections with providers first, then the empty ones
      const w = W.find((x) => x.id === open);
      const order = w.cats.map(btn).filter(Boolean).sort((a, b) => (num(b) > 0) - (num(a) > 0));
      order.forEach((b) => chips.appendChild(b));
    }
    chips.hidden = !open;
    // the sections open right under the row of the tapped world (2 per row), the places card stays last
    const row = open ? Math.floor(W.findIndex((x) => x.id === open) / 2) : 9;
    box.querySelectorAll(".world").forEach((el, i) => { el.style.order = el.dataset.w ? (Math.floor(i / 2) > row ? i + 20 : i) : 99; });
    chips.style.order = 2 * (row + 1);
    box.querySelectorAll(".world[data-w]").forEach((el) => { const on = el.dataset.w === open; el.classList.toggle("on", on); el.setAttribute("aria-expanded", on); });
  };

  box.addEventListener("click", (e) => {
    const el = e.target.closest(".world[data-w]");
    if (!el) return;
    const was = open;
    open = open === el.dataset.w ? null : el.dataset.w;
    // leaving a world (or switching) while one of its sections is the active filter → back to all providers
    const active = chips.querySelector('.cat[aria-pressed="true"]');
    if (active && active.dataset.f !== "all" && (!open || !W.find((x) => x.id === open).cats.includes(active.dataset.f))) btn("all")?.click();
    paint();
    if (open && open !== was) el.scrollIntoView({ block: "nearest", behavior: "smooth" });
  });

  // app.js redraws the buttons when data arrives / counts change
  const mo = new MutationObserver(() => { mo.disconnect(); paint(); mo.observe(chips, { childList: true, subtree: true, characterData: true }); });
  mo.observe(chips, { childList: true, subtree: true, characterData: true });
  paint();
})();
