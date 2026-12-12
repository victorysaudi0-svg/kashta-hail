/* © 2026 كشتة في حائل. صفحات الأقسام v2: ترويسة بلون المجموعة (وصورة من مزوّدي القسم إن وُجدت)، ترتيب (المميز، الأقرب، الأحدث)، وبطاقات كبيرة. */
(function () {
  var c = window.KJ_CAT, el = document.getElementById('live'); if (!el) return;
  var SB = 'https://pvhrrweruvtrqnducgob.supabase.co', KEY = 'sb_publishable_gcpndFHvdVHYyJWdcOPZFA_pxBHmD9a';
  var W = { car: '#B4471B', camp: '#B4471B', majlis: '#B4471B', fire: '#B4471B', light: '#B4471B', move: '#B4471B', rest: '#2F5D46', resort: '#2F5D46', flat: '#2F5D46', cafe: '#B07A18', cook: '#B07A18', food: '#B07A18', bake: '#B07A18', coffee: '#B07A18', dates: '#B07A18', suv: '#35505E', tow: '#35505E', guide: '#7A4A22', ride: '#7A4A22', atv: '#7A4A22', event: '#8A3A55', photo: '#8A3A55', gift: '#8A3A55', sadu: '#8A2E2E', local: '#8A2E2E' };
  var L = { car: 'سيارة تجهيز برية', camp: 'تأجير مخيمات وخيام', majlis: 'بيوت شعر وجلسات', cook: 'طبخ وذبائح', fire: 'حطب وفحم', light: 'إضاءة ومولدات', move: 'نقل وتوصيل أغراض', suv: 'تأجير سيارات دفع رباعي', tow: 'سطحات وإنقاذ صحراوي', rest: 'استراحات', resort: 'منتجعات وشاليهات', flat: 'شقق مفروشة ونُزل', cafe: 'مطاعم ومقاهي', guide: 'مرشدون وجولات سياحية', ride: 'ركوب الخيل والهجن', atv: 'دبابات وبقيات', event: 'تنظيم مناسبات وكوش', photo: 'تصوير فوتوغرافي', food: 'أكلات شعبية', bake: 'معجنات وفطور', coffee: 'قهوة وحلويات', dates: 'تمور ومنتجات محلية', local: 'عسل وسمن ومنتجات حائلية', gift: 'توزيعات وهدايا', sadu: 'سدو ومشغولات يدوية' };
  var eb0 = document.getElementById('emptyBox'); if (eb0) eb0.hidden = true;
  var showEmpty = function () { var b = document.getElementById('emptyBox'); if (b) b.hidden = false; };
  var hero = document.querySelector('main .hero');
  if (hero) { hero.classList.add('cat-hero'); hero.style.setProperty('--cat', W[c] || '#1F2D25'); }
  var e = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); };
  var img = function (path, w) { var u = SB + '/storage/v1/object/public/photos/' + path; return /kashtahail\.com$/.test(location.hostname) ? '/.netlify/images?w=' + w + '&q=85&url=' + encodeURIComponent(u) : u; };
  var wa = function (p) { var n = String(p.wa || p.phone || '').replace(/\D/g, ''); if (n.indexOf('00') === 0) n = n.slice(2); if (n.length === 10 && n.indexOf('05') === 0) n = '966' + n.slice(1); return /^9665\d{8}$/.test(n) ? n : null; };
  var LL = function (u) { u = String(u || ''); try { u = decodeURIComponent(u); } catch (_) {} var m = u.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || u.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || u.match(/[?&](?:q|ll|query|destination|center)=(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/) || u.match(/^\s*(-?\d{1,2}\.\d+)\s*[,،]\s*(-?\d{1,3}\.\d+)\s*$/); return m ? [+m[1], +m[2]] : null; };
  var km = function (a, b) { var R = 6371, t = function (x) { return x * Math.PI / 180; }, dl = t(b[0] - a[0]), dg = t(b[1] - a[1]), h = Math.pow(Math.sin(dl / 2), 2) + Math.cos(t(a[0])) * Math.cos(t(b[0])) * Math.pow(Math.sin(dg / 2), 2); return 2 * R * Math.asin(Math.sqrt(h)); };
  var msg = encodeURIComponent('السلام عليكم، شفت إعلانكم في كشتة في حائل وأبغى أستفسر عن خدماتكم');
  var list = [], sort = 'feat', me = null, fix = {};

  function card(p) {
    var link = '/p/' + encodeURIComponent(p.slug || p.id), ph = (p.photos || [])[0], w = wa(p);
    var dist = (sort === 'near' && p._d != null) ? ' · ' + (p._d < 10 ? p._d.toFixed(1) : Math.round(p._d)) + ' كم منك' : '';
    return '<article class="bc' + (p.featured ? ' ft' : '') + '"><a class="bc-ph" href="' + link + '">' + (ph ? '<img src="' + img(ph, 800) + '" alt="' + e(p.biz) + '" loading="lazy">' : '<span class="bc-noimg">' + e(L[c] || '') + '</span>') + (p.featured ? '<span class="fb">★ مميز</span>' : '') + '</a>' +
      '<div class="bc-bd"><h3><a href="' + link + '">' + e(p.biz) + '</a></h3><p class="ar">📍 ' + e(p.area || 'حائل') + dist + '</p>' +
      '<div class="bc-ac">' + (w ? '<a class="btn wa" href="https://wa.me/' + w + '?text=' + msg + '" rel="noopener">واتساب</a>' : '') + '<a class="btn soft" href="' + link + '">التفاصيل</a></div></div></article>';
  }
  function render() {
    var arr = list.slice();
    if (sort === 'new') arr.sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); });
    else if (sort === 'near' && me) { arr.forEach(function (p) { var k = LL(p.map_url) || (fix[p.id] && [fix[p.id].lat, fix[p.id].lng]); p._d = k ? km(me, k) : null; }); arr.sort(function (a, b) { return (a._d == null ? 1e9 : a._d) - (b._d == null ? 1e9 : b._d); }); }
    else arr.sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || String(b.created_at).localeCompare(String(a.created_at)); });
    el.innerHTML = arr.map(card).join('');
  }
  function chips() {
    if (list.length < 2 || document.getElementById('catSort')) return;
    var box = document.createElement('div'); box.id = 'catSort'; box.className = 'cat-sort'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'ترتيب');
    [['feat', 'المميز أولاً'], ['near', 'الأقرب مني'], ['new', 'الأحدث']].forEach(function (o) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = o[1]; b.setAttribute('aria-pressed', o[0] === sort);
      b.onclick = function () {
        var go = function () { sort = o[0]; box.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); render(); };
        if (o[0] === 'near' && !me) { if (!navigator.geolocation) return; b.textContent = 'جاري تحديد موقعك…'; navigator.geolocation.getCurrentPosition(function (pos) { me = [pos.coords.latitude, pos.coords.longitude]; b.textContent = o[1]; go(); }, function () { b.textContent = o[1]; }, { timeout: 10000 }); } else go();
      };
      box.appendChild(b);
    });
    el.parentNode.insertBefore(box, el);
  }
  fetch('/map/data.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (D) { (D && D.providers || []).forEach(function (p) { fix[p.id] = p; }); }).catch(function () {});
  fetch(SB + '/rest/v1/providers?select=id,slug,biz,area,services,wa,phone,photos,featured,map_url,created_at&approved=eq.true&order=featured.desc,created_at.desc', { headers: { apikey: KEY } })
    .then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d) { showEmpty(); return; }
      list = d.filter(function (p) { return !c || (p.services || []).indexOf(c) >= 0; });
      if (hero) {
        var n = document.createElement('p'); n.className = 'cat-count';
        var ln = list.length; n.textContent = ln ? (ln === 1 ? 'مزوّد واحد' : ln === 2 ? 'مزوّدان' : ln.toLocaleString('ar-SA') + ' ' + (ln <= 10 ? 'مزوّدين' : 'مزوّداً')) + ' · تواصل مباشر على الواتساب' : 'كن أول مزوّد في هذا القسم';
        hero.appendChild(n);
        var withPh = list.filter(function (p) { return (p.photos || []).length; })[0];
        if (withPh) { hero.classList.add('has-ph'); hero.style.setProperty('--ph', 'url("' + img(withPh.photos[0], 1000) + '")'); }
      }
      if (!list.length) { showEmpty(); return; }
      var eb = document.getElementById('emptyBox'); if (eb) eb.remove();
      chips(); render();
    }).catch(showEmpty);
})();
