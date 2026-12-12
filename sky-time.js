/* © 2026 كشتة في حائل – جميع الحقوق محفوظة. */
/* Hero follows the real sky over Hail: day (as is) · maghrib (warm orange glow, ±40 min around sunset) · night (deep
   blue tint, twinkling stars, a faint campfire glow at the bottom). Plus a greeting line above the title.
   Sunrise/sunset from a simple solar formula for Hail (27.52°N, 41.69°E, UTC+3), accurate to a few minutes.
   (?t=day|maghrib|night forces one, for previews.) */
(() => {
  const hero = document.querySelector(".hero"), h1 = document.querySelector("#dirTitle");
  if (!hero || !h1) return;
  const LAT = 27.52, LON = 41.69, TZH = 3, rad = Math.PI / 180;
  const now = new Date(), utcH = now.getUTCHours() + now.getUTCMinutes() / 60, local = (utcH + TZH) % 24;
  const start = Date.UTC(now.getUTCFullYear(), 0, 0), n = Math.floor((now - start) / 864e5);
  const B = (360 / 365) * (n - 81) * rad;
  const eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);          // minutes
  const dec = 23.44 * Math.sin(B) * rad;
  const H = Math.acos(Math.min(1, Math.max(-1, (Math.sin(-0.833 * rad) - Math.sin(LAT * rad) * Math.sin(dec)) / (Math.cos(LAT * rad) * Math.cos(dec))))) / rad / 15;
  const noon = 12 + (TZH * 15 - LON) / 15 - eot / 60, rise = noon - H, set = noon + H;
  let t = new URLSearchParams(location.search).get("t");
  if (!t) t = local >= set - 0.67 && local < set + 0.67 ? "maghrib" : (local >= set + 0.67 || local < rise - 0.33) ? "night" : "day";
  const greet = t === "night" ? "مساك الله بالخير 🌙" : t === "maghrib" ? "المغرب في البر 🌅 وقت تشبّ النار" : local < 12 ? "صباح الخير ☀️ يومك بر؟" : "العصر في البر أحلى 🌤";
  const g = document.createElement("span"); g.className = "sky-g"; g.textContent = greet;
  (document.querySelector(".tn-chip") || h1).insertAdjacentElement("beforebegin", g);
  if (t === "day") return;
  const L = document.createElement("div"); L.className = "skyfx " + t; L.setAttribute("aria-hidden", "true");
  if (t === "night") { let s = ""; for (let k = 0; k < 70; k++) { const x = Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1, y = Math.abs(Math.sin(k * 78.233) * 12345.678) % 1; s += `<i class="${k % 9 ? "" : "b"}" style="left:${(x * 100).toFixed(1)}%;top:${(y * 55).toFixed(1)}%;animation-delay:-${(k % 7) * .45}s;opacity:${(.4 + (k % 5) / 8).toFixed(2)}"></i>`; } L.innerHTML = s; }
  hero.insertBefore(L, hero.querySelector(".hero-text") || hero.firstChild);

})();
