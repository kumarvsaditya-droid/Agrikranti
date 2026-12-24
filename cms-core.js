/* Agrikranti CMS - mock test JSON parser + validator (admin panel aur tests dono use karte hain) */
(function (root) {
  var LET = 'ABCDE';
  function pick(o, keys) { for (var i = 0; i < keys.length; i++) if (o[keys[i]] !== undefined && o[keys[i]] !== null && o[keys[i]] !== '') return o[keys[i]]; }
  function two(a, b, sep) { a = a == null ? '' : String(a).trim(); b = b == null ? '' : String(b).trim(); return a && b && a !== b ? a + sep + b : (a || b); }
  function optList(v) {
    if (Array.isArray(v)) return v.map(function (x) { return x && typeof x === 'object' ? two(pick(x, ['hi', 'text_hi']), pick(x, ['en', 'text_en', 'text']), ' / ') : String(x == null ? '' : x).trim(); });
    if (v && typeof v === 'object') return Object.keys(v).sort().map(function (k) { return String(v[k]).trim(); });
    return null;
  }
  /* base: 'auto' | 0 | 1 - "answer"/"correct" number 0 se gina hai ya 1 se. Hamare app ka "a" hamesha 0 se. */
  function parse(text, base) {
    var errors = [], warnings = [], out = [], j;
    try { j = JSON.parse(String(text).replace(/^\uFEFF/, '')); } catch (e) { return { errors: ['JSON syntax गलत है: ' + e.message], warnings: [], questions: [], needBase: false }; }
    var list = Array.isArray(j) ? j : (j && (j.questions || j.data || j.mcqs));
    if (!Array.isArray(list) || !list.length) return { errors: ['File में "questions" की list नहीं मिली।'], warnings: [], questions: [], needBase: false };
    var other = list.map(function (q) { return q && q.a === undefined ? pick(q, ['answer', 'correct', 'correct_answer', 'correctAnswer', 'ans']) : undefined; });
    var nums = other.filter(function (v) { return v !== undefined && /^\s*\d+\s*$/.test(String(v)); }).map(Number);
    var needBase = false;
    if (nums.length && (base === undefined || base === 'auto')) {
      var n4 = list.some(function (q, i) { var o = q && optList(pick(q, ['o', 'options'])); return o && other[i] !== undefined && Number(other[i]) === o.length; });
      if (nums.indexOf(0) >= 0) base = 0; else if (n4) base = 1; else { needBase = true; errors.push('सही उत्तर नंबर में है। बताइए गिनती 0 से है या 1 से (ऊपर चुनें)।'); }
    }
    var ids = {}, seen = {};
    list.forEach(function (q, i) {
      var tag = 'प्रश्न ' + (i + 1) + ': ';
      if (!q || typeof q !== 'object') { errors.push(tag + 'खाली या गलत entry'); return; }
      if (q.id !== undefined) { if (ids[q.id]) errors.push(tag + 'ID "' + q.id + '" दोबारा आई है'); ids[q.id] = 1; }
      var txt = two(pick(q, ['question_hi', 'q_hi']), pick(q, ['question_en', 'q_en']), '\n') || String(pick(q, ['q', 'question', 'text']) || '').trim();
      var opts = optList(pick(q, ['o', 'options']));
      if (!opts) { var hi = optList(q.options_hi), en = optList(q.options_en); if (hi || en) opts = (hi || en).map(function (x, k) { return two(hi && hi[k], en && en[k], ' / '); }); }
      if (!txt) errors.push(tag + 'प्रश्न का text नहीं है');
      if (!opts || opts.length < 4 || opts.length > 5 || opts.some(function (x) { return !x; })) { errors.push(tag + '4 (या 5) भरे हुए विकल्प चाहिए'); return; }
      if (opts.filter(function (x, k) { return opts.indexOf(x) !== k; }).length) errors.push(tag + 'दो विकल्प एक जैसे हैं');
      var a = -1, raw = q.a !== undefined ? q.a : other[i];
      if (q.a !== undefined && typeof q.a === 'number') a = q.a;
      else if (raw !== undefined) {
        var s = String(raw).trim();
        if (/^\d+$/.test(s)) a = (base === 0 || base === 1) ? Number(s) - base : -1;
        else if (/^[\(]?[A-Ea-e][\)\.]?$/.test(s)) a = LET.indexOf(s.replace(/[^A-Za-z]/g, '').toUpperCase());
        else a = opts.indexOf(s);
      }
      if (!needBase && !(Number.isInteger(a) && a >= 0 && a < opts.length)) errors.push(tag + 'सही उत्तर नहीं मिला या गलत है');
      var e = two(pick(q, ['explanation_hi', 'e_hi']), pick(q, ['explanation_en', 'e_en']), '\n') || String(pick(q, ['e', 'explanation', 'solution']) || '').trim();
      if (!e) warnings.push(tag + 'व्याख्या नहीं है');
      var key = txt.toLowerCase().replace(/\s+/g, ' '); if (txt && seen[key]) warnings.push(tag + 'प्रश्न ' + seen[key] + ' जैसा ही है'); seen[key] = i + 1;
      var y = { q: txt, o: opts, a: a, e: e };
      ['s', 'x', 'f', 'src', 'cls'].forEach(function (k) { if (q[k] !== undefined) y[k] = q[k]; });
      out.push(y);
    });
    return { errors: errors, warnings: warnings, questions: out, needBase: needBase };
  }
  var core = { parse: parse };
  if (typeof module !== 'undefined') module.exports = core; else root.CMSCore = core;
})(this);
