/* EDUPULSE core: namespace, metadata, icons, storage and data loading. No external dependencies. */
(function () {
  'use strict';
  var EP = (window.EP = window.EP || {});

  /* ---------- metadata ---------- */
  EP.CATS = {
    class11: { id: 'class11', name: 'Class 11 (+2)', short: 'Class 11', tag: 'Higher Secondary', icon: 'book', subjects: ['physics', 'chemistry', 'math', 'biology', 'english'], desc: 'Chapter-wise practice and school-exam preparation for Class 11 Science.', level: '11' },
    class12: { id: 'class12', name: 'Class 12 (+2)', short: 'Class 12', tag: 'Higher Secondary', icon: 'book', subjects: ['physics', 'chemistry', 'math', 'biology', 'english'], desc: 'Board-style questions and revision for Class 12 Science.', level: '12' },
    ioe: { id: 'ioe', name: 'IOE Entrance', short: 'IOE', tag: 'Engineering Entrance', icon: 'cpu', subjects: ['physics', 'chemistry', 'math', 'english'], desc: 'Entrance-level practice for the Institute of Engineering.', level: 'all' },
    cee: { id: 'cee', name: 'CEE Entrance', short: 'CEE', tag: 'Medical Entrance', icon: 'heart', subjects: ['physics', 'chemistry', 'biology', 'english'], desc: 'Entrance-level practice for medical and health science programmes.', level: 'all' }
  };
  EP.CAT_ORDER = ['class11', 'class12', 'ioe', 'cee'];
  EP.SUBJ = {
    physics: { name: 'Physics', icon: 'atom' },
    chemistry: { name: 'Chemistry', icon: 'flask' },
    math: { name: 'Mathematics', icon: 'sigma' },
    biology: { name: 'Biology', icon: 'leaf' },
    english: { name: 'English', icon: 'type' }
  };
  EP.DIFF = { E: 'Easy', M: 'Medium', H: 'Hard' };
  EP.FEATURES = [
    { id: 'mock', name: 'Mock Tests', icon: 'clipboard', desc: 'Timed, full-length tests with a real exam interface.' },
    { id: 'papers', name: 'Sample Papers', icon: 'file', desc: 'Complete papers with sections and marking scheme. Print or attempt online.' },
    { id: 'pyq', name: 'PYQ-style Practice', icon: 'target', desc: 'Original questions written in the pattern of past exams.' },
    { id: 'chapters', name: 'Chapter-wise Practice', icon: 'book', desc: 'Pick a chapter and practise with instant explanations.' },
    { id: 'subject-tests', name: 'Subject-wise Tests', icon: 'layers', desc: 'Timed tests that cover one whole subject.' },
    { id: 'revision', name: 'Quick Revision', icon: 'zap', desc: 'Formulas, definitions, reactions and last-minute points.' },
    { id: 'important', name: 'Important Questions', icon: 'star', desc: 'High-yield medium and hard questions to master.' },
    { id: 'daily', name: 'Daily Practice', icon: 'calendar', desc: 'A fresh set of 10 questions every day.' }
  ];

  /* ---------- helpers ---------- */
  EP.$ = function (s, r) { return (r || document).querySelector(s); };
  EP.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  EP.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  };
  EP.shuffle = function (arr, rnd) {
    var a = arr.slice(), r = rnd || Math.random;
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };
  EP.hash = function (s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  EP.rng = function (seed) {
    var s = seed >>> 0;
    return function () { s += 0x6D2B79F5; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };
  EP.fmtTime = function (sec) {
    sec = Math.max(0, Math.round(sec));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return (h ? h + ':' : '') + p(m) + ':' + p(s);
  };
  EP.fmtDur = function (sec) {
    sec = Math.round(sec);
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m ? m + ' min ' : '') + s + ' s';
  };
  EP.fmtDate = function (ts) {
    var d = new Date(ts);
    return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) + ', ' + d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  };
  EP.todayKey = function () {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  };
  EP.uid = function () { return 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
  EP.plural = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
  EP.parseId = function (id) { var p = id.split('-'); return { cat: p[0], subj: p[1], n: +p[2] }; };

  /* ---------- icons (inline SVG, stroke style) ---------- */
  var IC = {
    clipboard: '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="m9 14 2 2 4-4"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    atom: '<circle cx="12" cy="12" r="1.5"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/>',
    flask: '<path d="M9 2h6"/><path d="M10 2v6L4 20a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2l-6-12V2"/><path d="M7 15h10"/>',
    sigma: '<path d="M18 4H6l7 8-7 8h12"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 4 13c0-5 4-9 16-9 0 12-4 16-9 16z"/><path d="M4 21c3-6 6-9 11-11"/>',
    type: '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/>',
    cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/>',
    heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
    bookmark: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
    printer: '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    play: '<polygon points="5 3 19 12 5 21 5 3"/>',
    arrow: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
    back: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>',
    menu: '<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    gift: '<polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>',
    phone: '<rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>',
    chart: '<line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/>',
    award: '<circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>',
    school: '<path d="M3 21h18"/><path d="M5 21V8l7-5 7 5v13"/><path d="M9 21v-6h6v6"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    refresh: '<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
    list: '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>',
    pulse: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>'
  };
  EP.icon = function (name, size) {
    size = size || 20;
    return '<svg class="ic" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[name] || '') + '</svg>';
  };

  /* ---------- storage (localStorage with in-memory fallback) ---------- */
  var mem = {};
  var PREFIX = 'edupulse.v1.';
  EP.store = {
    get: function (k, def) {
      try { var v = window.localStorage.getItem(PREFIX + k); return v == null ? (k in mem ? mem[k] : def) : JSON.parse(v); } catch (e) { return k in mem ? mem[k] : def; }
    },
    set: function (k, v) {
      mem[k] = v;
      try { window.localStorage.setItem(PREFIX + k, JSON.stringify(v)); return true; } catch (e) { return false; }
    },
    del: function (k) { delete mem[k]; try { window.localStorage.removeItem(PREFIX + k); } catch (e) { /* ignore */ } }
  };
  EP.history = {
    all: function () { return EP.store.get('history', []); },
    add: function (r) { var h = EP.history.all(); h.unshift(r); EP.store.set('history', h.slice(0, 40)); },
    get: function (id) { return EP.history.all().filter(function (r) { return r.id === id; })[0]; },
    clear: function () { EP.store.set('history', []); }
  };
  EP.saved = {
    all: function () { return EP.store.get('saved', []); },
    has: function (id) { return EP.saved.all().indexOf(id) > -1; },
    toggle: function (id) {
      var s = EP.saved.all(), i = s.indexOf(id);
      if (i > -1) s.splice(i, 1); else s.unshift(id);
      EP.store.set('saved', s);
      return i === -1;
    }
  };

  /* ---------- data loading (script tags, works on file:// and any static host) ---------- */
  var cache = {};
  EP.loadBank = function (cat, subj) {
    var key = cat + '/' + subj;
    if (cache[key]) return cache[key];
    cache[key] = new Promise(function (resolve, reject) {
      var d = window.EDUPULSE_DATA && window.EDUPULSE_DATA[cat] && window.EDUPULSE_DATA[cat][subj];
      if (d) return resolve(d);
      var s = document.createElement('script');
      s.src = 'data/' + cat + '/' + subj + '.js';
      s.onload = function () {
        var dd = window.EDUPULSE_DATA && window.EDUPULSE_DATA[cat] && window.EDUPULSE_DATA[cat][subj];
        dd ? resolve(dd) : reject(new Error('Bank empty: ' + key));
      };
      s.onerror = function () { delete cache[key]; reject(new Error('Could not load ' + key)); };
      document.head.appendChild(s);
    });
    return cache[key];
  };
  EP.loadBanks = function (cat, subjects) {
    return Promise.all(subjects.map(function (s) { return EP.loadBank(cat, s); })).then(function (arr) {
      var out = {};
      subjects.forEach(function (s, i) { out[s] = arr[i]; });
      return out;
    });
  };
  EP.attach = function (cat, subj, list) {
    return list.map(function (q) { var c = {}; for (var k in q) c[k] = q[k]; c.cat = cat; c.subj = subj; return c; });
  };
  EP.getQuestions = function (ids) {
    var need = {};
    ids.forEach(function (id) { var p = EP.parseId(id); need[p.cat + '/' + p.subj] = p; });
    return Promise.all(Object.keys(need).map(function (k) { return EP.loadBank(need[k].cat, need[k].subj); })).then(function () {
      var idx = {};
      Object.keys(need).forEach(function (k) {
        var p = need[k];
        window.EDUPULSE_DATA[p.cat][p.subj].forEach(function (q) { var c = {}; for (var x in q) c[x] = q[x]; c.cat = p.cat; c.subj = p.subj; idx[q.i] = c; });
      });
      return ids.map(function (id) { return idx[id]; }).filter(Boolean);
    });
  };
  EP.counts = function (cat) {
    var m = (window.EDUPULSE_MANIFEST || { banks: {} }).banks[cat] || {};
    var total = 0;
    Object.keys(m).forEach(function (s) { total += m[s].count; });
    return { total: total, bySubject: m };
  };
  EP.totalQuestions = function () { return (window.EDUPULSE_MANIFEST || {}).total || 0; };
})();
