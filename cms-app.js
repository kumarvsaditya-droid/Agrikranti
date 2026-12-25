/* Agrikranti CMS - student app side. Data content.json ke 'cms' mein; admin panel > CMS se banta hai.
   Paid file hamesha encrypted (.bin) hoti hai; chaabi sirf payment verify hone ke baad milti hai. */
(function () {
  var D = { series: {}, items: [] };
  var LANG = { hi: 'हिंदी', en: 'English', both: 'हिंदी + English' };
  function live(sid, type) { return D.items.filter(function (x) { return x.status === 'live' && x.series === sid && (!type || x.type === type); }).sort(function (a, b) { return (a.order || 0) - (b.order || 0) || (a.id < b.id ? -1 : 1); }); }
  function hidden(sid) { var s = D.series[sid]; return !!(s && (s.active === false || s.archived)); }
  function packId(sid) { var p = packOf(sid); return (p && p.pack) || (D.series[sid] && D.series[sid].pack) || ''; }
  function mockBase(x) { return { id: x.id, series: x.series, title: 'Mock ' + (x.num || '') + ' - ' + x.title, num: String(x.num || ''), dur: x.dur, mpq: x.mpq, neg: x.neg, nq: x.nq, fixed: true }; }
  function apply(c) {
    D = { series: (c.cms && c.cms.series) || {}, items: (c.cms && c.cms.items) || [] };
    SERIES = SERIES.filter(function (s) { return !hidden(s.id); });
    Object.keys(D.series).forEach(function (sid) { var s = D.series[sid]; if (s.cover && !hidden(sid)) window.BANNERS.unshift({ img: s.cover, go: 'tests:' + sid }); });
    D.items.filter(function (x) { return x.type === 'mock' && x.status === 'live' && !hidden(x.series); }).forEach(function (x) {
      if (x.access === 'paid') {
        var pid = packId(x.series); if (!pid) return;
        window.TEST_PACKS = window.TEST_PACKS || [];
        var p = packOf(x.series);
        if (!p) { var e = EBOOKS.filter(function (b) { return b.id === pid; })[0]; if (!e) return; p = { pack: pid, series: x.series, price: e.price, mrp: e.mrp, free: 0, total: 'Mock Test', daily: 'नए टेस्ट अपने आप जुड़ते हैं', stubs: [] }; TEST_PACKS.push(p); }
        if (!p.stubs.some(function (s) { return s.id === x.id; })) {
          var st = mockBase(x); st.pack = p.pack; st.enc = x.path; st.v = x.v; st.ready = true; st.rel = x.rel || '2000-01-01';
          /* same number ka "coming soon" placeholder ho to uski jagah yahi mock */
          var at = -1; p.stubs.forEach(function (s, i) { if (at < 0 && !s.ready && Number(x.num) && Number(s.num) === Number(x.num)) at = i; });
          if (at < 0) p.stubs.push(st); else p.stubs[at] = st;
          if (/PRE-BOOKING/.test(p.daily || '')) p.daily = 'Mock Test LIVE · बाकी Mock और Notes जल्द जुड़ेंगे';
        }
      } else {
        fetch(x.path).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
          if (testById(x.id)) return; var t = mockBase(x); t.free = true; t.questions = j.questions || j; TESTS.push(t);
          if (CURV === 'tests' && TS_OPEN === x.series) tests(x.series);
        }).catch(function () {});
      }
    });
  }
  function row(x, i, open, pid) {
    var meta = [LANG[x.lang] || '', x.cat, x.subject, x.chapter].filter(Boolean).map(function (m) { return '<span class="chip">' + esc(m) + '</span>'; }).join('');
    var btn;
    if (x.access !== 'paid') btn = '<a class="btn" style="text-decoration:none" target="_blank" rel="noopener" href="' + esc(x.path) + '">📖 खोलें (FREE)</a>';
    else if (open) btn = '<button class="btn" data-cmsread="' + esc(x.id) + '">📖 पढ़ें</button>';
    else btn = IS_TWA ? '<span class="chip">🔒 Premium</span>' : '<button class="btn gold" data-cmsbuy="' + esc(pid) + '">🔒 Join करके खोलें</button>';
    return '<div class="card" style="padding:12px 14px"><b>' + esc(x.title) + '</b>' + (x.desc ? '<div class="muted small">' + esc(x.desc) + '</div>' : '') + '<div class="chips">' + meta + '</div><div class="row" style="margin-top:8px">' + btn + '</div></div>';
  }
  function decorate(sid) {
    var main = app.querySelector('main.page'); if (!main || !sid) return;
    var s = D.series[sid] || {}, pid = packId(sid), open = !!pid && packOpen(pid), all = live(sid).filter(function (x) { return x.type !== 'mock'; });
    var h = '';
    function sec(title, list) { if (list.length) h += '<h3 style="margin:14px 0 2px;color:var(--gold)">' + title + '</h3>' + list.map(function (x, i) { return row(x, i, open, pid); }).join(''); }
    sec('📄 Free Sample Papers', all.filter(function (x) { return x.type === 'paper' && x.access !== 'paid'; }));
    sec('🔐 Premium Sample Papers', all.filter(function (x) { return x.type === 'paper' && x.access === 'paid'; }));
    var notes = all.filter(function (x) { return x.type === 'note'; });
    sec('📗 Free Sample Notes', notes.filter(function (x) { return x.access !== 'paid' && !x.chapter; }));
    sec('📘 Premium Notes', notes.filter(function (x) { return x.access === 'paid' && !x.chapter; }));
    sec('📚 Chapter-wise Study Material', notes.filter(function (x) { return x.chapter; }));
    if (h) main.insertAdjacentHTML('beforeend', '<div id="cmsBox">' + h + '</div>');
    var info = [s.exam, s.subject, s.validity ? 'Validity: ' + s.validity : ''].filter(Boolean).join(' · ');
    var back = document.getElementById('tsAll');
    if (back && (s.desc || info)) back.insertAdjacentHTML('afterend', '<div class="card" style="padding:12px 14px"><b>Overview</b>' + (s.desc ? '<div class="small">' + esc(s.desc) + '</div>' : '') + '<div class="muted small">' + esc(info) + '</div></div>');
    if (h && back) {   /* notes / papers list ke neeche hote hain, isliye upar se seedha jaane ka button */
      back.insertAdjacentHTML('afterend', '<button class="btn gold" id="cmsJump" style="width:100%;margin:6px 0">📚 Notes / Sample Papers (' + all.length + ') देखें ↓</button>');
      document.getElementById('cmsJump').onclick = function () { document.getElementById('cmsBox').scrollIntoView({ behavior: 'smooth' }); };
    }
    main.querySelectorAll('[data-cmsbuy]').forEach(function (b) { b.onclick = function () { buyBook(b.getAttribute('data-cmsbuy')); }; });
    main.querySelectorAll('[data-cmsread]').forEach(function (b) { b.onclick = function () {
      var x = D.items.filter(function (y) { return y.id === b.getAttribute('data-cmsread'); })[0], u = unlocked()[pid], p = profile() || {};
      if (x && u) readerOpen(x.title, x.path, keyFor(pid), (p.name ? p.name + ' · ' : '') + u.m);
    }; });
  }
  window.CMS = { apply: apply, decorate: decorate };
})();
