/* © 2026 كشتة في حائل – جميع الحقوق محفوظة. */
/* Offline mode: register the service worker on every page. app.js registers it on «load», but only after it has
   awaited the sign-in check — on a fast page «load» has already fired by then and the registration was lost, so new
   visitors never got offline mode. Here it registers right away if the page is already loaded. */
(() => {
  if (!("serviceWorker" in navigator)) return;
  if (location.protocol !== "https:" && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
  const reg = () => navigator.serviceWorker.register("/sw.js").catch(() => {});
  if (document.readyState === "complete") reg(); else addEventListener("load", reg, { once: true });
})();

/* Mobile bottom bar on every page: الدليل · الخريطة · الليلة · سجّل خدمتك/صفحتي. Styles live in enhance.css (loaded in <head>), so pages
   render it without a jump. Hidden from 768px up. */
(() => {
  if (document.querySelector(".bnav")) return;
  const ic = {
    dir: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
    map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
  };
  const svg = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const nav = document.createElement("nav");
  nav.className = "bnav"; nav.setAttribute("aria-label", "التنقل");
  // v77: الرئيسية · اكتشف (دليل الخدمات) · الخريطة · المفضلة (saved on this device, redesign.js) · حسابي
  ic.home = '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>';
  ic.find = '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>';
  ic.heart = '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>';
  nav.innerHTML = `<a href="/#directory" data-k="directory">${svg(ic.home)}الرئيسية</a><a href="/#dalil" data-k="dalil">${svg(ic.find)}اكتشف</a><a href="/map/" data-k="map">${svg(ic.map)}الخريطة</a><a href="/?fav=1#dalil" data-k="fav">${svg(ic.heart)}المفضلة</a><a href="/#join" data-k="join" class="cta">${svg(ic.me)}<span class="bn-join">حسابي</span></a>`;
  const mount = () => {
    document.body.appendChild(nav);
    if (document.getElementById("map")) document.body.classList.add("has-map");
    mark();
  };
  const current = () => {
    const p = location.pathname;
    if (p.startsWith("/map")) return "map";
    if (p.startsWith("/hail") || p.startsWith("/providers")) return "dalil";
    if (p === "/" || p === "/index.html") {
      const h = (location.hash || "#directory").slice(1);
      if (h === "join") return "join";
      if (h === "dalil") return new URLSearchParams(location.search).get("fav") === "1" ? "fav" : "dalil";
      return "directory";
    }
    return "";
  };
  const mark = () => {
    const k = current();
    nav.querySelectorAll("a").forEach((a) => { if (a.dataset.k === k) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    const jl = document.getElementById("joinLabel")?.textContent?.trim();
    // (v77: the tab always reads «حسابي»; signed-in providers land on «صفحتي» there)
    document.getElementById("joinTab")?.classList.toggle("is-me", /صفحتي/.test(jl || ""));
    clearTimeout(mark.t);
    mark.t = setTimeout(() => { // store once the login check has settled, so the next open starts with the right buttons
      const at = document.getElementById("adminTab"); if (!at) return;
      let signedIn = false; try { signedIn = !!localStorage.getItem("sb-pvhrrweruvtrqnducgob-auth-token"); } catch {}
      if (!signedIn) { // signed out: undo any remembered «صفحتي»
        const l = document.getElementById("joinLabel"); if (l && /صفحتي/.test(l.textContent)) l.textContent = "سجّل خدمتك";
        document.getElementById("joinTab")?.classList.remove("is-me");
      }
      try { localStorage.setItem("kj_hdr", JSON.stringify({ a: signedIn && !at.hidden, m: signedIn && /صفحتي/.test(document.getElementById("joinLabel")?.textContent || "") })); } catch {}
    }, 4000);
  };
  addEventListener("hashchange", mark);
  if (document.body) mount(); else addEventListener("DOMContentLoaded", mount);

  // offline notice: the service worker serves the last saved copy of pages, providers and photos
  let offl = null;
  const net = () => {
    if (navigator.onLine) { offl?.remove(); offl = null; return; }
    if (offl) return;
    offl = document.createElement("div"); offl.className = "offl"; offl.setAttribute("role", "status");
    offl.textContent = "📵 بدون إنترنت · تشوف آخر نسخة محفوظة";
    document.body.appendChild(offl);
  };
  addEventListener("online", net); addEventListener("offline", net);
  if (document.body) net(); else addEventListener("DOMContentLoaded", net);
  const jl = document.getElementById("joinLabel");
  if (jl) new MutationObserver(mark).observe(jl, { childList: true, characterData: true, subtree: true });
  else addEventListener("DOMContentLoaded", () => { const j = document.getElementById("joinLabel"); if (j) new MutationObserver(mark).observe(j, { childList: true, characterData: true, subtree: true }); mark(); });
})();
