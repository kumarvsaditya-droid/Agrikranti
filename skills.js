/* Agrikranti SKILLS - BSSC Stenographer course engine
   Public data: skills/course.json (free lessons + locked stubs + exam config)
   Paid data:   skills/steno.bin (AES-GCM, key = same item key the Razorpay payment server gives for id "steno")
   Progress:    localStorage ak_skills (per phone; saved per user on logout via USER_KEYS) */
(function () {
  'use strict';
  var CID = 'steno';
  var D = null, PAID = null, LOADING = null, PAID_TRY = 0;
  var R = 'home', STACK = [], RUN = {};   // RUN = live timers / speech of current screen
  var CSS = '.skl .skh{background:linear-gradient(135deg,#17301e,#0f1d14);border:1px solid var(--green-d);border-radius:18px;padding:16px}'
    + '.skl .skh h1{font-family:var(--display);font-size:30px;line-height:1.05;overflow-wrap:anywhere;margin:6px 0 4px;color:var(--gold)}'
    + '.skl .badge{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:800;letter-spacing:1px;color:var(--green);background:#0d2414;border:1px solid var(--green-d);border-radius:20px;padding:2px 10px}'
    + '.skl .tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.skl .tile{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px;text-align:center}.skl .tile b{display:block;font-family:var(--display);font-size:26px;line-height:1.1;color:var(--gold)}.skl .tile span{font-size:12px;color:var(--muted)}'
    + '.skl .mods{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}.skl .mod{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px;text-align:left;color:var(--ink);cursor:pointer;display:flex;gap:10px;align-items:flex-start}.skl .mod i{font-style:normal;font-size:24px}.skl .mod b{display:block;font-size:15px;line-height:1.25}.skl .mod small{color:var(--muted);font-size:12px;line-height:1.3;display:block}'
    + '.skl .row2{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.skl .grow{flex:1}'
    + '.skl .li{display:flex;gap:10px;align-items:center;padding:10px 12px;background:var(--card);border:1px solid var(--line);border-radius:12px;color:var(--ink);cursor:pointer;width:100%;text-align:left}.skl .li .n{font-family:var(--display);font-size:20px;color:var(--gold);min-width:44px}'
    + '.skl .lv{font-family:var(--display);font-size:22px;color:var(--green);margin:6px 0 2px}'
    + '.skl .pill{display:inline-block;font-size:11px;font-weight:700;border-radius:20px;padding:1px 8px;border:1px solid var(--line);color:var(--muted)}.skl .pill.w{color:var(--gold);border-color:var(--gold-d)}.skl .pill.g{color:var(--green);border-color:var(--green-d)}'
    + '.skl .tx{line-height:1.7}.skl .tx ul{margin:6px 0;padding-left:20px}.skl .tx p{margin:6px 0}'
    + '.skl .hg{background:#1d2a12;border-left:4px solid var(--gold);border-radius:10px;padding:10px 12px}'
    + '.skl .warnb{background:#2e2408;border:1px solid var(--gold-d);border-radius:12px;padding:10px 12px;font-size:14px}'
    + '.skl table.t{width:100%;border-collapse:collapse;font-size:14px}.skl table.t td,.skl table.t th{border:1px solid var(--line);padding:6px 8px;text-align:left;vertical-align:top}.skl table.t th{background:var(--card2)}'
    + '.skl textarea.ty{width:100%;min-height:180px;background:#0b110d;color:var(--ink);border:2px solid var(--line);border-radius:12px;padding:12px;font-size:18px;line-height:1.6}'
    + '.skl textarea.ty.hi,.skl .ref.hi{font-family:Mangal,"Noto Sans Devanagari","Mukta",sans-serif}'
    + '.skl .ref{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px;max-height:190px;overflow:auto;font-size:17px;line-height:1.7}.skl .ref .cw{background:var(--gold);color:#111;border-radius:4px;padding:0 2px}'
    + '.skl .live{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;position:sticky;top:64px;z-index:5}'
    + '.skl .big{font-family:var(--display);font-size:34px;color:var(--gold);line-height:1}'
    + '.skl .df .ok{color:#cfe9d5}.skl .df .sp{color:#ffb340;text-decoration:underline wavy}.skl .df .wr{color:#ff6b6b;text-decoration:underline}.skl .df .om{color:#8a9a8f;text-decoration:line-through}.skl .df .ex{color:#c58cff}.skl .df{line-height:1.9;font-size:16px}'
    + '.skl .bar{height:10px;background:var(--card2);border-radius:6px;overflow:hidden}.skl .bar i{display:block;height:100%;background:var(--green)}'
    + '.skl select,.skl input[type=number],.skl input[type=text]{background:var(--card2);color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:8px;font:inherit}'
    + '.skl .kb{display:flex;flex-direction:column;gap:4px;user-select:none}.skl .kb div{display:flex;gap:4px;justify-content:center}.skl .kb span{min-width:30px;padding:6px 0;text-align:center;border:1px solid var(--line);border-radius:6px;font-size:13px;background:var(--card)}.skl .kb span.on{background:var(--gold);color:#111;font-weight:800}'
    + '.skl .chart img{width:100%;border-radius:10px;background:#fff;cursor:zoom-in}.skl .zoomov{position:fixed;inset:0;background:rgba(0,0,0,.92);z-index:60;display:flex;flex-direction:column}.skl-zoom .zc{flex:1;overflow:auto;-webkit-overflow-scrolling:touch}.skl-zoom img{transform-origin:0 0;background:#fff}'
    + '.skl svg.anim path{fill:none;stroke:var(--gold);stroke-width:3;stroke-linecap:round;stroke-dasharray:1000;stroke-dashoffset:1000;animation:skld 2.2s ease forwards}@keyframes skld{to{stroke-dashoffset:0}}'
    + '.skl .phase{font-family:var(--display);font-size:24px;color:var(--green)}'
    + '.skl .rgk div{gap:2px}.skl .rgk span{flex:1 1 0;min-width:0 !important;padding:3px 0;overflow:hidden}.skl .rgk span[data-rk=SPACE]{flex:4 1 0}.skl .rgk span[data-rk=SHIFT],.skl .rgk span[data-rk=BKSP]{flex:2 1 0}.skl label input[type=checkbox]{width:auto;margin-right:6px;vertical-align:middle}'
    + '@media(min-width:620px){.skl .mods{grid-template-columns:repeat(3,1fr)}}';

  function st() { var s = get('skills', null) || {}; s.done = s.done || {}; s.quiz = s.quiz || {}; s.typ = s.typ || []; s.dic = s.dic || []; s.exm = s.exm || []; s.days = s.days || {}; return s; }
  function save(s) { s.days[todayIST()] = 1; set('skills', s); }
  function owned() { var u = (typeof unlocked === 'function') ? unlocked()[CID] : null; return !!(u && (u.k || u.c)); }
  function course() { return (window.EBOOKS || []).filter(function (e) { return e.id === CID; })[0] || { id: CID, price: 49, title: 'BSSC Stenographer - Beginner to Pro', kind: 'skills' }; }
  function canBuy() { return !owned() && !window.IS_TWA && D && D.course && D.course.paidReady && course().price > 0; }
  function words(t) { return String(t || '').trim().split(/\s+/).filter(Boolean); }
  function fmt(t) {
    var out = '', inl = false;
    String(t || '').split('\n').forEach(function (ln) {
      var s = esc(ln).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
      if (/^\s*-\s+/.test(ln)) { if (!inl) { out += '<ul>'; inl = true; } out += '<li>' + s.replace(/^\s*-\s+/, '') + '</li>'; }
      else { if (inl) { out += '</ul>'; inl = false; } if (s.trim()) out += '<p>' + s + '</p>'; }
    });
    return out + (inl ? '</ul>' : '');
  }
  function langName(l) { return l === 'hi' ? 'हिंदी' : 'English'; }

  /* ---------- data ---------- */
  function load() {
    if (D && (PAID || !owned() || PAID_TRY > 2)) return Promise.resolve();
    if (LOADING) return LOADING;
    LOADING = (D ? Promise.resolve(D) : fetch('skills/course.json?v=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('nf'); return r.json(); }))
      .then(function (j) { D = j; if (!owned() || PAID) return; PAID_TRY++;
        return Promise.all([fetch('skills/steno.bin?v=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('nobin'); return r.arrayBuffer(); }), keyFor(CID).then(AK.rawKey)])
          .then(function (r) { return AK.aesDec(r[1], new Uint8Array(r[0])); })
          .then(function (u) { PAID = JSON.parse(new TextDecoder().decode(u)); })
          .catch(function (e) { try { console.log('skills paid load', e && e.message); } catch (x) {} }); })
      .catch(function () { D = D || { course: { title: 'BSSC Stenographer' }, lessons: [], passages: [], levels: [], exam: {} }; })
      .then(function () { LOADING = null; });
    return LOADING;
  }
  function merged(kind) {
    var base = (D && D[kind]) || [], full = (PAID && PAID[kind]) || [], map = {};
    full.forEach(function (x) { map[x.id] = x; });
    var out = base.map(function (x) { return map[x.id] || x; });
    full.forEach(function (x) { if (!base.some(function (b) { return b.id === x.id; })) out.push(x); });
    return out;
  }
  function lessons(lang) { return merged('lessons').filter(function (l) { return !lang || l.lang === lang; }).sort(function (a, b) { return (a.level - b.level) || (a.id < b.id ? -1 : 1); }); }
  function passages(lang, use) { return merged('passages').filter(function (p) { return (!lang || p.lang === lang) && (!use || !p.use || p.use.indexOf(use) >= 0); }); }
  function usable(x) { return !!x && !x.locked && (x.text !== undefined || x.theory !== undefined); }
  function lessonById(id) { return lessons().filter(function (l) { return l.id === id; })[0]; }
  function passById(id) { return passages().filter(function (p) { return p.id === id; })[0]; }
  function ex() { return (D && D.exam) || {}; }

  /* ---------- compare engine (word level, LCS) ---------- */
  var PUNCT = /[.,;:!?"'()\[\]{}।॥“”‘’\-]/g;
  function nw(w, lang, keepP) { w = String(w).normalize ? String(w).normalize('NFC') : String(w); if (!keepP) w = w.replace(PUNCT, ''); return lang === 'en' ? w.toLowerCase() : w; }
  function lev(a, b) { if (a === b) return 0; var m = a.length, n = b.length, d = [], i, j; for (i = 0; i <= n; i++) d[i] = i; for (i = 1; i <= m; i++) { var p = d[0]; d[0] = i; for (j = 1; j <= n; j++) { var t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } } return d[n]; }
  function compare(refText, typedText, lang, opt) {
    opt = opt || {};
    var R0 = words(refText), T0 = words(typedText);
    var r = R0.map(function (w) { return nw(w, lang, opt.punct); }), t = T0.map(function (w) { return nw(w, lang, opt.punct); });
    var keepR = [], keepT = []; r.forEach(function (w, i) { if (w) keepR.push(i); }); t.forEach(function (w, i) { if (w) keepT.push(i); });
    var A = keepR.map(function (i) { return r[i]; }), B = keepT.map(function (i) { return t[i]; });
    var n = A.length, m = B.length, i, j, L = new Array(n + 1);
    for (i = 0; i <= n; i++) { L[i] = new Uint16Array(m + 1); }
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    var ops = [], om = [], exr = [];
    function flush() { var k = 0; while (k < om.length && k < exr.length) { var a = om[k], b = exr[k], d = lev(A[a], B[b]); ops.push({ t: (A[a].length >= 3 && d <= Math.max(1, Math.floor(A[a].length / 3))) ? 'sp' : 'wr', r: R0[keepR[a]], w: T0[keepT[b]] }); k++; }
      for (var x = k; x < om.length; x++) ops.push({ t: 'om', r: R0[keepR[om[x]]], ri: om[x] }); for (var y = k; y < exr.length; y++) ops.push({ t: 'ex', w: T0[keepT[exr[y]]] }); om = []; exr = []; }
    i = 0; j = 0;
    while (i < n && j < m) { if (A[i] === B[j]) { flush(); ops.push({ t: 'ok', r: R0[keepR[i]], ri: i }); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) { om.push(i); i++; } else { exr.push(j); j++; } }
    while (i < n) { om.push(i); i++; }
    while (j < m) { exr.push(j); j++; }
    flush();
    var left = 0;
    if (opt.partial) { var k = -1; ops.forEach(function (o, x) { if (o.t !== 'om' && o.t !== 'ex') k = x; }); ops = ops.filter(function (o, x) { if (x > k && o.t === 'om') { left++; return false; } return true; }); }
    var c = { ok: 0, sp: 0, wr: 0, om: 0, ex: 0 }; ops.forEach(function (o) { c[o.t]++; });
    var refN = n - left;
    var err = c.sp + c.wr + c.om + c.ex;
    return { ops: ops, c: c, refN: refN, totalRef: n, typedN: m, err: err, errPct: refN ? Math.round(err / refN * 1000) / 10 : 0, acc: refN ? Math.round(c.ok / refN * 1000) / 10 : 0, left: left };
  }
  function diffHtml(res) {
    return '<div class="df">' + res.ops.map(function (o) {
      if (o.t === 'ok') return '<span class="ok">' + esc(o.r) + '</span>';
      if (o.t === 'om') return '<span class="om" title="छूटा">' + esc(o.r) + '</span>';
      if (o.t === 'ex') return '<span class="ex" title="अतिरिक्त">+' + esc(o.w) + '</span>';
      return '<span class="' + o.t + '" title="सही: ' + esc(o.r) + '">' + esc(o.w) + '</span> <small style="color:var(--muted)">(' + esc(o.r) + ')</small>';
    }).join(' ') + '</div><div class="muted small" style="margin-top:6px">रंग: <span style="color:#ffb340">नारंगी = spelling</span> · <span style="color:#ff6b6b">लाल = गलत शब्द</span> · <span style="color:#8a9a8f;text-decoration:line-through">कटा = छूटा</span> · <span style="color:#c58cff">बैंगनी = अतिरिक्त</span></div>';
  }
  function resTable(res) {
    return '<table class="t"><tr><th>कुल शब्द (संदर्भ)</th><td>' + res.refN + '</td></tr><tr><th>सही शब्द</th><td>' + res.c.ok + '</td></tr><tr><th>Spelling गलती</th><td>' + res.c.sp + '</td></tr><tr><th>गलत शब्द</th><td>' + res.c.wr + '</td></tr><tr><th>छूटे शब्द (omission)</th><td>' + res.c.om + '</td></tr><tr><th>अतिरिक्त शब्द</th><td>' + res.c.ex + '</td></tr><tr><th>कुल गलतियाँ</th><td><b>' + res.err + ' (' + res.errPct + '%)</b></td></tr></table>';
  }

  /* ---------- Remington GAIL (Hindi) - keymap from SIL Keyman remington_gail (MIT) ---------- */
  var RG = null, RGL = null;
  function rgLoad() { if (RG) return Promise.resolve(RG); if (RGL) return RGL; RGL = fetch('skills/remington-gail.json').then(function (r) { return r.json(); }).then(function (j) { j.ctx.sort(function (a, b) { return ((b.ctx || b.after || '').length + (b.cls ? 1 : 0)) - ((a.ctx || a.after || '').length + (a.cls ? 1 : 0)); }); RG = j; return j; }).catch(function () { RGL = null; return null; }); return RGL; }
  var VKC = { Backquote: 'BKQUOTE', Minus: 'HYPHEN', Equal: 'EQUAL', BracketLeft: 'LBRKT', BracketRight: 'RBRKT', Backslash: 'BKSLASH', Semicolon: 'COLON', Quote: 'QUOTE', Comma: 'COMMA', Period: 'PERIOD', Slash: 'SLASH' };
  function rgKeyId(code, shift, alt) { var vk = /^Key[A-Z]$/.test(code) ? code.slice(3) : /^Digit\d$/.test(code) ? code.slice(5) : VKC[code]; if (!vk) return null; return (shift ? 'S' : '') + (alt ? 'A' : '') + '|' + vk; }
  var CONS = /[\u0915-\u0939\u0958-\u095F]/;
  function rgApply(before, k, st0) {
    if (!RG) return null;
    if (st0.pendI && before.slice(-1) === '\u093F') {   /* typewriter order: ि is typed before the consonant */
      var sub = { pendI: false }, core = before.slice(0, -1), res = rgApply0(core, k, sub);
      if (res !== null && res.length >= core.length && res.slice(0, core.length) === core) { var last = res.slice(-1);
        if (last === '\u094D') return res + '\u093F';
        if (CONS.test(last) || last === '\u093C') { st0.pendI = false; return res + '\u093F'; } }
      if (res !== null && res.length < before.length && /\u094D$/.test(core)) { var l2 = res.slice(-1); if (CONS.test(l2)) { st0.pendI = false; return res + '\u093F'; } }
      st0.pendI = false;
    }
    return rgApply0(before, k, st0);
  }
  function rgApply0(before, k, st0) {
    var out = null, nb = null;
    for (var i = 0; i < RG.ctx.length && nb === null; i++) { var r = RG.ctx[i]; if (r.k !== k) continue;
      if (r.ctx !== undefined) { if (before.slice(-r.ctx.length) === r.ctx) nb = before.slice(0, -r.ctx.length) + r.out; continue; }
      var af = r.after || ''; if (af && before.slice(-af.length) !== af) continue; var ch = before.charAt(before.length - af.length - 1), ix = ch ? r.cls.indexOf(ch) : -1; if (ix < 0) continue;
      var head = before.slice(0, before.length - af.length - 1);
      nb = r.map ? head + r.map.charAt(ix) : r.keep ? before + r.out : head + r.out; }
    if (nb !== null) { st0.pendI = false; return nb; }
    out = RG.base[k]; if (out === undefined) return null;
    if (out === '\u093F') { st0.pendI = true; return before + out; }
    st0.pendI = false; return before + out;
  }
  function rgAttach(ta) {
    var st0 = { pendI: false };
    ta.addEventListener('keydown', function (e) {
      if (!ta.dataset.rg || e.ctrlKey && !e.altKey || e.metaKey) return;
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'Backspace') { st0.pendI = false; return; }
      var alt = (e.getModifierState && e.getModifierState('AltGraph')) || (e.ctrlKey && e.altKey);
      var k = rgKeyId(e.code || '', e.shiftKey, alt); if (!k) return;
      insert(k, e);
    });
    function insert(k, e) {
      var a = ta.selectionStart, b = ta.selectionEnd, v = ta.value, res = rgApply(v.slice(0, a), k, st0); if (res === null) return false;
      if (e) e.preventDefault(); ta.value = res + v.slice(b); ta.selectionStart = ta.selectionEnd = res.length; ta.dispatchEvent(new Event('input', { bubbles: true })); return true;
    }
    return { press: function (k) { if (k === 'SPACE') { st0.pendI = false; var a = ta.selectionStart; ta.value = ta.value.slice(0, a) + ' ' + ta.value.slice(ta.selectionEnd); ta.selectionStart = ta.selectionEnd = a + 1; ta.dispatchEvent(new Event('input', { bubbles: true })); return; } if (k === 'BKSP') { var a2 = ta.selectionStart; if (a2 > 0) { ta.value = ta.value.slice(0, a2 - 1) + ta.value.slice(ta.selectionEnd); ta.selectionStart = ta.selectionEnd = a2 - 1; ta.dispatchEvent(new Event('input', { bubbles: true })); } return; } insert(k, null); } };
  }
  var RGROWS = [['BKQUOTE', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'HYPHEN', 'EQUAL'], ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', 'LBRKT', 'RBRKT', 'BKSLASH'], ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'COLON', 'QUOTE'], ['Z', 'X', 'C', 'V', 'B', 'N', 'M', 'COMMA', 'PERIOD', 'SLASH']];
  var VKL = { BKQUOTE: '`', HYPHEN: '-', EQUAL: '=', LBRKT: '[', RBRKT: ']', BKSLASH: '\\', COLON: ';', QUOTE: "'", COMMA: ',', PERIOD: '.', SLASH: '/' };
  function disp(x) { if (x == null) return ''; return /^[\u093E-\u094D\u0901-\u0903\u093C]/.test(x) ? '\u25CC' + x : x; }
  function rgChart(tap) {
    return '<div class="kb rgk">' + RGROWS.map(function (r) { return '<div>' + r.map(function (vk) { var n = RG.base['|' + vk], sh = RG.base['S|' + vk]; return '<span ' + (tap ? 'data-rk="' + vk + '" ' : '') + 'style="min-width:26px;padding:3px 0;line-height:1.15;font-family:Mangal,\'Noto Sans Devanagari\',sans-serif"><small style="display:block;color:var(--muted);font-size:10px">' + esc(disp(sh)) + '</small><b style="font-size:15px">' + esc(disp(n)) + '</b><small style="display:block;color:#6c7d71;font-size:9px">' + esc(VKL[vk] || vk) + '</small></span>'; }).join('') + '</div>'; }).join('') + (tap ? '<div><span data-rk="SHIFT" style="min-width:70px">⇧ Shift</span><span data-rk="SPACE" style="min-width:150px">space</span><span data-rk="BKSP" style="min-width:60px">⌫</span></div>' : '') + '</div>';
  }

  /* ---------- TTS dictation engine ---------- */
  function voicesFor(lang) { var v = (window.speechSynthesis && speechSynthesis.getVoices()) || []; var pre = lang === 'hi' ? 'hi' : 'en'; var list = v.filter(function (x) { return (x.lang || '').toLowerCase().indexOf(pre) === 0; }); if (lang === 'en') list.sort(function (a, b) { return (/IN/i.test(b.lang) ? 1 : 0) - (/IN/i.test(a.lang) ? 1 : 0); }); return list; }
  function Dictator(text, lang, wpm, voiceName, cb) {
    var W = words(text), chunks = [], cur = [], start = 0, self = this;
    W.forEach(function (w, i) { cur.push(w); if (/[.,;:!?।]$/.test(w) || cur.length >= (lang === 'hi' ? 5 : 6) || i === W.length - 1) { chunks.push({ s: start, t: cur.join(' '), n: cur.length }); start = i + 1; cur = []; } });
    var spw = 60 / wpm; this.total = W.length * spw; this.words = W.length;
    var t0 = 0, ci = 0, speaking = -1, timer = null, rate = 1, pausedAt = 0; this.state = 'idle';
    var voice = voicesFor(lang).filter(function (v) { return v.name === voiceName; })[0] || voicesFor(lang)[0];
    function now() { return performance.now() / 1000; }
    function speak(k) {
      var u = new SpeechSynthesisUtterance(chunks[k].t); u.lang = lang === 'hi' ? 'hi-IN' : (voice ? voice.lang : 'en-IN'); if (voice) u.voice = voice; u.rate = rate;
      var due = t0 + chunks[k].s * spw;
      u.onstart = function () { speaking = k; var lag = now() - due; if (lag > 0.6 && rate < 1.8) rate = Math.min(1.8, rate * 1.12); else if (lag < 0.1 && rate > 1) rate = Math.max(1, rate * 0.97); };
      u.onend = function () { if (speaking === k) speaking = -1; };
      speechSynthesis.speak(u);
    }
    function tick() {
      var el = now() - t0;
      while (ci < chunks.length && chunks[ci].s * spw <= el) { speak(ci); ci++; }
      var spoken = Math.min(W.length, Math.floor(el / spw));
      cb.tick && cb.tick(Math.min(el, self.total), spoken);
      if (ci >= chunks.length && el >= self.total && (!speechSynthesis.speaking || el > self.total + 8)) { self.stop(); cb.end && cb.end(); }
    }
    this.play = function () {
      if (!window.speechSynthesis) { alert('इस browser में आवाज़ (Text-to-Speech) उपलब्ध नहीं है।'); return; }
      if (self.state === 'playing') return;
      if (self.state === 'paused') { t0 = now() - pausedAt; } else { t0 = now(); ci = 0; rate = 1; }
      self.state = 'playing'; clearInterval(timer); timer = setInterval(tick, 120); tick();
    };
    this.pause = function () { if (self.state !== 'playing') return; var el = now() - t0; var k = speaking >= 0 ? speaking : Math.max(0, ci - 1); speechSynthesis.cancel(); clearInterval(timer); ci = Math.min(ci, k); pausedAt = Math.min(el, chunks[ci] ? chunks[ci].s * spw : el); self.state = 'paused'; };
    this.stop = function () { clearInterval(timer); try { speechSynthesis.cancel(); } catch (e) {} self.state = 'idle'; ci = 0; };
    this.replay = function () { self.stop(); self.play(); };
  }

  /* ---------- screen helpers ---------- */
  function stop() { Object.keys(RUN).forEach(function (k) { var x = RUN[k]; try { if (x && x.stop) x.stop(); else if (x && x.pause) x.pause(); else clearInterval(x); } catch (e) {} }); RUN = {}; try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} }
  function page(title, body, noBack) {
    stop();
    var h = topbar() + '<main class="page skl">' + (noBack ? '' : '<div class="row2"><button class="iconbtn" data-sb="1">← वापस</button><div class="grow"></div><button class="iconbtn" data-sr="home">🎓 Skills</button></div>') + (title ? '<h2 class="sec" style="margin:0">' + title + '</h2>' : '') + body + '</main>';
    app.innerHTML = h; window.scrollTo(0, 0);
    app.querySelectorAll('[data-sb]').forEach(function (b) { b.onclick = function () { back(); }; });
    app.querySelectorAll('[data-sr]').forEach(function (b) { b.onclick = function () { nav(b.getAttribute('data-sr')); }; });
    app.querySelectorAll('[data-buy-steno]').forEach(function (b) { b.onclick = function () { if (typeof buyBook === 'function') buyBook(CID); }; });
  }
  /* Course + Typing Test share (ek hi message). Photo pehle se load rakhte hain taaki tap ke turant share sheet khule;
     share sheet na khule to app ke andar WhatsApp / Telegram / Copy wali sheet dikhti hai (kabhi page nahi badalta). */
  var SH_FILE = null;
  function preShare() { if (SH_FILE || window.IS_TWA || !window.File || !window.fetch) return;
    fetch('img/banner-steno-49.jpg').then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { SH_FILE = new File([b], 'BSSC-Stenographer-Agrikranti.jpg', { type: 'image/jpeg' }); }).catch(function () {}); }
  function shareData() {
    var c = course(), base = (window.APP_URL || 'https://kumarvsaditya-droid.github.io/Agrikranti/'), link = base + '?go=skills', tlink = base + '?go=typing';
    var txt = '🎓 ' + ((D && D.course && D.course.title) || c.title) + '\n👨‍🏫 Aditya Sir - Gold Medalist\n📝 Hindi + English Shorthand · 🎧 Dictation 20-100 WPM · 🏁 Mock Skill Test' + (window.IS_TWA ? '' : (c.price ? '\n💰 पूरा कोर्स सिर्फ ₹' + c.price + ' (एक बार)' : '')) + '\n👉 कोर्स खोलें: ' + link
      + '\n\n⌨️ Agrikranti Typing Test - बिल्कुल FREE\nBSSC Steno, SSC CHSL, UPSSSC JA, RRB NTPC · असली exam software जैसा test · WPM + Accuracy result\n👉 टाइपिंग टेस्ट दें: ' + tlink;
    return { title: c.title, text: txt };
  }
  function shareSheetSK(d) {
    var o = document.createElement('div'); o.className = 'overlay';
    o.innerHTML = '<div class="card" style="display:flex;flex-direction:column;gap:10px;max-width:440px;margin:auto"><div class="row" style="justify-content:space-between"><b>📲 कोर्स + Typing Test शेयर करें</b><button class="iconbtn" data-x="1">✕</button></div>'
      + '<a class="btn block" style="text-align:center;text-decoration:none;background:#1fae54;color:#fff" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(d.text) + '">WhatsApp पर भेजें</a>'
      + '<a class="btn block" style="text-align:center;text-decoration:none;background:#2aa1da;color:#fff" target="_blank" rel="noopener" href="https://t.me/share/url?url=' + encodeURIComponent((window.APP_URL || '') + '?go=skills') + '&text=' + encodeURIComponent(d.text) + '">Telegram पर भेजें</a>'
      + '<button class="btn ghost block" data-cp="1">Message कॉपी करें</button><textarea readonly style="font-size:13px;min-height:110px;background:var(--card2);color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:8px">' + esc(d.text) + '</textarea><div class="okmsg" data-m="1"></div></div>';
    document.body.appendChild(o);
    o.onclick = function (e) { if (e.target === o || (e.target.closest && e.target.closest('[data-x]'))) o.remove(); };
    o.querySelector('[data-cp]').onclick = function () { var m = o.querySelector('[data-m]'), ta = o.querySelector('textarea');
      var ok = function () { m.textContent = 'कॉपी हो गया, अब WhatsApp / Telegram पर paste करके भेजें।'; };
      try { navigator.clipboard.writeText(d.text).then(ok, function () { ta.select(); document.execCommand('copy'); ok(); }); } catch (e) { ta.select(); try { document.execCommand('copy'); } catch (x) {} ok(); } };
  }
  function shareCourse() {
    try { hit('skill-shares'); } catch (e) {}
    var d = shareData();
    if (!navigator.share) return shareSheetSK(d);
    var p;
    try {
      if (SH_FILE && navigator.canShare && navigator.canShare({ files: [SH_FILE] })) p = navigator.share({ files: [SH_FILE], title: d.title, text: d.text });
      else p = navigator.share({ title: d.title, text: d.text });
    } catch (e) { return shareSheetSK(d); }
    if (p && p.catch) p.catch(function (e) { if (!e || e.name !== 'AbortError') shareSheetSK(d); });
    preShare();
  }
  setTimeout(preShare, 1500);
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-skshare]'); if (!b) return; e.preventDefault(); e.stopPropagation(); shareCourse(); }, true);
  function nav(r, replace) { if (!replace && R && R !== r) STACK.push(R); R = r; render(); }
  function back() { if (!STACK.length) { if (R !== 'home') { R = 'home'; render(); return true; } return false; } R = STACK.pop(); render(); return true; }
  function lockCard(what) {
    if (owned()) return '';
    return '<div class="card warnb">🔒 ' + (what || 'यह भाग') + ' पूरे कोर्स में है।' + (canBuy() ? '<div class="row2" style="margin-top:8px"><button class="btn gold" data-buy-steno="1">🔓 ' + (window.pr ? pr(course()) : '₹' + course().price) + ' में पूरा कोर्स खोलें</button></div>' : (window.IS_TWA ? '' : '<div class="muted small" style="margin-top:6px">पूरा कोर्स जल्द launch होगा। तब तक free lessons और practice lab चलाएँ।</div>')) + '</div>';
  }

  /* ---------- analytics helpers ---------- */
  function bestTyping(lang) { var b = 0; st().typ.forEach(function (x) { if (x.lang === lang && x.net > b) b = x.net; }); return b; }
  function lastDict() { var d = st().dic; return d.length ? d[d.length - 1] : null; }
  function bestExam() { var b = null; st().exm.forEach(function (x) { if (!b || (x.shAcc || 0) > (b.shAcc || 0)) b = x; }); return b; }
  function levelSpeed(lang) { var s = 20; st().dic.forEach(function (x) { if ((!lang || x.lang === lang) && x.errPct <= 10 && x.wpm >= s) s = Math.min(100, x.wpm + 10); }); return s; }
  function streak() { var d = st().days, n = 0, t = new Date(todayIST() + 'T00:00:00'); for (var i = 0; i < 400; i++) { var k = new Date(t.getTime() - i * 864e5).toISOString().slice(0, 10); if (d[k]) n++; else if (i > 0) break; } return n; }
  function dayNo() { return Math.floor(new Date(todayIST() + 'T00:00:00').getTime() / 864e5); }
  function spark(vals, max) { if (vals.length < 2) return '<div class="muted small">ग्राफ़ के लिए कम से कम 2 अभ्यास करें।</div>'; var w = 300, h = 80, mx = max || Math.max.apply(null, vals) || 1; var pts = vals.map(function (v, i) { return (i * (w / (vals.length - 1))).toFixed(1) + ',' + (h - (v / mx) * (h - 8) - 4).toFixed(1); }).join(' ');
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;height:90px" role="img" aria-label="trend"><polyline points="' + pts + '" fill="none" stroke="#3fcf5e" stroke-width="2.5"/>' + vals.map(function (v, i) { return '<circle cx="' + (i * (w / (vals.length - 1))).toFixed(1) + '" cy="' + (h - (v / mx) * (h - 8) - 4).toFixed(1) + '" r="3" fill="#f2b705"/>'; }).join('') + '</svg>'; }
  function homework() {
    var s = st(), lang = get('skl_lang', 'hi'), today = todayIST();
    var nextL = lessons(lang).filter(function (l) { return usable(l) && !s.done[l.id]; })[0] || lessons().filter(function (l) { return usable(l) && !s.done[l.id]; })[0];
    var tp = passages(lang, 'type').filter(usable); var tch = tp.length ? tp[dayNo() % tp.length] : null;
    var dl = levelSpeed(lang);
    var doneL = Object.keys(s.done).some(function (k) { return (s.done[k] || '').slice(0, 10) === today; });
    var doneT = s.typ.some(function (x) { return x.d === today; }), doneD = s.dic.some(function (x) { return x.d === today; });
    return { lang: lang, items: [
      { ok: doneL, txt: nextL ? '📘 पाठ पढ़ें: ' + nextL.title : '📘 सभी उपलब्ध पाठ पूरे', go: nextL ? 'lesson:' + nextL.id : '' },
      { ok: doneT, txt: '⌨️ आज का टाइपिंग चैलेंज' + (tch ? ': ' + tch.title : ''), go: tch ? 'type:' + tch.lang + ':' + tch.id : '' },
      { ok: doneD, txt: '🎧 डिक्टेशन ' + dl + ' WPM + ट्रांसक्रिप्शन', go: 'dict:' + lang + '::' + dl }] };
  }

  /* ---------- screens ---------- */
  function home() {
    var s = st(), all = lessons(), avail = all.filter(usable), done = avail.filter(function (l) { return s.done[l.id]; }).length;
    var pct = all.length ? Math.round(done / all.length * 100) : 0, c = course();
    var ring = '<svg viewBox="0 0 120 120" width="96" height="96"><circle cx="60" cy="60" r="50" stroke="#2b3b30" stroke-width="12" fill="none"/><circle cx="60" cy="60" r="50" stroke="#3fcf5e" stroke-width="12" fill="none" stroke-dasharray="' + (314 * pct / 100).toFixed(1) + ' 314" transform="rotate(-90 60 60)" stroke-linecap="round"/><text x="60" y="68" text-anchor="middle" fill="#f2b705" font-size="26" font-family="Teko,sans-serif">' + pct + '%</text></svg>';
    var hw = homework(), ld = lastDict(), be = bestExam();
    var btn = owned() ? '<span class="pill g">✅ आप इस कोर्स में enrolled हैं</span>' : canBuy() ? ((window.offLine && offLine(c)) || '') + '<button class="btn gold" data-buy-steno="1">🔓 ' + (window.pr ? pr(c) : '₹' + c.price) + ' में पूरा कोर्स खोलें</button><div class="muted small">एक बार payment · UPI / Card · payment server पर verify होते ही कोर्स खुलेगा</div>' : (window.IS_TWA ? '' : '<span class="pill w">🚀 पूरा कोर्स जल्द launch · ₹' + c.price + '</span><div class="muted small">तब तक free lessons, typing lab और dictation studio खुले हैं।</div>');
    var M = [['📝', 'Hindi Shorthand', 'हिंदी आशुलिपि पाठ', 'lessons:hi'], ['✒️', 'English Shorthand', 'Pitman lessons', 'lessons:en'], ['⌨️', 'Hindi Typing', 'Mangal · Remington Gail', 'type:hi'], ['🔤', 'English Typing', '30 WPM target', 'type:en'], ['📚', 'Shorthand Theory', 'नियम, स्तर, परीक्षा पैटर्न', 'theory'], ['🎧', 'Dictation Practice', '20 से 100 WPM', 'dict:hi'], ['✍️', 'Transcription Practice', 'मिलान + गलती विश्लेषण', 'trans'], ['🚀', 'Speed Building', 'WPM ladder', 'speed'], ['🧪', 'Mock Skill Tests', 'Shorthand + Typing', 'mock'], ['🏁', 'Final Exam Practice', 'BSSC पूरा सिमुलेशन', 'exam'], ['🖥️', 'Typing Test (Exam Software)', 'BSSC, SSC, UPSSSC, RRB · FREE', 'tx'], ['📄', 'Notes PDF', 'BSSC Steno Complete Notes', 'notes']];
    var hist = s.typ.map(function (x) { return { t: x.t, s: '⌨️ ' + langName(x.lang) + ' typing · ' + x.net + ' WPM · ' + x.errPct + '% गलती' }; })
      .concat(s.dic.map(function (x) { return { t: x.t, s: '🎧 ' + langName(x.lang) + ' ' + x.wpm + ' WPM · ' + x.errPct + '% गलती' }; }))
      .concat(s.exm.map(function (x) { return { t: x.t, s: '🏁 Mock exam (' + langName(x.lang) + ') · Shorthand ' + x.shErr + '% · Typing ' + (x.tyNet != null ? x.tyNet + ' WPM' : '-') }; }))
      .sort(function (a, b) { return b.t - a.t; }).slice(0, 5);
    var body = '<div class="skh"><span class="badge">🎓 SKILLS · ' + esc((D.course && D.course.brand) || 'Agrikranti1928') + '</span><h1>' + esc((D.course && D.course.title) || c.title) + '</h1><div class="muted small">' + esc((D.course && D.course.sub) || '') + '</div><div class="small" style="margin:6px 0 10px">👨‍🏫 ' + esc((D.course && D.course.instructor) || 'Aditya Sir - Gold Medalist') + '</div>' + btn + '<div class="row2" style="margin-top:10px"><button class="btn" data-skshare="1" style="background:#25d366;color:#06240f;font-weight:800;border-color:#25d366">📲 कोर्स + Typing Test शेयर करें</button></div></div>'
      + '<div class="card" style="display:flex;gap:14px;align-items:center">' + ring + '<div class="grow"><b>कोर्स प्रगति</b><div class="muted small">' + done + ' पाठ पूरे · ' + (all.length - done) + ' बाकी · 🔥 ' + streak() + ' दिन लगातार</div><div class="row2" style="margin-top:8px"><button class="iconbtn" data-sr="stats">📊 पूरा विश्लेषण</button></div></div></div>'
      + '<div class="tiles"><div class="tile"><b>' + (bestTyping('hi') || '-') + '</b><span>Best हिंदी WPM</span></div><div class="tile"><b>' + (bestTyping('en') || '-') + '</b><span>Best English WPM</span></div><div class="tile"><b>' + (ld ? ld.acc + '%' : '-') + '</b><span>आखिरी डिक्टेशन शुद्धता</span></div></div>'
      + '<button class="card" data-sr="tx" style="display:flex;gap:12px;align-items:center;width:100%;text-align:left;cursor:pointer;color:var(--ink);background:linear-gradient(135deg,#123d22,#2a2608);border-color:var(--gold-d)"><span style="font-size:34px">⌨️</span><span class="grow"><b style="color:var(--gold);font-size:17px">Agrikranti Typing Test · FREE</b><span class="muted small" style="display:block">BSSC Stenographer, SSC CHSL, UPSSSC JA, RRB NTPC - असली exam software जैसा test, Training mode + virtual keyboard</span></span><span style="font-size:22px">›</span></button>'
      + zeroCard(s)
      + notesCard()
      + '<div class="card"><div class="row2"><b class="grow">📅 आज का होमवर्क</b><select id="hwl"><option value="hi"' + (hw.lang === 'hi' ? ' selected' : '') + '>हिंदी</option><option value="en"' + (hw.lang === 'en' ? ' selected' : '') + '>English</option></select></div>' + hw.items.map(function (x) { return '<button class="li" style="margin-top:8px" ' + (x.go ? 'data-sr="' + esc(x.go) + '"' : '') + '><span>' + (x.ok ? '✅' : '⬜') + '</span><span class="grow">' + esc(x.txt) + '</span></button>'; }).join('') + '</div>'
      + '<h2 class="sec" style="margin:4px 0 0">Course <span>Modules</span></h2><div class="mods">' + M.map(function (m, i) { return '<button class="mod" data-sr="' + m[3] + '"><i>' + m[0] + '</i><div><b>' + (i + 1) + '. ' + m[1] + '</b><small>' + m[2] + '</small></div></button>'; }).join('') + '</div>'
      + '<h2 class="sec" style="margin:4px 0 0">10 Learning <span>Levels</span></h2><div class="card">' + (D.levels || []).map(function (lv) { var ls = all.filter(function (l) { return l.level === lv.n; }), dn = ls.filter(function (l) { return s.done[l.id]; }).length; return '<div style="margin:6px 0"><div class="row2"><b class="grow">Level ' + lv.n + ' - ' + esc(lv.name) + '</b><span class="muted small">' + dn + '/' + ls.length + '</span></div><div class="bar"><i style="width:' + (ls.length ? dn / ls.length * 100 : 0) + '%"></i></div></div>'; }).join('') + '</div>'
      + '<div class="card"><b>🕘 Practice history</b>' + (hist.length ? hist.map(function (x) { return '<div class="small" style="margin-top:6px">' + esc(x.s) + ' <span class="muted">· ' + new Date(x.t).toLocaleDateString('en-IN') + '</span></div>'; }).join('') : '<div class="muted small">अभी कोई अभ्यास नहीं। ऊपर से कोई module शुरू करें।</div>') + (be ? '<div class="small" style="margin-top:8px">🏁 Best mock: shorthand शुद्धता ' + be.shAcc + '%</div>' : '') + '</div>';
    page('', body, true);
    app.querySelectorAll('[data-notes]').forEach(function (b) { b.onclick = function () { if (typeof openReader === 'function') openReader(b.getAttribute('data-notes')); }; });
    var hl = document.getElementById('hwl'); if (hl) hl.onchange = function () { set('skl_lang', hl.value); render(); };
  }

  function zeroCard(s) {
    var steps = [['📖', 'Roadmap पढ़ें (पहले यह)', 'lesson:HI-00', 'HI-00'], ['🧠', 'Shorthand क्या है', 'lesson:HI-01', 'HI-01'], ['⌨️', 'Typing basics: home row', 'lesson:EN-T1', 'EN-T1'], ['🔤', 'Home row drill टाइप करें', 'type:en:EP00', ''], ['✒️', 'Pitman: Strokes I', 'lesson:EN-03', 'EN-03'], ['🎧', 'पहली dictation 20 WPM', 'dict:hi:HP01:20', '']];
    var n = steps.filter(function (x) { return x[3] && s.done[x[3]]; }).length;
    if (n >= 4) return '';
    return '<div class="card" style="border-color:var(--gold-d)"><b>🧭 बिल्कुल Zero से शुरू करें</b><div class="muted small">कभी shorthand या typing नहीं सीखी? इसी क्रम में चलें:</div>' + steps.map(function (x, i) { return '<button class="li" style="margin-top:6px" data-sr="' + x[2] + '"><span class="n" style="min-width:26px">' + (i + 1) + '</span><span class="grow">' + x[0] + ' ' + esc(x[1]) + '</span><span>' + (x[3] && s.done[x[3]] ? '✅' : '›') + '</span></button>'; }).join('') + '</div>';
  }
  function notesCard() {
    var bs = (window.EBOOKS || []).filter(function (e) { return e.keyOf === CID && e.enc; });
    if (!bs.length) return '';
    return '<div class="card"><b>📄 Notes PDF (कोर्स के साथ FREE)</b>' + bs.map(function (b) { return '<div class="row2" style="margin-top:8px"><span style="font-size:26px">📘</span><div class="grow"><b>' + esc(b.title) + '</b><div class="muted small">' + (b.pages ? b.pages + ' पेज' : '') + '</div></div>' + (owned() ? '<button class="btn" data-notes="' + esc(b.id) + '">📖 पढ़ें</button>' : '<span class="pill w">🔒 कोर्स के साथ</span>') + '</div>'; }).join('') + '</div>';
  }
  function notesPage() {
    var bs = (window.EBOOKS || []).filter(function (e) { return e.keyOf === CID && e.enc; });
    var body = '<div class="card"><b>📄 BSSC Stenographer Notes</b><div class="muted small">Aditya Sir (Gold Medalist) के बनाए notes। BSSC Steno कोर्स खरीदने वालों के लिए FREE, app में ही पढ़ें।</div></div>'
      + (bs.length ? bs.map(function (b) { return '<div class="card" style="display:flex;gap:12px;align-items:center"><span style="font-size:40px">📘</span><div class="grow"><b>' + esc(String(b.title).replace(/^"|"$/g, '')) + '</b><div class="muted small">' + (b.pages ? b.pages + ' पेज · ' : '') + esc(b.sub || '') + '</div></div>' + (owned() ? '<button class="btn" data-notes="' + esc(b.id) + '">📖 पढ़ें</button>' : '<span class="pill w">🔒 कोर्स के साथ</span>') + '</div>'; }).join('') : '<div class="card muted">Notes जल्द जोड़े जाएँगे।</div>')
      + lockCard('Notes PDF');
    page('📄 Notes <span>PDF</span>', body);
    app.querySelectorAll('[data-notes]').forEach(function (b) { b.onclick = function () { if (typeof openReader === 'function') openReader(b.getAttribute('data-notes')); }; });
  }
  function theory() {
    var e = ex(), sy = D.systems || {};
    var body = '<div class="card"><b>📌 परीक्षा के नियम (BSSC Stenographer स्किल टेस्ट)</b>' + (e.status === 'official' ? ' <span class="pill g">आधिकारिक विज्ञापन से</span>' : '') + '<div class="warnb" style="margin:8px 0">' + esc(e.note || '') + '</div><table class="t">'
      + '<tr><th>आशुलिपि गति</th><td>' + e.shWpm + ' WPM (हिंदी / English)</td></tr><tr><th>डिक्टेशन</th><td>' + e.dictWords + ' शब्द, ' + e.dictMin + ' मिनट</td></tr><tr><th>प्रारंभ में अतिरिक्त समय</th><td>' + e.noteCheckMin + ' मिनट</td></tr><tr><th>सुधार समय</th><td>' + e.correctMin + ' मिनट</td></tr><tr><th>ट्रांसक्रिप्शन</th><td>' + e.transMin + ' मिनट</td></tr><tr><th>टाइपिंग (हिंदी / English)</th><td>' + e.typeWords + ' शब्द, ' + e.typeMin + ' मिनट (' + e.typeWpm + ' WPM)' + (e.hiFont ? '<br>हिंदी: ' + esc(e.hiFont) : '') + (e.enFont ? '<br>English: ' + esc(e.enFont) : '') + '</td></tr><tr><th>अधिकतम गलती: आशुलिपि</th><td>' + e.shErrMax + '%</td></tr><tr><th>अधिकतम गलती: टाइपिंग</th><td>' + e.typeErrMax + '%</td></tr></table></div>'
      + '<div class="card"><b>💡 अभ्यास सुझाव (आधिकारिक नियम नहीं)</b><ul class="small">' + (D.practice || []).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></div>'
      + '<div class="card"><b>✒️ इस कोर्स की शॉर्टहैंड प्रणालियाँ</b>' + ['hi', 'en'].map(function (l) { var x = sy[l] || {}; return '<div style="margin-top:8px"><b>' + langName(l) + ':</b> ' + esc(x.name || '') + (x.edition ? ' <span class="muted">(' + esc(x.edition) + ')</span>' : '') + '<div class="muted small">' + esc(x.label || '') + '</div></div>'; }).join('') + '</div>'
      + '<div class="card"><b>📏 WPM और गलती की गणना (इस ऐप में)</b><ul class="small"><li>WPM = शब्द ÷ मिनट (शब्द = स्पेस से अलग किया गया हर शब्द)।</li><li>Net WPM = केवल सही शब्द ÷ मिनट।</li><li>गलती = spelling + गलत शब्द + छूटे + अतिरिक्त शब्द। गलती % = गलती ÷ संदर्भ शब्द × 100।</li><li>विराम चिह्न डिफ़ॉल्ट रूप से नहीं गिने जाते (सेटिंग से चालू करें)। आयोग की आधिकारिक गणना (full / half mistake) अधिसूचना से देखें।</li></ul></div>'
      + '<div class="card"><b>🧭 10 स्तर</b>' + (D.levels || []).map(function (l) { return '<div class="small" style="margin-top:4px">Level ' + l.n + ': ' + esc(l.name) + ' · ' + esc(l.hi) + '</div>'; }).join('') + '</div>';
    page('📚 Shorthand <span>Theory</span>', body);
  }

  function lessonList(lang) {
    var s = st(), ls = lessons(lang), sy = (D.systems || {})[lang] || {};
    var body = '<div class="card"><b>' + esc(sy.name || '') + '</b>' + (sy.edition ? '<div class="small">' + esc(sy.edition) + '</div>' : '') + '<div class="muted small">' + esc(sy.label || '') + '</div></div>' + lockCard('बाकी पाठ');
    (D.levels || []).forEach(function (lv) {
      var x = ls.filter(function (l) { return l.level === lv.n; }); if (!x.length) return;
      body += '<div class="lv">Level ' + lv.n + ' · ' + esc(lang === 'hi' ? lv.hi : lv.name) + '</div>';
      x.forEach(function (l) { var ok = usable(l); var chip = l.status === 'needs-source' ? '<span class="pill w">पुस्तक से जुड़ना बाकी</span>' : l.status === 'needs-chart' ? '<span class="pill w">चार्ट जुड़ना बाकी</span>' : l.status === 'verified' ? '<span class="pill g">verified</span>' : '';
        body += '<button class="li" data-sr="lesson:' + esc(l.id) + '" style="margin-bottom:6px"><span class="n">' + esc(l.id.split('-')[1]) + '</span><span class="grow">' + esc(l.title) + '<br>' + chip + (l.free ? ' <span class="pill g">FREE</span>' : '') + '</span><span>' + (s.done[l.id] ? '✅' : ok ? '📘' : '🔒') + '</span></button>'; });
    });
    page((lang === 'hi' ? '📝 Hindi <span>Shorthand</span>' : '✒️ English <span>Shorthand (Pitman)</span>'), body);
  }

  function lesson(id) {
    var l = lessonById(id); if (!l) { nav('home', true); return; }
    var ls = lessons(l.lang), ix = ls.indexOf(l), prev = ls[ix - 1], next = ls[ix + 1], s = st();
    if (!usable(l)) { page(esc(l.title), lockCard('यह पाठ') + navBtns(prev, next)); return; }
    var body = '<div class="row2"><span class="pill">Level ' + l.level + '</span><span class="pill">' + (l.lang === 'hi' ? 'हिंदी' : 'Pitman') + '</span>' + (l.status === 'verified' ? '<span class="pill g">स्रोत से verified</span>' : '<span class="pill w">' + (l.status === 'needs-source' ? 'पुस्तक से जुड़ना बाकी' : l.status === 'needs-chart' ? 'चार्ट जुड़ना बाकी' : 'Draft - पुस्तक से मिलाएँ') + '</span>') + '</div>'
      + (l.note ? '<div class="warnb">' + esc(l.note) + '</div>' : '')
      + '<div class="card tx"><b>📖 Theory</b>' + fmt(l.theory) + '</div>'
      + (l.hinglish ? '<div class="hg tx"><b>🗣️ आसान Hinglish</b>' + fmt(l.hinglish) + '</div>' : '')
      + '<div class="card chart"><b>🖼️ प्रामाणिक Symbol Chart</b>' + ((l.charts || []).length ? l.charts.map(function (c, i) { return /\.pdf$/i.test(c.src) ? '<p><a href="' + esc(c.src) + '" target="_blank" rel="noopener">📄 ' + esc(c.cap || 'PDF चार्ट') + '</a></p>' : '<figure style="margin:8px 0"><img src="' + esc(c.src) + '" alt="' + esc(c.cap || 'chart') + '" data-zoom="' + i + '" loading="lazy"><figcaption class="muted small">' + esc(c.cap || '') + (c.source ? ' · स्रोत: ' + esc(c.source) : '') + ' · tap = zoom</figcaption></figure>'; }).join('') : '<div class="muted small">अभी इस पाठ में चार्ट नहीं जुड़ा है। चार्ट केवल चुनी हुई पुस्तक से admin panel द्वारा जोड़ा जाएगा, अनुमान से कोई चिह्न नहीं बनाया गया।</div>') + '</div>'
      + ((l.anim || []).length ? '<div class="card"><b>✏️ Stroke-writing demo</b><div class="muted small">लाल रेखा जिस सिरे से शुरू होती है, वहीं से कलम चलाएँ।</div><div class="row2">' + l.anim.map(function (a) { return '<figure style="margin:0;text-align:center"><svg class="anim" viewBox="0 0 ' + (a.w || 120) + ' ' + (a.h || 120) + '" width="110" height="110" style="background:#fff;border-radius:10px">' + (a.img ? '<image href="' + esc(a.img) + '" x="0" y="0" width="' + (a.w || 120) + '" height="' + (a.h || 120) + '" opacity="0.28"/>' : '') + '<path d="' + esc(a.d) + '" style="stroke:#c0392b;stroke-width:' + (a.sw || 3) + '"/></svg><figcaption class="small">' + esc(a.cap || '') + '</figcaption></figure>'; }).join('') + '</div><button class="iconbtn" id="replayAnim" style="margin-top:6px">↻ दोबारा दिखाएँ</button></div>' : '')
      + ((l.examples || []).length ? '<div class="card"><b>🔎 Examples</b><table class="t" style="margin-top:6px">' + l.examples.map(function (e) { return '<tr><td><b>' + esc(e.w) + '</b>' + (e.img ? '<br><img src="' + esc(e.img) + '" style="max-width:140px;background:#fff;border-radius:6px">' : '') + '</td><td>' + esc(e.note || '') + '</td></tr>'; }).join('') + '</table></div>' : '')
      + ((l.exercise || []).length ? '<div class="card"><b>📝 Practice exercise</b>' + l.exercise.map(function (e, i) { return '<div style="margin-top:8px"><div>' + (i + 1) + '. ' + esc(e.q) + '</div><button class="iconbtn" data-ans="' + i + '" style="margin-top:4px">उत्तर कुंजी देखें</button><div class="okmsg" id="ans' + i + '" hidden>✅ ' + esc(e.a) + '</div></div>'; }).join('') + '<div class="muted small" style="margin-top:8px">पहले कॉपी में खुद लिखें, फिर उत्तर देखें।</div></div>' : '')
      + ((l.quiz || []).length ? '<div class="card"><b>🧠 Revision test</b>' + (s.quiz[l.id] ? '<div class="muted small">पिछला स्कोर: ' + s.quiz[l.id].s + '/' + s.quiz[l.id].n + '</div>' : '') + '<div id="qz"></div><button class="btn" id="qsub" style="margin-top:8px">जमा करें</button><div id="qres"></div></div>' : '')
      + '<div class="muted small">📚 स्रोत: ' + esc(l.source || '-') + '</div>'
      + '<button class="btn ' + (s.done[l.id] ? 'ghost' : 'gold') + ' block" id="mdone">' + (s.done[l.id] ? '✅ पूरा हो चुका (हटाने के लिए दबाएँ)' : '✔️ यह पाठ पूरा हुआ') + '</button>' + navBtns(prev, next);
    page(esc(l.title), body);
    app.querySelectorAll('[data-ans]').forEach(function (b) { b.onclick = function () { document.getElementById('ans' + b.getAttribute('data-ans')).hidden = false; b.remove(); }; });
    app.querySelectorAll('[data-zoom]').forEach(function (im) { im.onclick = function () { zoom(im.src); }; });
    var ra = document.getElementById('replayAnim'); if (ra) ra.onclick = function () { app.querySelectorAll('svg.anim path').forEach(function (p) { p.style.animation = 'none'; void p.getBBox(); p.style.animation = ''; }); };
    if ((l.quiz || []).length) {
      document.getElementById('qz').innerHTML = l.quiz.map(function (q, i) { return '<div style="margin-top:10px"><div>' + (i + 1) + '. ' + esc(q.q) + '</div>' + q.o.map(function (o, j) { return '<label style="display:block;margin:3px 0"><input type="radio" name="q' + i + '" value="' + j + '"> ' + esc(o) + '</label>'; }).join('') + '</div>'; }).join('');
      document.getElementById('qsub').onclick = function () { var sc = 0; l.quiz.forEach(function (q, i) { var c = app.querySelector('input[name=q' + i + ']:checked'); var lab = app.querySelectorAll('input[name=q' + i + ']'); lab.forEach(function (x) { x.parentNode.style.color = +x.value === q.a ? 'var(--ok)' : (x.checked ? 'var(--bad)' : ''); }); if (c && +c.value === q.a) sc++; });
        var s2 = st(); s2.quiz[l.id] = { s: sc, n: l.quiz.length, t: Date.now() }; save(s2); document.getElementById('qres').innerHTML = '<div class="okmsg">स्कोर: ' + sc + '/' + l.quiz.length + (sc === l.quiz.length ? ' 🎉' : ' - हरे विकल्प सही उत्तर हैं') + '</div>'; };
    }
    document.getElementById('mdone').onclick = function () { var s2 = st(); if (s2.done[l.id]) delete s2.done[l.id]; else s2.done[l.id] = new Date(Date.now() + 330 * 60000).toISOString(); save(s2); hit && hit('skill-lesson-done'); render(); };
  }
  function navBtns(p, n) { return '<div class="row2">' + (p ? '<button class="iconbtn" data-sr="lesson:' + esc(p.id) + '">← ' + esc(p.title.slice(0, 26)) + '</button>' : '') + '<div class="grow"></div>' + (n ? '<button class="iconbtn" data-sr="lesson:' + esc(n.id) + '">' + esc(n.title.slice(0, 26)) + ' →</button>' : '') + '</div>'; }
  function zoom(src) {
    var z = 1, o = document.createElement('div'); o.className = 'overlay skl skl-zoom'; o.style.cssText = 'position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.94);display:flex;flex-direction:column';
    o.innerHTML = '<div class="row2" style="padding:10px"><button class="iconbtn" data-z="-">−</button><button class="iconbtn" data-z="+">+</button><span class="muted small grow">Zoom</span><button class="iconbtn" data-z="x">✕</button></div><div class="zc"><img src="' + esc(src) + '" style="width:100%"></div>';
    document.body.appendChild(o); var im = o.querySelector('img');
    o.querySelectorAll('[data-z]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-z'); if (k === 'x') { o.remove(); return; } z = Math.max(1, Math.min(5, z + (k === '+' ? 0.5 : -0.5))); im.style.width = (100 * z) + '%'; }; });
  }

  function passageOptions(lang, use, sel) {
    return passages(lang, use).map(function (p) { var ok = usable(p); return '<option value="' + esc(p.id) + '"' + (p.id === sel ? ' selected' : '') + (ok ? '' : ' disabled') + '>' + (ok ? '' : '🔒 ') + esc(p.title) + ' (' + p.words + ' शब्द)</option>'; }).join('');
  }

  /* ----- Typing lab ----- */
  var KB = [['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'], ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';'], ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/']];
  function typing(lang, pid, mode) {
    var ps = passages(lang, 'type').filter(usable), tch = ps.length ? ps[dayNo() % ps.length] : null;
    var p = passById(pid) || tch; var e = ex();
    var body = '<div class="row2"><button class="iconbtn" data-sr="type:hi"' + (lang === 'hi' ? ' style="border-color:var(--gold)"' : '') + '>हिंदी</button><button class="iconbtn" data-sr="type:en"' + (lang === 'en' ? ' style="border-color:var(--gold)"' : '') + '>English</button></div>'
      + (lang === 'hi' ? '<div class="warnb small">⌨️ BSSC विज्ञापन 07/25 के अनुसार हिंदी टंकण <b>Mangal फ़ॉन्ट</b>, <b>Remington Gail</b> layout पर होगा। इस lab में Remington GAIL अंदर ही बना है: computer keyboard से सीधे टाइप करें (अपना Hindi keyboard बंद रखें), मोबाइल पर नीचे वाला on-screen Remington keyboard चलाएँ। ि (छोटी इ) typewriter की तरह व्यंजन से पहले दबाएँ (f फिर d = कि)।</div><div class="card"><label><input type="checkbox" id="trg" checked> App का Remington GAIL चालू</label> <label style="margin-left:10px"><input type="checkbox" id="tosk"> 📱 On-screen keyboard</label><details style="margin-top:6px"><summary class="small">⌨️ Remington GAIL keyboard chart देखें</summary><div id="rgchart" class="small muted">लोड हो रहा है...</div><div class="muted small">ऊपर = Shift के साथ, बीच = सामान्य, नीचे = English key। Keymap स्रोत: SIL Keyman remington_gail (MIT License)।</div></details></div>' : '')
      + '<div class="card"><label>Passage</label><select id="tp" style="width:100%">' + passageOptions(lang, 'type', p && p.id) + '</select>' + (tch ? '<div class="muted small" style="margin-top:4px">⭐ आज का चैलेंज: ' + esc(tch.title) + '</div>' : '')
      + '<div class="row2" style="margin-top:8px"><label class="grow">समय <select id="tm"><option value="5">5 मिनट</option><option value="10" selected>10 मिनट</option><option value="c">Custom</option></select></label><input id="tmc" type="number" min="1" max="30" value="3" style="width:70px" hidden></div>'
      + '<div class="row2" style="margin-top:8px"><label><input type="checkbox" id="tex"' + (mode === 'exam' ? ' checked' : '') + '> परीक्षा मोड (' + e.typeMin + ' मिनट, passage छिपा नहीं, सीमा ' + e.typeErrMax + '%)</label></div>'
      + '<div class="row2"><label><input type="checkbox" id="tpu"> विराम चिह्न भी गिनें</label></div>'
      + '<button class="btn gold block" id="tgo" style="margin-top:10px">▶ टाइपिंग शुरू करें</button></div>' + lockCard('बाकी passages')
      + typingHistory(lang);
    page(lang === 'hi' ? '⌨️ Hindi <span>Typing Lab</span>' : '🔤 English <span>Typing Lab</span>', body);
    var tm = document.getElementById('tm'), tmc = document.getElementById('tmc');
    tm.onchange = function () { tmc.hidden = tm.value !== 'c'; };
    document.getElementById('tex').onchange = function () { if (this.checked) tm.value = String(e.typeMin || 10); };
    if (lang === 'hi') { var trg0 = get('skl_rg', true), osk0 = get('skl_osk', false); document.getElementById('trg').checked = trg0; document.getElementById('tosk').checked = osk0; document.getElementById('trg').onchange = function () { set('skl_rg', this.checked); }; document.getElementById('tosk').onchange = function () { set('skl_osk', this.checked); if (this.checked) { document.getElementById('trg').checked = true; set('skl_rg', true); } };
      rgLoad().then(function (j) { var c = document.getElementById('rgchart'); if (c) c.innerHTML = j ? rgChart(false) : 'Keymap लोड नहीं हुआ।'; }); }
    document.getElementById('tgo').onclick = function () { var pp = passById(document.getElementById('tp').value); if (!pp || !usable(pp)) return; var min = tm.value === 'c' ? Math.max(1, +tmc.value || 3) : +tm.value; runTyping(lang, pp, min, document.getElementById('tex').checked, document.getElementById('tpu').checked); };
  }
  function typingHistory(lang) {
    var h = st().typ.filter(function (x) { return x.lang === lang; }); if (!h.length) return '';
    return '<div class="card"><b>📈 Typing progress (Net WPM)</b>' + spark(h.slice(-20).map(function (x) { return x.net; })) + '<table class="t">' + '<tr><th>तारीख</th><th>Net</th><th>Gross</th><th>गलती</th></tr>' + h.slice(-8).reverse().map(function (x) { return '<tr><td>' + new Date(x.t).toLocaleDateString('en-IN') + '</td><td>' + x.net + '</td><td>' + x.gross + '</td><td>' + x.errPct + '%</td></tr>'; }).join('') + '</table></div>';
  }
  function runTyping(lang, p, min, examMode, punct, onDone) {
    var W = words(p.text), total = min * 60, t0 = 0, left = total, done = false;
    var body = '<div class="live"><div class="tile"><b id="lt">' + mmss(total) + '</b><span>समय</span></div><div class="tile"><b id="lw">0</b><span>WPM</span></div><div class="tile"><b id="la">-</b><span>शुद्धता</span></div></div>'
      + '<div class="ref ' + lang + '" id="ref">' + W.map(function (w, i) { return '<span data-i="' + i + '">' + esc(w) + '</span>'; }).join(' ') + '</div>'
      + '<textarea class="ty ' + lang + '" id="ta" lang="' + (lang === 'hi' ? 'hi' : 'en') + '" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" placeholder="' + (lang === 'hi' ? 'यहाँ टाइप करना शुरू करें, समय पहली की दबाते ही चलेगा...' : 'Start typing here. The timer starts with your first key...') + '"></textarea>'
      + (lang === 'hi' ? '<div id="osk"></div>' : '') + (lang === 'en' ? '<div class="kb" id="kb">' + KB.map(function (r) { return '<div>' + r.map(function (k) { return '<span data-k="' + esc(k) + '">' + esc(k) + '</span>'; }).join('') + '</div>'; }).join('') + '<div><span data-k=" " style="min-width:200px">space</span><span data-k="⌫">⌫</span></div></div>' : '')
      + '<div class="row2"><button class="btn" id="tfin">✔ समाप्त करें और परिणाम देखें</button></div><div class="muted small">' + esc(p.title) + ' · ' + W.length + ' शब्द · ' + min + ' मिनट' + (examMode ? ' · परीक्षा मोड' : '') + '</div>';
    page('⌨️ ' + langName(lang) + ' Typing', body);
    var ta = document.getElementById('ta'), lt = document.getElementById('lt'), lw = document.getElementById('lw'), la = document.getElementById('la'), ref = document.getElementById('ref'), last = -1;
    ta.focus();
    function el() { return t0 ? Math.min(total, (Date.now() - t0) / 1000) : 0; }
    function upd() {
      var e = el(); left = total - e; lt.textContent = mmss(left);
      var tw = words(ta.value).length, mins = Math.max(e / 60, 1 / 60); lw.textContent = t0 ? Math.round(tw / mins) : 0;
      var r = compare(p.text, ta.value, lang, { partial: true, punct: punct }); la.textContent = r.refN ? Math.round(r.acc) + '%' : '-';
      var cur = Math.min(W.length - 1, r.refN); if (cur !== last) { var a = ref.querySelector('.cw'); if (a) a.classList.remove('cw'); var b = ref.querySelector('[data-i="' + cur + '"]'); if (b) { b.classList.add('cw'); ref.scrollTop = Math.max(0, b.offsetTop - ref.offsetTop - 40); } last = cur; }
      if (t0 && left <= 0) finish();
    }
    function kbHi() { var kb = document.getElementById('kb'); if (!kb) return; var v = ta.value, k = p.text.indexOf(v) === 0 ? (p.text.charAt(v.length) || '').toLowerCase() : '⌫'; kb.querySelectorAll('span').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-k') === k); }); }
    ta.addEventListener('input', function () { if (!t0) { t0 = Date.now(); RUN.tt = setInterval(upd, 1000); } kbHi(); });
    if (lang === 'hi' && get('skl_rg', true)) { ta.dataset.rg = '1'; var rgc = rgAttach(ta), shf = false;
      rgLoad().then(function (j) { if (!j || !get('skl_osk', false)) return; var o = document.getElementById('osk'); if (!o) return; ta.setAttribute('inputmode', 'none'); o.innerHTML = rgChart(true);
        o.addEventListener('click', function (ev) { var b = ev.target.closest('[data-rk]'); if (!b) return; ev.preventDefault(); var k = b.getAttribute('data-rk'); if (k === 'SHIFT') { shf = !shf; b.style.background = shf ? 'var(--gold)' : ''; return; } if (k === 'SPACE' || k === 'BKSP') rgc.press(k); else { rgc.press((shf ? 'S' : '') + '|' + k); if (shf) { shf = false; var sb = o.querySelector('[data-rk=SHIFT]'); if (sb) sb.style.background = ''; } } ta.focus(); }); }); }
    kbHi();
    function finish() {
      if (done) return; done = true; clearInterval(RUN.tt);
      var e = Math.max(el(), 1), mins = e / 60, r = compare(p.text, ta.value, lang, { partial: true, punct: punct });
      var gross = Math.round(r.typedN / mins), net = Math.round(r.c.ok / mins), lim = ex().typeErrMax || 1.5, tgt = ex().typeWpm || 30;
      var rec = { t: Date.now(), d: todayIST(), lang: lang, pid: p.id, min: Math.round(mins * 10) / 10, gross: gross, net: net, errPct: r.errPct, acc: r.acc, exam: !!examMode };
      if (onDone) { onDone(rec, r); return; }
      var s = st(); s.typ.push(rec); if (s.typ.length > 200) s.typ = s.typ.slice(-200); save(s); try { hit('skill-typing'); } catch (x) {}
      var pass = net >= tgt && r.errPct <= lim;
      var body2 = '<div class="tiles"><div class="tile"><b>' + net + '</b><span>Net WPM</span></div><div class="tile"><b>' + gross + '</b><span>Gross WPM</span></div><div class="tile"><b>' + r.errPct + '%</b><span>गलती</span></div></div>'
        + '<div class="card ' + (pass ? '' : 'warnb') + '"><b>' + (pass ? '✅ लक्ष्य पूरा' : '⚠️ लक्ष्य अभी बाकी') + '</b><div class="small">लक्ष्य: ' + tgt + ' WPM और गलती ≤ ' + lim + '% (BSSC के बताए मान, अभ्यास अनुमान)। समय: ' + mmss(e) + (r.left ? ' · ' + r.left + ' शब्द टाइप नहीं हुए' : '') + '</div></div>'
        + '<div class="card">' + resTable(r) + '</div><div class="card"><b>🔍 Error highlighting</b>' + diffHtml(r) + '</div>'
        + '<div class="row2"><button class="btn gold" data-sr="type:' + lang + ':' + esc(p.id) + '">↻ दोबारा</button><button class="btn ghost" data-sr="stats">📊 विश्लेषण</button></div>';
      R = 'type:' + lang + ':' + p.id; page('📋 Typing <span>Result</span>', body2);
    }
    document.getElementById('tfin').onclick = function () { if (!t0) { alert('पहले टाइप करना शुरू करें।'); return; } finish(); };
    RUN.typ = { stop: function () { clearInterval(RUN.tt); } };
  }

  /* ----- Dictation studio ----- */
  function dictation(lang, pid, wpm) {
    lang = lang || 'hi'; var ps = passages(lang, 'dict'), p = passById(pid) || ps.filter(usable)[0]; wpm = +wpm || (p && p.wpm) || 60;
    var speeds = []; for (var w = 20; w <= 100; w += 10) speeds.push(w);
    var vs = voicesFor(lang);
    var body = '<div class="row2"><button class="iconbtn" data-sr="dict:hi"' + (lang === 'hi' ? ' style="border-color:var(--gold)"' : '') + '>हिंदी</button><button class="iconbtn" data-sr="dict:en"' + (lang === 'en' ? ' style="border-color:var(--gold)"' : '') + '>English</button></div>'
      + '<div class="warnb small">🔊 Browser की आवाज़ (Text-to-Speech) केवल अभ्यास के लिए है। यह आयोग की आधिकारिक परीक्षा रिकॉर्डिंग जैसी नहीं है। जिन passages में admin ने असली audio जोड़ा है, वहाँ "Audio file" चुनें।</div>'
      + '<div class="card"><label>Passage</label><select id="dp" style="width:100%">' + passageOptions(lang, 'dict', p && p.id) + '</select>'
      + '<div class="row2" style="margin-top:8px"><label class="grow">गति <select id="dw">' + speeds.map(function (s) { return '<option' + (s === wpm ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select> WPM</label><label>स्रोत <select id="ds"><option value="tts">Browser आवाज़</option>' + (p && p.audio ? '<option value="audio">Audio file</option>' : '') + '</select></label></div>'
      + '<div class="row2" style="margin-top:8px"><label class="grow">आवाज़ <select id="dv" style="max-width:220px">' + (vs.length ? vs.map(function (v) { return '<option>' + esc(v.name) + '</option>'; }).join('') : '<option value="">डिफ़ॉल्ट</option>') + '</select></label><label id="drl" hidden>Playback <select id="dr"><option>0.5</option><option>0.75</option><option selected>1</option><option>1.25</option><option>1.5</option></select>x</label></div>'
      + (lang === 'hi' && !vs.length ? '<div class="muted small">⚠️ फोन में Hindi आवाज़ नहीं मिली। Settings → Text-to-speech → Google → Hindi voice download करें।</div>' : '')
      + '<div class="row2" style="margin-top:8px"><label><input type="checkbox" id="dshow"> पाठ दिखाएँ (सीखने के लिए)</label></div></div>'
      + '<div class="card"><div class="row2"><div class="big" id="dt">0:00</div><div class="grow muted small" id="dinfo"></div></div><div class="bar" style="margin:8px 0"><i id="dbar" style="width:0"></i></div>'
      + '<div class="row2"><button class="btn gold" id="dplay">▶ Play</button><button class="btn ghost" id="dpause">⏸ Pause</button><button class="btn ghost" id="drep">↻ Replay</button><button class="btn ghost" id="dstop">⏹ Stop</button></div>'
      + '<div class="ref ' + lang + '" id="dtext" hidden style="margin-top:8px"></div>'
      + '<button class="btn block" id="dtr" style="margin-top:10px">✍️ ट्रांसक्रिप्शन शुरू करें</button></div>' + lockCard('बाकी dictation passages') + dictHistory(lang);
    page('🎧 Dictation <span>Studio</span>', body);
    var D2 = null, au = null;
    function cur() { return passById(document.getElementById('dp').value); }
    function info() { var pp = cur(), w2 = +document.getElementById('dw').value; if (!pp) return; document.getElementById('dinfo').textContent = pp.words + ' शब्द · ' + w2 + ' WPM · ' + mmss(pp.words * 60 / w2) + ' मिनट · ट्रांसक्रिप्शन ' + (pp.transMin || 20) + ' मिनट'; document.getElementById('dtext').textContent = pp.text || ''; }
    function reset() { if (D2) D2.stop(); D2 = null; if (au) { au.pause(); au = null; } document.getElementById('dt').textContent = '0:00'; document.getElementById('dbar').style.width = '0'; info(); }
    ['dp', 'dw', 'dv', 'ds'].forEach(function (id) { document.getElementById(id).onchange = function () { if (id === 'dp') { var pp = cur(); nav('dict:' + lang + ':' + (pp ? pp.id : '') + ':' + document.getElementById('dw').value, true); return; } document.getElementById('drl').hidden = document.getElementById('ds').value !== 'audio'; reset(); }; });
    document.getElementById('dshow').onchange = function () { document.getElementById('dtext').hidden = !this.checked; };
    document.getElementById('dr').onchange = function () { if (au) au.playbackRate = +this.value; };
    document.getElementById('dplay').onclick = function () {
      var pp = cur(); if (!pp || !usable(pp)) return;
      if (document.getElementById('ds').value === 'audio' && pp.audio) {
        if (!au) { au = new Audio(pp.audio); au.ontimeupdate = function () { document.getElementById('dt').textContent = mmss(au.currentTime); if (au.duration) document.getElementById('dbar').style.width = (au.currentTime / au.duration * 100) + '%'; }; au.onended = function () { done(); }; RUN.au = { stop: function () { au && au.pause(); } }; }
        au.playbackRate = +document.getElementById('dr').value; au.play(); var aw = pp.audioWpm ? Math.round(pp.audioWpm * au.playbackRate) : 0; if (aw) document.getElementById('dinfo').textContent = 'Audio · लगभग ' + aw + ' WPM'; return;
      }
      if (!D2) { D2 = new Dictator(pp.text, lang, +document.getElementById('dw').value, document.getElementById('dv').value, { tick: function (e, n) { document.getElementById('dt').textContent = mmss(e); document.getElementById('dbar').style.width = (e / D2.total * 100) + '%'; }, end: done }); RUN.d = D2; }
      D2.play(); try { hit('skill-dictation'); } catch (x) {}
    };
    document.getElementById('dpause').onclick = function () { if (au) au.pause(); else if (D2) D2.pause(); };
    document.getElementById('drep').onclick = function () { if (au) { au.currentTime = 0; au.play(); } else if (D2) D2.replay(); else document.getElementById('dplay').click(); };
    document.getElementById('dstop').onclick = reset;
    function done() { var b = document.getElementById('dtr'); if (b) { b.classList.add('gold'); b.textContent = '✍️ डिक्टेशन पूरा - अब ट्रांसक्रिप्शन करें'; } }
    document.getElementById('dtr').onclick = function () { var pp = cur(); if (!pp || !usable(pp)) return; stop(); nav('transrun:' + pp.id + ':' + document.getElementById('dw').value); };
    info();
    if (window.speechSynthesis && !vs.length && !RUN.vw) { RUN.vw = 1; speechSynthesis.onvoiceschanged = function () { speechSynthesis.onvoiceschanged = null; if (R.indexOf('dict') === 0 && voicesFor(lang).length) render(); }; }
  }
  function dictHistory(lang) {
    var h = st().dic.filter(function (x) { return x.lang === lang; }); if (!h.length) return '';
    return '<div class="card"><b>📈 Dictation / Transcription शुद्धता</b>' + spark(h.slice(-20).map(function (x) { return x.acc; }), 100) + '<table class="t"><tr><th>तारीख</th><th>WPM</th><th>गलती</th><th>नोट</th></tr>' + h.slice(-8).reverse().map(function (x) { return '<tr><td>' + new Date(x.t).toLocaleDateString('en-IN') + '</td><td>' + x.wpm + '</td><td>' + x.errPct + '%</td><td>' + (x.img ? '<button class="iconbtn" data-img="' + esc(x.img) + '">📷</button>' : '-') + '</td></tr>'; }).join('') + '</table></div>';
  }

  /* ----- Transcription ----- */
  function transPick() {
    var lang = get('skl_lang', 'hi');
    var body = '<div class="card"><p class="small">अपनी कॉपी में लिखे shorthand नोट्स को यहाँ टाइप करें। ऐप उसे उत्तर कुंजी (मूल passage) से मिलाकर spelling, गलत शब्द, छूटे और अतिरिक्त शब्द बताएगा।</p><label>भाषा</label><select id="xl"><option value="hi"' + (lang === 'hi' ? ' selected' : '') + '>हिंदी</option><option value="en"' + (lang === 'en' ? ' selected' : '') + '>English</option></select>'
      + '<label style="display:block;margin-top:8px">Passage (जिसका डिक्टेशन आपने लिया)</label><select id="xp" style="width:100%">' + passageOptions(lang, 'dict') + '</select>'
      + '<label style="display:block;margin-top:8px">डिक्टेशन गति (रिकॉर्ड के लिए)</label><select id="xw">' + [20, 30, 40, 50, 60, 70, 80, 90, 100].map(function (w) { return '<option' + (w === 80 ? ' selected' : '') + '>' + w + '</option>'; }).join('') + '</select> WPM'
      + '<div class="row2" style="margin-top:10px"><button class="btn gold" id="xgo">✍️ Transcription editor खोलें</button><button class="btn ghost" data-sr="dict:' + lang + '">🎧 पहले डिक्टेशन सुनें</button></div></div>' + lockCard('बाकी passages');
    page('✍️ Transcription <span>Practice</span>', body);
    document.getElementById('xl').onchange = function () { set('skl_lang', this.value); render(); };
    document.getElementById('xgo').onclick = function () { var pp = passById(document.getElementById('xp').value); if (pp && usable(pp)) nav('transrun:' + pp.id + ':' + document.getElementById('xw').value); };
  }
  function transRun(pid, wpm, opts) {
    opts = opts || {}; var p = opts.p || passById(pid); if (!p || !usable(p)) { nav('home', true); return; }
    var lang = p.lang, total = (opts.min || p.transMin || 20) * 60, t0 = Date.now(), img = null, fin = false;
    var body = (opts.head || '') + '<div class="live"><div class="tile"><b id="xt">' + mmss(total) + '</b><span>बचा समय</span></div><div class="tile"><b id="xn">0</b><span>शब्द</span></div><div class="tile"><b>' + (wpm || '-') + '</b><span>WPM</span></div></div>'
      + '<textarea class="ty ' + lang + '" id="xa" lang="' + lang + '" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" style="min-height:260px" placeholder="' + (lang === 'hi' ? 'अपने shorthand नोट्स पढ़कर यहाँ टाइप करें...' : 'Read your shorthand notes and type the transcript here...') + '"></textarea>'
      + (opts.noImg ? '' : '<div class="card"><b>📷 नोटबुक की फोटो (वैकल्पिक)</b><div class="muted small">फोटो आपके रिकॉर्ड के साथ इसी फोन में सेव होगी। ऐप shorthand outlines को अपने आप नहीं पढ़ता (कोई validated recognition system नहीं लगा है); मिलान केवल आपके टाइप किए ट्रांसक्रिप्ट से होता है।</div><input type="file" id="xi" accept="image/*" capture="environment" style="margin-top:6px"><img id="xip" style="max-width:100%;margin-top:6px;border-radius:8px" hidden></div>')
      + '<label class="small"><input type="checkbox" id="xpu"> विराम चिह्न भी गिनें</label><button class="btn gold block" id="xs">✔ जमा करें और मिलान करें</button>';
    page(opts.title || '✍️ Transcription <span>Editor</span>', body);
    var xa = document.getElementById('xa'); xa.focus();
    RUN.xt = setInterval(function () { var left = total - (Date.now() - t0) / 1000; var e = document.getElementById('xt'); if (!e) return; e.textContent = mmss(left); document.getElementById('xn').textContent = words(xa.value).length; if (left <= 0) submit(); }, 1000);
    var xi = document.getElementById('xi'); if (xi) xi.onchange = function () { var f = xi.files[0]; if (!f) return; shrink(f, function (d) { img = d; var pv = document.getElementById('xip'); pv.src = d; pv.hidden = false; }); };
    function submit() {
      if (fin) return; fin = true; clearInterval(RUN.xt);
      var r = compare(p.key || p.text, xa.value, lang, { punct: document.getElementById('xpu').checked }), lim = ex().shErrMax || 10, used = (Date.now() - t0) / 1000;
      var iid = img ? saveImg(img) : '';
      var rec = { t: Date.now(), d: todayIST(), lang: lang, pid: p.id, wpm: +wpm || 0, errPct: r.errPct, acc: r.acc, err: r.err, mode: opts.mode || 'trans', img: iid, sec: Math.round(used) };
      if (!opts.noSave) { var s = st(); s.dic.push(rec); if (s.dic.length > 200) s.dic = s.dic.slice(-200); save(s); }
      if (opts.done) return opts.done(r, rec);
      var pass = r.errPct <= lim;
      var body2 = '<div class="tiles"><div class="tile"><b>' + r.acc + '%</b><span>शुद्धता</span></div><div class="tile"><b>' + r.errPct + '%</b><span>गलती</span></div><div class="tile"><b>' + mmss(used) + '</b><span>लगा समय</span></div></div>'
        + '<div class="card ' + (pass ? '' : 'warnb') + '"><b>' + (pass ? '✅ सीमा के भीतर' : '⚠️ गलती सीमा से अधिक') + '</b><div class="small">यह शब्द-स्तर का अभ्यास अनुमान है।</div></div><div class="card">' + resTable(r) + '</div><div class="card"><b>🔍 Error analysis</b>' + diffHtml(r) + '</div>'
        + (iid ? '<div class="card"><b>📷 आपके नोट्स</b><img src="' + getImg(iid) + '" style="max-width:100%;border-radius:8px"></div>' : '')
        + '<div class="row2"><button class="btn gold" data-sr="dict:' + lang + ':' + esc(p.id) + ':' + (wpm || 60) + '">↻ फिर से डिक्टेशन</button><button class="btn ghost" data-sr="stats">📊 विश्लेषण</button></div>';
      R = 'dict:' + lang + ':' + p.id + ':' + (wpm || 60); page('📋 Transcription <span>Result</span>', body2);
    }
    document.getElementById('xs').onclick = function () { if (!words(xa.value).length && !confirm('कुछ टाइप नहीं हुआ। फिर भी जमा करें?')) return; submit(); };
    RUN.tr = { stop: function () { clearInterval(RUN.xt); } };
  }
  function shrink(file, cb) { var fr = new FileReader(); fr.onload = function () { var im = new Image(); im.onload = function () { var s = Math.min(1, 1000 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * s; c.height = im.height * s; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); cb(c.toDataURL('image/jpeg', 0.6)); }; im.src = fr.result; }; fr.readAsDataURL(file); }
  function saveImg(d) { var ids = get('sklimgs', []), id = 'i' + Date.now(); try { localStorage.setItem('ak_sklimg_' + id, d); ids.push(id); while (ids.length > 6) { localStorage.removeItem('ak_sklimg_' + ids.shift()); } set('sklimgs', ids); return id; } catch (e) { return ''; } }
  function getImg(id) { try { return localStorage.getItem('ak_sklimg_' + id) || ''; } catch (e) { return ''; } }

  /* ----- Speed building ----- */
  function speed() {
    var lang = get('skl_lang', 'hi'), h = st().dic.filter(function (x) { return x.lang === lang; });
    var body = '<div class="row2"><select id="sl"><option value="hi"' + (lang === 'hi' ? ' selected' : '') + '>हिंदी</option><option value="en"' + (lang === 'en' ? ' selected' : '') + '>English</option></select><span class="muted small">सुझाई गई अगली गति: <b style="color:var(--gold)">' + levelSpeed(lang) + ' WPM</b></span></div><div class="card"><table class="t"><tr><th>गति</th><th>Best शुद्धता</th><th>प्रयास</th><th></th></tr>';
    for (var w = 20; w <= 100; w += 10) { var hx = h.filter(function (x) { return x.wpm === w; }), b = hx.reduce(function (m, x) { return Math.max(m, x.acc); }, 0); var lvl = w <= 40 ? 'beginner' : w <= 60 ? 'intermediate' : 'advanced'; var pp = passages(lang, 'dict').filter(function (p) { return usable(p) && p.level === lvl; })[0] || passages(lang, 'dict').filter(usable)[0];
      body += '<tr><td><b>' + w + '</b> WPM</td><td>' + (hx.length ? b + '%' : '-') + '</td><td>' + hx.length + '</td><td><button class="iconbtn" data-sr="dict:' + lang + ':' + (pp ? esc(pp.id) : '') + ':' + w + '">▶</button></td></tr>'; }
    body += '</table><div class="muted small" style="margin-top:6px">नियम: किसी गति पर गलती 10% से कम आने पर अगली गति (+10 WPM) पर जाएँ। 80 WPM पक्का होने के बाद 90 और 100 WPM पर अभ्यास करें।</div></div>';
    page('🚀 Speed <span>Building</span>', body);
    document.getElementById('sl').onchange = function () { set('skl_lang', this.value); render(); };
  }

  /* ----- Mock tests + full exam ----- */
  function examText(lang, n, words0, offset) {
    var ps = passages(lang, 'dict').filter(usable).filter(function (p) { return p.level !== 'beginner'; }); if (!ps.length) ps = passages(lang, 'dict').filter(usable); if (!ps.length) return '';
    var out = [], k = offset || 0; while (out.length < n && k < (offset || 0) + ps.length * 3) { out = out.concat(words(ps[k % ps.length].text)); k++; }
    var w = out.slice(0, n); var i = n; while (i < out.length && i < n + 15 && !/[.।?!]$/.test(w[w.length - 1])) { w.push(out[i]); i++; } return w.join(' ');
  }
  function mock() {
    var e = ex(), demo = !owned();
    var cards = [['hi', 'sh', '📝 हिंदी आशुलिपि मॉक', e.shWpm + ' WPM · ' + e.dictWords + ' शब्द · ट्रांसक्रिप्शन ' + e.transMin + ' मिनट'], ['en', 'sh', '✒️ English shorthand mock', e.shWpm + ' WPM · ' + e.dictWords + ' words · transcription ' + e.transMin + ' min'], ['hi', 'ty', '⌨️ हिंदी टाइपिंग मॉक', e.typeWords + ' शब्द · ' + e.typeMin + ' मिनट · सीमा ' + e.typeErrMax + '%'], ['en', 'ty', '🔤 English typing mock', e.typeWords + ' words · ' + e.typeMin + ' min · limit ' + e.typeErrMax + '%']];
    var body = (demo ? '<div class="warnb small">Demo मोड: free passages से मॉक चलेगा। पूरे कोर्स में अलग-अलग नए passages से मॉक मिलेंगे।</div>' : '') + cards.map(function (c, i) { return '<button class="li" data-mk="' + i + '" style="margin-bottom:8px"><span style="font-size:22px">' + c[2].split(' ')[0] + '</span><span class="grow"><b>' + c[2].split(' ').slice(1).join(' ') + '</b><br><small class="muted">' + c[3] + '</small></span><span>▶</span></button>'; }).join('')
      + '<div class="row2"><label>Mock नंबर <select id="mkn">' + [1, 2, 3, 4, 5].map(function (n) { return '<option>' + n + '</option>'; }).join('') + '</select></label><span class="muted small">हर नंबर पर अलग passage क्रम</span></div>' + lockCard('सभी मॉक');
    page('🧪 Mock <span>Skill Tests</span>', body);
    app.querySelectorAll('[data-mk]').forEach(function (b) { b.onclick = function () { var c = cards[+b.getAttribute('data-mk')], n = +document.getElementById('mkn').value - 1;
      if (c[1] === 'ty') { var t = examText(c[0], e.typeWords || 300, 0, n + 1); if (!t) return; runTyping(c[0], { id: 'MOCK-TY-' + c[0] + n, title: 'Typing Mock ' + (n + 1), text: t, lang: c[0] }, e.typeMin || 10, true, false); return; }
      examFlow(c[0], n, false); }; });
  }
  function exam() {
    var e = ex();
    var body = '<div class="card"><b>🏁 BSSC Stenographer - पूरा स्किल टेस्ट सिमुलेशन</b><ol class="small" style="margin:6px 0;padding-left:20px"><li>प्रारंभ में अतिरिक्त समय: ' + e.noteCheckMin + ' मिनट</li><li>डिक्टेशन: ' + e.dictWords + ' शब्द, ' + e.shWpm + ' WPM (' + e.dictMin + ' मिनट) - कॉपी में shorthand लिखें</li><li>सुधार: ' + e.correctMin + ' मिनट</li><li>ट्रांसक्रिप्शन: ' + e.transMin + ' मिनट (गलती सीमा ' + e.shErrMax + '%)</li><li>टाइपिंग टेस्ट: ' + e.typeWords + ' शब्द, ' + e.typeMin + ' मिनट (' + e.typeWpm + ' WPM, सीमा ' + e.typeErrMax + '%)</li></ol><div class="warnb small">' + esc(e.note || '') + ' चरणों का क्रम और समय admin panel से बदला जा सकता है।</div>'
      + '<div class="row2" style="margin-top:10px"><select id="el"><option value="hi">हिंदी</option><option value="en">English</option></select><label><input type="checkbox" id="ety" checked> टाइपिंग टेस्ट भी</label></div><button class="btn gold block" id="ego" style="margin-top:10px">▶ परीक्षा शुरू करें</button></div>' + (owned() ? '' : '<div class="warnb small">Demo: free passages से चलेगा।</div>') + examHistory();
    page('🏁 Final Exam <span>Practice</span>', body);
    document.getElementById('ego').onclick = function () { examFlow(document.getElementById('el').value, st().exm.length, document.getElementById('ety').checked); };
  }
  function examHistory() { var h = st().exm; if (!h.length) return ''; return '<div class="card"><b>📊 पिछली परीक्षाएँ</b><table class="t"><tr><th>तारीख</th><th>भाषा</th><th>Shorthand गलती</th><th>Typing</th></tr>' + h.slice(-8).reverse().map(function (x) { return '<tr><td>' + new Date(x.t).toLocaleDateString('en-IN') + '</td><td>' + langName(x.lang) + '</td><td>' + x.shErr + '% ' + (x.shPass ? '✅' : '❌') + '</td><td>' + (x.tyNet != null ? x.tyNet + ' WPM, ' + x.tyErr + '% ' + (x.tyPass ? '✅' : '❌') : '-') + '</td></tr>'; }).join('') + '</table></div>'; }
  function examFlow(lang, n, withTyping) {
    var e = ex(), text = examText(lang, e.dictWords || 320, 0, n);
    if (!text) { alert('इस भाषा में passage उपलब्ध नहीं।'); return; }
    var p = { id: 'EXAM-' + lang + '-' + n, lang: lang, title: 'Exam passage', text: text, transMin: e.transMin || 20 };
    var wpm = e.shWpm || 80, steps = [], k = 0, res = {};
    function timerStep(title, sec, note, next) {
      var t0 = Date.now();
      page('🏁 <span>' + title + '</span>', '<div class="card" style="text-align:center"><div class="phase">' + title + '</div><div class="big" id="ct" style="font-size:64px">' + mmss(sec) + '</div><div class="small">' + note + '</div></div>', true);
      RUN.ct = setInterval(function () { var l = sec - (Date.now() - t0) / 1000, el = document.getElementById('ct'); if (el) el.textContent = mmss(l); if (l <= 0) { clearInterval(RUN.ct); next(); } }, 500);
    }
    function dictStep() {
      page('🏁 <span>डिक्टेशन</span>', '<div class="card" style="text-align:center"><div class="phase">चरण 2: डिक्टेशन ' + wpm + ' WPM</div><div class="big" id="ct" style="font-size:64px">0:00</div><div class="bar" style="margin:10px 0"><i id="cb" style="width:0"></i></div><div class="small">कॉपी में shorthand लिखें। स्क्रीन पर पाठ नहीं दिखेगा।</div><button class="btn gold" id="cs" style="margin-top:10px">▶ डिक्टेशन शुरू</button></div><div class="muted small">Browser आवाज़ अभ्यास के लिए है, आधिकारिक रिकॉर्डिंग नहीं।</div>', true);
      var dd = new Dictator(text, lang, wpm, (voicesFor(lang)[0] || {}).name, { tick: function (t) { var a = document.getElementById('ct'); if (a) { a.textContent = mmss(t); document.getElementById('cb').style.width = (t / dd.total * 100) + '%'; } }, end: function () { next(); } });
      RUN.d = dd; document.getElementById('cs').onclick = function () { this.remove(); dd.play(); };
    }
    function trStep() { transRun(null, wpm, { p: p, min: e.transMin || 20, mode: 'exam', title: '🏁 चरण 4: <span>ट्रांसक्रिप्शन</span>', noImg: true, done: function (r) { res.sh = r; next(); } }); }
    function tyStep() {
      var t = examText(lang, e.typeWords || 300, 0, n + 2); var tp = { id: p.id + '-TY', lang: lang, title: 'Exam typing passage', text: t };
      runTyping(lang, tp, e.typeMin || 10, true, false, function (rec) { res.ty = rec; next(); });
    }
    function result() {
      var lim = e.shErrMax || 10, tl = e.typeErrMax || 1.5, sh = res.sh, ty = res.ty;
      var rec = { t: Date.now(), d: todayIST(), lang: lang, shErr: sh.errPct, shAcc: sh.acc, shPass: sh.errPct <= lim, tyNet: ty ? ty.net : null, tyErr: ty ? ty.errPct : null, tyPass: ty ? (ty.net >= (e.typeWpm || 30) && ty.errPct <= tl) : null };
      var s = st(); s.exm.push(rec); save(s); try { hit('skill-exam'); } catch (x) {}
      page('🏁 Exam <span>Result</span>', '<div class="card"><table class="t"><tr><th>भाग</th><th>परिणाम</th><th>सीमा</th><th></th></tr><tr><td>आशुलिपि (ट्रांसक्रिप्शन)</td><td>गलती ' + sh.errPct + '% · शुद्धता ' + sh.acc + '%</td><td>≤ ' + lim + '%</td><td>' + (rec.shPass ? '✅' : '❌') + '</td></tr>' + (ty ? '<tr><td>टाइपिंग</td><td>' + ty.net + ' WPM · गलती ' + ty.errPct + '%</td><td>' + (e.typeWpm || 30) + ' WPM, ≤ ' + tl + '%</td><td>' + (rec.tyPass ? '✅' : '❌') + '</td></tr>' : '') + '</table><div class="muted small" style="margin-top:6px">यह अभ्यास अनुमान है, आधिकारिक परिणाम नहीं।</div></div><div class="card"><b>🔍 ट्रांसक्रिप्शन की गलतियाँ</b>' + diffHtml(sh) + '</div><div class="row2"><button class="btn gold" data-sr="exam">↻ नई परीक्षा</button><button class="btn ghost" data-sr="home">🎓 Skills</button></div>');
      R = 'exam';
    }
    steps = [function () { timerStep('चरण 1: प्रारंभिक समय', (e.noteCheckMin || 1) * 60, 'डिक्टेशन से पहले का अतिरिक्त समय: कॉपी, पेंसिल तैयार करें। इसके बाद डिक्टेशन शुरू होगा।', next); }, dictStep, function () { timerStep('चरण 3: सुधार', (e.correctMin || 2) * 60, 'अपनी shorthand कॉपी में सुधार करें। अभी टाइप न करें।', next); }, trStep].concat(withTyping ? [tyStep] : []).concat([result]);
    function next() { stop(); var f = steps[k++]; if (f) f(); }
    R = 'examrun'; next();
  }

  function stats() {
    var s = st(), all = lessons(), qk = Object.keys(s.quiz);
    var body = '<div class="tiles"><div class="tile"><b>' + Object.keys(s.done).length + '</b><span>पूरे पाठ</span></div><div class="tile"><b>' + s.typ.length + '</b><span>टाइपिंग अभ्यास</span></div><div class="tile"><b>' + s.dic.length + '</b><span>डिक्टेशन</span></div></div>'
      + ['hi', 'en'].map(function (l) { return typingHistory(l) ? '<h3 style="margin:4px 0">' + langName(l) + '</h3>' + typingHistory(l) + dictHistory(l) : dictHistory(l); }).join('')
      + '<div class="card"><b>🧠 Revision test स्कोर</b>' + (qk.length ? '<table class="t">' + qk.map(function (k) { var l = all.filter(function (x) { return x.id === k; })[0]; return '<tr><td>' + esc(l ? l.title : k) + '</td><td>' + s.quiz[k].s + '/' + s.quiz[k].n + '</td></tr>'; }).join('') + '</table>' : '<div class="muted small">अभी कोई test नहीं दिया।</div>') + '</div>'
      + examHistory()
      + '<div class="card"><b>🔍 कमज़ोर हिस्से</b><div class="small">' + weak() + '</div></div>'
      + '<div class="muted small">प्रगति इसी फोन में सेव होती है। Logout करने पर आपके नंबर के साथ सुरक्षित रहती है। दूसरे फोन पर अपने आप sync नहीं होती।</div><button class="btn ghost" id="clr">🗑 अभ्यास इतिहास साफ़ करें</button>';
    page('📊 Performance <span>Analytics</span>', body);
    app.querySelectorAll('[data-img]').forEach(function (b) { b.onclick = function () { zoom(getImg(b.getAttribute('data-img'))); }; });
    document.getElementById('clr').onclick = function () { if (!confirm('सारा अभ्यास इतिहास हटाएँ? पाठ प्रगति बनी रहेगी।')) return; var s2 = st(); s2.typ = []; s2.dic = []; s2.exm = []; save(s2); render(); };
  }
  function weak() {
    var s = st(), out = [];
    ['hi', 'en'].forEach(function (l) { var t = s.typ.filter(function (x) { return x.lang === l; }).slice(-5); if (t.length) { var a = t.reduce(function (m, x) { return m + x.errPct; }, 0) / t.length, w = t.reduce(function (m, x) { return m + x.net; }, 0) / t.length; if (a > (ex().typeErrMax || 1.5)) out.push(langName(l) + ' typing में गलती औसत ' + a.toFixed(1) + '% है - धीमे और सही टाइप करें।'); if (w < (ex().typeWpm || 30)) out.push(langName(l) + ' typing गति औसत ' + Math.round(w) + ' WPM - रोज़ 10 मिनट का अभ्यास बढ़ाएँ।'); }
      var d = s.dic.filter(function (x) { return x.lang === l; }).slice(-5); if (d.length) { var e = d.reduce(function (m, x) { return m + x.errPct; }, 0) / d.length; if (e > (ex().shErrMax || 10)) out.push(langName(l) + ' transcription गलती औसत ' + e.toFixed(1) + '% - गति 10 WPM कम करके अभ्यास करें।'); } });
    return out.length ? out.map(esc).join('<br>') : 'अभी कोई बड़ी कमज़ोरी नहीं दिखी, या अभ्यास कम है। रोज़ होमवर्क पूरा करें।';
  }

  function render() {
    if (!document.getElementById('skl-css')) { var c = document.createElement('style'); c.id = 'skl-css'; c.textContent = CSS; document.head.appendChild(c); }
    if (!D || (owned() && !PAID && PAID_TRY < 3)) { if (!D) app.innerHTML = topbar() + '<main class="page"><div class="card muted">Skills लोड हो रहा है...</div></main>'; load().then(function () { if (CURV === 'skills') draw(); }); if (!D) return; }
    draw();
  }
  function draw() {
    var a = R.split(':');
    try {
      ({ home: home, theory: theory, lessons: function () { lessonList(a[1] || 'hi'); }, lesson: function () { lesson(a.slice(1).join(':')); }, type: function () { typing(a[1] || 'hi', a[2], a[3]); }, dict: function () { dictation(a[1], a[2], a[3]); }, trans: transPick, transrun: function () { transRun(a[1], a[2]); }, speed: speed, mock: mock, exam: exam, stats: stats, examrun: exam, notes: notesPage, tx: function () { if (window.AKT) AKT.route(a); else home(); } }[a[0]] || home)();
    } catch (e) { try { console.log('skills render', e); } catch (x) {} R = 'home'; STACK = []; home(); }
  }

  window.SKL = {
    view: function (arg) { if (typeof activeTab === 'function') activeTab('skills'); if (arg) { STACK = []; R = arg; } render(); },
    back: function () { if (R === 'examrun' && !confirm('परीक्षा छोड़ें?')) return true; if (R === 'tx:run' && window.AKT && AKT.guard(R)) return true; stop(); return back(); },
    stop: stop, reload: function () { D = null; PAID = null; PAID_TRY = 0; },
    _compare: compare,
    _h: { page: page, nav: nav, back: back, stop: stop, st: st, save: save, rgLoad: rgLoad, rgAttach: rgAttach, rgChart: rgChart, rg: function () { return RG; },
      compare: compare, diffHtml: diffHtml, resTable: resTable, run: function (k, v) { RUN[k] = v; }, coursePass: function () { return merged('passages'); },
      usable: usable, owned: owned, canBuy: canBuy, langName: langName, spark: spark,
      R: function () { return R; }, setR: function (r) { R = r; }, pushR: function (r) { if (R && R !== r) STACK.push(R); R = r; } }
  };
})();
