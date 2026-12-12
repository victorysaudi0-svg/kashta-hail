/* © 2026 كشتة في حائل – جميع الحقوق محفوظة. */
/* The homepage chapters (المزوّدين · خطّط كشتتك · اكتشف حائل) are now written in index.html in their final order,
   so nothing moves after the page loads. This only keeps the «متاح الليلة» strip (added by deals.js when there are
   offers) right under the hero. */
(() => {
  const view = document.querySelector('[data-view="directory"]');
  if (!view) return;
  const place = () => {
    const st = document.getElementById("tnStrip"), hero = view.querySelector(".hero");
    if (st && hero && hero.nextElementSibling !== st) hero.after(st);
  };
  new MutationObserver(place).observe(view, { childList: true });
  place();
})();
