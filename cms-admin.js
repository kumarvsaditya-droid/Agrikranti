/* Agrikranti CMS - admin panel tab. Uses admin.html ke globals: gh, readFile, saveContent, C, PINK, AK, M, esc, toast, itemKey, payMasterKey, pinUnlock.
   GitHub token sirf admin ke browser mein rehta hai (pehle jaisa hi). */
(function () {
  var F = { s: '', t: '', a: '', st: '', l: '', q: '' }, PACKS = null;
  var TYPES = { mock: 'Mock Test', paper: 'Sample Paper', note: 'Notes' };
  var CATS = ['Complete Notes', 'Chapter-wise Notes', 'PDF Notes', 'Short Notes', 'One-Liners', 'Important Questions', 'PYQs', 'Revision Notes', 'Formula Sheets', 'Practice Material', 'Sample Notes'];
  var LANGS = [['both', 'Hindi + English'], ['hi', 'Hindi'], ['en', 'English']];
  var MAX = 45 * 1048576;
  function $(id) { return document.getElementById(id); }
  function val(id) { return $(id).value.trim(); }
  function uid(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function data(c) { c.cms = c.cms || {}; c.cms.series = c.cms.series || {}; c.cms.items = c.cms.items || []; c.cms.log = c.cms.log || []; return c.cms; }
  function opts(list, sel) { return list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(sel) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }
  function seriesList() { return (C.series || []).map(function (s) { return [s.id, s.name]; }); }
  function sname(id) { var s = (C.series || []).filter(function (x) { return x.id === id; })[0]; return s ? s.name : id; }
  /* series -> paid pack: app ki tests-*.js files se (kuch bhi hardcode nahi) */
  function loadPackMap() {
    if (PACKS) return Promise.resolve();
    return fetch('index.html?t=' + Date.now()).then(function (r) { return r.text(); }).then(function (h) {
      var files = (h.match(/<script src="tests-[\w-]+\.js[^"]*"/g) || []).map(function (s) { return s.split('"')[1]; });
      return Promise.all(files.map(function (f) { return fetch(f).then(function (r) { if (!r.ok) throw new Error(f); return r.text(); }); }));
    }).then(function (codes) { var w = {}; codes.forEach(function (c) { new Function('window', c)(w); }); PACKS = {}; (w.TEST_PACKS || []).forEach(function (p) { PACKS[p.series] = p.pack; }); });
  }
  function packFor(sid) { return PACKS[sid] || (data(C).series[sid] || {}).pack || ''; }
  /* paid = usi series ki payment wali chaabi (server bhi yahi deta hai); draft = admin PIN ki chaabi */
  function keyFor(x) {
    if (x.status !== 'live') return Promise.resolve(PINK);
    if (x.access !== 'paid') return Promise.resolve(null);
    var pid = packFor(x.series); if (!pid) return Promise.reject(new Error('इस series की कीमत सेट नहीं है। पहले Series में Paid price डालें।'));
    var bk = (C.bookKeys || {})[pid];
    var raw = bk ? AK.aesDec(PINK, AK.b64d(bk)) : payMasterKey().then(function (MK) { if (!MK) throw new Error('Payment master key नहीं खुली।'); return itemKey(MK, pid); });
    return raw.then(AK.rawKey);
  }
  /* ---------- files ---------- */
  function xhr(method, path, body, onp) {
    return new Promise(function (res, rej) {
      var r = new XMLHttpRequest(); r.open(method, 'https://api.github.com/repos/' + OWNER + '/' + REPO + path);
      r.setRequestHeader('Authorization', 'Bearer ' + TOKEN); r.setRequestHeader('Accept', 'application/vnd.github+json');
      if (onp) r.upload.onprogress = function (e) { if (e.lengthComputable) onp(e.loaded / e.total); };
      r.onload = function () { if (r.status < 300) return res(); var m = 'Error ' + r.status; try { m = JSON.parse(r.responseText).message; } catch (e) {} var er = new Error(m); er.status = r.status; rej(er); };
      r.onerror = function () { rej(new Error('network')); }; r.send(body);
    });
  }
  function upload(path, bytes) {
    var content = AK.b64e(bytes);
    return BRANCHES.reduce(function (p, br, i) {
      return p.then(function () {
        var tries = 0;
        function go() {
          return xhr('PUT', '/contents/' + path, JSON.stringify({ message: 'Admin CMS: upload', content: content, branch: br }), function (f) { toast('Upload ' + Math.round((i + f) / BRANCHES.length * 100) + '%', 60000); })
            .catch(function (e) {
              if (e.status === 422 && tries) return;                       /* pichhli koshish mein pahunch chuki thi */
              if (e.message === 'network' && ++tries < 3) return new Promise(function (r) { setTimeout(r, 1500 * tries); }).then(go);
              throw e.message === 'network' ? new Error('Internet कट गया। कुछ नहीं बदला, दोबारा कोशिश करें।') : e;
            });
        }
        return go();
      });
    }, Promise.resolve());
  }
  function download(path) {
    return gh('/contents/' + path + '?ref=main&t=' + Date.now()).then(function (j) {
      if (!j) throw new Error('File नहीं मिली: ' + path);
      return (j.content ? Promise.resolve(j) : gh('/git/blobs/' + j.sha)).then(function (b) { return AK.b64d(b.content.replace(/\n/g, '')); });
    });
  }
  function remove(path) {
    if (!/^cms\//.test(path || '') || data(C).items.some(function (x) { return x.path === path; }) || Object.keys(data(C).series).some(function (k) { return data(C).series[k].cover === path; })) return Promise.resolve();
    return BRANCHES.reduce(function (p, br) { return p.then(function () { return gh('/contents/' + path + '?ref=' + br + '&t=' + Date.now()).then(function (cur) { if (cur) return gh('/contents/' + path, { method: 'DELETE', body: JSON.stringify({ message: 'Admin CMS: remove old file', sha: cur.sha, branch: br }) }); }); }); }, Promise.resolve()).catch(function () {});
  }
  function plain(x) { if (!x.path) return Promise.resolve(null); return download(x.path).then(function (u) { if (!x.enc) return u; return keyFor(Object.assign({}, x, x.enc)).then(function (k) { return AK.aesDec(k, u); }); }); }
  /* sahi lock ke saath nayi file likho; purani tabhi hatao jab content.json save ho jaye */
  function store(x, bytes) {
    return keyFor(x).then(function (k) {
      var ext = k ? 'bin' : (x.type === 'mock' ? 'json' : 'pdf'), path = 'cms/' + x.series.replace(/[^a-z0-9-]/gi, '-') + '/' + uid(x.id + '-') + '.' + ext;
      return (k ? AK.aesEnc(k, bytes) : Promise.resolve(bytes)).then(function (out) { return upload(path, out); }).then(function () {
        x.path = path; x.v = Date.now(); x.enc = k ? { status: x.status, access: x.access, series: x.series } : null;
      });
    });
  }
  /* taaza content.json padh kar badlav lagao, taaki doosri jagah ka kaam na mite */
  function commit(msg, mutate) {
    return readFile('content.json').then(function (t) {
      var fresh = JSON.parse(t); mutate(fresh, data(fresh));
      data(fresh).log = data(fresh).log.concat([{ t: new Date().toISOString(), a: msg }]).slice(-100);
      var old = C; C = fresh; return saveContent('CMS ' + msg, true).catch(function (e) { C = old; throw e; });
    });
  }
  function fail(e) { toast('❌ ' + e.message, 10000); alert('नहीं हुआ: ' + e.message); }
  function upsert(d, x) { var i = d.items.map(function (y) { return y.id; }).indexOf(x.id); if (i < 0) d.items.push(x); else d.items[i] = x; }
  /* ---------- views ---------- */
  function view() {
    if (!PINK) {
      var saved = ls('ak_admin_pin');
      if (saved) return pinUnlock(saved).then(function (k) { PINK = k; view(); }, function () { ls('ak_admin_pin', null); view(); });
      M.innerHTML = '<div class="card"><h2>Admin PIN डालें</h2><p class="muted small">Paid content lock करने के लिए।</p><input id="pin" type="password" maxlength="64"><div class="row" style="margin-top:10px"><button class="btn" id="pg">खोलें</button></div></div>';
      $('pg').onclick = function () { var v = val('pin'); pinUnlock(v).then(function (k) { PINK = k; ls('ak_admin_pin', v); view(); }).catch(function () { toast('❌ PIN गलत है'); }); };
      return;
    }
    M.innerHTML = '<div class="card muted">लोड हो रहा है...</div>';
    loadPackMap().then(home).catch(function (e) { PACKS = null; M.innerHTML = '<div class="card warn">लोड नहीं हुआ: ' + esc(e.message) + '</div>'; });
  }
  function home() {
    var d = data(C), it = d.items, n = function (f) { return it.filter(f).length; };
    var stats = [['Test Series', (C.series || []).length], ['CMS Mock Tests', n(function (x) { return x.type === 'mock'; })], ['CMS Notes', n(function (x) { return x.type === 'note'; })], ['Sample Papers', n(function (x) { return x.type === 'paper'; })], ['Free', n(function (x) { return x.access === 'free'; })], ['Premium', n(function (x) { return x.access === 'paid'; })], ['Published', n(function (x) { return x.status === 'live'; })], ['Draft', n(function (x) { return x.status !== 'live'; })]];
    var list = it.filter(function (x) { return (!F.s || x.series === F.s) && (!F.t || x.type === F.t) && (!F.a || x.access === F.a) && (!F.st || x.status === F.st) && (!F.l || x.lang === F.l) && (!F.q || (x.title + ' ' + (x.subject || '') + ' ' + (x.chapter || '')).toLowerCase().indexOf(F.q.toLowerCase()) >= 0); })
      .sort(function (a, b) { return a.series < b.series ? -1 : a.series > b.series ? 1 : (a.order || 0) - (b.order || 0); });
    M.innerHTML = '<div class="stats">' + stats.map(function (s) { return '<div class="stat"><b>' + s[1] + '</b><span>' + s[0] + '</span></div>'; }).join('') + '</div>'
      + '<div class="card"><div class="row"><button class="btn gold" id="ns">+ Test Series</button><button class="btn" data-new="mock|free">Mock JSON Upload</button><button class="btn" data-new="note|free">Free Notes</button><button class="btn" data-new="note|paid">Premium Notes</button><button class="btn" data-new="paper|free">Sample Paper</button></div></div>'
      + '<div class="card"><h2>Series</h2><div class="row"><select id="es" style="flex:1">' + opts(seriesList(), F.s) + '</select><button class="btn ghost" id="eb">Edit</button></div></div>'
      + '<div class="card"><h2>Content</h2><div class="grid2"><select id="fs">' + opts([['', 'सभी Series']].concat(seriesList()), F.s) + '</select><select id="ft">' + opts([['', 'सभी प्रकार'], ['mock', 'Mock'], ['paper', 'Sample Paper'], ['note', 'Notes']], F.t) + '</select><select id="fa">' + opts([['', 'Free + Paid'], ['free', 'Free'], ['paid', 'Paid']], F.a) + '</select><select id="fst">' + opts([['', 'Live + Draft'], ['live', 'Live'], ['draft', 'Draft']], F.st) + '</select><select id="fl">' + opts([['', 'सभी भाषा']].concat(LANGS), F.l) + '</select><input id="fq" placeholder="नाम / subject / chapter खोजें" value="' + esc(F.q) + '"></div>'
      + (list.length ? list.map(function (x) { return '<div class="item"><b>' + esc(x.title) + '</b><div class="muted small">' + esc(sname(x.series)) + ' · ' + TYPES[x.type] + ' · ' + (x.access === 'paid' ? '🔐 Paid' : 'Free') + ' · ' + (x.status === 'live' ? '✅ Live' : '📝 Draft') + (x.nq ? ' · ' + x.nq + ' Q' : '') + '</div><div class="row" data-id="' + esc(x.id) + '" style="margin-top:8px">' + [['edit', 'Edit'], ['view', 'Preview'], ['pub', x.status === 'live' ? 'Unpublish' : 'Publish'], ['acc', x.access === 'paid' ? 'Free करें' : 'Paid करें'], ['up', '↑'], ['down', '↓'], ['dup', 'Copy'], ['del', 'Delete']].map(function (b) { return '<button class="btn small ' + (b[0] === 'del' ? 'red' : 'ghost') + '" data-do="' + b[0] + '">' + b[1] + '</button>'; }).join('') + '</div></div>'; }).join('') : '<p class="muted">अभी कोई content नहीं।</p>') + '</div>'
      + '<div class="card"><h3>पिछले बदलाव</h3><div class="muted small">' + (d.log.slice(-10).reverse().map(function (l) { return esc(l.t.slice(0, 16).replace('T', ' ') + ' UTC · ' + l.a); }).join('<br>') || '-') + '</div></div>';
    [['fs', 's'], ['ft', 't'], ['fa', 'a'], ['fst', 'st'], ['fl', 'l'], ['fq', 'q']].forEach(function (p) { $(p[0]).onchange = function () { F[p[1]] = this.value; home(); }; });
    $('ns').onclick = function () { seriesForm(''); };
    $('eb').onclick = function () { seriesForm($('es').value); };
    M.querySelectorAll('[data-new]').forEach(function (b) { b.onclick = function () { var p = b.getAttribute('data-new').split('|'); itemForm(null, p[0], p[1]); }; });
    M.querySelectorAll('[data-do]').forEach(function (b) { b.onclick = function () { act(b.getAttribute('data-do'), b.parentNode.getAttribute('data-id'), b); }; });
  }
  function act(what, id, btn) {
    var x = data(C).items.filter(function (y) { return y.id === id; })[0]; if (!x) return;
    var y = JSON.parse(JSON.stringify(x));
    if (what === 'edit') return itemForm(x, x.type, x.access);
    if (what === 'view') return plain(x).then(function (u) { preview(x, u); }).catch(fail);
    if (what === 'del') { if (!confirm('"' + x.title + '" हटाएं? यह student app से भी हट जाएगा।')) return; return commit('delete ' + x.title, function (c, d) { d.items = d.items.filter(function (z) { return z.id !== id; }); }).then(function () { return remove(x.path); }).then(home, fail); }
    if (what === 'up' || what === 'down') {
      var sib = data(C).items.filter(function (z) { return z.series === x.series && z.type === x.type; }).sort(function (a, b) { return (a.order || 0) - (b.order || 0); }).map(function (z) { return z.id; });
      var i = sib.indexOf(id), j = i + (what === 'up' ? -1 : 1); if (j < 0 || j >= sib.length) return;
      sib[i] = sib[j]; sib[j] = id;
      return commit('reorder', function (c, d) { d.items.forEach(function (z) { var k = sib.indexOf(z.id); if (k >= 0) z.order = k + 1; }); }).then(home, fail);
    }
    if (what === 'acc' && x.access === 'free' && x.status === 'live' && !confirm('ध्यान दें: जो file पहले Free live थी, उसकी पुरानी copy GitHub history में रह जाती है। आगे Paid करें?')) return;
    if (what === 'pub') y.status = x.status === 'live' ? 'draft' : 'live';
    if (what === 'acc') y.access = x.access === 'paid' ? 'free' : 'paid';
    if (what === 'dup') { y.id = uid('CMS'); y.title += ' (Copy)'; y.status = 'draft'; y.order = (x.order || 0) + 1; }
    btn.disabled = true;
    plain(x).then(function (u) { return store(y, u); }).then(function () { return commit(what + ' ' + x.title, function (c, d) { upsert(d, y); }); })
      .then(function () { return what === 'dup' ? null : remove(x.path); }).then(home, function (e) { btn.disabled = false; fail(e); });
  }
  function preview(x, bytes, back) {
    if (x.type !== 'mock') { var u = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' })); var a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.download = x.title.replace(/[^\w -]+/g, '') + '.pdf'; a.click(); return; }
    var qs = JSON.parse(new TextDecoder().decode(bytes)); qs = qs.questions || qs;
    M.innerHTML = '<div class="card"><button class="btn ghost" id="bk">← वापस</button><h2>' + esc(x.title) + ' (' + qs.length + ' Q)</h2><div class="qlist">' + qs.map(function (q, i) { return '<div class="q"><b>' + (i + 1) + '.</b><div style="white-space:pre-wrap">' + esc(q.q) + '\n' + q.o.map(function (o, k) { return (k === q.a ? '✅ ' : '') + 'ABCDE'[k] + ') ' + esc(o); }).join('\n') + '\n<span class="muted small">' + esc(q.e || '') + '</span></div></div>'; }).join('') + '</div></div>';
    $('bk').onclick = home;
  }
  function seriesForm(sid) {
    var d = data(C), s = d.series[sid] || {}, name = sid ? sname(sid) : '', pid = sid ? packFor(sid) : '';
    var e = (C.ebooks || []).filter(function (b) { return b.id === pid; })[0] || {};
    M.innerHTML = '<div class="card"><h2>' + (sid ? 'Series Edit' : 'नई Test Series') + '</h2><label>नाम</label><input id="n" value="' + esc(name) + '"><label>Description</label><textarea id="de">' + esc(s.desc || '') + '</textarea><div class="grid2"><div><label>Subject</label><input id="su" value="' + esc(s.subject || '') + '"></div><div><label>Exam</label><input id="ex" value="' + esc(s.exam || '') + '"></div></div>'
      + '<label>Validity (सिर्फ जानकारी, app अपने आप बंद नहीं करता)</label><input id="vl" value="' + esc(s.validity || '') + '"><label>Paid price ₹ (खाली = सिर्फ Free)</label><input id="pr" type="number" min="0" value="' + esc(e.price || '') + '"><label>Cover image (JPG/PNG, 2 MB तक)</label><input id="cv" type="file" accept="image/jpeg,image/png">'
      + '<label>Status</label><select id="ac">' + opts([['1', 'Active'], ['0', 'Inactive (students से छिपी)'], ['x', 'Archived']], s.archived ? 'x' : s.active === false ? '0' : '1') + '</select>'
      + '<div class="row" style="margin-top:12px"><button class="btn gold" id="sv">Save</button><button class="btn ghost" id="bk">Cancel</button>' + (sid && s.created ? '<button class="btn red" id="rm">Delete</button>' : '') + '</div></div>';
    $('bk').onclick = home;
    if ($('rm')) $('rm').onclick = function () {
      if (d.items.some(function (x) { return x.series === sid; }) || (TESTS || []).some(function (t) { return t.series === sid; }) || PACKS[sid]) return alert('इस series में content है। पहले content हटाएं या Archive करें।');
      if (!confirm('"' + name + '" हमेशा के लिए हटाएं?')) return;
      commit('delete series ' + name, function (c, dd) { c.series = c.series.filter(function (z) { return z.id !== sid; }); delete dd.series[sid]; }).then(function () { return remove(s.cover); }).then(home, fail);
    };
    $('sv').onclick = function () {
      var nm = val('n'), price = Number(val('pr') || 0), f = $('cv').files[0], st = $('ac').value, btn = this;
      if (!nm) return toast('नाम लिखें');
      if (f && (f.size > 2 * 1048576 || !/^image\/(jpeg|png)$/.test(f.type))) return toast('JPG/PNG, 2 MB तक');
      if (!price && pid && d.items.some(function (x) { return x.series === sid && x.access === 'paid'; })) return alert('इस series में Paid content है, price खाली नहीं हो सकती।');
      if (st !== '1' && !confirm('यह series students को नहीं दिखेगी, खरीदने वालों को भी नहीं। ठीक है?')) return;
      var id = sid || (nm.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'series') + '-' + Date.now().toString(36).slice(-4);
      var np = pid || (price ? uid('p') : ''), cover = s.cover || '', oldCover = cover, up = Promise.resolve();
      if (f) { cover = 'cms/covers/' + uid('c') + (f.type === 'image/png' ? '.png' : '.jpg'); up = f.arrayBuffer().then(function (b) { return upload(cover, new Uint8Array(b)); }); }
      btn.disabled = true;
      up.then(function () {
        return commit('series ' + nm, function (c, dd) {
          c.series = c.series || []; var row = c.series.filter(function (z) { return z.id === id; })[0]; if (row) row.name = nm; else c.series.push({ id: id, name: nm });
          dd.series[id] = Object.assign({}, dd.series[id], { desc: val('de'), subject: val('su'), exam: val('ex'), validity: val('vl'), cover: cover, active: st === '1', archived: st === 'x', created: sid ? !!s.created : true, pack: np });
          if (price) { c.ebooks = c.ebooks || []; var b = c.ebooks.filter(function (z) { return z.id === np; })[0]; if (b) { b.price = price; if (b.mrp && b.mrp <= price) delete b.mrp; } else c.ebooks.push({ id: np, kind: 'tests', title: nm, sub: val('de') || nm, pages: 0, price: price, cover: 'TEST<br>SERIES' }); }
        });
      }).then(function () { return cover !== oldCover ? remove(oldCover) : null; }).then(home, function (e) { btn.disabled = false; fail(e); });
    };
  }
  function itemForm(x, type, access) {
    var n = x || { type: type, access: access, status: 'draft', series: F.s || (C.series[0] || {}).id, lang: 'both', title: '' }, mock = type === 'mock', parsed = null;
    var num = n.num || data(C).items.filter(function (z) { return z.series === n.series && z.type === type; }).length + 1;
    M.innerHTML = '<div class="card"><h2>' + (x ? 'Edit' : 'नया') + ' ' + TYPES[type] + '</h2><label>Test Series</label><select id="se">' + opts(seriesList(), n.series) + '</select><label>नाम</label><input id="ti" value="' + esc(n.title) + '"><label>Description</label><input id="de" value="' + esc(n.desc || '') + '">'
      + '<div class="grid2"><div><label>Subject</label><input id="su" value="' + esc(n.subject || '') + '"></div><div><label>भाषा</label><select id="la">' + opts(LANGS, n.lang) + '</select></div>'
      + (mock ? '<div><label>Mock number</label><input id="mn" type="number" value="' + esc(num) + '"></div><div><label>Total questions</label><input id="nq" type="number" value="' + esc(n.nq || '') + '"></div><div><label>Total marks</label><input id="tm" type="number" value="' + esc(n.marks || '') + '"></div><div><label>Duration (मिनट)</label><input id="du" type="number" value="' + esc(n.dur || 60) + '"></div><div><label>Negative (प्रति गलत उत्तर अंक)</label><input id="ng" type="number" step="0.01" value="' + esc(n.neg || 0) + '"></div><div><label>JSON में उत्तर की गिनती</label><select id="bs">' + opts([['auto', 'अपने आप'], ['0', '0 से'], ['1', '1 से']], 'auto') + '</select></div>'
        : (type === 'note' ? '<div><label>Category</label><select id="ct">' + opts(CATS.map(function (c) { return [c, c]; }), n.cat) + '</select></div><div><label>Chapter</label><input id="ch" value="' + esc(n.chapter || '') + '"></div>' : '') + '<div><label>क्रम (order)</label><input id="or" type="number" value="' + esc(n.order || num) + '"></div>')
      + '<div><label>Access</label><select id="ax">' + opts([['free', 'Free'], ['paid', 'Paid']], n.access) + '</select></div></div>'
      + '<label>' + (mock ? 'JSON file (.json)' : 'PDF file (45 MB तक)') + (x ? ' - बदलनी हो तभी चुनें' : '') + '</label><input id="fi" type="file" accept="' + (mock ? '.json,application/json' : '.pdf,application/pdf') + '"><div id="rp" class="small" style="margin-top:8px"></div>'
      + '<div class="row" style="margin-top:12px"><button class="btn ghost" id="pv">Preview</button><button class="btn ghost" id="dr">Save as Draft</button><button class="btn gold" id="pb">Publish</button><button class="btn ghost" id="bk">Cancel</button></div></div>'
      + '<div id="pvbox"></div>';
    function check() {
      var f = $('fi').files[0]; parsed = null; $('rp').innerHTML = '';
      if (!f) return Promise.resolve(null);
      if (f.size > (mock ? 8 * 1048576 : MAX)) return Promise.reject(new Error('File बहुत बड़ी है'));
      return f.arrayBuffer().then(function (b) {
        var u = new Uint8Array(b);
        if (!mock) { if (String.fromCharCode.apply(null, u.subarray(0, 5)) !== '%PDF-') throw new Error('यह PDF file नहीं है'); return u; }
        var r = CMSCore.parse(new TextDecoder().decode(u), $('bs').value === 'auto' ? 'auto' : Number($('bs').value));
        $('rp').innerHTML = '<b>' + r.questions.length + ' प्रश्न मिले</b>' + (r.errors.length ? '<div class="warn">' + r.errors.slice(0, 30).map(esc).join('<br>') + (r.errors.length > 30 ? '<br>...और ' + (r.errors.length - 30) : '') + '</div>' : ' · ✅ कोई गलती नहीं') + (r.warnings.length ? '<div class="muted">चेतावनी: ' + r.warnings.length + ' (' + esc(r.warnings.slice(0, 3).join('; ')) + ')</div>' : '');
        if (r.errors.length) throw new Error('JSON में ' + r.errors.length + ' गलती है, ऊपर देखें');
        var want = Number(val('nq')); if (want && want !== r.questions.length) throw new Error('Total questions ' + want + ' लिखा है, file में ' + r.questions.length + ' हैं');
        $('nq').value = r.questions.length; if (!val('tm')) $('tm').value = r.questions.length;
        parsed = r.questions; return new TextEncoder().encode(JSON.stringify({ questions: parsed }));
      });
    }
    $('fi').onchange = function () { check().catch(function (e) { toast('❌ ' + e.message, 6000); }); };
    if (mock) $('bs').onchange = $('fi').onchange;
    $('bk').onclick = home;
    $('pv').onclick = function () {
      check().then(function (b) { return b || (x ? plain(x) : null); }).then(function (b) {
        if (!b) return toast('पहले file चुनें');
        if (!mock) return preview(Object.assign({}, n, { title: val('ti') || 'preview' }), b);
        var j = JSON.parse(new TextDecoder().decode(b)), qs = j.questions || j;
        $('pvbox').innerHTML = '<div class="card"><h3>Preview</h3><div class="qlist">' + qs.map(function (q, i) { return '<div class="q"><b>' + (i + 1) + '.</b><div style="white-space:pre-wrap">' + esc(q.q) + '\n' + q.o.map(function (o, k) { return (k === q.a ? '✅ ' : '') + 'ABCDE'[k] + ') ' + esc(o); }).join('\n') + '\n<span class="muted small">' + esc(q.e || '') + '</span></div></div>'; }).join('') + '</div></div>';
      }).catch(fail);
    };
    function save(status) {
      var y = Object.assign({}, x || { id: uid('CMS') }, { type: type, series: $('se').value, title: val('ti'), desc: val('de'), subject: val('su'), lang: $('la').value, access: $('ax').value, status: status });
      if (!y.title) return toast('नाम लिखें');
      if (mock) { y.num = Number(val('mn')) || num; y.order = y.num; y.dur = Number(val('du')); y.neg = Math.abs(Number(val('ng')) || 0); if (!(y.dur > 0)) return toast('Duration लिखें'); }
      else { y.order = Number(val('or')) || num; if (type === 'note') { y.cat = $('ct').value; y.chapter = val('ch'); } }
      if (y.access === 'paid' && !packFor(y.series)) return alert('इस series की Paid price सेट नहीं है। पहले Series Edit में price डालें।');
      var btns = [$('pb'), $('dr')]; btns.forEach(function (b) { b.disabled = true; });
      check().then(function (bytes) {
        if (!x && !bytes) throw new Error('File चुनें');
        if (mock) { y.nq = parsed ? parsed.length : x.nq; y.marks = Number(val('tm')) || y.nq; y.mpq = Math.round(y.marks / y.nq * 1000) / 1000; }
        var relock = x && (x.status !== y.status || x.access !== y.access || x.series !== y.series);
        var p = bytes ? Promise.resolve(bytes) : relock ? plain(x) : Promise.resolve(null);
        return p.then(function (b) { return b ? store(y, b) : null; });
      }).then(function () { return commit((x ? 'edit ' : 'add ') + y.title + ' [' + status + ', ' + y.access + ']', function (c, d) { upsert(d, y); }); })
        .then(function () { return x && x.path !== y.path ? remove(x.path) : null; })
        .then(function () { home(); toast('✅ Save हो गया। 1-2 मिनट में app में दिखेगा।', 6000); }, function (e) { btns.forEach(function (b) { b.disabled = false; }); fail(e); });
    }
    $('dr').onclick = function () { save('draft'); };
    $('pb').onclick = function () { save('live'); };
  }
  window.cmsView = view;
})();
