/* © 2026 كشتة في حائل – جميع الحقوق محفوظة. */
/* Hand-drawn style map of Hail in its reserved spot under «اكتشف حائل»: the Nafud dunes in the north, Aja and Salma ranges,
   Jubbah's rock art, Fayd and the city, with pulsing pins that open the real map on that place. Positions are
   projected from the real coordinates (lng 40–42.9°E, lat 25.9–28.9°N) onto a 600×420 board. */
(() => {
  const target = document.getElementById("hailmap") || document.querySelector(".scenes");
  if (!target) return;
  const P = (lng, lat) => [((lng - 40) / 2.9) * 600, ((28.9 - lat) / 3.0) * 420];
  const pins = [
    ["حائل", "🏙", 41.69, 27.52, "/map/", "city"],
    ["النفود", "🏜", 41.18, 28.47, "/hail/places/nafud/", ""],
    ["جبة", "🪨", 40.915, 28.005, "/hail/places/jubbah/", ""],
    ["أجا", "⛰", 41.38, 27.42, "/hail/places/aja-mountains/", "", 1],
    ["سلمى وفيد", "⛰", 42.45, 27.2, "/hail/places/fayd/", ""],
    ["الشويمس", "🪨", 40.276, 26.155, "/hail/places/shuwaymis/", ""],
  ];
  const mtn = (pts) => pts.map(([lng, lat], i) => { const [x, y] = P(lng, lat), s = 17 + (i % 3) * 5; return `<path d="M${x - s} ${y + s * .6}L${x} ${y - s * .8}L${x + s} ${y + s * .6}Z" fill="#b98a5a" stroke="#7a4a2a" stroke-width="1.4" stroke-linejoin="round"/><path d="M${x} ${y - s * .8}L${x + s * .35} ${y - s * .25}L${x - s * .1} ${y - s * .1}Z" fill="#e7d3b3"/>`; }).join("");
  const aja = mtn([[41.22, 27.72], [41.3, 27.6], [41.38, 27.5], [41.47, 27.4], [41.55, 27.3]]);
  const salma = mtn([[42.3, 27.5], [42.38, 27.38], [42.46, 27.26], [42.54, 27.12]]);
  const dunes = Array.from({ length: 7 }, (_, r) => { const y = 24 + r * 15, off = (r % 2) * 22; let d = `M${50 + off} ${y}`; for (let x = 50 + off; x < 470; x += 44) d += ` q11 -9 22 0 t22 0`; return `<path d="${d}" fill="none" stroke="#c99a5a" stroke-width="1.6" stroke-linecap="round" opacity=".75"/>`; }).join("");
  const pinSvg = pins.map(([name, em, lng, lat, href, cls, below], i) => { const [x, y] = P(lng, lat);
    const w = 30 + name.length * 15;
    const lx = Math.min(600 - w / 2 - 8, Math.max(w / 2 + 8, x)), ly = below ? y + 40 : y - 34;
    return `<a href="${href}" aria-label="${name} " class="hm-pin ${cls}"><circle cx="${x}" cy="${y}" r="12" class="hm-pulse" style="animation-delay:${i * .35}s"/><circle cx="${x}" cy="${y}" r="10" fill="${cls ? "#B4471B" : "#1F2D25"}" stroke="#fff" stroke-width="2.5"/><g transform="translate(${lx} ${ly})"><rect x="${-w / 2}" y="-22" width="${w}" height="36" rx="18" fill="#fffaf0" stroke="#7a4a2a" stroke-width="1.2"/><text x="0" y="2" text-anchor="middle" font-family="Tajawal,sans-serif" font-weight="800" font-size="22" fill="#4A2C1A">${em} ${name}</text></g></a>`; }).join("");
  const svg = `<svg viewBox="0 0 600 420" role="img" aria-labelledby="hmT" xmlns="http://www.w3.org/2000/svg"><title id="hmT">خريطة مرسومة لبر حائل</title>
<defs><pattern id="hmDots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#c9a877" opacity=".45"/></pattern></defs>
<rect x="0" y="0" width="600" height="420" rx="26" fill="#f3e6cb"/><rect x="0" y="0" width="600" height="420" rx="26" fill="url(#hmDots)"/>
<path d="M40 14C120 6 260 4 380 10S500 20 486 70 430 120 330 128 170 138 90 120 22 70 40 14Z" fill="#ebc98f" opacity=".85"/>
${dunes}
<text x="330" y="112" text-anchor="middle" font-family="Tajawal,sans-serif" font-weight="800" font-size="19" fill="#8a5a2a" opacity=".85">صحراء النفود الكبير</text>
<path d="M${P(41.69, 27.52).join(" ")}Q300 170 ${P(41.18, 28.47).join(" ")}M${P(41.69, 27.52).join(" ")}Q300 160 ${P(40.915, 28.005).join(" ")}M${P(41.69, 27.52).join(" ")}Q450 230 ${P(42.45, 27.2).join(" ")}M${P(41.69, 27.52).join(" ")}Q200 300 ${P(40.276, 26.155).join(" ")}" fill="none" stroke="#9c7a52" stroke-width="3" stroke-dasharray="7 9" stroke-linecap="round" opacity=".7"/>
${aja}${salma}
<g transform="translate(560 380)" font-family="Tajawal,sans-serif" font-size="18" font-weight="800" fill="#7a4a2a"><path d="M0 -34L9 -10H-9Z" fill="#B4471B"/><text x="0" y="8" text-anchor="middle">ش</text></g>
${pinSvg}</svg>`;
  const html = svg + `<span class="hm-cap">اضغط أي مكان يفتح على الخريطة</span>`;
  if (target.id === "hailmap") target.innerHTML = html; // placeholder in index.html keeps its space reserved
  else { const box = document.createElement("div"); box.className = "hailmap"; box.innerHTML = html; target.replaceWith(box); }
})();
