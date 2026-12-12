/* © 2026 كشتة في حائل – جميع الحقوق محفوظة. */
/* Homepage v2: «🌙 الليلة ٩/١٠» chip in the hero (same score as /tonight/, cached 1 h) and «متاح الليلة» moved right
   under the search. Styles live in styles.css (.tn-chip, .hero, .tools). */
(() => {

  // ── tonight chip (same scoring as /tonight/) ──
  const LAT = 27.52, LON = 41.69, TZ = "Asia/Riyadh";
  const partsOf = (d) => { const p = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(d); const g = (t) => p.find((x) => x.type === t).value; return { date: `${g("year")}-${g("month")}-${g("day")}`, hour: +g("hour") }; };
  const prevDay = (s) => { const d = new Date(s + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); };
  const nightKey = (d) => { const p = partsOf(d); if (p.hour >= 18) return p.date; if (p.hour < 6) return prevDay(p.date); return null; };
  const tonightKey = () => { const p = partsOf(new Date()); return p.hour < 6 ? prevDay(p.date) : p.date; };
  const score = (n) => { let s = 10; if (n.thunder) s -= 6; if (n.rain > 2) s -= 5; else if (n.rain > 0.3) s -= 3; if (n.wind > 35) s -= 5; else if (n.wind > 25) s -= 3; else if (n.wind > 18) s -= 1; if (n.min < 2) s -= 2; else if (n.min < 7) s -= 1; if (n.eve > 32) s -= 2; return Math.max(0, Math.min(10, Math.round(s))); };
  const verdict = (s) => s >= 9 ? ["مثالية للكشتة 🔥", "#7FD8A6"] : s >= 7 ? ["تصلح للكشتة 🌙", "#7FD8A6"] : s >= 5 ? ["تمشي، خذ احتياطك", "#F2C14E"] : ["الأفضل تأجّلها", "#F07C5D"];
  const ar = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);

  async function tonightScore() {
    const key = "tn-chip:" + tonightKey();
    try { const c = JSON.parse(localStorage.getItem(key) || "null"); if (c && Date.now() - c.t < 36e5) return c.s; } catch {}
    const r = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${LAT}&lon=${LON}`);
    if (!r.ok) throw new Error("wx");
    const j = await r.json(), tk = tonightKey(), n = { min: 99, max: -99, eve: null, wind: 0, rain: 0, thunder: false, cc: 0 };
    for (const e of j.properties.timeseries) {
      const d = new Date(e.time); if (nightKey(d) !== tk) continue;
      const p = partsOf(d), x = e.data.instant.details;
      n.min = Math.min(n.min, x.air_temperature); n.max = Math.max(n.max, x.air_temperature); n.wind = Math.max(n.wind, (x.wind_speed || 0) * 3.6); n.cc++;
      if (p.hour >= 19 && p.hour <= 21 && n.eve == null) n.eve = x.air_temperature;
      const nx = e.data.next_1_hours || e.data.next_6_hours; if (nx) { n.rain += nx.details?.precipitation_amount || 0; if (/thunder/.test(nx.summary?.symbol_code || "")) n.thunder = true; }
    }
    if (n.cc < 2) throw new Error("empty");
    if (n.eve == null) n.eve = n.max;
    const s = score(n);
    try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), s })); } catch {}
    return s;
  }
  async function chip() {
    const h1 = document.querySelector("#dirTitle"); if (!h1) return;
    const a = document.createElement("a"); a.className = "tn-chip"; a.href = "/tonight/";
    a.innerHTML = `🌙 الليلة <b>…</b><span class="ar">←</span>`;
    h1.parentNode.insertBefore(a, h1);
    try {
      const s = await tonightScore(); const [t, c] = verdict(s);
      a.innerHTML = `🌙 الليلة <b style="background:${c}">${ar(s)}/١٠</b> ${t} <span class="ar">←</span>`;
      a.setAttribute("aria-label", `مؤشر الكشتة الليلة ${s} من 10: ${t}`);
    } catch { a.remove(); }
  }
  chip();

  // ── «متاح الليلة» right under the search (deals.js creates #tnStrip before .days-wrap) ──
  const moveStrip = () => { const st = document.querySelector("#tnStrip"), scenes = document.querySelector(".scenes"); if (st && scenes && st.nextElementSibling !== scenes) scenes.parentNode.insertBefore(st, scenes); };
  new MutationObserver(moveStrip).observe(document.body, { childList: true, subtree: true });
  moveStrip();
})();

/* Homepage v3: recruit card instead of an empty «كل المزوّدين», hide «مواقع الكشتات» until spots exist, feedback form
   behind «اكتب لنا», (the mobile bottom bar moved to bnav.js). Styles in styles.css. */
(() => {
  const $ = (s) => document.querySelector(s);

  // 1) «كل المزوّدين» with nothing under it → recruiting card instead
  const grid = $("#grid"), allTitle = $("#allTitle");
  if (grid && allTitle) {
    const card = document.createElement("a");
    card.className = "recruit"; card.href = "#join"; card.hidden = true;
    card.innerHTML = `<span class="ri" aria-hidden="true">⛺</span><span><b>عندك نشاط أو خدمة؟</b><small>استراحة، مطعم، مخيم، أسرة منتجة… سجّل وكن من أول المزوّدين في الدليل.</small></span><span class="go">سجّل مجانًا</span>`;
    grid.parentNode.insertBefore(card, grid);
    const sync = () => {
      const empty = grid.children.length === 0 && !($("#dirNote")?.textContent || "").trim();
      allTitle.hidden = empty; grid.hidden = empty; card.hidden = !empty;
    };
    new MutationObserver(sync).observe(grid, { childList: true });
    new MutationObserver(sync).observe($("#dirNote") || grid, { childList: true, characterData: true, subtree: true });
    sync();
  }

  // 2) «مواقع الكشتات» with no spots yet → hide the section
  const spots = $("#spots"), spSec = $(".spots-sec");
  if (spots && spSec) {
    const sync = () => { spSec.hidden = !spots.querySelector(".place"); };
    new MutationObserver(sync).observe(spots, { childList: true });
    sync();
  }

  // 3) feedback → one-tap rating («وش رأيك بكشتة في حائل؟» + 3 faces). A tap saves a feedback row
  //    (kind other/problem, body «⭐ تقييم الموقع: …», fits the table's checks) and opens the optional message form.
  const fb = $("#feedback"), intro = fb?.querySelector(".fb-intro");
  if (fb && intro) {
    const C = window.KASHTA_CONFIG || {};
    const RATED = "kashta_rated";
    const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
    const set = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
    const FACES = [["great", "😍", "ممتاز"], ["ok", "🙂", "حلو"], ["meh", "😕", "يبيله شغل"]];
    fb.classList.add("fb-rate", "fb-closed");
    intro.innerHTML = `<h2 id="fbTitle">وش رأيك بكشتة في حائل؟</h2><div class="fb-faces" role="group" aria-label="قيّم الموقع"></div><p class="fb-note" aria-live="polite"></p>`;
    const faces = intro.querySelector(".fb-faces"), note = intro.querySelector(".fb-note");
    const open = (kind) => {
      fb.classList.remove("fb-closed");
      const r = document.querySelector(`[name=fbk][value=${kind}]`); if (r) r.checked = true;
      $("#fbBody")?.focus({ preventScroll: true });
    };
    const done = (label) => {
      faces.hidden = true;
      note.innerHTML = `شكرًا على تقييمك 🙏${label ? ` (${label})` : ""} · <button type="button" class="fb-more">اكتب لنا اقتراح</button>`;
      note.querySelector(".fb-more").addEventListener("click", () => open(get(RATED) === "meh" ? "problem" : "idea"));
    };
    faces.innerHTML = FACES.map(([k, e, t]) => `<button type="button" data-rate="${k}" aria-label="${t}"><span aria-hidden="true">${e}</span><small>${t}</small></button>`).join("");
    faces.addEventListener("click", async (ev) => {
      const b = ev.target.closest("[data-rate]"); if (!b) return;
      const [k, e, t] = FACES.find((f) => f[0] === b.dataset.rate);
      faces.querySelectorAll("button").forEach((x) => (x.disabled = true));
      b.classList.add("on");
      let ok = false;
      if (C.SUPABASE_URL && C.SUPABASE_ANON_KEY) {
        try {
          const r = await fetch(C.SUPABASE_URL + "/rest/v1/feedback", {
            method: "POST",
            headers: { apikey: C.SUPABASE_ANON_KEY, Authorization: "Bearer " + C.SUPABASE_ANON_KEY, "Content-Type": "application/json", Prefer: "return=minimal" },
            body: JSON.stringify({ kind: k === "meh" ? "problem" : "other", body: `⭐ تقييم الموقع: ${t} ${e}` }),
          });
          ok = r.ok;
        } catch {}
      }
      if (!ok) { faces.querySelectorAll("button").forEach((x) => (x.disabled = false)); b.classList.remove("on"); note.textContent = "تعذّر الإرسال، جرّب مرة ثانية."; return; }
      set(RATED, k);
      done(t);
      const more = document.createElement("p");
      more.className = "fb-ask"; more.textContent = k === "meh" ? "وش اللي ما عجبك؟ قلنا ونصلّحه:" : "تبي تقول لنا أكثر؟ (اختياري)";
      note.after(more);
      open(k === "meh" ? "problem" : "idea");
    });
    const prev = get(RATED);
    if (prev) done((FACES.find((f) => f[0] === prev) || [])[2]);
  }
  // bottom bar now lives in bnav.js (shared by every page)
})();

/* Place cards (drawn by app.js from the same 11 places, same order) → each gets its own page under /hail/places/:
   the title becomes a link and «الاتجاهات» becomes «التفاصيل» (the page has directions, weather and nearby providers). */
(() => {
  const box = document.getElementById("places");
  if (!box) return;
  const S = ["jubbah", "shuwaymis", "airif-fort", "qishlah-palace", "barzan-palace", "aja-mountains", "fayd", "nafud", "samra-viewpoint", "mughawat-park", "mishar-park"];
  const link = () => box.querySelectorAll("article.place").forEach((c, i) => {
    if (c.dataset.pg || !S[i]) return; c.dataset.pg = 1;
    const u = "/hail/places/" + S[i] + "/", h = c.querySelector("h3"), b = c.querySelector(".place-acts a.btn");
    if (h) h.innerHTML = '<a href="' + u + '">' + h.innerHTML + "</a>";
    if (b) { b.href = u; b.removeAttribute("target"); b.removeAttribute("rel"); b.textContent = "التفاصيل"; }
  });
  new MutationObserver(link).observe(box, { childList: true });
  link();
})();

/* Places with real photos now (stored on the site; credits on their pages) (stored on the site; credit on its page) — show it on its homepage card instead of the drawing. */
(() => {
  const box = document.getElementById("places");
  if (!box) return;
  const PH = { 2: ["/img/places/airif-fort.jpg", "قلعة أعيرف"], 3: ["/img/places/qishlah-palace.jpg", "قصر القشلة"], 4: ["/img/places/barzan-palace.jpg", "قصر برزان"], 6: ["/img/places/fayd.jpg", "فيد التاريخية"], 8: ["/img/places/samra-viewpoint.jpg", "إطلالة على حائل من جبل السمراء"] };
  const put = () => Object.entries(PH).forEach(([i, [src, alt]]) => {
    const ill = box.querySelectorAll("article.place")[i]?.querySelector(".place-ill");
    if (!ill) return;
    const im = document.createElement("img"); im.src = src; im.alt = alt; im.loading = "lazy"; im.decoding = "async";
    ill.replaceWith(im);
  });
  new MutationObserver(put).observe(box, { childList: true });
  put();
})();

/* Extra places that app.js doesn't know about (it draws 11): added as cards in the same style, after the others. */
(() => {
  const box = document.getElementById("places");
  if (!box) return;
  const X = [{ id: "tuwarin", name: "توارن", tag: "تاريخ وطبيعة", img: "/img/places/tuwarin.jpg", map: "توارن",
    d: "قرية تاريخية على سفح جبل أجا، يرتبط اسمها بحاتم الطائي، وعند مدخلها أطلال حصن يقال إنه كان قصره." }];
  const add = () => {
    const first = box.querySelector("article.place");
    if (!first) return;
    const pin = first.querySelector(".place-acts .btn svg")?.outerHTML || "";
    X.forEach((p) => {
      if (box.querySelector('[data-x="' + p.id + '"]')) return;
      const a = document.createElement("article"); a.className = "place"; a.dataset.x = p.id;
      a.innerHTML = '<div class="place-img"><img src="' + p.img + '" alt="' + p.name + '" loading="lazy" decoding="async"><span class="place-tag">' + p.tag + "</span></div>" +
        '<div class="place-body"><h3><a href="/hail/places/' + p.id + '/">' + p.name + "</a></h3><p>" + p.d + "</p>" +
        '<div class="place-acts"><a class="btn main" href="/map/?place=' + encodeURIComponent(p.map) + '">' + pin + " الخريطة</a>" +
        '<a class="btn" href="/hail/places/' + p.id + '/">التفاصيل</a></div></div>';
      box.appendChild(a);
    });
  };
  new MutationObserver(add).observe(box, { childList: true });
  add();
})();
