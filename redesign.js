/* © 2026 كشتة في حائل – جميع الحقوق محفوظة. */
/* v77 redesign layer (home page only). The app (app.js) stays the source of truth; this file adds:
   1. «دليل الخدمات» explorer (#dalil): instant search, filters (section, area, day, price, rating, favourites),
      sort, grid/list, result count, clear, empty state, skeletons. Filters sit in a sidebar on wide screens and
      in a bottom sheet on phones. Data: the same public tables the app reads (providers, provider_stats, busy_slots).
      Nothing invented: rating, price and availability show only when the data has them.
   2. Favourites: a heart on every provider card (explorer + «خيارات مميزة لك»), kept on this device
      (localStorage «kj_favs»), and a «المفضلة» filter that the bottom bar opens (/?fav=1#dalil).
   3. Hero search: «ابحث» + section + day feed the explorer and scroll to it.
   4. Header links and small copy/emoji clean-ups that the app re-renders at runtime.
   Details open in the app's own provider dialog (data-open); WhatsApp/map clicks keep the app's tracking (data-ev). */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const cfg = window.KASHTA_CONFIG || {};
  const SB = cfg.SUPABASE_URL || "https://pvhrrweruvtrqnducgob.supabase.co";
  const KEY = cfg.SUPABASE_ANON_KEY;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[m]);
  const arN = (n) => Number(n).toLocaleString("ar-SA");

  // ── reference data (same ids and names as worlds.js / app.js) ──
  const GROUPS = [
    { id: "stay", name: "الإقامة", cats: ["rest", "resort", "flat"] },
    { id: "barr", name: "عدّة البر", cats: ["car", "camp", "majlis", "fire", "light", "move"] },
    { id: "food", name: "الأكل والضيافة", cats: ["cafe", "cook", "food", "bake", "coffee", "dates"] },
    { id: "events", name: "المناسبات", cats: ["event", "photo", "gift"] },
    { id: "fun", name: "تجارب وجولات", cats: ["guide", "ride", "atv"] },
    { id: "drive", name: "التنقل والسلامة", cats: ["suv", "tow"] },
    { id: "made", name: "صنع حائل", cats: ["homemade", "sadu", "local"] },
  ];
  const LABEL = { car: "سيارة تجهيز برية", camp: "تأجير مخيمات وخيام", majlis: "بيوت شعر وجلسات", cook: "طبخ وذبائح", fire: "حطب وفحم", light: "إضاءة ومولدات", move: "نقل وتوصيل أغراض", suv: "تأجير سيارات دفع رباعي", tow: "سطحات وإنقاذ صحراوي", rest: "استراحات", resort: "منتجعات وشاليهات", flat: "شقق مفروشة ونُزل", cafe: "مطاعم ومقاهي", guide: "مرشدون وجولات سياحية", ride: "ركوب الخيل والهجن", atv: "دبابات وبقيات", event: "تنظيم مناسبات وكوش", photo: "تصوير فوتوغرافي", food: "أكلات شعبية", bake: "معجنات وفطور", coffee: "قهوة وحلويات", dates: "تمور ومنتجات محلية", local: "عسل وسمن ومنتجات حائلية", gift: "توزيعات وهدايا", sadu: "سدو ومشغولات يدوية", homemade: "أسر منتجة" };
  const groupOf = (cat) => GROUPS.find((g) => g.cats.includes(cat));

  // ── icons (Lucide-style strokes, drawn inline) ──
  const I = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>',
    heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    star: '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/>',
    map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
    wa: '<path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.6z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-2-1-1 .9c-.9-.4-1.8-1.3-2.2-2.2l.9-1-1-2z"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    sunset: '<path d="M12 10V2M5.2 11.2 3.8 9.8M2 18h2M20 18h2M18.8 11.2l1.4-1.4M22 22H2M16 18a4 4 0 0 0-8 0"/><path d="m8 6 4-4 4 4"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1-2.1-.2-4.1 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.3.3 1.6 1.4 2.8 2.5 2.8z"/>',
    arrow: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
  };
  const svg = (p, cls = "") => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;

  // ── favourites (this device) ──
  const state = { q: "", group: "", area: "", day: "", price: "", rate: false, fav: false, sort: "feat", view: "grid" };
  let render = () => {};
  const FKEY = "kj_favs";
  const favs = new Set((() => { try { return JSON.parse(localStorage.getItem(FKEY) || "[]"); } catch { return []; } })());
  const saveFavs = () => { try { localStorage.setItem(FKEY, JSON.stringify([...favs])); } catch {} };
  const favBtn = (id, name) => `<button type="button" class="dx-fav" data-fav="${esc(id)}" aria-pressed="${favs.has(id)}" aria-label="${favs.has(id) ? "إزالة من المفضلة" : "أضف للمفضلة"}: ${esc(name)}">${svg(I.heart)}</button>`;
  function toggleFav(id, btn) {
    const on = !favs.has(id);
    on ? favs.add(id) : favs.delete(id);
    saveFavs();
    $$(`[data-fav="${CSS.escape(id)}"]`).forEach((b) => {
      b.setAttribute("aria-pressed", on);
      b.setAttribute("aria-label", (on ? "إزالة من المفضلة" : "أضف للمفضلة") + b.getAttribute("aria-label").replace(/^[^:]*/, ""));
    });
    if (btn && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      btn.animate?.([{ transform: "scale(.8)" }, { transform: "scale(1.12)", offset: .45 }, { transform: "scale(1)" }], { duration: 380, easing: "cubic-bezier(.16,1,.3,1)" });
      if (on) { btn.classList.remove("dx-burst"); void btn.offsetWidth; btn.classList.add("dx-burst"); setTimeout(() => btn.classList.remove("dx-burst"), 650); }
    }
    window.toast?.success?.(on ? "انحفظ في المفضلة" : "انشال من المفضلة", { duration: 2200 });
    if (state.fav) render();
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-fav]");
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    toggleFav(b.dataset.fav, b);
  }, true);

  // hearts on the app's own featured cards (re-rendered by app.js, so watch for them)
  const decorateFeatured = () => $$(".featured-card").forEach((c) => {
    if (c.querySelector(".dx-fav")) return;
    const id = c.querySelector("[data-open]")?.dataset.open; if (!id) return;
    const name = c.querySelector("h3")?.textContent.trim() || "";
    c.querySelector(".cover")?.insertAdjacentHTML("afterend", favBtn(id, name));
  });
  const feat = $("#featured");
  if (feat) { new MutationObserver(decorateFeatured).observe(feat, { childList: true }); decorateFeatured(); }

  // ── explorer ──
  const root = $("#dalil");
  if (!root) return;
  const params = new URLSearchParams(location.search);
  state.fav = params.get("fav") === "1";
  try { state.view = localStorage.getItem("kj_dx_view") === "list" ? "list" : "grid"; } catch {}
  let data = [], stats = {}, busy = {}, loaded = false, failed = false;

  const today = () => { const d = new Date(Date.now() + 3 * 3600e3); return d.toISOString().slice(0, 10); };   // Riyadh date
  const addDays = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const dayName = (iso, i) => i === 0 ? "اليوم" : i === 1 ? "غداً" : new Date(iso + "T12:00:00Z").toLocaleDateString("ar-SA", { weekday: "long", timeZone: "UTC" });
  const days = Array.from({ length: 10 }, (_, i) => { const d = addDays(today(), i); return { d, label: dayName(d, i) }; });

  const img = (path, w) => {
    const u = `${SB}/storage/v1/object/public/photos/${path}`;
    return /kashtahail\.com$/.test(location.hostname) ? `/.netlify/images?w=${w}&q=80&url=${encodeURIComponent(u)}` : u;
  };
  const waNum = (p) => { let n = String(p.wa || p.phone || "").replace(/\D/g, ""); if (n.startsWith("00")) n = n.slice(2); if (n.length === 10 && n.startsWith("05")) n = "966" + n.slice(1); return /^9665\d{8}$/.test(n) ? n : null; };
  const waMsg = encodeURIComponent("السلام عليكم، شفت إعلانكم في كشتة في حائل وأبغى أستفسر عن خدماتكم");
  const avail = (id, d) => {
    const b = (busy[id] || []).filter((s) => s.day === d);
    return !b.length ? "free" : b.some((s) => !s.start_time) ? "full" : "part";
  };

  // shell
  root.innerHTML = `
    <div class="dx-head">
      <div><h2 id="dxTitle">دليل الخدمات</h2><p class="dx-sub">ابحث وفلتر بين مزوّدي حائل، وتواصل معهم مباشرة.</p></div>
    </div>
    <div class="dx-bar">
      <label class="dx-search">${svg(I.search)}<span class="sr">ابحث في الدليل</span><input id="dxQ" type="search" placeholder="اسم نشاط، خدمة، أو منطقة…" autocomplete="off" enterkeyhint="search"></label>
      <button type="button" class="dx-filter-btn" id="dxOpen" aria-controls="dxPanel" aria-expanded="false">${svg(I.sliders)}<span>الفلاتر</span><b class="dx-n" id="dxActive" hidden></b></button>
    </div>
    <div class="dx-chips" id="dxChips" role="group" aria-label="الأقسام"></div>
    <div class="dx-layout">
      <div class="dx-scrim" id="dxScrim" hidden></div>
      <aside class="dx-panel" id="dxPanel" aria-labelledby="dxPanelT" role="region">
        <div class="dx-panel-h"><h3 id="dxPanelT">الفلاتر</h3><button type="button" class="dx-x" id="dxClose" aria-label="إغلاق الفلاتر">${svg(I.x)}</button></div>
        <div class="dx-fields">
          <label class="dx-f"><span>القسم</span><select id="dxGroup"><option value="">كل الأقسام</option>${GROUPS.map((g) => `<option value="${g.id}">${g.name}</option>`).join("")}</select></label>
          <label class="dx-f"><span>المنطقة</span><select id="dxArea"><option value="">كل المناطق</option></select></label>
          <label class="dx-f"><span>متاح في يوم</span><select id="dxDay"><option value="">أي يوم</option>${days.map((x) => `<option value="${x.d}">${x.label}</option>`).join("")}</select></label>
          <label class="dx-f"><span>السعر</span><select id="dxPrice"><option value="">أي سعر</option><option value="has">يعرض سعره</option><option value="500">حتى ٥٠٠ ر.س</option><option value="1000">حتى ١٬٠٠٠ ر.س</option><option value="2000">حتى ٢٬٠٠٠ ر.س</option></select></label>
          <label class="dx-check"><input type="checkbox" id="dxRate"><span>له تقييمات من الزوار</span></label>
          <label class="dx-check"><input type="checkbox" id="dxFav"><span>المفضلة فقط</span></label>
        </div>
        <div class="dx-panel-f"><button type="button" class="btn ghost" id="dxClear">مسح الفلاتر</button><button type="button" class="btn main" id="dxApply">اعرض النتائج</button></div>
      </aside>
      <div class="dx-main">
        <div class="dx-tools">
          <p class="dx-count" id="dxCount" aria-live="polite"></p>
          <label class="dx-sort"><span class="sr">ترتيب النتائج</span><select id="dxSort"><option value="feat">المميز أولاً</option><option value="rate">الأعلى تقييماً</option><option value="new">الأحدث</option><option value="price">الأقل سعراً</option></select></label>
          <div class="dx-view" role="group" aria-label="طريقة العرض">
            <button type="button" data-view-mode="grid" aria-label="عرض البطاقات">${svg(I.grid)}</button>
            <button type="button" data-view-mode="list" aria-label="عرض القائمة">${svg(I.list)}</button>
          </div>
        </div>
        <div class="dx-res" id="dxRes"></div>
      </div>
    </div>`;

  const res = $("#dxRes"), panel = $("#dxPanel"), scrim = $("#dxScrim");
  const ctl = { q: $("#dxQ"), group: $("#dxGroup"), area: $("#dxArea"), day: $("#dxDay"), price: $("#dxPrice"), rate: $("#dxRate"), fav: $("#dxFav"), sort: $("#dxSort") };
  $("#dxChips").innerHTML = `<button type="button" data-g="" aria-pressed="true">الكل</button>` + GROUPS.map((g) => `<button type="button" data-g="${g.id}" aria-pressed="false">${g.name}</button>`).join("");
  ctl.fav.checked = state.fav;

  const skeleton = () => { res.className = "dx-res " + state.view; res.innerHTML = Array.from({ length: 3 }, () => '<div class="dx-card dx-sk" aria-hidden="true"><div class="dx-ph"></div><div class="dx-bd"><i></i><i></i><i></i></div></div>').join(""); };
  skeleton();

  function card(p) {
    const st = stats[p.id], w = waNum(p), ph = (p.photos || [])[0];
    const cats = (p.services || []).filter((c) => LABEL[c]);
    const type = cats.length ? LABEL[cats[0]] + (cats.length > 1 ? ` +${arN(cats.length - 1)}` : "") : "";
    const a = state.day ? avail(p.id, state.day) : "";
    const availTag = a === "free" ? `<span class="dx-av ok">متاح ${esc(days.find((x) => x.d === state.day)?.label || "")}</span>`
      : a === "part" ? `<span class="dx-av part">محجوز جزء من اليوم</span>` : "";
    return `<article class="dx-card${p.featured ? " is-feat" : ""}">
      <button type="button" class="dx-ph" data-open="${esc(p.id)}" aria-label="تفاصيل ${esc(p.biz)}">
        ${ph ? `<img src="${img(ph, state.view === "list" ? 360 : 640)}" alt="${esc(p.biz)}" loading="lazy" decoding="async">` : `<span class="dx-noimg">${esc(type || "كشتة في حائل")}</span>`}
        ${p.featured ? `<span class="dx-badge">${svg(I.star)}مميز</span>` : ""}
        ${(p.photos || []).length > 1 ? `<span class="dx-pcount">${arN(p.photos.length)} صور</span>` : ""}
      </button>
      ${favBtn(p.id, p.biz)}
      <div class="dx-bd">
        <h3><button type="button" data-open="${esc(p.id)}">${esc(p.biz)}</button></h3>
        ${type ? `<p class="dx-type">${esc(type)}</p>` : ""}
        <p class="dx-meta"><span>${svg(I.pin)}${esc(p.area || "حائل")}</span>${st ? `<span class="dx-rate" aria-label="التقييم ${st.avg_stars} من 5، ${st.n} تقييم">${svg(I.star)}${esc(Number(st.avg_stars).toLocaleString("ar-SA", { maximumFractionDigits: 1 }))} <small>(${arN(st.n)})</small></span>` : ""}</p>
        <div class="dx-row">${p.price != null ? `<p class="dx-price">من <b>${arN(p.price)}</b> ر.س</p>` : "<span></span>"}${availTag}</div>
        <div class="dx-acts">
          ${w ? `<a class="btn wa" href="https://wa.me/${w}?text=${waMsg}" target="_blank" rel="noopener" data-ev="wa" data-pid="${esc(p.id)}">${svg(I.wa)}واتساب</a>` : ""}
          <button type="button" class="btn soft" data-open="${esc(p.id)}">التفاصيل</button>
          ${p.map_url ? `<a class="btn icon" href="${esc(p.map_url)}" target="_blank" rel="noopener" data-ev="map" data-pid="${esc(p.id)}" aria-label="موقع ${esc(p.biz)} على الخريطة">${svg(I.map)}</a>` : ""}
        </div>
      </div>
    </article>`;
  }

  const norm = (s) => String(s || "").toLowerCase().replace(/[ًٌٍَُِّْـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
  function filtered() {
    const q = norm(state.q).trim();
    const g = GROUPS.find((x) => x.id === state.group);
    let arr = data.filter((p) => {
      if (g && !(p.services || []).some((c) => g.cats.includes(c))) return false;
      if (state.area && (p.area || "").trim() !== state.area) return false;
      if (state.day && avail(p.id, state.day) === "full") return false;
      if (state.price === "has" && p.price == null) return false;
      if (/^\d+$/.test(state.price) && !(p.price != null && p.price <= +state.price)) return false;
      if (state.rate && !stats[p.id]) return false;
      if (state.fav && !favs.has(p.id)) return false;
      if (q) {
        const hay = norm([p.biz, p.area, p.descr, ...(p.services || []).map((c) => LABEL[c]), ...(p.services || []).map((c) => groupOf(c)?.name)].join(" "));
        if (!q.split(/\s+/).every((t) => hay.includes(t))) return false;
      }
      return true;
    });
    const by = {
      feat: (a, b) => (b.featured - a.featured) || ((+stats[b.id]?.avg_stars || 0) - (+stats[a.id]?.avg_stars || 0)) || String(b.updated_at).localeCompare(String(a.updated_at)),
      rate: (a, b) => ((+stats[b.id]?.avg_stars || 0) - (+stats[a.id]?.avg_stars || 0)) || ((stats[b.id]?.n || 0) - (stats[a.id]?.n || 0)),
      new: (a, b) => String(b.created_at).localeCompare(String(a.created_at)),
      price: (a, b) => (a.price ?? 1e12) - (b.price ?? 1e12),
    };
    return arr.sort(by[state.sort] || by.feat);
  }

  function activeCount() {
    return [state.group, state.area, state.day, state.price].filter(Boolean).length + (state.rate ? 1 : 0) + (state.fav ? 1 : 0);
  }

  render = function () {
    $$("[data-view-mode]", root).forEach((b) => b.setAttribute("aria-pressed", b.dataset.viewMode === state.view));
    $$("#dxChips button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.g === state.group));
    const n = activeCount(), badge = $("#dxActive");
    badge.hidden = !n; badge.textContent = arN(n);
    if (!loaded) { if (failed) { res.className = "dx-res"; res.innerHTML = `<div class="dx-empty"><b>تعذّر تحميل الدليل</b><p>تأكد من الاتصال وحدّث الصفحة.</p></div>`; } return; }
    const list = filtered();
    $("#dxCount").textContent = list.length ? `${list.length === 1 ? "نتيجة وحدة" : list.length === 2 ? "نتيجتان" : arN(list.length) + " نتائج"}${state.q ? ` لـ «${state.q}»` : ""}` : "";
    res.className = "dx-res " + state.view;
    if (!list.length) {
      res.innerHTML = `<div class="dx-empty">${svg(state.fav ? I.heart : I.search)}<b>${state.fav && !favs.size ? "ما عندك مفضلة للحين" : "ما لقينا نتائج بهالفلاتر"}</b>
        <p>${state.fav && !favs.size ? "اضغط القلب على أي مزوّد عشان تحفظه هنا." : "جرّب تخفف الفلاتر أو تبحث بكلمة ثانية."}</p>
        ${n || state.q ? '<button type="button" class="btn soft" data-dx-clear>مسح الفلاتر والبحث</button>' : ""}
        <a class="dx-recruit" href="/providers/">تعرف أحد عنده نشاط في حائل؟ <b>التسجيل مجاني</b></a></div>`;
      return;
    }
    res.innerHTML = list.map(card).join("");
  };

  function setState(patch, opts = {}) {
    Object.assign(state, patch);
    if ("q" in patch && ctl.q.value !== state.q) ctl.q.value = state.q;
    if ("group" in patch) ctl.group.value = state.group;
    if ("area" in patch) ctl.area.value = state.area;
    if ("day" in patch) ctl.day.value = state.day;
    if ("price" in patch) ctl.price.value = state.price;
    if ("rate" in patch) ctl.rate.checked = state.rate;
    if ("fav" in patch) ctl.fav.checked = state.fav;
    if ("sort" in patch) ctl.sort.value = state.sort;
    render();
    if (opts.scroll) root.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }

  // controls
  let qt;
  ctl.q.addEventListener("input", () => { clearTimeout(qt); qt = setTimeout(() => setState({ q: ctl.q.value.trim() }), 120); });
  ctl.group.addEventListener("change", () => setState({ group: ctl.group.value }));
  ctl.area.addEventListener("change", () => setState({ area: ctl.area.value }));
  ctl.day.addEventListener("change", () => setState({ day: ctl.day.value }));
  ctl.price.addEventListener("change", () => setState({ price: ctl.price.value }));
  ctl.rate.addEventListener("change", () => setState({ rate: ctl.rate.checked }));
  ctl.fav.addEventListener("change", () => setState({ fav: ctl.fav.checked }));
  ctl.sort.addEventListener("change", () => setState({ sort: ctl.sort.value }));
  $("#dxChips").addEventListener("click", (e) => { const b = e.target.closest("[data-g]"); if (b) setState({ group: b.dataset.g }); });
  root.addEventListener("click", (e) => {
    const v = e.target.closest("[data-view-mode]");
    if (v) { state.view = v.dataset.viewMode; try { localStorage.setItem("kj_dx_view", state.view); } catch {} render(); }
    if (e.target.closest("[data-dx-clear], #dxClear")) setState({ q: "", group: "", area: "", day: "", price: "", rate: false, fav: false });
  });

  // bottom sheet (phones) — the same panel is a sidebar from 1024px up
  const wide = matchMedia("(min-width: 1024px)");
  let lastFocus = null;
  const openSheet = () => {
    lastFocus = document.activeElement;
    panel.classList.add("open"); scrim.hidden = false; document.documentElement.classList.add("dx-lock");
    $("#dxOpen").setAttribute("aria-expanded", "true");
    panel.setAttribute("role", "dialog"); panel.setAttribute("aria-modal", "true");
    setTimeout(() => ctl.group.focus(), 60);
  };
  const closeSheet = () => {
    if (!panel.classList.contains("open")) return;
    panel.classList.remove("open"); scrim.hidden = true; document.documentElement.classList.remove("dx-lock");
    $("#dxOpen").setAttribute("aria-expanded", "false");
    panel.setAttribute("role", "region"); panel.removeAttribute("aria-modal");
    lastFocus?.focus?.();
  };
  $("#dxOpen").addEventListener("click", () => wide.matches ? ctl.group.focus() : openSheet());
  $("#dxClose").addEventListener("click", closeSheet);
  $("#dxApply").addEventListener("click", () => { closeSheet(); root.scrollIntoView({ block: "start" }); });
  scrim.addEventListener("click", closeSheet);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });
  wide.addEventListener?.("change", closeSheet);
  // drag the sheet down to close it
  (() => {
    let y0 = null, dy = 0;
    const h = $(".dx-panel-h", panel);
    h.addEventListener("pointerdown", (e) => { if (wide.matches) return; y0 = e.clientY; dy = 0; h.setPointerCapture(e.pointerId); panel.style.transition = "none"; });
    h.addEventListener("pointermove", (e) => { if (y0 == null) return; dy = Math.max(0, e.clientY - y0); panel.style.transform = `translateY(${dy}px)`; });
    const end = () => { if (y0 == null) return; y0 = null; panel.style.transition = ""; panel.style.transform = ""; if (dy > 90) closeSheet(); };
    h.addEventListener("pointerup", end); h.addEventListener("pointercancel", end);
  })();

  // ── hero search: «ابحث» + section + day → explorer ──
  const heroQ = $("#q"), heroG = $("#hsGroup"), heroD = $("#hsDay");
  if (heroD) heroD.innerHTML = `<option value="">أي يوم</option>` + days.slice(0, 7).map((x) => `<option value="${x.d}">${x.label}</option>`).join("");
  if (heroG) heroG.innerHTML = `<option value="">كل الأقسام</option>` + GROUPS.map((g) => `<option value="${g.id}">${g.name}</option>`).join("");
  $("#hsGo")?.addEventListener("click", () => setState({ q: (heroQ?.value || "").trim(), group: heroG?.value || "", day: heroD?.value || "" }, { scroll: true }));
  heroQ?.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); $("#hsGo")?.click(); } });
  // the app filters its own lists from #q too; keep the explorer in step while typing
  heroQ?.addEventListener("input", () => { clearTimeout(qt); qt = setTimeout(() => setState({ q: heroQ.value.trim() }), 160); });

  // ── data ──
  const H = { apikey: KEY, Authorization: "Bearer " + KEY };
  const get = (path) => fetch(`${SB}/rest/v1/${path}`, { headers: H }).then((r) => r.ok ? r.json() : Promise.reject(r.status));
  Promise.all([
    get("providers?select=id,slug,biz,area,services,descr,price,wa,phone,photos,featured,map_url,created_at,updated_at&approved=eq.true"),
    get("provider_stats?select=provider_id,avg_stars,n").catch(() => []),
    get(`busy_slots?select=provider_id,day,start_time&day=gte.${today()}&day=lte.${addDays(today(), 14)}`).catch(() => []),
  ]).then(([p, s, b]) => {
    data = p || [];
    (s || []).forEach((x) => { if (x.n > 0) stats[x.provider_id] = x; });
    (b || []).forEach((x) => (busy[x.provider_id] = busy[x.provider_id] || []).push(x));
    const areas = [...new Set(data.map((x) => (x.area || "").trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, "ar"));
    ctl.area.insertAdjacentHTML("beforeend", areas.map((a) => `<option>${esc(a)}</option>`).join(""));
    loaded = true; render(); addSimilar();
    if (state.fav && location.hash === "#dalil") setTimeout(() => root.scrollIntoView({ block: "start" }), 50);
  }).catch(() => { failed = true; render(); });
  render();

  // ── micro: result count eases in when it changes; the gallery photo cross-fades on thumbnail taps ──
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cnt = $("#dxCount");
  if (cnt) { let last = cnt.textContent; new MutationObserver(() => { if (cnt.textContent !== last) { last = cnt.textContent; if (!still()) cnt.animate?.([{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "cubic-bezier(.16,1,.3,1)" }); } }).observe(cnt, { childList: true, characterData: true, subtree: true }); }
  // app.js redraws the whole window on a thumbnail tap: fade the big photo when only the photo changed
  if ($("#dBody")) { let lastPid = "", lastSrc = ""; new MutationObserver(() => {
    const b = $("#dBody"), im = b.querySelector(".big img"), pid = b.querySelector("[data-pid]")?.dataset.pid || "";
    const src = im?.getAttribute("src") || "";
    if (im && pid && pid === lastPid && src !== lastSrc && !still()) im.animate?.([{ opacity: .3 }, { opacity: 1 }], { duration: 300, easing: "ease-out" });
    lastPid = pid; lastSrc = src;
  }).observe($("#dBody"), { childList: true }); }

  // ── provider window (app.js #dlg): similar providers under the details ──
  const dBody = $("#dBody");
  const addSimilar = () => {
    if (!loaded || !dBody || dBody.querySelector(".dx-sim")) return;
    const pid = dBody.querySelector("#dWa[data-pid], [data-pid]")?.dataset.pid;
    const cur = data.find((x) => x.id === pid);
    if (!cur) return;
    const gs = new Set((cur.services || []).map((c) => groupOf(c)?.id).filter(Boolean));
    const others = data.filter((x) => x.id !== cur.id);
    const score = (x) => ((x.services || []).some((c) => gs.has(groupOf(c)?.id)) ? 2 : 0) + ((x.area || "").trim() === (cur.area || "").trim() ? 1 : 0);
    const near = others.filter((x) => score(x) > 0).sort((a, b) => score(b) - score(a) || (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    const list = (near.length ? near : others).slice(0, 4);
    if (!list.length) return;
    const head = near.length ? "مزوّدين مشابهين" : "تصفّح مزوّدين آخرين";
    dBody.insertAdjacentHTML("beforeend", `<section class="box dx-sim" aria-label="${head}"><h3>${head}</h3><div class="dx-sim-row">${list.map((x) => {
      const st = stats[x.id], ph = (x.photos || [])[0];
      const cat = (x.services || []).map((c) => LABEL[c]).find(Boolean) || "";
      return `<button type="button" class="dx-sim-c" data-open="${esc(x.id)}">
        <span class="dx-sim-ph">${ph ? `<img src="${img(ph, 320)}" alt="" loading="lazy" decoding="async">` : ""}</span>
        <b>${esc(x.biz)}</b><small>${esc([cat, x.area || "حائل"].filter(Boolean).join(" · "))}${st ? ` · ★ ${esc(Number(st.avg_stars).toLocaleString("ar-SA", { maximumFractionDigits: 1 }))}` : ""}</small>
      </button>`;
    }).join("")}</div></section>`);
  };
  if (dBody) new MutationObserver(addSimilar).observe(dBody, { childList: true });

  // ── header: account / CTA wording ──
  // app.js writes «سجّل خدمتك» / «صفحتي» into #joinLabel; in the header the signed-out state reads «أضف نشاطك مجانًا».
  const jl = $("#joinLabel");
  if (jl) {
    const sync = () => { const me = /صفحتي/.test(jl.textContent); $("#joinTab")?.classList.toggle("is-me", me); $("#hdrJoinTxt") && ($("#hdrJoinTxt").textContent = me ? "صفحتي" : "أضف نشاطك مجانًا"); };
    new MutationObserver(sync).observe(jl, { childList: true, characterData: true, subtree: true }); sync();
  }

  // ── emoji → drawn icons in the greeting and the «الليلة» chip (both made by other scripts) ──
  const clean = () => {
    const g = $(".sky-g");
    if (g && !g.dataset.dx) {
      g.dataset.dx = "1";
      const t = g.textContent, ic = /🌙/.test(t) ? I.moon : /🌅/.test(t) ? I.sunset : I.sun;
      g.innerHTML = svg(ic, "dx-gi") + esc(t.replace(/\s*[\u{1F300}-\u{1FAFF}☀-➿]️?\s*/gu, " ").trim());
    }
    const c = $(".tn-chip");
    if (c && /[\u{1F300}-\u{1FAFF}]/u.test(c.innerHTML)) {
      c.innerHTML = c.innerHTML.replace(/🌙\s*/u, svg(I.moon, "dx-ci")).replace(/\s*[\u{1F300}-\u{1FAFF}☀-➿]️?/gu, "");
    }
  };
  const hero = $(".hero");
  if (hero) { new MutationObserver(clean).observe(hero, { childList: true, subtree: true }); clean(); }

  // ── the old «كل المزوّدين» list repeats the explorer: show it only when a category is picked
  //    (category clicks in app.js filter that list and scroll to it, so it stays in the page) ──
  const allT = $("#allTitle");
  if (allT && root) {
    const dup = () => { const on = !/قسم/.test(allT.textContent); ["#allTitle", "#dirNote", "#grid"].forEach((s) => $(s)?.toggleAttribute("data-dx-dup", on)); };
    new MutationObserver(dup).observe(allT, { childList: true, characterData: true, subtree: true }); dup();
  }
})();
