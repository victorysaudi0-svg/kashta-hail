/* © 2026 كشتة في حائل – جميع الحقوق محفوظة. */
/* Toasts in the style of Sonner (v75): a small stack at the bottom of the screen that grows on hover/tap,
   closes by itself, pauses while you read it, and can be swiped away.

   window.toast("نص")                       plain
   toast.success / toast.error / toast.info  coloured icon
   toast.loading("جاري الحفظ…") → id, then toast.success("تم", { id }) turns that same toast into a result
   toast.dismiss(id)                         close one (or all with no id)

   The site's own messages (<p class="msg" aria-live>) feed it automatically: «msg ok» and «msg err» become
   toasts, and a plain message ending in «…» becomes a loading toast that the next ok/err of the same line replaces.
   The line under the button stays the screen-reader announcement; success lines are hidden on screen (the toast
   shows them), error lines stay visible next to the field. Styles: enhance.css (section «toasts»). */
(() => {
  if (window.toast) return;
  const MAX = 3, LIFE = { default: 4000, success: 4000, info: 4500, error: 6500, loading: Infinity };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ic = {
    success: '<path d="M22 11.1V12a10 10 0 1 1-5.9-9.1"/><path d="m22 4-10 10-3-3"/>',
    error: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  };
  const icon = (t) => t === "loading" ? '<span class="kt-spin" aria-hidden="true"></span>'
    : ic[t] ? `<svg class="kt-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic[t]}</svg>` : "";

  // The stack is only visual (aria-hidden, nothing focusable in it); announcements go through `live`.
  const box = document.createElement("ol");
  box.className = "kt"; box.setAttribute("aria-hidden", "true"); box.dir = "rtl";
  const live = document.createElement("div");
  live.className = "kt-live"; live.setAttribute("aria-live", "polite"); live.setAttribute("role", "status");
  const mount = () => { document.body.append(box, live); };
  document.body ? mount() : addEventListener("DOMContentLoaded", mount, { once: true });

  let seq = 0, expanded = false;
  const list = [];   // newest first: { id, el, type, left, started, timer }

  function layout() {
    const front = list[0]?.el.offsetHeight || 0;
    let y = 0;
    list.forEach((t, i) => {
      const h = t.el.offsetHeight;
      t.el.style.zIndex = String(100 - i);
      t.el.dataset.front = i === 0 ? "1" : "";
      t.el.dataset.hidden = i >= MAX ? "1" : "";
      if (expanded) {
        t.el.style.transform = `translateY(${-y}px)`;
        t.el.style.setProperty("--kt-h", "auto");
        y += h + 10;
      } else {
        // collapsed: older toasts peek out above the front one, a little smaller each
        const k = Math.min(i, MAX - 1);
        t.el.style.transform = `translateY(${-k * 12}px) scale(${1 - k * 0.05})`;
        t.el.style.setProperty("--kt-h", i ? front + "px" : "auto");
      }
    });
    box.style.height = (expanded ? Math.max(y - 10, 0) : front + Math.min(list.length - 1, MAX - 1) * 12) + "px";
  }

  function schedule(t) {
    clearTimeout(t.timer);
    if (!isFinite(t.left) || expanded || document.hidden) return;
    t.started = Date.now();
    t.timer = setTimeout(() => dismiss(t.id), t.left);
  }
  function pauseAll() {
    list.forEach((t) => { if (t.timer) { clearTimeout(t.timer); t.timer = 0; if (isFinite(t.left)) t.left -= Date.now() - t.started; } });
  }
  const resumeAll = () => list.forEach(schedule);

  function render(t, msg, type, opts) {
    t.type = type;
    t.el.className = "kt-t" + (type !== "default" ? " kt-" + type : "");
    t.el.innerHTML = icon(type) + '<div class="kt-body"><p class="kt-title"></p>' + (opts.description ? '<p class="kt-desc"></p>' : "") + "</div>";
    t.el.querySelector(".kt-title").textContent = msg;
    if (opts.description) t.el.querySelector(".kt-desc").textContent = opts.description;
    t.left = opts.duration ?? LIFE[type] ?? LIFE.default;
  }

  function show(msg, type = "default", opts = {}) {
    if (!msg) return;
    if (opts.announce !== false) { live.textContent = ""; setTimeout(() => { live.textContent = msg; }, 50); }
    let t = opts.id != null && list.find((x) => x.id === opts.id);
    if (t) {                                       // update in place (loading → success/error)
      render(t, msg, type, opts); layout(); schedule(t); return t.id;
    }
    // the same message again right away: don't pile up copies
    const dup = list.find((x) => x.el.querySelector(".kt-title")?.textContent === msg && x.type === type);
    if (dup) { dup.left = opts.duration ?? LIFE[type] ?? LIFE.default; schedule(dup); return dup.id; }
    t = { id: opts.id ?? ++seq, el: document.createElement("li") };
    render(t, msg, type, opts);
    t.el.dataset.mounted = "";
    list.unshift(t);
    box.prepend(t.el);
    swipe(t);
    t.el.addEventListener("click", () => { if (!expanded && list.length > 1) { expanded = true; pauseAll(); layout(); } else dismiss(t.id); });
    layout();                                      // reads offsetHeight, so the hidden start state is already applied
    void t.el.offsetWidth;
    t.el.dataset.mounted = "1";                    // …and this starts the slide-in (no rAF: it stalls in background tabs)
    schedule(t);
    while (list.length > MAX + 2) dismiss(list[list.length - 1].id);
    return t.id;
  }

  function dismiss(id) {
    if (id == null) { [...list].forEach((t) => dismiss(t.id)); return; }
    const i = list.findIndex((t) => t.id === id);
    if (i < 0) return;
    const [t] = list.splice(i, 1);
    clearTimeout(t.timer);
    t.el.dataset.removed = "1";
    setTimeout(() => t.el.remove(), reduce ? 0 : 260);
    if (!list.length) expanded = false;
    layout();
  }

  // swipe down or sideways to throw a toast away
  function swipe(t) {
    let x0 = 0, y0 = 0, on = false, dx = 0, dy = 0;
    t.el.addEventListener("pointerdown", (e) => { on = true; x0 = e.clientX; y0 = e.clientY; dx = dy = 0; t.el.setPointerCapture(e.pointerId); pauseAll(); });
    t.el.addEventListener("pointermove", (e) => {
      if (!on) return;
      dx = e.clientX - x0; dy = Math.max(0, e.clientY - y0);
      if (Math.abs(dx) > 4 || dy > 4) { t.el.dataset.swiping = "1"; t.el.style.translate = Math.abs(dx) > dy ? `${dx}px 0` : `0 ${dy}px`; }
    });
    const end = (e) => {
      if (!on) return; on = false;
      const far = Math.abs(dx) > 70 || dy > 45;
      t.el.dataset.swiping = ""; t.el.style.translate = "";
      if (far) { e.preventDefault(); t.el.dataset.swipeOut = Math.abs(dx) > dy ? (dx > 0 ? "r" : "l") : "d"; dismiss(t.id); }
      if (!box.matches(":hover")) resumeAll();
      if (Math.abs(dx) > 4 || dy > 4) t.el.addEventListener("click", (c) => c.stopImmediatePropagation(), { once: true, capture: true });
    };
    t.el.addEventListener("pointerup", end); t.el.addEventListener("pointercancel", end);
  }

  box.addEventListener("mouseenter", () => { expanded = true; pauseAll(); layout(); });
  box.addEventListener("mouseleave", () => { expanded = false; layout(); resumeAll(); });
  document.addEventListener("pointerdown", (e) => { if (expanded && !box.contains(e.target)) { expanded = false; layout(); resumeAll(); } });
  document.addEventListener("visibilitychange", () => document.hidden ? pauseAll() : resumeAll());

  // keep the stack above the install bar when it's open; the page also gets room at the bottom for it
  const inst = document.getElementById("inst");
  const lift = () => {
    const on = inst && !inst.hidden;
    document.documentElement.classList.toggle("kt-inst", !!on);
    document.documentElement.style.setProperty("--kt-lift", on ? inst.offsetHeight + 10 + "px" : "0px");
  };
  if (inst) { new MutationObserver(lift).observe(inst, { attributes: true, attributeFilter: ["hidden"] }); addEventListener("resize", lift); lift(); }

  const api = (m, o) => show(m, "default", o);
  api.success = (m, o) => show(m, "success", o);
  api.error = (m, o) => show(m, "error", o);
  api.info = (m, o) => show(m, "info", o);
  api.loading = (m, o) => show(m, "loading", o);
  api.dismiss = dismiss;
  window.toast = api;

  // ---- bridge: the site's «msg» lines → toasts ----
  const seen = new WeakMap();   // element → { sig, id }
  function fromMsg(el) {
    const text = (el.textContent || "").trim();
    const type = el.classList.contains("err") ? "error" : el.classList.contains("ok") ? "success"
      : /(…|\.\.\.)$/.test(text) ? "loading" : "";
    // (re-applied on every change: the site resets className to «msg ok», which drops our class)
    el.classList.toggle("kt-shown", !!text && (type === "success" || type === "loading"));
    const sig = type + "|" + text;
    const st = seen.get(el) || {};
    if (st.sig === sig) return;
    st.sig = sig; seen.set(el, st);
    if (!text || !type) { if (st.id != null && list.some((t) => t.id === st.id && t.type === "loading")) dismiss(st.id); return; }
    const keep = st.id != null && list.some((t) => t.id === st.id && t.type === "loading");
    st.id = show(text, type, { announce: false, id: keep ? st.id : undefined });
  }
  const watch = () => {
    new MutationObserver((ms) => {
      const els = new Set();
      for (const m of ms) {
        const n = m.target.nodeType === 1 ? m.target : m.target.parentElement;
        const el = n?.closest?.(".msg");
        if (el) els.add(el);
      }
      els.forEach(fromMsg);
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["class"] });
  };
  document.body ? watch() : addEventListener("DOMContentLoaded", watch, { once: true });
})();
