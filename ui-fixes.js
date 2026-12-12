/* © 2026 كشتة في حائل – جميع الحقوق محفوظة. */
/* Readable date/time fields. In an RTL page Chrome forces date/time inputs to RTL (CSS `direction` is ignored), so
   Android shows values like «242026/11/». Each date/time input keeps its native picker and value (YYYY-MM-DD / HH:MM),
   but its own text is hidden and an Arabic label is drawn on top: «الثلاثاء ٢٤ نوفمبر» / «١٠:٠٠ م». */
(() => {

  const fmtDate = (v) => {
    const d = new Date(v + "T12:00:00Z");
    if (isNaN(d)) return "";
    const thisYear = new Date().getUTCFullYear() === d.getUTCFullYear();
    return d.toLocaleDateString("ar-SA-u-ca-gregory-nu-arab", { weekday: "long", day: "numeric", month: "long", ...(thisYear ? {} : { year: "numeric" }), timeZone: "UTC" });
  };
  const fmtTime = (v) => {
    const d = new Date(`2000-01-01T${v}`);
    return isNaN(d) ? "" : d.toLocaleTimeString("ar-SA-u-nu-arab", { hour: "numeric", minute: "2-digit" });
  };
  const valueDesc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");

  function fix(inp) {
    if (inp.dataset.dfx || !inp.parentNode) return;
    inp.dataset.dfx = "1";
    const isDate = inp.type === "date";
    const wrap = document.createElement("span");
    wrap.className = "dfx";
    inp.parentNode.insertBefore(wrap, inp);
    wrap.appendChild(inp);
    const lab = document.createElement("span");
    lab.className = "dfx-l";
    lab.setAttribute("aria-hidden", "true");
    wrap.appendChild(lab);
    const upd = () => {
      const v = valueDesc.get.call(inp);
      const t = v ? (isDate ? fmtDate(v) : fmtTime(v)) : "";
      lab.textContent = t || (isDate ? "اختر اليوم" : "اختر الوقت");
      lab.classList.toggle("dfx-ph", !t);
    };
    inp.addEventListener("input", upd);
    inp.addEventListener("change", upd);
    // the site's scripts also set .value directly (reset after save, defaults) → keep the label in sync
    Object.defineProperty(inp, "value", { configurable: true, get() { return valueDesc.get.call(this); }, set(v) { valueDesc.set.call(this, v); upd(); } });
    upd();
  }
  const scan = (root) => root.querySelectorAll?.('input[type="date"],input[type="time"]').forEach(fix);
  scan(document);
  new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => {
    if (n.nodeType !== 1) return;
    if (n.matches?.('input[type="date"],input[type="time"]')) fix(n); else scan(n);
  }))).observe(document.body, { childList: true, subtree: true });
})();
