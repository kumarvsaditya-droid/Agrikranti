/* Agrikranti TYPING TEST - exam-style typing portal inside the Skills tab
   Data: skills/typing.json (exams + original passages) + course passages marked for typing
   Uses helpers from skills.js via window.SKL._h. Results go into the same ak_skills store (s.typ). */
(function () {
  'use strict';
  var T = null, TL = null, F = { q: '', lang: '', diff: '', dur: '', sort: 'rel', ven: '' };
  var CUR = { ex: null, pid: null, train: false, prev: true }, LAST = null;
  function H() { return window.SKL && SKL._h; }
  function load() { if (T) return Promise.resolve(T); if (TL) return TL; TL = fetch('skills/typing.json?v=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) { T = j; TL = null; return j; }).catch(function () { TL = null; T = { exams: [], passages: [] }; return T; }); return TL; }

  var CSS = ''
    + '.akt .akhero{background:linear-gradient(140deg,#123d22 0%,#0f2a17 55%,#2a2608 100%);border:1px solid var(--green-d);border-radius:18px;padding:22px 16px;text-align:center}'
    + '.akt .akhero h1{font-family:var(--display);font-size:40px;line-height:1;margin:6px 0;color:#fff}.akt .akhero h1 span{color:var(--gold);display:block}'
    + '.akt .akhero p{color:#cfe0d3;margin:8px 0 14px}.akt .cta{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}'
    + '.akt .btnY{background:var(--gold);color:#111;border:0;border-radius:10px;padding:12px 18px;font-weight:800;font-size:16px;cursor:pointer}'
    + '.akt .btnO{background:transparent;color:#fff;border:1.5px solid #cfe0d3;border-radius:10px;padding:11px 16px;font-weight:700;font-size:16px;cursor:pointer}'
    + '.akt .akdemo{background:rgba(255,255,255,.05);border:1px solid #2e5a3a;border-radius:14px;padding:14px;margin-top:16px}'
    + '.akt .term{background:#0a0f0b;border-radius:10px;padding:12px;text-align:left;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13px;line-height:1.6;min-height:74px}'
    + '.akt .term .g{color:#3fcf5e}.akt .term .b{color:#6fb6ff}.akt .term .y{color:#f2b705}.akt .term .m{color:#6c7d71}.akt .term i{display:inline-block;width:8px;height:15px;background:var(--gold);vertical-align:middle;animation:aktb 1s steps(1) infinite}@keyframes aktb{50%{opacity:0}}'
    + '.akt .st3{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px}.akt .st3 b{display:block;font-family:var(--display);font-size:26px;line-height:1}.akt .st3 span{font-size:12px;color:#cfe0d3}'
    + '.akt .nums{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}.akt .nums div{text-align:center;padding:10px;background:var(--card);border:1px solid var(--line);border-radius:12px}.akt .nums b{display:block;font-family:var(--display);font-size:32px;color:#ff8a4c;line-height:1}.akt .nums span{color:var(--muted);font-size:13px}'
    + '.akt .tools{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:8px}'
    + '.akt .tools input[type=search]{width:100%;background:var(--card2);color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:10px;font:inherit}'
    + '.akt .sel{display:flex;gap:6px;flex-wrap:wrap}.akt .sel select{flex:1 1 40%;background:var(--card2);color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:8px;font:inherit}'
    + '.akt .chips{display:flex;gap:6px;flex-wrap:wrap;border-top:1px solid var(--line);padding-top:8px}.akt .chip{border:0;border-radius:20px;padding:5px 12px;background:var(--card2);color:var(--ink);font-weight:700;font-size:13px;cursor:pointer}.akt .chip.on{background:#e8713f;color:#fff}'
    + '.akt .grid{display:grid;grid-template-columns:1fr;gap:12px}@media(min-width:620px){.akt .grid{grid-template-columns:1fr 1fr}}'
    + '.akt .ec{background:var(--card);border:1px solid var(--line);border-top:3px solid #3fcf5e;border-image:linear-gradient(90deg,#3fcf5e,#f2b705) 1;border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:6px}'
    + '.akt .ec h3{margin:0;font-size:16px;line-height:1.25;flex:1}.akt .ec .v{color:var(--muted);font-size:12px;letter-spacing:.5px}.akt .ec .po{font-size:13px}'
    + '.akt .meta{display:flex;gap:12px;align-items:center;font-size:12px;color:var(--muted)}.akt .meta .lg{margin-left:auto;font-weight:800;color:var(--ink)}'
    + '.akt .df{font-size:11px;font-weight:800;border-radius:20px;padding:2px 8px;white-space:nowrap}.akt .df.easy{background:#0f3a1c;color:#3fcf5e}.akt .df.medium{background:#3a300a;color:#f2b705}.akt .df.hard{background:#3d1616;color:#ff6b6b}.akt .df.free{background:#0f3a1c;color:#3fcf5e}'
    + '.akt .go{background:#e8713f;color:#fff;border:0;border-radius:10px;padding:11px;font-weight:800;font-size:15px;cursor:pointer;width:100%}'
    + '.akt .bar1{display:flex;gap:8px;align-items:center;flex-wrap:wrap;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px}'
    + '.akt .bG{background:#16a34a;color:#fff;border:0;border-radius:8px;padding:9px 14px;font-weight:800;cursor:pointer}.akt .bS{background:#3a4a40;color:#fff;border:0;border-radius:8px;padding:9px 14px;font-weight:700;cursor:pointer}'
    + '.akt .tg{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--gold-d);background:#2e2408;color:var(--gold);border-radius:8px;padding:6px 10px;font-weight:700;cursor:pointer;font-size:14px}.akt .tg .sw{width:34px;height:18px;border-radius:10px;background:#555;position:relative}.akt .tg .sw:after{content:"";position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#fff;transition:.2s}.akt .tg.on .sw{background:var(--gold)}.akt .tg.on .sw:after{left:18px}'
    + '.akt .pc{background:var(--card);border:1.5px solid var(--line);border-radius:12px;padding:12px;text-align:left;color:var(--ink);cursor:pointer;display:flex;flex-direction:column;gap:6px}.akt .pc.on{border-color:#6fb6ff;background:#2a2320}'
    + '.akt .pc .lk{display:flex;gap:10px;align-items:center;font-size:13px;color:var(--muted)}.akt .pc .E{background:#3d1616;color:#ff8a8a;font-weight:800;border-radius:4px;padding:0 6px}.akt .pc p{margin:0;font-size:13px;color:#b9c7bd;line-height:1.45}'
    + '.akt-mod{position:fixed;inset:0;background:rgba(0,0,0,.72);backdrop-filter:blur(3px);z-index:70;display:flex;align-items:center;justify-content:center;padding:12px}'
    + '.akt-mod .box{background:#1b231d;border-radius:14px;max-width:520px;width:100%;max-height:92vh;overflow:auto;border:1px solid #2e3b32}'
    + '.akt-mod .hd{background:linear-gradient(90deg,#17602f,#1f7a3d);padding:14px;display:flex;gap:10px;align-items:center;color:#fff}.akt-mod .hd b{display:block;font-size:16px}.akt-mod .hd small{opacity:.85}'
    + '.akt-mod .bd{padding:14px;display:flex;flex-direction:column;gap:10px;font-size:14px}.akt-mod .info{background:#3a2626;border:1px solid #6b3b3b;border-radius:10px;padding:10px;color:#ffd6d6}.akt-mod .tinfo{background:#2e2408;border:1px solid var(--gold-d);border-radius:10px;padding:10px;color:var(--gold)}'
    + '.akt-mod ul{list-style:none;padding:0;margin:0}.akt-mod li{padding:4px 0 4px 24px;position:relative}.akt-mod li:before{content:"\\2714";position:absolute;left:2px;color:#3fcf5e}'
    + '.akt-mod .agree{border:1px solid #3e4d43;border-radius:10px;padding:10px;display:flex;gap:8px;align-items:flex-start;text-align:left;font-weight:400;color:#e8f0ea}.akt-mod .agree input{width:20px;height:20px;flex:0 0 auto;margin:2px 0 0}.akt-mod .agree span{flex:1}.akt-mod .ft{display:flex;gap:8px;justify-content:flex-end;padding:12px 14px;border-top:1px solid #2e3b32}'
    + '.akt-mod button{border:0;border-radius:8px;padding:10px 16px;font-weight:800;cursor:pointer}.akt-mod .cn{background:#2e3b32;color:#fff}.akt-mod .ok{background:#16a34a;color:#fff}.akt-mod .ok:disabled{background:#556158;color:#cfd6d1}'
    + '.akt-mod select{background:#0e1410;color:#e8f0ea;border:1px solid #3e4d43;border-radius:8px;padding:6px}'
    /* exam screen (light, like the real exam software) */
    + '.akt-run{position:fixed;inset:0;z-index:65;background:#f3f4f6;color:#111;display:flex;flex-direction:column;overflow:hidden}'
    + '.akt-run .h1{background:#14532d;color:#fff;text-align:center;font-weight:800;padding:8px;font-size:15px}'
    + '.akt-run .h2{background:#166534;color:#fff;display:flex;align-items:center;gap:8px;padding:8px 12px}.akt-run .h2 .nm{font-weight:800;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14px}.akt-run .h2 .tm{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:15px;line-height:1.2}.akt-run .h2 .tm b{color:#fde047}.akt-run .h2 .us{display:flex;align-items:center;gap:6px;font-weight:800;font-size:12px;max-width:110px}.akt-run .h2 .av{width:30px;height:30px;border-radius:50%;background:#f2b705;color:#14532d;display:flex;align-items:center;justify-content:center;font-weight:900;flex:0 0 auto}'
    + '.akt-run .tb{display:flex;align-items:center;gap:4px;background:#fff;border-bottom:1px solid #ddd;padding:4px 8px}.akt-run .tb button{background:none;border:0;font-size:17px;padding:6px 9px;cursor:pointer;color:#333;font-weight:800}.akt-run .tb .sp{width:1px;height:22px;background:#ddd;margin:0 4px}.akt-run .tb small{color:#666}'
    + '.akt-run .gb{background:#3fcf5e;color:#0b2a14;display:flex;gap:12px;align-items:center;padding:5px 12px;font-weight:800;font-size:13px;flex-wrap:wrap}.akt-run .gb .md{margin-left:auto;background:#f2b705;color:#111;border-radius:6px;padding:2px 10px}.akt-run .gb .md.t{background:#dc2626;color:#fff}'
    + '.akt-run .body{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column}'
    + '.akt-run .psg{background:#fff;padding:12px 14px;line-height:1.85;max-height:34vh;overflow:auto;border-bottom:2px solid #d1d5db;flex:0 0 auto}.akt-run .psg.hi{font-family:Mangal,"Noto Sans Devanagari","Mukta",sans-serif}'
    + '.akt-run .psg .w{border-radius:3px;padding:0 1px}.akt-run .psg .ok{color:#15803d;background:#dcfce7}.akt-run .psg .bad{color:#b91c1c;background:#fee2e2;text-decoration:underline}.akt-run .psg .cur{background:#bfdbfe;box-shadow:0 2px 0 #2563eb}'
    + '.akt-run textarea{margin:10px;min-height:110px;flex:0 0 auto;border:2px solid #16a34a;border-radius:8px;padding:10px;font-size:18px;line-height:1.5;background:#fff;color:#111;font-family:ui-monospace,Menlo,Consolas,monospace;resize:none}.akt-run textarea.hi{font-family:Mangal,"Noto Sans Devanagari","Mukta",sans-serif}'
    + '.akt-run .vk{background:#1e2b22;color:#e8f0ea;border-radius:14px 14px 0 0;padding:8px 4px 10px;margin-top:auto}'
    + '.akt-run .vk .nx{display:flex;justify-content:center;align-items:center;gap:8px;font-size:15px;color:#cfe0d3}.akt-run .vk .nx b{background:#14532d;color:#86efac;border-radius:6px;padding:3px 12px;font-size:18px;min-width:34px;text-align:center}'
    + '.akt-run .vk .wd{display:flex;justify-content:center;gap:4px;margin:6px 0;align-items:center;flex-wrap:wrap}.akt-run .vk .wd small{color:#8fa596;letter-spacing:1px;margin-right:4px}.akt-run .vk .wd span{background:#2b3b30;border-radius:6px;padding:2px 7px;text-align:center;font-size:16px;line-height:1.1}.akt-run .vk .wd span i{display:block;font-style:normal;font-size:10px;color:#8fa596}.akt-run .vk .wd span.c{background:#14532d;outline:2px solid #3fcf5e}.akt-run .vk .wd span.d{opacity:.45}'
    + '.akt-run .kr{display:flex;gap:3px;justify-content:center;margin-top:3px}.akt-run .kr span{flex:1 1 0;max-width:46px;background:#2b3b30;border-radius:6px;padding:7px 0;text-align:center;font-size:13px;border-bottom:2px solid #0f1a13}.akt-run .kr span small{display:block;font-size:9px;color:#8fa596;line-height:1}.akt-run .kr span.on{background:#16a34a;color:#fff;font-weight:900}.akt-run .kr span.sh{background:#b45309;color:#fff}'
    + '.akt-run .vk .rgk span.on{background:#16a34a !important;color:#fff}.akt-run .vk .rgk span.sh{background:#b45309 !important}.akt-run .vk .kb span{background:#2b3b30;border-color:#3b4b40;color:#e8f0ea}'
    + '.akt-run .ft{display:flex;justify-content:space-between;align-items:center;padding:8px 12px;background:#fff;border-top:1px solid #ddd;gap:8px}.akt-run .ft button{border:0;border-radius:8px;padding:11px 22px;font-weight:800;font-size:16px;cursor:pointer;color:#fff}.akt-run .ft .cx{background:#dc2626}.akt-run .ft .sb{background:#16a34a}.akt-run .ft small{color:#555;text-align:center;flex:1}'
    + '.akt .rt{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}@media(min-width:620px){.akt .rt{grid-template-columns:repeat(4,1fr)}}.akt .rt div{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px;text-align:center}.akt .rt b{display:block;font-family:var(--display);font-size:30px;line-height:1;color:var(--gold)}.akt .rt span{font-size:12px;color:var(--muted)}'
    + '.akt .verd{border-radius:14px;padding:14px;text-align:center}.akt .verd.p{background:#0f3a1c;border:1px solid var(--green-d)}.akt .verd.f{background:#3a1d14;border:1px solid #7a3b26}.akt .verd b{font-family:var(--display);font-size:28px;display:block}';

  function css() { if (!document.getElementById('akt-css')) { var c = document.createElement('style'); c.id = 'akt-css'; c.textContent = CSS; document.head.appendChild(c); } }

  /* ---------- data helpers ---------- */
  function pool(lang) {
    var h = H(), out = [];
    (T.passages || []).forEach(function (p) { if (!lang || p.lang === lang) out.push(p); });
    h.coursePass().forEach(function (p) { if ((!lang || p.lang === lang) && (!p.use || p.use.indexOf('type') >= 0) && p.level !== 'beginner') out.push({ id: p.id, lang: p.lang, level: p.level === 'advanced' ? 'hard' : p.level === 'intermediate' ? 'medium' : 'easy', title: p.title, text: p.text, words: p.words, locked: !h.usable(p), steno: 1 }); });
    return out;
  }
  function passById(id) { return pool().filter(function (p) { return p.id === id; })[0]; }
  function exById(id) { return (T.exams || []).filter(function (e) { return e.id === id; })[0]; }
  function attempts(eid) { return H().st().typ.filter(function (x) { return x.ex === eid; }).length; }
  function exams() {
    var q = F.q.toLowerCase().trim();
    var L = (T.exams || []).filter(function (e) {
      if (F.lang && e.lang !== F.lang) return false; if (F.diff && e.diff !== F.diff) return false; if (F.dur && String(e.min) !== F.dur) return false; if (F.ven && e.vendor !== F.ven) return false;
      if (q && (e.title + ' ' + e.vendor + ' ' + e.posts).toLowerCase().indexOf(q) < 0) return false; return true; });
    if (F.sort === 'mine') L.sort(function (a, b) { return attempts(b.id) - attempts(a.id); });
    else if (F.sort === 'short') L.sort(function (a, b) { return a.min - b.min; });
    else if (F.sort === 'long') L.sort(function (a, b) { return b.min - a.min; });
    return L;
  }
  var DIFF = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
  var CLK = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:-2px"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  var BK = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:-2px"><path d="M2 5h7a3 3 0 013 3v12a2 2 0 00-2-2H2zM22 5h-7a3 3 0 00-3 3v12a2 2 0 012-2h8z"/></svg>';
  var PLAY = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" style="vertical-align:-2px"><path d="M7 4l13 8-13 8z"/></svg>';

  function examCard(e) {
    var n = pool(e.lang).length, a = attempts(e.id);
    return '<div class="ec"><div class="row2" style="align-items:flex-start"><h3>' + esc(e.title) + '</h3><span class="df ' + e.diff + '">' + DIFF[e.diff] + '</span></div>'
      + '<div class="v">' + esc(e.vendor) + '</div><div class="po">' + esc(e.posts) + '</div>'
      + '<div class="meta"><span>' + CLK + ' ' + e.min + ' min</span><span>' + BK + ' ' + n + ' passages</span><span>🎯 ' + e.wpm + ' WPM</span><span class="lg">' + e.lang.toUpperCase() + '</span></div>'
      + '<div class="muted small">' + (a ? 'आपके ' + a + ' attempts' : 'अभी कोई attempt नहीं') + ' · FREE</div>'
      + '<button class="go" data-ex="' + esc(e.id) + '">' + PLAY + ' Start Test</button></div>';
  }
  function bindEx(app) { app.querySelectorAll('[data-ex]').forEach(function (b) { b.onclick = function () { H().nav('tx:exam:' + b.getAttribute('data-ex')); }; }); }

  /* ---------- 1. HUB (landing) ---------- */
  function hub() {
    var h = H(), s = h.st(), tx = s.typ.filter(function (x) { return x.src === 'tx'; });
    var best = 0, acc = 0; tx.forEach(function (x) { if (x.net > best) best = x.net; acc += (x.acc || 0); });
    var pop = (T.exams || []).filter(function (e) { return e.pop; });
    var body = '<div class="akt" style="display:flex;flex-direction:column;gap:14px">'
      + '<div class="akhero"><span class="badge">⌨️ AGRIKRANTI TYPING TEST · FREE</span><h1>Master Your<span>Typing Skills</span></h1>'
      + '<p>असली परीक्षा जैसे passages पर अभ्यास करें, अपनी speed और accuracy track करें। BSSC Steno, SSC CHSL, UPSSSC, RRB की पूरी तैयारी।</p>'
      + '<div class="cta"><button class="btnY" data-sr="tx:list">' + PLAY + ' Start Practicing</button><button class="btnO" data-sr="tx:ins">📊 Typing Insights</button><button class="btn" data-skshare="1" style="background:#25d366;color:#06240f;font-weight:800;border-color:#25d366">📲 Share करें</button></div>'
      + '<div class="akdemo"><b style="color:#fff">Live Typing Demo</b><div class="muted small" style="margin-bottom:8px">देखिए platform कैसे काम करता है</div><div class="term" id="demo"></div>'
      + '<div class="st3"><div><b style="color:var(--gold)" id="dw">0</b><span>WPM</span></div><div><b style="color:#3fcf5e" id="da">100%</b><span>Accuracy</span></div><div><b style="color:#c58cff" id="dt">0:00</b><span>Time</span></div></div></div></div>'
      + '<div class="nums"><div><b>' + (T.exams || []).length + '</b><span>Exam patterns</span></div><div><b>' + pool().filter(function (p) { return !p.locked; }).length + '</b><span>Practice passages</span></div><div><b>' + (best || '-') + '</b><span>आपकी Best Net WPM</span></div><div><b>' + tx.length + '</b><span>आपके Tests</span></div></div>'
      + '<h2 class="sec" style="margin:4px 0 0;text-align:center">Popular <span>Typing Exams</span></h2><div class="muted small" style="text-align:center">BSSC, SSC, UPSSSC के असली exam format पर अभ्यास</div>'
      + '<div class="grid">' + pop.map(examCard).join('') + '</div>'
      + '<button class="iconbtn" data-sr="tx:list" style="align-self:center;color:#ff8a4c;font-weight:800">View All Exams ›</button>'
      + '<div class="card"><b>🎓 Shorthand भी सीखें</b><div class="muted small">BSSC Stenographer - Beginner to Pro कोर्स: Hindi + English shorthand, dictation, mock skill test, Notes PDF.</div><div class="row2" style="margin-top:8px"><button class="btn" data-sr="home">🎓 Steno कोर्स खोलें</button><button class="btn ghost" data-sr="notes">📄 Notes</button></div></div>'
      + '</div>';
    h.page('', body);
    bindEx(app); demo();
  }
  function demo() {
    var el = document.getElementById('demo'); if (!el) return;
    var txt = 'The quick brown fox jumps over the lazy dog. Practice daily with Agrikranti to reach your target speed.', i = 0, t0 = Date.now();
    var iv = setInterval(function () {
      if (!document.body.contains(el)) { clearInterval(iv); return; }
      i = (i + 1) % (txt.length + 25); var k = Math.min(i, txt.length), sec = (Date.now() - t0) / 1000;
      el.innerHTML = '<span class="g">WPM: ' + (38 + (i % 9)) + '</span>  <span class="b">Accuracy: ' + (95 + (i % 4)) + '%</span>  <span class="y">Time: ' + mmss(sec % 300) + '</span><br><span class="g">' + esc(txt.slice(0, k)) + '</span><i></i><span class="m">' + esc(txt.slice(k)) + '</span>';
      var a = document.getElementById('dw'), b = document.getElementById('da'), c = document.getElementById('dt'); if (a) { a.textContent = 38 + (i % 9); b.textContent = (95 + (i % 4)) + '%'; c.textContent = mmss(sec % 300); }
    }, 140);
    H().run('demo', iv);
  }

  /* ---------- 2. EXAM LIST with filters ---------- */
  function list() {
    var h = H(), vens = []; (T.exams || []).forEach(function (e) { if (vens.indexOf(e.vendor) < 0) vens.push(e.vendor); });
    function opt(id, cur, arr) { return '<select id="' + id + '">' + arr.map(function (o) { return '<option value="' + o[0] + '"' + (cur === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>'; }
    var body = '<div class="akt" style="display:flex;flex-direction:column;gap:12px">'
      + '<div class="row2"><span style="font-size:30px;background:var(--card);border-radius:10px;padding:2px 8px">⌨️</span><div class="grow"><h2 class="sec" style="margin:0">Typing <span>Exams</span></h2><div class="muted small">असली exam passages पर अभ्यास करके speed और accuracy बढ़ाएँ।</div></div></div>'
      + '<div class="tools"><input type="search" id="fq" placeholder="🔍 Exam या board का नाम खोजें..." value="' + esc(F.q) + '">'
      + '<div class="sel">' + opt('fl', F.lang, [['', 'All Languages'], ['en', 'English'], ['hi', 'Hindi']]) + opt('fd', F.diff, [['', 'All Difficulties'], ['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard']]) + opt('fm', F.dur, [['', 'All Durations'], ['5', '5 min'], ['10', '10 min'], ['15', '15 min']]) + opt('fs', F.sort, [['rel', 'Relevance'], ['mine', 'Most attempted (आप)'], ['short', 'Shortest'], ['long', 'Longest']]) + '</div>'
      + '<div class="chips"><span style="font-size:15px">🏛️</span><button class="chip' + (F.ven ? '' : ' on') + '" data-v="">All</button>' + vens.map(function (v) { return '<button class="chip' + (F.ven === v ? ' on' : '') + '" data-v="' + esc(v) + '">' + esc(v) + '</button>'; }).join('') + '</div></div>'
      + '<div class="grid" id="el"></div></div>';
    h.page('', body);
    function draw() { var L = exams(); document.getElementById('el').innerHTML = L.length ? L.map(examCard).join('') : '<div class="card muted">इस filter में कोई exam नहीं मिला।</div>'; bindEx(app); }
    document.getElementById('fq').oninput = function () { F.q = this.value; draw(); };
    [['fl', 'lang'], ['fd', 'diff'], ['fm', 'dur'], ['fs', 'sort']].forEach(function (x) { document.getElementById(x[0]).onchange = function () { F[x[1]] = this.value; draw(); }; });
    app.querySelectorAll('[data-v]').forEach(function (b) { b.onclick = function () { F.ven = b.getAttribute('data-v'); app.querySelectorAll('[data-v]').forEach(function (c) { c.classList.toggle('on', c === b); }); draw(); }; });
    draw();
  }

  /* ---------- 3. EXAM page: choose a passage ---------- */
  function examPage(eid) {
    var h = H(), e = exById(eid); if (!e) return list();
    if (CUR.ex !== eid) { CUR.ex = eid; CUR.pid = null; }
    var L = pool(e.lang).sort(function (a, b) { return (a.locked ? 1 : 0) - (b.locked ? 1 : 0); });
    var body = '<div class="akt" style="display:flex;flex-direction:column;gap:12px">'
      + '<div class="row2"><span class="small" style="color:' + (navigator.onLine ? '#3fcf5e' : '#f2b705') + '">● ' + (navigator.onLine ? 'Connected' : 'Offline (फिर भी चलेगा)') + '</span><div class="grow"></div><span class="small">' + CLK + ' <b style="font-family:ui-monospace,monospace;font-size:16px">' + e.min + ':00</b></span></div>'
      + '<div class="card" style="padding:12px"><b>' + esc(e.title) + '</b><div class="muted small">' + esc(e.posts) + ' · ' + e.min + ' मिनट · लक्ष्य ' + e.wpm + ' WPM · गलती सीमा ' + e.err + '%</div><div class="small" style="margin-top:4px">ℹ️ ' + esc(e.note) + '</div></div>'
      + '<div class="bar1"><button class="bG" id="pst">' + PLAY + ' Start Test</button><button class="bS" id="prs">↻ Restart</button><span class="tg' + (CUR.train ? ' on' : '') + '" id="ptg"><span class="sw"></span>🎯 Training</span><div class="grow"></div><button class="iconbtn" id="phd">' + (CUR.prev ? '🙈 Hide Preview' : '👁️ Show Preview') + '</button></div>'
      + '<b>Choose a Passage</b><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">' + L.map(function (p) {
        var on = CUR.pid === p.id;
        return '<div class="pc' + (on ? ' on' : '') + '" data-p="' + esc(p.id) + '"><b>' + esc(p.title) + '</b><div class="lk"><span class="E">' + (p.lang === 'hi' ? 'H' : 'E') + '</span><span>' + p.words + ' words</span><span>' + p.lang + '</span><span class="df ' + p.level + '">' + DIFF[p.level] + '</span>' + (p.steno ? '<span class="pill g">Steno</span>' : '') + '</div>'
          + (CUR.prev ? '<p>' + (p.locked ? '🔒 BSSC Steno कोर्स खरीदने पर खुलेगा' : esc(p.text.slice(0, 110)) + '...') + '</p>' : '')
          + (on && !p.locked ? '<button class="bG" data-st="1" style="width:100%">' + PLAY + ' Start Exam</button>' : '') + '</div>'; }).join('') + '</div></div>';
    h.page('', body);
    app.querySelectorAll('[data-p]').forEach(function (c) { c.onclick = function (ev) { var p = passById(c.getAttribute('data-p')); if (p.locked) { if (h.canBuy() && confirm('यह passage BSSC Steno कोर्स में है। कोर्स खोलें?')) h.nav('home'); return; } if (ev.target.closest('[data-st]')) { modal(e, p); return; } CUR.pid = p.id; examPage(eid); }; });
    document.getElementById('pst').onclick = function () { var p = CUR.pid ? passById(CUR.pid) : L.filter(function (x) { return !x.locked; })[Math.floor(Math.random() * L.filter(function (x) { return !x.locked; }).length)]; if (p) modal(e, p); };
    document.getElementById('prs').onclick = function () { CUR.pid = null; examPage(eid); };
    document.getElementById('ptg').onclick = function () { CUR.train = !CUR.train; examPage(eid); };
    document.getElementById('phd').onclick = function () { CUR.prev = !CUR.prev; examPage(eid); };
  }

  /* ---------- 4. Instructions modal ---------- */
  function modal(e, p) {
    var tr = CUR.train, o = document.createElement('div'); o.className = 'akt-mod';
    var kb = get('akt_hikb', e.hiKb || 'rg');
    var qual = tr ? Math.min(150, p.words) : Math.ceil(e.wpm * e.min);
    o.innerHTML = '<div class="box"><div class="hd"><span style="font-size:22px;background:rgba(255,255,255,.18);border-radius:8px;padding:2px 8px">📖</span><div style="flex:1"><b>' + esc(e.title) + '</b><small>' + esc(p.title) + '</small></div><button class="cn" id="mx" style="background:none;font-size:18px">✕</button></div><div class="bd">'
      + '<div class="info">⚠️ ' + (tr ? 'Practice में समय सीमा नहीं है। काम पूरा होने पर <b>Submit</b> दबाएँ या पूरा passage टाइप करें। Qualify के लिए कम से कम <b>' + qual + ' शब्द</b> टाइप करें।' : 'समय: <b>' + e.min + ' मिनट</b>. लक्ष्य: <b>' + e.wpm + ' WPM</b> (कम से कम <b>' + qual + ' शब्द</b>), गलती सीमा ' + e.err + '%. समय खत्म होते ही test अपने आप submit होगा।') + '</div>'
      + (tr ? '<div class="tinfo"><b>🎯 Training Mode Enabled</b><br><small>समय सीमा नहीं। Virtual keyboard हर keystroke में मार्गदर्शन करेगा। Result "Training" नाम से save होगा।</small></div>' : '')
      + (e.lang === 'hi' ? '<div><b>⌨️ Hindi Keyboard Layout:</b> <select id="mkb"><option value="rg"' + (kb === 'rg' ? ' selected' : '') + '>Remington Gail (Mangal) - app में बदलेगा</option><option value="inscript"' + (kb === 'inscript' ? ' selected' : '') + '>Inscript / फोन का Hindi keyboard</option></select><div class="muted small">Remington Gail: computer/OTG keyboard पर English keys दबाएँ, app हिंदी बना देगा। Layout test के बीच न बदलें।</div></div>' : '')
      + '<b style="letter-spacing:.5px">EXAM INSTRUCTIONS</b><ul>'
      + '<li>"Start" दबाते ही test शुरू होगा, समय पहली key से चलेगा।</li><li>Passage को बिल्कुल वैसा ही टाइप करें, विराम चिह्न और space सहित।</li>'
      + '<li>' + (e.backspace ? 'गलती सुधारने के लिए Backspace का उपयोग कर सकते हैं।' : 'इस exam में Backspace बंद है।') + '</li><li>Copy / paste और tab बदलना मना है (tab बदलने पर चेतावनी दर्ज होगी)।</li>'
      + '<li>समय खत्म होने या पूरा passage टाइप होने पर test अपने आप खत्म होगा।</li><li>Screen fullscreen mode में खुलेगी ताकि ध्यान न भटके।</li><li>मोबाइल पर बेहतर अभ्यास के लिए OTG keyboard लगाएँ।</li></ul>'
      + '<label class="agree"><input type="checkbox" id="mag"><span>मैंने exam के नियम पढ़ और समझ लिए हैं। मैं test के दौरान सभी निर्देशों का पालन करूँगा/करूँगी।</span></label></div>'
      + '<div class="ft"><button class="cn" id="mc">Cancel</button><button class="ok" id="mok" disabled>' + PLAY + ' ' + (tr ? 'Start Training' : 'Start Test') + '</button></div></div>';
    document.body.appendChild(o);
    var close = function () { o.remove(); };
    o.querySelector('#mx').onclick = close; o.querySelector('#mc').onclick = close;
    o.querySelector('#mag').onchange = function () { o.querySelector('#mok').disabled = !this.checked; };
    o.querySelector('#mok').onclick = function () { var s = o.querySelector('#mkb'); if (s) set('akt_hikb', s.value); close(); H().pushR('tx:run'); runExam(e, p, tr, s ? s.value : 'rg'); };
  }

  /* ---------- 5. Exam screen ---------- */
  var QW = [['`~', '1!', '2@', '3#', '4$', '5%', '6^', '7&', '8*', '9(', '0)', '-_', '=+'], ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[{', ']}'], ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';:', '\'"'], ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',<', '.>', '/?']];
  function keyFor(ch) { if (ch === ' ') return { k: 'space', s: false }; if (/[A-Z]/.test(ch)) return { k: ch.toLowerCase(), s: true }; if (/[a-z]/.test(ch)) return { k: ch, s: false }; for (var r = 0; r < QW.length; r++) for (var c = 0; c < QW[r].length; c++) { var x = QW[r][c]; if (x.length === 2) { if (x[0] === ch) return { k: x, s: false }; if (x[1] === ch) return { k: x, s: true }; } } return null; }
  var AC = null; function click() { if (get('akt_mute', true)) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = 900; g.gain.value = 0.04; o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + 0.025); } catch (e) {} }

  function runExam(e, p, train, hikb) {
    var h = H(), lang = e.lang, rg = lang === 'hi' && hikb === 'rg';
    var need = train ? 0 : Math.ceil(e.wpm * e.min * 1.6), text = p.text;
    while (!train && text.split(/\s+/).length < need) text += ' ' + p.text;           // long tests: passage repeats, like the real software
    var W = text.split(/\s+/), total = e.min * 60, t0 = 0, done = false, keys = 0, inKeys = 0, warn = 0, fs = get('akt_fs', 18);
    var me = (typeof profile === 'function' && profile()) || {}, name = String(me.name || 'Student').toUpperCase();
    var tid = (Date.now().toString(16) + p.id).slice(-8);
    var o = document.createElement('div'); o.className = 'akt-run'; o.id = 'aktrun';
    o.innerHTML = '<div class="h1">Typing Test Id ' + tid + ' - ' + esc(p.title) + '</div>'
      + '<div class="h2"><span class="nm">' + esc(e.title) + '</span><span class="tm">' + (train ? 'Practice time:-' : 'Time left:-') + '<br><b id="rt">' + (train ? '0:00' : mmss(total)) + '</b></span><span class="us"><span class="av">' + esc(name.charAt(0)) + '</span><span style="overflow:hidden">' + esc(name.slice(0, 18)) + '</span></span></div>'
      + '<div class="tb"><button id="rm" title="sound">' + (get('akt_mute', true) ? '🔇' : '🔊') + '</button><span class="sp"></span><button id="rp">A⁺</button><button id="rmn">A⁻</button><button id="rr" title="restart">↻</button><span class="sp"></span><small id="rf">Font: ' + fs + 'px</small><div class="grow" style="flex:1"></div><button id="rk" title="keyboard guide" style="font-size:14px">' + (train ? '⌨️ Guide' : '') + '</button></div>'
      + '<div class="gb"><span>Keyboard Layout: ' + (lang === 'en' ? 'QWERTY' : rg ? 'Remington Gail' : 'Inscript / Unicode') + '</span><span>Language: ' + lang + '</span><span class="md' + (train ? '' : ' t') + '">' + (train ? '🎯 Training Mode' : '⏱ Test Mode') + '</span></div>'
      + '<div class="body"><div class="psg ' + lang + '" id="rpsg" style="font-size:' + fs + 'px">' + W.map(function (w, i) { return '<span class="w" data-i="' + i + '">' + esc(w) + '</span>'; }).join(' ') + '</div>'
      + '<textarea id="rta" class="' + lang + '" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" placeholder="' + (lang === 'hi' ? 'यहाँ टाइप करना शुरू करें...' : 'Start typing here...') + '" style="font-size:' + fs + 'px"></textarea>'
      + (train ? '<div class="vk" id="rvk"></div>' : '') + '</div>'
      + '<div class="ft"><button class="cx" id="rc">Cancel</button><small id="rs">' + W.length + ' शब्द' + (train ? '' : ' · लक्ष्य ' + e.wpm + ' WPM') + '</small><button class="sb" id="rsub">Submit</button></div>';
    document.body.appendChild(o);
    try { if (document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () {}); } catch (x) {}
    var ta = o.querySelector('#rta'), psg = o.querySelector('#rpsg'), rt = o.querySelector('#rt'), vk = o.querySelector('#rvk'), lastCur = -1;
    if (rg) ta.dataset.rg = '1'; var rgc = rg ? h.rgAttach(ta) : null;
    if (rg) h.rgLoad().then(function () { guide(); });
    ['paste', 'copy', 'cut', 'drop', 'contextmenu'].forEach(function (ev) { ta.addEventListener(ev, function (x) { x.preventDefault(); }); });
    ta.addEventListener('keydown', function (x) { if (!e.backspace && !train && (x.key === 'Backspace' || x.key === 'Delete')) { x.preventDefault(); return; } if (x.key.length === 1 || x.key === 'Backspace' || x.key === 'Enter') { keys++; click(); } if (x.key === 'Enter') x.preventDefault(); });
    function vis() { if (document.hidden && t0 && !done) warn++; }
    document.addEventListener('visibilitychange', vis);
    function el() { return t0 ? (Date.now() - t0) / 1000 : 0; }
    function tick() { var s = el(); rt.textContent = train ? mmss(s) : mmss(Math.max(0, total - s)); if (!train && s >= total) finish(true); }
    function paint() {
      var tw = ta.value.split(/\s+/), endsSp = /\s$/.test(ta.value), n = ta.value.trim() ? tw.filter(Boolean).length : 0, cur = endsSp ? n : Math.max(0, n - 1);
      var typed = ta.value.trim() ? ta.value.trim().split(/\s+/) : [];
      for (var i = Math.max(0, cur - 3); i < Math.min(W.length, Math.max(cur + 2, lastCur + 2)); i++) {
        var sp = psg.children[i]; if (!sp) continue; sp.className = 'w' + (i < cur ? (typed[i] === W[i] ? ' ok' : ' bad') : i === cur ? ' cur' : '');
      }
      if (cur !== lastCur) { if (cur < lastCur) for (var j = cur + 1; j <= lastCur + 1 && j < W.length; j++) psg.children[j].className = 'w'; var c = psg.children[Math.min(cur, W.length - 1)]; if (c) psg.scrollTop = Math.max(0, c.offsetTop - psg.offsetTop - 30); lastCur = cur; }
      if (cur >= W.length || (n === W.length && typed[W.length - 1] === W[W.length - 1])) finish(false);
      guide();
    }
    function guide() {
      if (!vk || vk.hidden) return;
      var v = ta.value, ref = W.join(' '), ok = ref.indexOf(v) === 0, rest = ok ? ref.slice(v.length) : null;
      var wStart = v.lastIndexOf(' ') + 1, wi = v.slice(0, wStart).trim() ? v.slice(0, wStart).trim().split(/\s+/).length : 0, word = W[Math.min(wi, W.length - 1)] || '', pos = v.length - wStart;
      var nx = '', kk = null, html = '';
      if (lang === 'en') {
        nx = rest === null ? '⌫' : (rest.charAt(0) || ''); kk = rest === null ? null : keyFor(nx);
        html = '<div class="nx">Next key: <b>' + (nx === ' ' ? '␣' : nx === '⌫' ? '⌫ Backspace' : esc(nx)) + '</b></div><div class="wd"><small>WORD:</small>' + word.split('').map(function (c, i) { var kf = keyFor(c); return '<span class="' + (i === pos && ok ? 'c' : i < pos ? 'd' : '') + '">' + esc(c) + '<i>' + (kf && kf.s ? '⇧+' : '') + esc(c.toUpperCase()) + '</i></span>'; }).join('') + '</div>'
          + QW.map(function (r) { return '<div class="kr">' + r.map(function (k) { var on = kk && kk.k === k; return '<span class="' + (on ? 'on' : '') + '">' + (k.length === 2 ? '<small>' + esc(k[1]) + '</small>' + esc(k[0]) : esc(k.toUpperCase())) + '</span>'; }).join('') + '</div>'; }).join('')
          + '<div class="kr"><span class="' + (kk && kk.s ? 'sh' : '') + '" style="max-width:80px">⇧ Shift</span><span class="' + (kk && kk.k === 'space' ? 'on' : '') + '" style="max-width:220px;flex:4">Space</span><span class="' + (nx === '⌫' ? 'on' : '') + '" style="max-width:70px">⌫</span></div>';
      } else if (rg && h.rg()) {
        var RG = h.rg(), hit = null;
        if (rest !== null) { var ch = rest.charAt(0); if (ch === ' ') hit = { vk: 'SPACE', s: false, t: '␣' };
          else { var seq = rest.slice(0, 2); if (seq.charAt(1) === 'ि') { hit = findRG(RG, 'ि'); if (hit) hit.t = 'ि (पहले)'; }
            if (!hit) { var best = ''; Object.keys(RG.base).forEach(function (k) { var val = RG.base[k]; if (val && val.length > best.length && rest.indexOf(val) === 0 && k.indexOf('A') < 0) { best = val; hit = { id: k }; } }); if (hit) { var pr = hit.id.split('|'); hit = { vk: pr[1], s: pr[0].indexOf('S') >= 0, t: best }; } } } }
        html = '<div class="nx">Next: <b>' + (rest === null ? '⌫' : hit ? esc(hit.t) : esc(rest.charAt(0) || '✓')) + '</b>' + (hit && hit.vk && hit.vk !== 'SPACE' ? ' <span>key: <b>' + (hit.s ? '⇧+' : '') + esc(hit.vk) + '</b></span>' : '') + '</div><div class="wd"><small>WORD:</small><span class="c" style="font-family:Mangal,\'Noto Sans Devanagari\',sans-serif;font-size:20px">' + esc(word) + '</span></div><div id="rgk">' + h.rgChart(true) + '</div>';
        vk.innerHTML = html;
        if (hit) { var sp = vk.querySelector('[data-rk="' + hit.vk + '"]'); if (sp) sp.classList.add('on'); if (hit.s) { var sh = vk.querySelector('[data-rk=SHIFT]'); if (sh) sh.classList.add('sh'); } }
        if (rest === null) { var bk = vk.querySelector('[data-rk=BKSP]'); if (bk) bk.classList.add('on'); }
        return;
      } else {
        html = '<div class="nx">अगला अक्षर: <b style="font-family:Mangal,\'Noto Sans Devanagari\',sans-serif">' + (rest === null ? '⌫' : esc(rest.charAt(0) === ' ' ? '␣' : rest.charAt(0))) + '</b></div><div class="wd"><small>WORD:</small><span class="c" style="font-family:Mangal,\'Noto Sans Devanagari\',sans-serif;font-size:20px">' + esc(word) + '</span></div><div class="muted small" style="text-align:center">Inscript / फोन keyboard में virtual keyboard guide नहीं दिखता।</div>';
      }
      vk.innerHTML = html;
    }
    function findRG(RG, val) { var id = null; Object.keys(RG.base).forEach(function (k) { if (!id && RG.base[k] === val && k.indexOf('A') < 0) id = k; }); if (!id) return null; var pr = id.split('|'); return { vk: pr[1], s: pr[0].indexOf('S') >= 0 }; }
    if (vk) vk.addEventListener('click', function (ev) { var b = ev.target.closest('[data-rk]'); if (!b || !rgc) return; ev.preventDefault(); var k = b.getAttribute('data-rk'); if (k === 'SHIFT') { vk.dataset.sh = vk.dataset.sh ? '' : '1'; return; } keys++; if (k === 'SPACE' || k === 'BKSP') rgc.press(k); else { rgc.press((vk.dataset.sh ? 'S' : '') + '|' + k); vk.dataset.sh = ''; } ta.focus(); });
    ta.addEventListener('input', function (ev) { if (!t0) { t0 = Date.now(); h.run('akt', setInterval(tick, 500)); } if (ev && ev.inputType) inKeys += (ev.data ? ev.data.length : 1); paint(); });
    o.querySelector('#rm').onclick = function () { var m = !get('akt_mute', true); set('akt_mute', m); this.textContent = m ? '🔇' : '🔊'; ta.focus(); };
    function font(d) { fs = Math.max(13, Math.min(30, fs + d)); set('akt_fs', fs); psg.style.fontSize = ta.style.fontSize = fs + 'px'; o.querySelector('#rf').textContent = 'Font: ' + fs + 'px'; ta.focus(); }
    o.querySelector('#rp').onclick = function () { font(2); }; o.querySelector('#rmn').onclick = function () { font(-2); };
    o.querySelector('#rr').onclick = function () { if (t0 && !confirm('Test फिर से शुरू करें? अभी का टाइप मिट जाएगा।')) return; cleanup(); runExam(e, p, train, hikb); };
    o.querySelector('#rk').onclick = function () { if (vk) { vk.hidden = !vk.hidden; guide(); } };
    o.querySelector('#rc').onclick = function () { if (!t0 || confirm('Test छोड़ें? Result save नहीं होगा।')) { cleanup(); H().back(); } };
    o.querySelector('#rsub').onclick = function () { if (!t0) { alert('पहले टाइप करना शुरू करें।'); return; } if (!confirm('Test submit करें?')) return; finish(false); };
    function cleanup() { done = true; document.removeEventListener('visibilitychange', vis); h.stop(); var r = document.getElementById('aktrun'); if (r) r.remove(); try { if (document.fullscreenElement) document.exitFullscreen(); } catch (x) {} }
    function finish(timeUp) {
      if (done) return; var secs = Math.max(1, train ? el() : Math.min(total, el())), typed = ta.value; cleanup();
      LAST = result(e, p, train, typed, text, secs, Math.max(keys, inKeys), warn, timeUp);
      H().setR('tx:res'); resultPage();
    }
    RUNNING = { cleanup: cleanup };
    setTimeout(function () { ta.focus(); guide(); }, 50);
  }
  var RUNNING = null;

  function result(e, p, train, typed, refText, secs, keys, warn, timeUp) {
    var h = H(), mins = secs / 60, r = h.compare(refText, typed, e.lang, { partial: true });
    var chars = typed.trim().length, full = r.c.wr + r.c.om + r.c.ex, half = r.c.sp, errW = full + half * 0.5;
    var gross = Math.round(chars / 5 / mins), net = Math.max(0, Math.round((chars / 5 - errW) / mins));
    var errPct = r.refN ? Math.round(errW / r.refN * 1000) / 10 : 0, acc = r.refN ? Math.round(r.c.ok / r.refN * 1000) / 10 : 0;
    var words = r.typedN, qualW = train ? Math.min(150, p.words) : Math.ceil(e.wpm * e.min);
    var pass = train ? (words >= qualW && errPct <= e.err) : (net >= e.wpm && errPct <= e.err);
    var mis = r.ops.filter(function (x) { return x.t === 'wr' || x.t === 'sp'; }).slice(0, 30).map(function (x) { return { r: x.r, w: x.w }; });
    var rec = { t: Date.now(), d: todayIST(), lang: e.lang, pid: p.id, ex: e.id, src: 'tx', mode: train ? 'training' : 'test', min: Math.round(mins * 10) / 10, gross: gross, net: net, errPct: errPct, acc: acc, keys: keys, kdph: Math.round(keys / mins * 60), words: words, full: full, half: half, warn: warn, pass: pass, mis: mis };
    var s = h.st(); s.typ.push(rec); if (s.typ.length > 300) s.typ = s.typ.slice(-300); h.save(s); try { hit('skill-typing-test'); } catch (x) {}
    return { rec: rec, r: r, e: e, p: p, train: train, timeUp: timeUp, qualW: qualW };
  }

  /* ---------- 6. Result ---------- */
  function resultPage() {
    var h = H(); if (!LAST) return hub();
    var x = LAST.rec, e = LAST.e, p = LAST.p;
    var share = 'Agrikranti Typing Test\n' + e.title + '\nNet Speed: ' + x.net + ' WPM | Accuracy: ' + x.acc + '%\nApna test do: https://kumarvsaditya-droid.github.io/Agrikranti/?go=skills';
    var body = '<div class="akt" style="display:flex;flex-direction:column;gap:12px">'
      + '<div class="verd ' + (x.pass ? 'p' : 'f') + '"><b>' + (x.pass ? '✅ QUALIFIED' : '⚠️ NOT QUALIFIED YET') + '</b><div class="small">' + esc(e.title) + ' · ' + esc(p.title) + ' · ' + (LAST.train ? 'Training' : 'Test') + (LAST.timeUp ? ' · समय समाप्त' : '') + '</div><div class="small muted" style="margin-top:4px">' + (LAST.train ? 'Training लक्ष्य: कम से कम ' + LAST.qualW + ' शब्द, गलती ≤ ' + e.err + '%' : 'लक्ष्य: Net ' + e.wpm + ' WPM और गलती ≤ ' + e.err + '% (अभ्यास अनुमान, अंतिम नियम आयोग की सूचना से देखें)') + '</div></div>'
      + '<div class="rt"><div><b>' + x.net + '</b><span>Net WPM</span></div><div><b>' + x.gross + '</b><span>Gross WPM</span></div><div><b style="color:#3fcf5e">' + x.acc + '%</b><span>Accuracy</span></div><div><b style="color:#ff6b6b">' + x.errPct + '%</b><span>गलती</span></div><div><b>' + x.words + '</b><span>टाइप शब्द</span></div><div><b>' + x.keys + '</b><span>Key depressions</span></div><div><b>' + x.kdph + '</b><span>KDPH</span></div><div><b>' + mmss(x.min * 60) + '</b><span>समय</span></div></div>'
      + '<div class="card"><b>📐 गणना कैसे हुई</b><div class="small" style="margin-top:4px">Gross WPM = (टाइप किए अक्षर ÷ 5) ÷ मिनट। Net WPM = (अक्षर ÷ 5 − गलतियाँ) ÷ मिनट। Full mistake = 1, Half mistake (spelling) = ½. Full: ' + x.full + ' · Half: ' + x.half + '.' + (x.warn ? ' <b style="color:var(--gold)">⚠️ Test के दौरान ' + x.warn + ' बार tab/app बदला गया।</b>' : '') + '</div></div>'
      + '<div class="card">' + h.resTable(LAST.r) + '</div><div class="card"><b>🔍 Error highlighting</b>' + h.diffHtml(LAST.r) + '</div>'
      + '<div class="row2"><button class="btn gold" id="ra">↻ दोबारा</button><button class="btn" id="rn">➡️ अगला passage</button><button class="btn ghost" data-sr="tx:ins">📊 Insights</button><button class="btn ghost" data-sr="tx:list">📋 सभी Exams</button><a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(share) + '">📤 WhatsApp</a></div></div>';
    h.page('📋 Typing <span>Result</span>', body);
    document.getElementById('ra').onclick = function () { CUR.train = LAST.train; H().setR('tx:exam:' + e.id); modal(e, p); };
    document.getElementById('rn').onclick = function () { var L = pool(e.lang).filter(function (q) { return !q.locked; }), i = L.map(function (q) { return q.id; }).indexOf(p.id); CUR.pid = (L[(i + 1) % L.length] || {}).id; H().setR('tx:exam:' + e.id); examPage(e.id); };
  }

  /* ---------- 7. Insights ---------- */
  function insights() {
    var h = H(), all = h.st().typ.filter(function (x) { return x.src === 'tx'; });
    var body = '<div class="akt" style="display:flex;flex-direction:column;gap:12px">';
    if (!all.length) body += '<div class="card muted">अभी कोई typing test नहीं दिया। पहला test दें, फिर यहाँ आपका पूरा विश्लेषण दिखेगा।</div><button class="btnY" data-sr="tx:list">' + PLAY + ' Start Practicing</button>';
    else {
      var best = { en: 0, hi: 0 }, acc = 0, mins = 0, pass = 0, mw = {};
      all.forEach(function (x) { if (x.net > best[x.lang]) best[x.lang] = x.net; acc += x.acc || 0; mins += x.min || 0; if (x.pass) pass++; (x.mis || []).forEach(function (m) { var k = m.r + ' → ' + m.w; mw[k] = (mw[k] || 0) + 1; }); });
      var top = Object.keys(mw).sort(function (a, b) { return mw[b] - mw[a]; }).slice(0, 10);
      var byEx = {}; all.forEach(function (x) { var b = byEx[x.ex] || (byEx[x.ex] = { n: 0, best: 0, last: 0 }); b.n++; if (x.net > b.best) b.best = x.net; b.last = x.net; });
      body += '<div class="rt"><div><b>' + all.length + '</b><span>कुल tests</span></div><div><b>' + (best.hi || '-') + '</b><span>Best हिंदी Net WPM</span></div><div><b>' + (best.en || '-') + '</b><span>Best English Net WPM</span></div><div><b>' + Math.round(acc / all.length) + '%</b><span>औसत accuracy</span></div><div><b>' + Math.round(mins) + '</b><span>कुल मिनट</span></div><div><b>' + pass + '</b><span>Qualified</span></div></div>'
        + ['hi', 'en'].map(function (l) { var L = all.filter(function (x) { return x.lang === l; }); return L.length ? '<div class="card"><b>📈 ' + h.langName(l) + ' Net WPM trend</b>' + h.spark(L.slice(-20).map(function (x) { return x.net; })) + '<b class="small">Accuracy %</b>' + h.spark(L.slice(-20).map(function (x) { return x.acc; }), 100) + '</div>' : ''; }).join('')
        + '<div class="card"><b>🏛️ Exam-wise</b><table class="t" style="margin-top:6px"><tr><th>Exam</th><th>Tests</th><th>Best</th><th>Last</th></tr>' + Object.keys(byEx).map(function (k) { var e = exById(k) || { title: k }; return '<tr><td>' + esc(e.title) + '</td><td>' + byEx[k].n + '</td><td>' + byEx[k].best + '</td><td>' + byEx[k].last + '</td></tr>'; }).join('') + '</table></div>'
        + '<div class="card"><b>🔁 बार बार होने वाली गलतियाँ</b>' + (top.length ? top.map(function (k) { return '<div class="small" style="margin-top:4px">' + esc(k) + ' <span class="muted">(' + mw[k] + ' बार)</span></div>'; }).join('') : '<div class="muted small">कोई बार बार होने वाली गलती नहीं।</div>') + '</div>'
        + '<div class="card"><b>🕘 आखिरी tests</b><table class="t" style="margin-top:6px"><tr><th>तारीख</th><th>Mode</th><th>Net</th><th>Acc</th></tr>' + all.slice(-10).reverse().map(function (x) { return '<tr><td>' + new Date(x.t).toLocaleDateString('en-IN') + '</td><td>' + (x.mode === 'training' ? 'Training' : 'Test') + '</td><td>' + x.net + '</td><td>' + x.acc + '%</td></tr>'; }).join('') + '</table></div>';
    }
    h.page('📊 Typing <span>Insights</span>', body + '</div>');
  }

  window.AKT = {
    route: function (a) {
      css(); var h = H();
      if (!T) { h.page('', '<div class="card muted">Typing tests लोड हो रहे हैं...</div>'); load().then(function () { if (/^tx/.test(h.R())) AKT.route(h.R().split(':')); }); return; }
      var sub = a[1] || '';
      if (sub === 'list') return list();
      if (sub === 'exam') return examPage(a[2]);
      if (sub === 'res') return resultPage();
      if (sub === 'ins') return insights();
      if (sub === 'run') { h.setR('tx:list'); return list(); }   // reload during a run: back to list
      return hub();
    },
    guard: function (R) { if (R === 'tx:run' && document.getElementById('aktrun')) { if (confirm('Test छोड़ें? Result save नहीं होगा।')) { if (RUNNING) RUNNING.cleanup(); return false; } return true; } return false; }
  };
})();
