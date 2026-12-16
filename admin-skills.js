/* Agrikranti Admin - SKILLS (BSSC Stenographer) course editor.
   Public file: skills/course.json (free lessons/passages + locked stubs + settings)
   Paid file:   skills/steno.bin  (AES-GCM with item key HMAC(master,'item|steno') = key the payment server gives buyers)
   Media:       skills/media/*  (public files: charts, audio, PDFs) */
(function () {
  var CID = 'steno', SC = null, SP = null, SK = null, SUB = 'lessons', DIRTY = false;
  function q(id) { return document.getElementById(id); }
  function lines(t) { return String(t || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  function cols(l) { return l.split('|').map(function (x) { return x.trim(); }); }
  function wc(t) { return String(t || '').trim().split(/\s+/).filter(Boolean).length; }
  function needPin(cb) {
    if (PINK) return cb();
    var saved = ls('ak_admin_pin');
    if (saved) { M.innerHTML = '<div class="card muted">PIN जाँच हो रहा है...</div>'; pinUnlock(saved).then(function (k) { PINK = k; cb(); }).catch(function () { ls('ak_admin_pin', null); needPin(cb); }); return; }
    M.innerHTML = '<div class="card"><h2>🎓 Skills - Admin PIN डालें</h2><p class="muted small">Paid पाठ और passages lock (encrypt) करने के लिए Admin PIN चाहिए।</p><input id="pin" type="password" inputmode="numeric" maxlength="12" placeholder="Admin PIN"><div class="row" style="margin-top:10px"><button class="btn" id="pg">खोलें</button></div></div>';
    q('pg').onclick = function () { var v = q('pin').value.trim(); pinUnlock(v).then(function (k) { PINK = k; ls('ak_admin_pin', v); cb(); }).catch(function () { toast('❌ PIN गलत है'); }); };
  }
  function readBin(path) {
    return gh('/contents/' + path + '?ref=main&t=' + Date.now()).then(function (j) {
      if (!j) return null;
      if (j.content && j.encoding === 'base64') return AK.b64d(j.content.replace(/\n/g, ''));
      return fetch(j.download_url + '?t=' + Date.now()).then(function (r) { return r.arrayBuffer(); }).then(function (b) { return new Uint8Array(b); });
    });
  }
  function loadAll() {
    M.innerHTML = '<div class="card muted">Skills course लोड हो रहा है...</div>';
    return payMasterKey().then(function (MK) { if (!MK) throw new Error('Master चाबी नहीं मिली (payMasterW)'); return itemKey(MK, CID); }).then(function (k) { SK = k;
      return Promise.all([readFile('skills/course.json'), readBin('skills/steno.bin')]); })
      .then(function (r) { SC = r[0] ? JSON.parse(r[0]) : { v: 1, course: {}, exam: {}, practice: [], systems: {}, levels: [], lessons: [], passages: [] };
        if (!r[1]) { SP = { v: 1, lessons: [], passages: [] }; return; }
        return AK.rawKey(SK).then(function (k) { return AK.aesDec(k, r[1]); }).then(function (u) { SP = JSON.parse(new TextDecoder().decode(u)); }); });
  }
  function allLessons() { var m = {}; (SP.lessons || []).forEach(function (l) { m[l.id] = l; }); var out = (SC.lessons || []).map(function (l) { return m[l.id] || l; }); (SP.lessons || []).forEach(function (l) { if (!out.some(function (x) { return x.id === l.id; })) out.push(l); }); return out; }
  function allPass() { var m = {}; (SP.passages || []).forEach(function (l) { m[l.id] = l; }); var out = (SC.passages || []).map(function (l) { return m[l.id] || l; }); (SP.passages || []).forEach(function (l) { if (!out.some(function (x) { return x.id === l.id; })) out.push(l); }); return out; }
  function setAll(kind, list) {
    var free = list.filter(function (x) { return x.free; }), paid = list.filter(function (x) { return !x.free; });
    var keys = kind === 'lessons' ? ['id', 'lang', 'sys', 'level', 'title', 'status'] : ['id', 'lang', 'sys', 'title', 'level', 'words', 'wpm', 'transMin', 'use'];
    SC[kind] = free.map(function (x) { var y = Object.assign({}, x); delete y.locked; return y; }).concat(paid.map(function (x) { var y = { locked: true }; keys.forEach(function (k) { if (x[k] !== undefined) y[k] = x[k]; }); return y; }));
    SP[kind] = paid.map(function (x) { var y = Object.assign({}, x); delete y.locked; return y; });
    DIRTY = true;
  }
  function publish(msg) {
    toast('Skills save हो रहा है...', 30000);
    var enc = new TextEncoder().encode(JSON.stringify(SP));
    return AK.rawKey(SK).then(function (k) { return AK.aesEnc(k, enc); })
      .then(function (e) { return putFile('skills/steno.bin', AK.b64e(e), 'Admin: skills paid ' + msg); })
      .then(function () { return putFile('skills/course.json', b64(JSON.stringify(SC, null, 1)), 'Admin: skills ' + msg); })
      .then(function () { DIRTY = false; toast('✅ Skills save हो गया। 1 - 2 मिनट में app में दिखेगा।', 6000); })
      .catch(function (e) { toast('❌ Save नहीं हुआ: ' + e.message, 12000); alert('Save नहीं हुआ: ' + e.message); throw e; });
  }
  function uploadMedia(file, maxMb) {
    return new Promise(function (res, rej) {
      if (!file) return res(null);
      if (file.size > (maxMb || 20) * 1048576) return rej(new Error('File ' + (maxMb || 20) + ' MB से छोटी होनी चाहिए'));
      var safe = file.name.replace(/[^A-Za-z0-9._-]+/g, '_'), path = 'skills/media/' + Date.now().toString(36) + '_' + safe, fr = new FileReader();
      fr.onload = function () { toast('Upload हो रहा है... (' + Math.round(file.size / 1024) + ' KB)', 120000); putFile(path, fr.result.split(',')[1], 'Admin: skills media ' + safe).then(function () { toast('✅ Upload हो गया', 3000); res(path); }).catch(rej); };
      fr.onerror = function () { rej(new Error('File पढ़ी नहीं जा सकी')); };
      fr.readAsDataURL(file);
    });
  }
  function tabs() {
    return '<div class="card"><h2>🎓 Skills - BSSC Stenographer</h2><div class="muted small">Free पाठ/passages सबको दिखेंगे। Paid वाले अपने आप lock (encrypt) होकर सिर्फ ₹' + priceOf() + ' payment वाले students के फोन में खुलेंगे। Charts, audio और PDF (media) public files हैं, इसलिए केवल वही सामग्री डालें जिसके उपयोग का आपको अधिकार है।</div>'
      + '<div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px">' + [['lessons', '📘 पाठ'], ['passages', '🎧 Passages'], ['settings', '⚙️ Course सेटिंग'], ['tools', '💾 Import / Backup']].map(function (t) { return '<button class="btn ' + (SUB === t[0] ? 'gold' : 'ghost') + ' small" data-sub="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div></div>';
  }
  function bindTabs() { M.querySelectorAll('[data-sub]').forEach(function (b) { b.onclick = function () { SUB = b.getAttribute('data-sub'); draw(); }; }); }
  function notesBooks() { return (C.ebooks || []).filter(function (x) { return x.keyOf === CID && x.enc; }); }
  function notesBook() { return notesBooks()[0]; }
  function priceOf() { var e = (C.ebooks || []).filter(function (x) { return x.id === CID; })[0]; return e ? e.price : 49; }
  function draw() { ({ lessons: lessonsView, passages: passView, settings: settingsSk, tools: toolsView }[SUB] || lessonsView)(); }

  function lessonsView() {
    var L = allLessons(), h = tabs() + '<div class="card"><div class="row"><b style="flex:1">कुल पाठ: ' + L.length + ' (Free ' + L.filter(function (x) { return x.free; }).length + ')</b><button class="btn" id="addL">+ नया पाठ</button></div>' + (SP.lessons.length === 0 && L.some(function (x) { return x.locked; }) ? '<div class="warn" style="margin-top:8px">Paid पाठों की सामग्री अभी lock नहीं हुई है (steno.bin नहीं मिली)। "💾 Import / Backup" से starter file डालें या Claude को "🔑 Test Series Keys" से STENO key भेजें।</div>' : '') + '</div>';
    ['hi', 'en'].forEach(function (lg) { h += '<div class="card"><h3>' + (lg === 'hi' ? 'हिंदी आशुलिपि' : 'English (Pitman)') + '</h3>';
      L.forEach(function (l, i) { if (l.lang !== lg) return; h += '<div style="border-top:1px solid var(--line);padding:6px 0" class="row"><span style="flex:1"><b>' + esc(l.id) + '</b> · L' + l.level + ' · ' + esc(l.title) + '<br><span class="muted small">' + (l.free ? 'FREE' : 'Paid') + ' · ' + esc(l.status || 'draft') + (l.locked ? ' · ⚠️ सामग्री नहीं मिली' : '') + ' · charts ' + ((l.charts || []).length) + '</span></span><button class="btn ghost small" data-el="' + esc(l.id) + '">Edit</button><button class="btn red small" data-dl="' + esc(l.id) + '">हटाएं</button></div>'; });
      h += '</div>'; });
    M.innerHTML = h; bindTabs();
    q('addL').onclick = function () { lessonForm(null); };
    M.querySelectorAll('[data-el]').forEach(function (b) { b.onclick = function () { lessonForm(b.getAttribute('data-el')); }; });
    M.querySelectorAll('[data-dl]').forEach(function (b) { b.onclick = function () { if (!confirm('यह पाठ हटाएं?')) return; setAll('lessons', allLessons().filter(function (x) { return x.id !== b.getAttribute('data-dl'); })); publish('lesson removed').then(draw); }; });
  }
  function lessonForm(id) {
    var L = allLessons(), l = id ? L.filter(function (x) { return x.id === id; })[0] : { id: '', lang: 'hi', level: 1, title: '', free: false, status: 'draft', theory: '', hinglish: '', charts: [], examples: [], anim: [], exercise: [], quiz: [], source: '' };
    var j = function (a, f) { return (a || []).map(f).join('\n'); };
    M.innerHTML = tabs() + '<div class="card"><h2>' + (id ? 'पाठ Edit: ' + esc(id) : 'नया पाठ') + '</h2>'
      + '<div class="grid2"><div><label>भाषा</label><select id="fl"><option value="hi"' + (l.lang === 'hi' ? ' selected' : '') + '>हिंदी</option><option value="en"' + (l.lang === 'en' ? ' selected' : '') + '>English (Pitman)</option></select></div><div><label>Level (1-10)</label><input id="fv" type="number" min="1" max="10" value="' + esc(l.level) + '"></div></div>'
      + '<label>शीर्षक</label><input id="ft" value="' + esc(l.title) + '">'
      + '<div class="grid2"><div><label>स्थिति</label><select id="fs">' + [['draft', 'Draft (पुस्तक से मिलाना बाकी)'], ['needs-chart', 'चार्ट जुड़ना बाकी'], ['needs-source', 'पुस्तक से जुड़ना बाकी'], ['verified', 'पुस्तक से verified']].map(function (o) { return '<option value="' + o[0] + '"' + (l.status === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div><div><label>&nbsp;</label><label style="color:var(--ink)"><input type="checkbox" id="ff"' + (l.free ? ' checked' : '') + '> FREE (सबको दिखे)</label></div></div>'
      + '<label>स्रोत (पुस्तक, edition, पेज)</label><input id="fsrc" value="' + esc(l.source || '') + '">'
      + '<label>सूचना पट्टी (वैकल्पिक)</label><input id="fn" value="' + esc(l.note || '') + '">'
      + '<label>Theory (हर नई लाइन = नया पैराग्राफ, "- " से bullet, **मोटा**)</label><textarea id="fth" style="min-height:160px">' + esc(l.theory || '') + '</textarea>'
      + '<label>आसान Hinglish व्याख्या</label><textarea id="fhg">' + esc(l.hinglish || '') + '</textarea>'
      + '<label>Symbol charts (हर लाइन: path | caption | स्रोत)</label><textarea id="fch">' + esc(j(l.charts, function (c) { return [c.src, c.cap || '', c.source || ''].join(' | '); })) + '</textarea><input type="file" id="fchu" accept="image/*,application/pdf"><div class="muted small">फोटो/PDF चुनें, upload होकर ऊपर लाइन जुड़ जाएगी। केवल अपनी पुस्तक के प्रामाणिक चार्ट डालें।</div>'
      + '<label>Examples (हर लाइन: शब्द | व्याख्या | image path वैकल्पिक)</label><textarea id="fex">' + esc(j(l.examples, function (e) { return [e.w, e.note || '', e.img || ''].join(' | ').replace(/ \| $/, ''); })) + '</textarea>'
      + '<label>Stroke animation (हर लाइन: SVG path d | caption) - वैकल्पिक, केवल सत्यापित stroke</label><textarea id="fan">' + esc(j(l.anim, function (a) { return a.d + ' | ' + (a.cap || ''); })) + '</textarea>'
      + '<label>Practice exercise + उत्तर कुंजी (हर लाइन: प्रश्न | उत्तर)</label><textarea id="fpe">' + esc(j(l.exercise, function (e) { return e.q + ' | ' + e.a; })) + '</textarea>'
      + '<label>Revision test MCQ (हर लाइन: प्रश्न | A | B | C | D | सही नंबर 1-4)</label><textarea id="fq">' + esc(j(l.quiz, function (x) { return [x.q].concat(x.o).concat([x.a + 1]).join(' | '); })) + '</textarea>'
      + '<div class="row" style="margin-top:12px"><button class="btn" id="fsave">💾 Save</button><button class="btn ghost" id="fcan">रद्द</button></div></div>';
    bindTabs(); q('fcan').onclick = draw;
    q('fchu').onchange = function () { var f = this.files[0]; uploadMedia(f, 20).then(function (p) { if (p) q('fch').value = (q('fch').value.trim() ? q('fch').value.trim() + '\n' : '') + p + ' | ' + f.name.replace(/\.[^.]+$/, '') + ' | '; }).catch(function (e) { toast('❌ ' + e.message, 8000); }); };
    q('fsave').onclick = function () {
      var lang = q('fl').value, y = Object.assign({}, l);
      if (!id) { var n = allLessons().filter(function (x) { return x.lang === lang; }).length + 1, nid; do { nid = (lang === 'hi' ? 'HI-' : 'EN-') + ('0' + n).slice(-2); n++; } while (allLessons().some(function (x) { return x.id === nid; })); y.id = nid; }
      y.lang = lang; y.sys = lang === 'hi' ? 'hindi' : 'pitman'; y.level = Math.max(1, Math.min(10, +q('fv').value || 1)); y.title = q('ft').value.trim(); y.status = q('fs').value; y.free = q('ff').checked; y.source = q('fsrc').value.trim(); y.note = q('fn').value.trim(); if (!y.note) delete y.note;
      y.theory = q('fth').value; y.hinglish = q('fhg').value; delete y.locked;
      y.charts = lines(q('fch').value).map(function (x) { var c = cols(x); return { src: c[0], cap: c[1] || '', source: c[2] || '' }; });
      y.examples = lines(q('fex').value).map(function (x) { var c = cols(x); var o = { w: c[0], note: c[1] || '' }; if (c[2]) o.img = c[2]; return o; });
      y.anim = lines(q('fan').value).map(function (x) { var c = cols(x); return { d: c[0], cap: c[1] || '' }; });
      y.exercise = lines(q('fpe').value).map(function (x) { var c = cols(x); return { q: c[0], a: c.slice(1).join(' | ') }; });
      var bad = 0; y.quiz = lines(q('fq').value).map(function (x) { var c = cols(x); if (c.length < 4) { bad++; return null; } var a = (+c[c.length - 1] || 1) - 1, o = c.slice(1, c.length - 1); if (a < 0 || a >= o.length) bad++; return { q: c[0], o: o, a: Math.max(0, Math.min(o.length - 1, a)) }; }).filter(Boolean);
      if (!y.title) { toast('शीर्षक डालें'); return; } if (bad) { toast('❌ Revision test की ' + bad + ' लाइन सही format में नहीं'); return; }
      var list = allLessons(), ix = list.map(function (x) { return x.id; }).indexOf(y.id); if (ix >= 0) list[ix] = y; else list.push(y);
      setAll('lessons', list); publish('lesson ' + y.id).then(draw);
    };
  }

  function passView() {
    var P = allPass(), h = tabs() + '<div class="card"><div class="row"><b style="flex:1">कुल passages: ' + P.length + '</b><button class="btn" id="addP">+ नया passage</button></div><div class="muted small">हिंदी और English passages अलग रखे जाते हैं। हर passage डिक्टेशन, ट्रांसक्रिप्शन और टाइपिंग तीनों में काम आ सकता है।</div></div>';
    ['hi', 'en'].forEach(function (lg) { h += '<div class="card"><h3>' + (lg === 'hi' ? 'हिंदी' : 'English') + '</h3>';
      P.forEach(function (p) { if (p.lang !== lg) return; h += '<div style="border-top:1px solid var(--line);padding:6px 0" class="row"><span style="flex:1"><b>' + esc(p.id) + '</b> · ' + esc(p.title) + '<br><span class="muted small">' + (p.free ? 'FREE' : 'Paid') + ' · ' + p.words + ' शब्द · ' + p.wpm + ' WPM · ' + esc(p.level) + (p.audio ? ' · 🎵 audio' : '') + (p.locked ? ' · ⚠️ सामग्री नहीं मिली' : '') + '</span></span><button class="btn ghost small" data-ep="' + esc(p.id) + '">Edit</button><button class="btn red small" data-dp2="' + esc(p.id) + '">हटाएं</button></div>'; });
      h += '</div>'; });
    M.innerHTML = h; bindTabs();
    q('addP').onclick = function () { passForm(null); };
    M.querySelectorAll('[data-ep]').forEach(function (b) { b.onclick = function () { passForm(b.getAttribute('data-ep')); }; });
    M.querySelectorAll('[data-dp2]').forEach(function (b) { b.onclick = function () { if (!confirm('यह passage हटाएं?')) return; setAll('passages', allPass().filter(function (x) { return x.id !== b.getAttribute('data-dp2'); })); publish('passage removed').then(draw); }; });
  }
  function passForm(id) {
    var p = id ? allPass().filter(function (x) { return x.id === id; })[0] : { id: '', lang: 'hi', title: '', level: 'intermediate', free: false, text: '', wpm: 80, transMin: 20, use: ['dict', 'type'], audio: '', audioWpm: 0 };
    var use = p.use || ['dict', 'type'];
    M.innerHTML = tabs() + '<div class="card"><h2>' + (id ? 'Passage Edit: ' + esc(id) : 'नया passage') + '</h2>'
      + '<div class="grid2"><div><label>भाषा</label><select id="pl"><option value="hi"' + (p.lang === 'hi' ? ' selected' : '') + '>हिंदी</option><option value="en"' + (p.lang === 'en' ? ' selected' : '') + '>English</option></select></div><div><label>कठिनाई</label><select id="plv">' + [['beginner', 'Beginner'], ['intermediate', 'Intermediate'], ['advanced', 'Advanced']].map(function (o) { return '<option value="' + o[0] + '"' + (p.level === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div></div>'
      + '<label>शीर्षक</label><input id="ptt" value="' + esc(p.title) + '">'
      + '<label>Passage (यही उत्तर कुंजी भी है) <span id="pwc" class="muted"></span></label><textarea id="ptx" style="min-height:200px">' + esc(p.text || '') + '</textarea>'
      + '<label>अलग उत्तर कुंजी (वैकल्पिक - खाली = ऊपर वाला passage)</label><textarea id="pky">' + esc(p.key || '') + '</textarea>'
      + '<div class="grid2"><div><label>लक्ष्य WPM</label><input id="pw" type="number" min="20" max="160" value="' + esc(p.wpm) + '"></div><div><label>ट्रांसक्रिप्शन समय (मिनट)</label><input id="ptm" type="number" min="1" max="60" value="' + esc(p.transMin || 20) + '"></div></div>'
      + '<div class="muted small" id="pdur"></div>'
      + '<label>Audio file (वैकल्पिक, mp3/m4a/ogg, 20 MB तक)</label><input id="pau" value="' + esc(p.audio || '') + '" placeholder="skills/media/...mp3"><input type="file" id="pauf" accept="audio/*"><div class="grid2"><div><label>Audio की गति (WPM)</label><input id="paw" type="number" min="0" max="200" value="' + esc(p.audioWpm || 0) + '"></div><div></div></div>'
      + '<label style="color:var(--ink)"><input type="checkbox" id="pud"' + (use.indexOf('dict') >= 0 ? ' checked' : '') + '> डिक्टेशन / ट्रांसक्रिप्शन में</label><label style="color:var(--ink)"><input type="checkbox" id="put"' + (use.indexOf('type') >= 0 ? ' checked' : '') + '> टाइपिंग में</label><label style="color:var(--ink)"><input type="checkbox" id="pf"' + (p.free ? ' checked' : '') + '> FREE (सबको दिखे)</label>'
      + '<div class="row" style="margin-top:12px"><button class="btn" id="psave">💾 Save</button><button class="btn ghost" id="pcan">रद्द</button></div></div>';
    bindTabs(); q('pcan').onclick = draw;
    function dur() { var n = wc(q('ptx').value), w = +q('pw').value || 80; q('pwc').textContent = '(' + n + ' शब्द)'; q('pdur').textContent = 'डिक्टेशन समय: ' + (n / w).toFixed(1) + ' मिनट (' + n + ' शब्द ÷ ' + w + ' WPM)'; }
    q('ptx').oninput = dur; q('pw').oninput = dur; dur();
    q('pauf').onchange = function () { uploadMedia(this.files[0], 20).then(function (pth) { if (pth) q('pau').value = pth; }).catch(function (e) { toast('❌ ' + e.message, 8000); }); };
    q('psave').onclick = function () {
      var lang = q('pl').value, y = Object.assign({}, p), txt = q('ptx').value.replace(/\s+/g, ' ').trim();
      if (!txt || !q('ptt').value.trim()) { toast('शीर्षक और passage डालें'); return; }
      if (!id) { var n = allPass().filter(function (x) { return x.lang === lang; }).length + 1, nid; do { nid = (lang === 'hi' ? 'HP' : 'EP') + ('0' + n).slice(-2); n++; } while (allPass().some(function (x) { return x.id === nid; })); y.id = nid; }
      y.lang = lang; y.sys = lang === 'hi' ? 'hindi' : 'pitman'; y.title = q('ptt').value.trim(); y.level = q('plv').value; y.text = txt; y.words = wc(txt);
      var k = q('pky').value.replace(/\s+/g, ' ').trim(); if (k) y.key = k; else delete y.key;
      y.wpm = +q('pw').value || 80; y.transMin = +q('ptm').value || 20; y.audio = q('pau').value.trim(); y.audioWpm = +q('paw').value || 0; y.free = q('pf').checked; delete y.locked;
      y.use = []; if (q('pud').checked) y.use.push('dict'); if (q('put').checked) y.use.push('type'); if (!y.use.length) { toast('कम से कम एक उपयोग चुनें'); return; }
      y.src = y.src || 'Agrikranti admin';
      var list = allPass(), ix = list.map(function (x) { return x.id; }).indexOf(y.id); if (ix >= 0) list[ix] = y; else list.push(y);
      setAll('passages', list); publish('passage ' + y.id).then(draw);
    };
  }

  function settingsSk() {
    var c = SC.course || {}, e = SC.exam || {}, sy = SC.systems || {}, hi = sy.hi || {}, en = sy.en || {};
    var E = [['shWpm', 'आशुलिपि गति (WPM)'], ['dictWords', 'डिक्टेशन शब्द'], ['dictMin', 'डिक्टेशन मिनट'], ['noteCheckMin', 'नोट जाँच मिनट'], ['correctMin', 'सुधार मिनट'], ['transMin', 'ट्रांसक्रिप्शन मिनट'], ['typeWords', 'टाइपिंग शब्द'], ['typeMin', 'टाइपिंग मिनट'], ['typeWpm', 'टाइपिंग WPM'], ['shErrMax', 'आशुलिपि अधिकतम गलती %'], ['typeErrMax', 'टाइपिंग अधिकतम गलती %']];
    M.innerHTML = tabs() + '<div class="card"><h2>Course</h2><label>नाम</label><input id="sct" value="' + esc(c.title || '') + '"><label>छोटी जानकारी</label><input id="scs" value="' + esc(c.sub || '') + '"><label>Instructor</label><input id="sci" value="' + esc(c.instructor || '') + '">'
      + '<div class="grid2"><div><label>कीमत ₹</label><input id="scp" type="number" min="1" value="' + esc(priceOf()) + '"></div><div><label>&nbsp;</label><label style="color:var(--ink)"><input type="checkbox" id="scr"' + (c.paidReady ? ' checked' : '') + '> 🚀 बिक्री चालू (Buy बटन दिखे)</label></div></div>'
      + '<div class="muted small">बिक्री तभी चालू करें जब paid पाठ और passages lock होकर save हो चुके हों (Paid सामग्री: ' + SP.lessons.length + ' पाठ, ' + SP.passages.length + ' passages)।</div></div>'
      + '<div class="card"><h2>Shorthand प्रणाली</h2><label>हिंदी प्रणाली का नाम</label><input id="shn" value="' + esc(hi.name || '') + '"><label>हिंदी पुस्तक / edition</label><input id="she" value="' + esc(hi.edition || '') + '"><label>हिंदी लेबल</label><input id="shl" value="' + esc(hi.label || '') + '">'
      + '<label>English प्रणाली</label><input id="sen" value="' + esc(en.name || '') + '"><label>English पुस्तक / edition</label><input id="see" value="' + esc(en.edition || '') + '"><label>English लेबल</label><input id="sel" value="' + esc(en.label || '') + '"></div>'
      + '<div class="card"><h2>परीक्षा नियम (BSSC)</h2><div class="grid2">' + E.map(function (x) { return '<div><label>' + x[1] + '</label><input data-ex="' + x[0] + '" type="number" step="0.1" value="' + esc(e[x[0]]) + '"></div>'; }).join('') + '</div><label>नियमों की सूचना / स्रोत</label><textarea id="sen2">' + esc(e.note || '') + '</textarea><label>अभ्यास सुझाव (हर लाइन एक)</label><textarea id="spr">' + esc((SC.practice || []).join('\n')) + '</textarea>'
      + '<div class="row" style="margin-top:12px"><button class="btn" id="ssave">💾 Save</button></div></div>';
    bindTabs();
    q('ssave').onclick = function () {
      SC.course = Object.assign({}, c, { title: q('sct').value.trim(), sub: q('scs').value.trim(), instructor: q('sci').value.trim(), paidReady: q('scr').checked });
      SC.systems = { hi: { name: q('shn').value.trim(), edition: q('she').value.trim(), label: q('shl').value.trim() }, en: { name: q('sen').value.trim(), edition: q('see').value.trim(), label: q('sel').value.trim() } };
      var ne = Object.assign({}, e); M.querySelectorAll('[data-ex]').forEach(function (i) { ne[i.getAttribute('data-ex')] = +i.value; }); ne.note = q('sen2').value.trim(); SC.exam = ne; SC.practice = lines(q('spr').value);
      if (SC.course.paidReady && !SP.lessons.length && !SP.passages.length && !confirm('Paid सामग्री अभी खाली है। फिर भी बिक्री चालू करें?')) return;
      var pr = Math.max(1, +q('scp').value || 49), eb = (C.ebooks || []).filter(function (x) { return x.id === CID; })[0], pc = Promise.resolve();
      if (eb && eb.price !== pr) { eb.price = pr; pc = saveContent('skills price ' + pr); }
      pc.then(function () { return publish('settings'); }).then(draw);
    };
  }

  function toolsView() {
    M.innerHTML = tabs() + '<div class="card"><h2>📥 Starter / Backup file import</h2><p class="muted small">Claude द्वारा दी गई starter file (.json) या पहले लिया गया backup चुनें। उसके पाठ और passages जुड़ जाएँगे (same ID वाले बदल जाएँगे) और paid वाले अपने आप lock होकर save होंगे।</p><input type="file" id="imf" accept=".json,application/json"><div class="row" style="margin-top:8px"><button class="btn" id="imgo">Import + Save</button></div></div>'
      + '<div class="card"><h2>📄 Notes PDF (सिर्फ कोर्स खरीदने वालों के लिए)</h2><p class="muted small">PDF अपने आप lock (encrypt) होगी और ₹' + priceOf() + ' वाले students को Skills dashboard पर "📖 पढ़ें" बटन से app के अंदर खुलेगी। एक से ज़्यादा PDF लगा सकते हैं।</p>'
      + (notesBooks().length ? '<div class="small">अभी लगी हैं: ' + notesBooks().map(function (b) { return '<br>• <b>' + esc(b.title) + '</b> (' + (b.pages || '-') + ' पेज)'; }).join('') + '</div>' : '<div class="small">अभी कोई PDF नहीं लगी।</div>')
      + '<label>क्या करना है?</label><select id="nsl"><option value="">➕ नई PDF जोड़ें</option>' + notesBooks().map(function (b) { return '<option value="' + esc(b.id) + '">♻️ बदलें: ' + esc(b.title) + '</option>'; }).join('') + '</select>'
      + '<label>नाम</label><input id="ntt" value=""><div class="grid2"><div><label>पेज</label><input id="npg" type="number" value=""></div><div></div></div><input type="file" id="npf" accept="application/pdf"><div class="row" style="margin-top:8px"><button class="btn" id="nup">🔒 Lock करके upload</button>' + (notesBooks().length ? '<button class="btn red" id="ndel">🗑 चुनी PDF हटाएं</button>' : '') + '</div></div>'
      + '<div class="card"><h2>💾 पूरा Backup</h2><p class="muted small">सभी पाठ और passages (paid सहित) की file इसी फोन में download होगी। इसे किसी को न भेजें।</p><button class="btn ghost" id="bk">Backup download</button></div>';
    bindTabs();
    function cur() { var id = q('nsl').value; return notesBooks().filter(function (x) { return x.id === id; })[0]; }
    function fill() { var c = cur(); q('ntt').value = c ? c.title : ''; q('npg').value = c ? (c.pages || '') : ''; }
    q('nsl').onchange = fill; fill();
    if (q('ndel')) q('ndel').onclick = function () { var c = cur(); if (!c) { toast('पहले ऊपर से कोई PDF चुनें'); return; } if (!confirm('"' + c.title + '" को app से हटाएं?')) return; C.ebooks.splice(C.ebooks.indexOf(c), 1); saveContent('steno notes removed ' + c.id).then(draw); };
    q('nup').onclick = function () { var f = q('npf').files[0]; if (!f) { toast('PDF चुनें'); return; } if (f.size > 45 * 1048576) { toast('PDF 45 MB से छोटी हो'); return; } if (!q('ntt').value.trim()) { toast('नाम डालें'); return; }
      var c = cur(), id = c ? c.id : (notesBooks().length ? 'stenonotes' + Date.now().toString(36) : 'stenonotes'), path = 'ebooks/enc/' + id + '.bin', btn = this; btn.disabled = true; toast('PDF lock हो रही है...', 120000);
      f.arrayBuffer().then(function (buf) { return AK.rawKey(SK).then(function (k) { return AK.aesEnc(k, new Uint8Array(buf)); }); })
        .then(function (e) { return putFile(path, AK.b64e(e), 'Admin: steno notes ' + id); })
        .then(function () { var y = Object.assign({}, c || {}, { id: id, title: q('ntt').value.trim(), sub: 'Skills course के साथ FREE', pages: +q('npg').value || '', price: 0, keyOf: CID, enc: path, v: Date.now(), cover: 'STENO<br>NOTES' });
          if (c) C.ebooks[C.ebooks.indexOf(c)] = y; else { var at = C.ebooks.map(function (x) { return x.id; }).lastIndexOf((notesBooks().slice(-1)[0] || { id: CID }).id); C.ebooks.splice(at >= 0 ? at + 1 : C.ebooks.length, 0, y); } return saveContent('steno notes ' + id); })
        .then(function () { toast('✅ PDF lock होकर लग गई', 5000); draw(); }).catch(function (e) { toast('❌ ' + e.message, 8000); btn.disabled = false; }); };
    q('imgo').onclick = function () { var f = q('imf').files[0]; if (!f) { toast('File चुनें'); return; } var fr = new FileReader(); fr.onload = function () { var j; try { j = JSON.parse(fr.result); } catch (e) { toast('❌ JSON file सही नहीं'); return; }
      var L = allLessons(), P = allPass(), nl = 0, np = 0;
      (j.lessons || []).forEach(function (l) { if (!l.id || l.theory === undefined) return; var i = L.map(function (x) { return x.id; }).indexOf(l.id); if (i >= 0) L[i] = l; else L.push(l); nl++; });
      (j.passages || []).forEach(function (p) { if (!p.id || !p.text) return; p.words = wc(p.text); var i = P.map(function (x) { return x.id; }).indexOf(p.id); if (i >= 0) P[i] = p; else P.push(p); np++; });
      if (!nl && !np) { toast('❌ File में कोई पाठ/passage नहीं मिला'); return; }
      setAll('lessons', L); setAll('passages', P); publish('import ' + nl + ' lessons ' + np + ' passages').then(function () { alert('✅ ' + nl + ' पाठ और ' + np + ' passages जुड़ गए।'); draw(); }); }; fr.readAsText(f); };
    q('bk').onclick = function () { var data = JSON.stringify({ v: 1, lessons: allLessons(), passages: allPass(), course: SC.course, exam: SC.exam }, null, 1); var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = 'agrikranti-skills-backup-' + new Date().toISOString().slice(0, 10) + '.json'; document.body.appendChild(a); a.click(); a.remove(); };
  }

  window.skillsView = function () { needPin(function () { loadAll().then(draw).catch(function (e) { M.innerHTML = '<div class="card warn">Skills लोड नहीं हुआ: ' + esc(e.message) + '</div>'; }); }); };
})();
