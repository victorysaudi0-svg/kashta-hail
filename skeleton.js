/* © 2026 كشتة في حائل – جميع الحقوق محفوظة. */
/* Shimmer placeholders instead of «جاري تحميل…» text: provider cards while the directory loads, weather tiles while
   the forecast loads. Each placeholder disappears by itself when the
   real content arrives. */
(() => {

  // 1) directory cards
  const note = document.getElementById("dirNote"), grid = document.getElementById("grid");
  if (note && grid) {
    const box = document.createElement("div"); box.className = "sk-cards"; box.setAttribute("aria-hidden", "true");
    box.innerHTML = Array.from({ length: 2 }, () => `<div class="sk-card"><div class="sk ph"></div><div><div class="sk ln m"></div><div class="sk ln s"></div><div class="sk bt"></div></div></div>`).join("");
    const sync = () => {
      const loading = /جاري تحميل/.test(note.textContent);
      if (loading) { note.setAttribute("data-sk-hide", ""); if (!box.isConnected) grid.before(box); }
      else { note.removeAttribute("data-sk-hide"); box.remove(); }
    };
    new MutationObserver(sync).observe(note, { childList: true, characterData: true, subtree: true }); sync();
  }
  // 2) weather tiles
  const wx = document.getElementById("wxHome");
  if (wx) {
    const sync = () => { const p = wx.querySelector("p.note"); if (p && /جاري تحميل/.test(p.textContent)) wx.innerHTML = `<div class="sk-wx" aria-hidden="true"><i class="sk"></i><i class="sk"></i><i class="sk"></i></div>`; };
    new MutationObserver(sync).observe(wx, { childList: true }); sync();
  }
})();
