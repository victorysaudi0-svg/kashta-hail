/* © 2026 كشتة في حائل – جميع الحقوق محفوظة. */
/* When a category has no providers yet, the plain «ما فيه نتائج» box becomes an invitation: a Saudi line drawing
   (tent, dallah, palm), «ما فيه مزوّدين في «القسم» للحين», and a call to be the first one listed there. The day-filter
   message («محجوزين في هذا اليوم») is left as is. */
(() => {
  const grid = document.getElementById("grid");
  if (!grid) return;
  const art = `<svg class="es-art" viewBox="0 0 240 120" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
<path d="M20 104h200"/>
<path d="M70 104 104 44l34 60M104 44v60M88 104l16-26 16 26"/><path d="M104 44l-6-8M104 44l6-8"/>
<path d="M176 54l-3 5h6ZM170 64c0-4 3-6 6-6s6 2 6 6ZM171 64v4c-8 4-11 15-7 25M181 64v4c8 4 11 15 7 25M164 93h24l3 6h-30ZM168 74c-8 0-13-5-16-13l-4-2M184 72c7-1 11 4 10 11s-6 8-10 7"/>
<path d="M36 104c1-10 1-22-2-34M34 70c-6-4-13-4-17 0M34 70c-3-7-10-10-15-9M34 70c1-7 7-11 13-10M34 70c6-3 13-1 16 4M34 70c4 4 6 10 4 14"/>
</g><g fill="currentColor" opacity=".35"><circle cx="210" cy="30" r="3"/><circle cx="196" cy="20" r="1.6"/><circle cx="222" cy="44" r="1.6"/></g></svg>`;
  const dress = () => {
    const box = grid.querySelector(".empty");
    if (!box || box.dataset.es) return;
    box.dataset.es = "1";
    box.querySelector(".empty-ill")?.replaceWith(Object.assign(document.createElement("span"), { innerHTML: art }).firstElementChild);
    const h = box.querySelector("h2"), p = box.querySelector(".note"), a = box.querySelector("a.btn");
    const busyDay = /محجوزين/.test(p?.textContent || ""), searching = (document.querySelector(".search")?.value || "").trim();
    const t = (document.getElementById("allTitle")?.textContent || "").trim();
    const catName = /^قسم:/.test(t) ? t.replace(/^قسم:\s*/, "") : "";
    if (!busyDay && !searching && catName && h && /ما فيه نتائج/.test(h.textContent)) {
      h.textContent = `ما فيه مزوّدين في «${catName}» للحين`;
      if (p) p.textContent = "عندك خدمة في هذا القسم؟ سجّل مجانًا، وإعلانك يطلع هنا أول واحد.";
      if (a) a.textContent = "كن أول مزوّد هنا";
    }
  };
  new MutationObserver(dress).observe(grid, { childList: true }); dress();
})();
