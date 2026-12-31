/* Agrikranti Smart Board: PDF annotation (dot button + floating toolbar).
   Saved per PDF in localStorage, all points normalised to page WIDTH, so zoom / rotate keep them in place.
   Stroke: {c,w,h,p:[x,y,...]} (old format kept) + optional t:'line'|'arrow'|'rect'|'ellipse', pr:[pressure,...] */
(function () {
  var COLORS = [['#111111', 'Black'], ['#e53935', 'Red'], ['#1e63d6', 'Blue'], ['#1b9e3a', 'Green'], ['#ffd600', 'Yellow']];
  var SIZES = [['Thin', 1.6], ['Medium', 3], ['Thick', 5.5]];
  var svg = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };
  var TOOLS = [
    ['pen', 'Pen', '<path d="M3 17c3-6 6-9 8-7s-3 8 0 9 5-6 10-12"/>'],
    ['hl', 'Highlighter', '<path d="M9 11l-5 5v4h4l5-5M9 11l7-7 4 4-7 7zM13 21h8"/>'],
    ['line', 'Line', '<path d="M5 19L19 5"/>'],
    ['arrow', 'Arrow', '<path d="M5 19L19 5M10 5h9v9"/>'],
    ['rect', 'Rectangle', '<rect x="3" y="6" width="18" height="12"/>'],
    ['square', 'Square', '<rect x="5" y="5" width="14" height="14"/>'],
    ['ellipse', 'Oval', '<ellipse cx="12" cy="12" rx="10" ry="6"/>'],
    ['circle', 'Circle', '<circle cx="12" cy="12" r="8"/>'],
    ['er', 'Eraser', '<path d="M7 21h13M4 15l9-10 7 7-8 8H8z M9 10l7 7"/>'],
    ['sc', 'Scroll', '<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>']
  ];
  var CSS = '.akdot{position:absolute;right:16px;bottom:calc(18px + env(safe-area-inset-bottom,0px));z-index:9;width:46px;height:46px;border-radius:50%;border:1px solid var(--akl);background:var(--akb);box-shadow:0 4px 14px rgba(0,0,0,.35);display:grid;place-items:center;cursor:pointer;padding:0;touch-action:manipulation}'
    + '.akdot i{width:12px;height:12px;border-radius:50%;background:var(--dc,#3fcf5e);box-shadow:0 0 0 2px var(--akl);transition:transform .15s}.akdot.on i{transform:scale(1.5)}'
    + '.akbar{display:none;position:absolute;right:10px;bottom:calc(74px + env(safe-area-inset-bottom,0px));z-index:9;width:236px;max-width:calc(100% - 20px);max-height:calc(100% - 150px);overflow:auto;padding:8px;border-radius:18px;background:var(--akb);border:1px solid var(--akl);box-shadow:0 8px 28px rgba(0,0,0,.35);color:var(--akf);transition:opacity .15s}'
    + '.reader.inkon .akbar{display:block}.reader.inkbusy .akbar,.reader.inkbusy .akdot{opacity:.15;pointer-events:none}'
    + '.akg{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin-bottom:6px}.akg:last-child{margin:0}'
    + '.akbar button{height:40px;border:1.5px solid transparent;border-radius:11px;background:transparent;color:inherit;display:grid;place-items:center;cursor:pointer;padding:0;touch-action:manipulation}'
    + '.akbar button.on{background:var(--aks);border-color:#3fcf5e}.akbar button:disabled{opacity:.3}.akbar svg{width:21px;height:21px}'
    + '.akbar .akc i{width:22px;height:22px;border-radius:50%;background:var(--c);border:2px solid var(--akl)}.akbar .akw i{width:var(--s);height:var(--s);border-radius:50%;background:currentColor}'
    + '.akbar .akz{grid-template-columns:repeat(3,1fr)}.akbar hr{border:0;border-top:1px solid var(--akl);margin:6px 0}'
    + '.reader{--akb:#151d17;--akf:#eef4ee;--akl:#3a4a3e;--aks:#26362b}@media (prefers-color-scheme:light){.reader{--akb:#ffffff;--akf:#17211a;--akl:#d5ddd7;--aks:#e8f4ea}}'
    + '@media (max-height:500px){.akbar{width:380px;bottom:calc(10px + env(safe-area-inset-bottom,0px));right:72px;max-width:calc(100% - 84px);max-height:calc(100% - 80px)}.akg{grid-template-columns:repeat(10,1fr);margin-bottom:2px}.akbar .akz{grid-template-columns:repeat(5,1fr)}.akbar button{height:34px}.akbar hr{margin:3px 0}}'
    + '.rpage canvas.rlive{position:absolute;left:0;top:0;pointer-events:none}'
    + '.akask{position:absolute;inset:0;z-index:12;background:rgba(0,0,0,.45);display:grid;place-items:center}.akask div{background:var(--akb);color:var(--akf);border:1px solid var(--akl);border-radius:16px;padding:16px;width:min(280px,86%);display:grid;gap:8px}'
    + '.akask button{height:42px;border-radius:10px;border:1px solid var(--akl);background:var(--aks);color:inherit;font:inherit;cursor:pointer}';

  /* ---------- drawing ---------- */
  function style(x, s, W) { x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = s.c; x.fillStyle = s.c; x.lineWidth = Math.max(1, s.w * W); }
  function pw(s, i, W) { var f = s.pr ? 0.45 + 1.1 * s.pr[i] : 1; return Math.max(1, s.w * W * f); }
  /* smooth curve through midpoints; draws segments from index `from` and returns the next index to draw */
  function freehand(x, s, W, from, last) {
    var p = s.p, n = p.length / 2, i;
    if (n === 1) { x.beginPath(); x.arc(p[0] * W, p[1] * W, pw(s, 0, W) / 2, 0, 7); x.fill(); return 1; }
    var mid = function (k) { return k <= 0 ? [p[0] * W, p[1] * W] : [(p[2 * k - 2] + p[2 * k]) / 2 * W, (p[2 * k - 1] + p[2 * k + 1]) / 2 * W]; };
    var start = Math.max(1, from || 1);
    if (!s.pr) x.beginPath();
    for (i = start; i < n; i++) {
      var a = i === 1 ? [p[0] * W, p[1] * W] : mid(i - 1), b = mid(i);
      if (s.pr) { x.beginPath(); x.lineWidth = pw(s, i - 1, W); }
      if (s.pr || i === start) x.moveTo(a[0], a[1]);
      x.quadraticCurveTo(p[2 * i - 2] * W, p[2 * i - 1] * W, b[0], b[1]);
      if (s.pr) x.stroke();
    }
    if (!s.pr) { if (last) x.lineTo(p[2 * n - 2] * W, p[2 * n - 1] * W); x.stroke(); }
    return n;
  }
  function tail(x, s, W) { var p = s.p, n = p.length / 2; if (n < 2) return; x.beginPath(); if (s.pr) x.lineWidth = pw(s, n - 1, W);
    x.moveTo((p[2 * n - 4] + p[2 * n - 2]) / 2 * W, (p[2 * n - 3] + p[2 * n - 1]) / 2 * W); x.lineTo(p[2 * n - 2] * W, p[2 * n - 1] * W); x.stroke(); }
  function shape(x, s, W) {
    var a = s.p[0] * W, b = s.p[1] * W, c = s.p[2] * W, d = s.p[3] * W;
    x.beginPath();
    if (s.t === 'rect') { x.lineJoin = 'miter'; x.strokeRect(Math.min(a, c), Math.min(b, d), Math.abs(c - a), Math.abs(d - b)); return; }
    if (s.t === 'ellipse') { x.ellipse((a + c) / 2, (b + d) / 2, Math.abs(c - a) / 2, Math.abs(d - b) / 2, 0, 0, Math.PI * 2); x.stroke(); return; }
    x.moveTo(a, b); x.lineTo(c, d); x.stroke();
    if (s.t === 'arrow') { var an = Math.atan2(d - b, c - a), len = Math.min(Math.max(10, x.lineWidth * 4), Math.hypot(c - a, d - b) * 0.6);
      x.beginPath(); x.moveTo(c - len * Math.cos(an - 0.5), d - len * Math.sin(an - 0.5)); x.lineTo(c, d); x.lineTo(c - len * Math.cos(an + 0.5), d - len * Math.sin(an + 0.5)); x.stroke(); }
  }
  function paintStroke(x, s, W) {
    if (!s.p || s.p.length < 2) return;
    x.save(); style(x, s, W); x.globalAlpha = s.h ? 0.35 : 1;
    if (s.t) shape(x, s, W); else { freehand(x, s, W, 1, true); if (s.pr) tail(x, s, W); }
    x.restore();
  }
  /* outline of a stroke as a polyline, used by the eraser */
  function outline(s) {
    var p = s.p, a = p[0], b = p[1], c = p[2], d = p[3], i, o = [];
    if (s.t === 'rect') return [a, b, c, b, c, d, a, d, a, b];
    if (s.t === 'ellipse') { for (i = 0; i <= 48; i++) { var t = i / 48 * Math.PI * 2; o.push((a + c) / 2 + Math.abs(c - a) / 2 * Math.cos(t), (b + d) / 2 + Math.abs(d - b) / 2 * Math.sin(t)); } return o; }
    return p;
  }
  function near(s, q, r) {
    var p = outline(s), rr = r + s.w / 2, i;
    for (i = 0; i < p.length; i += 2) {
      var ax = p[i], ay = p[i + 1], bx = i + 2 < p.length ? p[i + 2] : ax, by = i + 2 < p.length ? p[i + 3] : ay, dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
      var t = l ? Math.max(0, Math.min(1, ((q[0] - ax) * dx + (q[1] - ay) * dy) / l)) : 0;
      if (Math.hypot(q[0] - ax - t * dx, q[1] - ay - t * dy) <= rr) return true;
    }
    return false;
  }

  window.AKInk = function (ov, key, toast) {
    if (!document.getElementById('akinkcss')) { var st = document.createElement('style'); st.id = 'akinkcss'; st.textContent = CSS; document.head.appendChild(st); }
    var INK = {}, UNDO = [], REDO = [], S = { on: false, tool: 'pen', c: '#e53935', hc: '#ffd600', size: 1 };
    var colour = function () { return S.tool === 'hl' ? S.hc : S.c; };
    try { INK = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (e) { INK = {}; }
    var save = function () { try { localStorage.setItem(key, JSON.stringify(INK)); } catch (e) { toast('लिखावट save नहीं हो पाई (phone storage भरा है)'); } };
    var rb = function () { return ov.querySelector('#rb'); };
    var layer = function (n) { return ov.querySelector('canvas.rink[data-p="' + n + '"]'); };
    var paint = function (ic) { if (!ic) return; var x = ic.getContext('2d'); x.clearRect(0, 0, ic.width, ic.height); (INK[ic.dataset.p] || []).forEach(function (s) { paintStroke(x, s, ic.width); }); };
    var setPage = function (n, arr) { if (arr.length) INK[n] = arr; else delete INK[n]; paint(layer(n)); };
    /* one history entry = list of {n, prev, next}, so "clear all pages" undoes in one tap */
    var record = function (changes) { UNDO.push(changes); if (UNDO.length > 100) UNDO.shift(); REDO = []; save(); mark(); };
    var step = function (from, to, k) { var h = from.pop(); if (!h) return; h.forEach(function (c) { setPage(c.n, c[k].slice()); }); to.push(h); save(); mark(); };

    /* ---------- toolbar ---------- */
    var dot = document.createElement('button'); dot.className = 'akdot'; dot.setAttribute('aria-label', 'Smart board tools'); dot.innerHTML = '<i></i>';
    var bar = document.createElement('div'); bar.className = 'akbar';
    var btn = function (attr, v, title, inner, cls) { return '<button ' + attr + '="' + v + '" title="' + title + '" aria-label="' + title + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + inner + '</button>'; };
    bar.innerHTML = '<div class="akg">' + TOOLS.map(function (t) { return btn('data-t', t[0], t[1], svg(t[2])); }).join('') + '</div><hr>'
      + '<div class="akg">' + COLORS.map(function (c) { return btn('data-c', c[0], c[1], '<i style="--c:' + c[0] + '"></i>', 'akc'); }).join('') + '</div>'
      + '<div class="akg akz">' + SIZES.map(function (z, i) { return btn('data-z', i, z[0], '<i style="--s:' + (4 + i * 5) + 'px"></i>', 'akw'); }).join('') + '</div><hr>'
      + '<div class="akg">' + btn('data-a', 'undo', 'Undo', svg('<path d="M9 7L4 12l5 5M4 12h10a6 6 0 0 1 6 6"/>')) + btn('data-a', 'redo', 'Redo', svg('<path d="M15 7l5 5-5 5M20 12H10a6 6 0 0 0-6 6"/>'))
      + btn('data-a', 'clear', 'Clear All', svg('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>')) + '<span></span>' + btn('data-a', 'close', 'Close', svg('<path d="M6 6l12 12M18 6L6 18"/>')) + '</div>';
    ov.appendChild(bar); ov.appendChild(dot);
    function mark() {
      bar.querySelectorAll('[data-t]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-t') === S.tool); });
      bar.querySelectorAll('[data-c]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-c') === colour()); });
      bar.querySelectorAll('[data-z]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-z') === S.size); });
      bar.querySelector('[data-a="undo"]').disabled = !UNDO.length; bar.querySelector('[data-a="redo"]').disabled = !REDO.length;
      dot.classList.toggle('on', S.on); dot.style.setProperty('--dc', S.on ? colour() : '#3fcf5e');
      ov.classList.toggle('inkon', S.on); ov.classList.toggle('inkscroll', S.tool === 'sc');
    }
    dot.onclick = function () { S.on = !S.on; mark(); };
    function curPage() { var r = rb(), mid = r.scrollTop + r.clientHeight / 2, k = r.children; for (var i = 0; i < k.length; i++) if (k[i].offsetTop + k[i].offsetHeight >= mid) return k[i].dataset.p || '1'; return '1'; }
    function askClear() {
      var n = curPage(), m = document.createElement('div'); m.className = 'akask';
      m.innerHTML = '<div><b>लिखावट मिटाएँ?</b><button data-k="page">केवल Page ' + n + '</button><button data-k="all">पूरी PDF की सारी लिखावट</button><button data-k="no">रद्द करें</button></div>';
      m.onclick = function (e) { var k = e.target.getAttribute('data-k'); if (!k && e.target !== m) return; m.remove(); if (k !== 'page' && k !== 'all') return;
        var list = (k === 'all' ? Object.keys(INK) : [n]).filter(function (p) { return (INK[p] || []).length; });
        if (!list.length) { toast('कोई लिखावट नहीं'); return; }
        var ch = list.map(function (p) { return { n: p, prev: INK[p].slice(), next: [] }; }); list.forEach(function (p) { setPage(p, []); }); record(ch); };
      ov.appendChild(m);
    }
    bar.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return; var t = b.getAttribute('data-t'), c = b.getAttribute('data-c'), z = b.getAttribute('data-z'), a = b.getAttribute('data-a');
      if (t) { S.tool = t; if (t === 'sc') toast('Scroll चालू - 1 उँगली से पेज ऊपर / नीचे करें'); }
      if (c) { if (S.tool === 'hl') S.hc = c; else S.c = c; if (S.tool === 'er' || S.tool === 'sc') S.tool = 'pen'; }
      if (z !== null) S.size = +z;
      if (a === 'undo') step(UNDO, REDO, 'prev'); if (a === 'redo') step(REDO, UNDO, 'next');
      if (a === 'clear') askClear(); if (a === 'close') S.on = false;
      mark();
    };
    var onKey = function (e) { if (!ov.isConnected) { document.removeEventListener('keydown', onKey); return; } if (!(e.ctrlKey || e.metaKey)) return; var k = e.key.toLowerCase();
      if (k === 'z' && !e.shiftKey) { e.preventDefault(); step(UNDO, REDO, 'prev'); } else if (k === 'y' || k === 'z') { e.preventDefault(); step(REDO, UNDO, 'next'); } };
    document.addEventListener('keydown', onKey);

    /* ---------- pointer input ---------- */
    var A = null, ptrs = {}, pan = false, raf = 0;
    function pos(e) { var b = A.box; return [Math.round((e.clientX - b.left) / b.width * 1e5) / 1e5, Math.round((e.clientY - b.top) / b.width * 1e5) / 1e5]; }
    function add(e) {
      var s = A.s, q = pos(e), p = s.p, n = p.length;
      if (s.t) {
        var x0 = p[0], y0 = p[1], x = q[0], y = q[1];
        if (A.even) { var side = Math.max(Math.abs(x - x0), Math.abs(y - y0)); x = x0 + (x < x0 ? -side : side); y = y0 + (y < y0 ? -side : side); }
        p[2] = x; p[3] = y; return;
      }
      /* light low-pass filter removes hand shake without visible lag */
      var fx = p[n - 2] + (q[0] - p[n - 2]) * 0.65, fy = p[n - 1] + (q[1] - p[n - 1]) * 0.65;
      if (Math.hypot(fx - p[n - 2], fy - p[n - 1]) * A.box.width < 0.7) return;
      p.push(Math.round(fx * 1e5) / 1e5, Math.round(fy * 1e5) / 1e5);
      if (s.pr) s.pr.push(Math.round((s.pr[s.pr.length - 1] * 0.6 + (e.pressure || 0.5) * 0.4) * 100) / 100);
    }
    function frame() {
      raf = 0; if (!A || !A.live) return; var x = A.live.getContext('2d'), W = A.live.width;
      x.save(); style(x, A.s, W);
      if (A.s.t) { x.clearRect(0, 0, W, A.live.height); if (A.s.p.length === 4) shape(x, A.s, W); }
      else if (A.s.p.length > 2) A.done = freehand(x, A.s, W, A.done);   /* only the new segments */
      x.restore();
    }
    function erase(e) {
      var n = A.ic.dataset.p, arr = INK[n] || [], q = pos(e), keep = arr.filter(function (s) { return !near(s, q, 12 / A.box.width); });
      if (keep.length !== arr.length) { if (!A.prev) A.prev = arr.slice(); setPage(n, keep); }
    }
    function drop() { if (A && A.live) A.live.remove(); A = null; ov.classList.remove('inkbusy'); }
    ov.addEventListener('pointerdown', function (e) {
      if (!S.on || S.tool === 'sc' || e.button > 0) return;
      var ic = e.target.closest && e.target.closest('canvas.rink'); if (!ic) return;
      e.preventDefault();
      if (A && A.type === 'pen' && e.pointerType === 'touch') return;                 /* palm resting while stylus writes */
      ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (e.pointerType === 'touch' && Object.keys(ptrs).length >= 2) { drop(); pan = true; return; }   /* two fingers = scroll */
      if (pan) return;
      if (A) drop();
      try { ic.setPointerCapture(e.pointerId); } catch (_) {}
      A = { id: e.pointerId, type: e.pointerType, ic: ic, box: ic.getBoundingClientRect(), done: 1 };
      ov.classList.add('inkbusy');
      if (S.tool === 'er') { erase(e); return; }
      var t = S.tool, hl = t === 'hl', q = pos(e), W = A.box.width;
      var kind = { line: 'line', arrow: 'arrow', rect: 'rect', square: 'rect', ellipse: 'ellipse', circle: 'ellipse' }[t];
      A.even = t === 'square' || t === 'circle';
      A.s = { c: colour(), h: hl ? 1 : 0, w: Math.round(SIZES[S.size][1] * (hl ? 5.5 : 1) / W * 1e5) / 1e5, p: q };
      if (kind) A.s.t = kind; else if (!hl && e.pointerType === 'pen' && e.pressure > 0) A.s.pr = [Math.round(e.pressure * 100) / 100];
      var live = document.createElement('canvas'); live.className = 'rlive'; live.width = ic.width; live.height = ic.height; live.style.width = ic.style.width; live.style.height = ic.style.height;
      if (hl) live.style.opacity = 0.35; ic.parentNode.appendChild(live); A.live = live;
    });
    ov.addEventListener('pointermove', function (e) {
      var o = ptrs[e.pointerId]; if (!o) return;
      if (pan) { var r = rb(), k = Object.keys(ptrs).length; r.scrollTop -= (e.clientY - o.y) / k; r.scrollLeft -= (e.clientX - o.x) / k; o.x = e.clientX; o.y = e.clientY; return; }
      if (!A || A.id !== e.pointerId) return; e.preventDefault();
      var list = e.getCoalescedEvents ? e.getCoalescedEvents() : []; if (!list.length) list = [e];
      if (S.tool === 'er') { list.forEach(erase); return; }
      list.forEach(add); if (!raf) raf = requestAnimationFrame(frame);
    });
    function end(e) {
      if (!ptrs[e.pointerId]) return; delete ptrs[e.pointerId];
      if (A && A.id === e.pointerId) {
        var n = A.ic.dataset.p, s = A.s;
        if (!s) { if (A.prev) record([{ n: n, prev: A.prev, next: (INK[n] || []).slice() }]); }
        else if (e.type !== 'pointercancel' || s.p.length > 4) {
          if (!s.t && e.type === 'pointerup') { var q = pos(e); s.p.push(q[0], q[1]); if (s.pr) s.pr.push(s.pr[s.pr.length - 1]); }   /* end exactly where the finger lifted */
          var tiny = s.t && (s.p.length < 4 || Math.hypot(s.p[2] - s.p[0], s.p[3] - s.p[1]) * A.box.width < 6);
          if (!tiny) { var prev = (INK[n] || []).slice(); (INK[n] = INK[n] || []).push(s); paintStroke(A.ic.getContext('2d'), s, A.ic.width); record([{ n: n, prev: prev, next: INK[n].slice() }]); }
        }
        drop();
      }
      if (!Object.keys(ptrs).length) pan = false;
    }
    ov.addEventListener('pointerup', end); ov.addEventListener('pointercancel', end);
    mark();
    return {
      add: function (n, box, cw, ch) {
        if (A && A.ic.dataset.p === String(n)) drop();
        var r = Math.min(window.devicePixelRatio || 1, 2.5, 4096 / cw, 4096 / ch), ic = document.createElement('canvas');
        ic.className = 'rink'; ic.width = Math.round(cw * r); ic.height = Math.round(ch * r); ic.style.width = cw + 'px'; ic.style.height = ch + 'px'; ic.dataset.p = n;
        box.appendChild(ic); paint(ic);
      }
    };
  };
})();
