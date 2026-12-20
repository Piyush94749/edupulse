/* EDUPULSE views: every page of the site is rendered here. */
(function () {
  'use strict';
  var EP = window.EP;
  var esc = EP.esc, icon = EP.icon;
  var A = (EP.actions = EP.actions || {});
  var SCHOOL = 'Model Secondary School, Janakpurdham, Dhanusha, Nepal';
  var MEMBERS = ['Piyush Jha', 'Himanshu Yadav', 'Rishant Jha', 'Dhiraj Mahoto'];

  /* ---------- small UI helpers ---------- */
  EP.logoMini = function () {
    return '<svg class="logo-mark" width="30" height="30" viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="lg' + (EP._lg = (EP._lg || 0) + 1) + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b82f6"/><stop offset=".55" stop-color="#22d3ee"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs><path d="M20 2 36 11v18L20 38 4 29V11z" fill="none" stroke="url(#lg' + EP._lg + ')" stroke-width="2.4"/><polyline points="9,21 15,21 18,12 22,29 25,21 31,21" fill="none" stroke="url(#lg' + EP._lg + ')" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  };
  EP.toast = function (msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(EP._tt); EP._tt = setTimeout(function () { t.classList.remove('show'); }, 2200);
  };
  EP.modal = function (html) {
    var m = document.getElementById('modal');
    m.innerHTML = '<div class="modal-box glass" role="dialog" aria-modal="true">' + html + '</div>';
    m.classList.add('open');
  };
  EP.closeModal = function () { var m = document.getElementById('modal'); m.classList.remove('open'); m.innerHTML = ''; };
  A.closeModal = EP.closeModal;

  function setApp(html) { document.getElementById('app').innerHTML = html; }
  function head(eyebrow, title, desc, actions) {
    return '<div class="page-head"><div>' + (eyebrow ? '<span class="eyebrow">' + eyebrow + '</span>' : '') + '<h1>' + title + '</h1>' + (desc ? '<p class="muted">' + desc + '</p>' : '') + '</div>' + (actions ? '<div class="head-actions">' + actions + '</div>' : '') + '</div>';
  }
  function crumbs(list) {
    return '<nav class="crumbs" aria-label="Breadcrumb">' + list.map(function (c, i) { return c[1] ? '<a href="' + c[1] + '">' + esc(c[0]) + '</a>' : '<span>' + esc(c[0]) + '</span>'; }).join('<i>/</i>') + '</nav>';
  }
  function catCrumb(cat, extra) {
    var l = [['Home', '#/'], [EP.CATS[cat].name, '#/cat/' + cat]];
    return crumbs(l.concat(extra || []));
  }
  function resumeBanner() {
    var p = EP.engine.progressInfo();
    if (!p) return '';
    return '<div class="banner glass"><div>' + icon('clock', 20) + ' <b>You have a test in progress:</b> ' + esc(p.title) + '</div><div class="banner-a"><button class="btn btn-primary btn-sm" data-act="resumeTest">Resume</button><button class="btn btn-ghost btn-sm" data-act="discardTest">Discard</button></div></div>';
  }
  function subjTabs(cat, active, page) {
    return '<div class="tabs">' + EP.CATS[cat].subjects.map(function (s) {
      return '<a class="tab' + (s === active ? ' active' : '') + '" href="#/cat/' + cat + '/' + page + '/' + s + '">' + icon(EP.SUBJ[s].icon, 16) + ' ' + EP.SUBJ[s].name + '</a>';
    }).join('') + '</div>';
  }
  function diffBar(d) {
    var t = d.E + d.M + d.H || 1;
    return '<div class="dbar" title="Easy ' + d.E + ' · Medium ' + d.M + ' · Hard ' + d.H + '"><i class="e" style="width:' + (d.E / t * 100) + '%"></i><i class="m" style="width:' + (d.M / t * 100) + '%"></i><i class="h" style="width:' + (d.H / t * 100) + '%"></i></div>';
  }
  function guard(p) { return p.catch(function (e) { EP.toast(e.message || 'Something went wrong'); }); }
  function minutesFor(n) { return Math.max(5, Math.ceil(n * 1.2)); }
  function startNote() { return '<p class="muted small">Questions and answer options are shuffled every time. Your progress is saved on this device.</p>'; }

  /* ---------- HOME ---------- */
  function home() {
    var total = EP.totalQuestions();
    var catCards = EP.CAT_ORDER.map(function (id) {
      var c = EP.CATS[id], n = EP.counts(id).total;
      return '<a class="cat-card glass" href="#/cat/' + id + '"><div class="cat-top"><span class="cat-ic">' + icon(c.icon, 26) + '</span><span class="chip">' + esc(c.tag) + '</span></div><h3>' + esc(c.name) + '</h3><p class="muted">' + esc(c.desc) + '</p>' +
        '<div class="cat-subj">' + c.subjects.map(function (s) { return '<span>' + EP.SUBJ[s].name + '</span>'; }).join('') + '</div><div class="cat-foot"><span><b>' + n + '</b> questions</span><span class="go">Open ' + icon('arrow', 16) + '</span></div></a>';
    }).join('');
    var feats = EP.FEATURES.map(function (f) {
      return '<div class="feat glass"><span class="feat-ic">' + icon(f.icon, 22) + '</span><h3>' + f.name + '</h3><p class="muted">' + f.desc + '</p></div>';
    }).join('');
    var why = [
      ['gift', 'Completely free', 'No fees, no sign-up and no advertisements. Open the site and start practising.'],
      ['clipboard', 'Real exam experience', 'A timed exam portal with question palette, review marking and automatic submission.'],
      ['chart', 'Instant analysis', 'Marks, accuracy, time taken and topic-wise performance after every test.'],
      ['shield', 'Original, checked questions', 'Every question has a verified answer key and an explanation. Nothing is passed off as an official paper.'],
      ['phone', 'Works on any device', 'Phones, tablets, laptops and desktops. Your history stays on your own device.'],
      ['book', 'Made for Nepal\'s syllabus', 'Class 11 and 12 Science, IOE and CEE preparation in one place.']
    ].map(function (w) { return '<div class="why glass"><span class="feat-ic">' + icon(w[0], 22) + '</span><div><h3>' + w[1] + '</h3><p class="muted">' + w[2] + '</p></div></div>'; }).join('');
    var team = MEMBERS.map(function (m) {
      var ini = m.split(' ').map(function (x) { return x[0]; }).join('');
      return '<div class="member glass"><span class="avatar">' + ini + '</span><h3>' + m + '</h3><p class="muted">Class 11 Science</p></div>';
    }).join('');
    setApp(
      '<section class="hero"><div class="container hero-grid"><div class="hero-copy">' +
      '<span class="eyebrow">Free exam preparation hub</span><h1 class="hero-title"><span class="grad">EDUPULSE</span></h1><p class="tagline">Your Goals. Your Pace. Your Success.</p>' +
      '<p class="lead">A free online platform that helps students prepare for school examinations and for the IOE and CEE entrance tests. Practise with ' + total.toLocaleString() + ' original questions, take timed mock tests, attempt sample papers and track your progress.</p>' +
      '<div class="hero-cta"><button class="btn btn-primary btn-lg" data-act="scroll" data-target="categories">Start practising ' + icon('arrow', 18) + '</button><a class="btn btn-ghost btn-lg" href="#/about">About the project</a></div>' +
      '<div class="hero-stats"><div><b>' + total.toLocaleString() + '</b><span>Practice MCQs</span></div><div><b>4</b><span>Exam categories</span></div><div><b>18</b><span>Subject banks</span></div><div><b>100%</b><span>Free</span></div></div></div>' +
      '<div class="hero-art"><img src="assets/images/hero.svg" alt="" width="520" height="440"/></div></div></section>' +
      '<div class="container">' + resumeBanner() + '</div>' +
      '<section class="section" id="categories"><div class="container"><div class="sec-head"><span class="eyebrow">Choose your exam</span><h2>Four examination categories</h2><p class="muted">Each category has its own dashboard with tests, papers, revision and practice.</p></div><div class="grid grid-4">' + catCards + '</div></div></section>' +
      '<section class="section alt"><div class="container"><div class="sec-head"><span class="eyebrow">Everything in one place</span><h2>Features for every stage of preparation</h2><p class="muted">The same eight tools are available in every category.</p></div><div class="grid grid-4">' + feats + '</div></div></section>' +
      '<section class="section"><div class="container"><div class="sec-head"><span class="eyebrow">Why EDUPULSE</span><h2>Built to be useful, not just impressive</h2></div><div class="grid grid-3">' + why + '</div></div></section>' +
      '<section class="section alt" id="creators"><div class="container"><div class="sec-head"><span class="eyebrow">About the creators</span><h2>Built by students, for students</h2><p class="muted">EDUPULSE was created by a group of Class 11 Science students of ' + SCHOOL + '.</p></div><div class="grid grid-4">' + team + '</div>' +
      '<div class="school glass"><span class="feat-ic">' + icon('school', 24) + '</span><div><h3>Model Secondary School</h3><p class="muted">Janakpurdham, Dhanusha, Nepal. This website is a school exhibition project made to make quality exam preparation free, accessible, interactive and effective for every student.</p></div></div></div></section>'
    );
  }

  /* ---------- CATEGORY DASHBOARD ---------- */
  function catDash(cat) {
    var c = EP.CATS[cat], cnt = EP.counts(cat);
    var hist = EP.history.all().filter(function (r) { return r.cat === cat; });
    var best = hist.length ? Math.max.apply(null, hist.map(function (r) { return r.percent; })) : null;
    var avg = hist.length ? Math.round(hist.reduce(function (a, r) { return a + r.percent; }, 0) / hist.length) : null;
    var feats = EP.FEATURES.map(function (f) {
      return '<a class="feat feat-link glass" href="#/cat/' + cat + '/' + f.id + '"><span class="feat-ic">' + icon(f.icon, 22) + '</span><h3>' + f.name + '</h3><p class="muted">' + f.desc + '</p><span class="go">Open ' + icon('arrow', 16) + '</span></a>';
    }).join('');
    var subs = c.subjects.map(function (s) {
      var m = cnt.bySubject[s];
      return '<a class="subj-card glass" href="#/cat/' + cat + '/subject/' + s + '"><span class="feat-ic">' + icon(EP.SUBJ[s].icon, 22) + '</span><div><h3>' + EP.SUBJ[s].name + '</h3><p class="muted small">' + m.count + ' questions · ' + Object.keys(m.chapters).length + ' topics</p>' + diffBar(m.diff) + '</div></a>';
    }).join('');
    var recent = hist.slice(0, 4).map(function (r) {
      return '<a class="hrow" href="#/result/' + r.id + '"><span>' + esc(r.title) + '<small class="muted"> · ' + EP.fmtDate(r.date) + '</small></span><b>' + r.percent + '%</b></a>';
    }).join('');
    setApp('<div class="container section">' + catCrumb(cat) +
      head(esc(c.tag), esc(c.name), esc(c.desc), '<a class="btn btn-primary" href="#/cat/' + cat + '/mock">' + icon('clipboard', 16) + ' Take a mock test</a>') +
      resumeBanner() +
      '<div class="stat-grid"><div class="stat glass"><b>' + cnt.total + '</b><span>Questions</span></div><div class="stat glass"><b>' + c.subjects.length + '</b><span>Subjects</span></div><div class="stat glass"><b>' + hist.length + '</b><span>Tests taken</span></div><div class="stat glass"><b>' + (best == null ? '–' : best + '%') + '</b><span>Best score' + (avg == null ? '' : ' · avg ' + avg + '%') + '</span></div></div>' +
      '<h2 class="h2">Study tools</h2><div class="grid grid-4">' + feats + '</div>' +
      '<h2 class="h2">Subjects</h2><div class="grid grid-3">' + subs + '</div>' +
      '<p class="muted small legend-d"><i class="e"></i>Easy <i class="m"></i>Medium <i class="h"></i>Hard</p>' +
      (recent ? '<h2 class="h2">Recent results</h2><div class="glass pad hlist">' + recent + '</div>' : '') + '</div>');
  }

  /* ---------- SUBJECT HUB ---------- */
  function subject(cat, s) {
    var c = EP.CATS[cat], m = EP.counts(cat).bySubject[s];
    var chapters = Object.keys(m.chapters).sort();
    var rows = chapters.map(function (ch) {
      return '<div class="row"><div><b>' + esc(ch) + '</b><span class="muted small"> · ' + m.chapters[ch] + ' questions</span></div><button class="btn btn-ghost btn-sm" data-act="startChapter" data-cat="' + cat + '" data-subj="' + s + '" data-ch="' + esc(ch) + '">' + icon('play', 14) + ' Practice</button></div>';
    }).join('');
    setApp('<div class="container section">' + catCrumb(cat, [[EP.SUBJ[s].name]]) +
      head(esc(c.short), esc(EP.SUBJ[s].name), m.count + ' questions across ' + chapters.length + ' topics. ' + m.pyq + ' are PYQ-style questions.',
        '<button class="btn btn-primary" data-act="startSubjectTest" data-cat="' + cat + '" data-subj="' + s + '" data-n="25">' + icon('play', 16) + ' Start 25-question test</button>') +
      '<div class="grid grid-4">' +
      '<a class="feat feat-link glass" href="#/cat/' + cat + '/revision/' + s + '"><span class="feat-ic">' + icon('zap', 22) + '</span><h3>Quick Revision</h3><p class="muted">Formulas, definitions and last-minute points.</p></a>' +
      '<a class="feat feat-link glass" href="#/cat/' + cat + '/important/' + s + '"><span class="feat-ic">' + icon('star', 22) + '</span><h3>Important Questions</h3><p class="muted">High-yield medium and hard questions.</p></a>' +
      '<a class="feat feat-link glass" href="#/cat/' + cat + '/pyq"><span class="feat-ic">' + icon('target', 22) + '</span><h3>PYQ-style Practice</h3><p class="muted">Exam-pattern questions.</p></a>' +
      '<a class="feat feat-link glass" href="#/cat/' + cat + '/papers"><span class="feat-ic">' + icon('file', 22) + '</span><h3>Sample Papers</h3><p class="muted">Two complete papers for this subject.</p></a></div>' +
      '<h2 class="h2">Chapter-wise practice</h2><div class="glass pad rows">' + rows + '</div></div>');
  }

  /* ---------- MOCK TESTS ---------- */
  function mock(cat) {
    var c = EP.CATS[cat], k = c.subjects.length;
    var presets = [['10', 'Quick mock', 'A short test to warm up.'], ['20', 'Standard mock', 'Balanced length for regular practice.'], ['30', 'Full-length mock', 'Closest to a real examination sitting.']];
    var cards = presets.map(function (p, i) {
      var n = +p[0] * k;
      return '<label class="preset glass"><input type="radio" name="preset" value="' + p[0] + '"' + (i === 1 ? ' checked' : '') + '/><span class="preset-b"><b>' + p[1] + '</b><span class="muted small">' + p[2] + '</span><span class="preset-n">' + n + ' questions · ' + minutesFor(n) + ' minutes</span></span></label>';
    }).join('');
    setApp('<div class="container section">' + catCrumb(cat, [['Mock Tests']]) +
      head('Mock Tests', esc(c.name) + ' mock test', 'Every mock covers all ' + k + ' subjects (' + c.subjects.map(function (s) { return EP.SUBJ[s].name; }).join(', ') + ') in the exam portal format with a countdown timer.') + resumeBanner() +
      '<div class="presets">' + cards + '</div>' +
      '<div class="glass pad"><label class="check"><input type="checkbox" id="neg"/><span>Apply negative marking (−0.25 for each wrong answer)</span></label><p class="muted small">Optional. Leave it off for a simple practice score.</p>' +
      '<button class="btn btn-primary btn-lg" data-act="startMock" data-cat="' + cat + '">' + icon('play', 18) + ' Start mock test</button>' + startNote() + '</div></div>');
  }
  A.startMock = function (el) {
    var cat = el.dataset.cat, c = EP.CATS[cat];
    var pr = document.querySelector('input[name=preset]:checked');
    var per = pr ? +pr.value : 20;
    var n = per * c.subjects.length;
    var neg = document.getElementById('neg').checked ? 0.25 : 0;
    guard(EP.engine.start({ title: c.short + ' Mock Test (' + n + ' questions)', cat: cat, mode: 'exam', minutes: minutesFor(n), neg: neg, spec: { subjects: c.subjects, perSubject: per }, back: '#/cat/' + cat + '/mock', kind: 'mock' }));
  };

  /* ---------- SUBJECT TESTS ---------- */
  function subjectTests(cat) {
    var cnt = EP.counts(cat), c = EP.CATS[cat];
    var cards = c.subjects.map(function (s) {
      var max = cnt.bySubject[s].count;
      var btns = [15, 25, 40].filter(function (n) { return n <= max; }).map(function (n) {
        return '<button class="btn btn-ghost btn-sm" data-act="startSubjectTest" data-cat="' + cat + '" data-subj="' + s + '" data-n="' + n + '">' + n + ' Q · ' + minutesFor(n) + ' min</button>';
      }).join('');
      return '<div class="glass pad subj-test"><div class="st-h"><span class="feat-ic">' + icon(EP.SUBJ[s].icon, 22) + '</span><div><h3>' + EP.SUBJ[s].name + '</h3><p class="muted small">' + max + ' questions in the bank</p></div></div><div class="st-b">' + btns + '</div></div>';
    }).join('');
    setApp('<div class="container section">' + catCrumb(cat, [['Subject-wise Tests']]) + head('Subject-wise Tests', 'Test one subject at a time', 'Choose a subject and a length. Each test is timed and scored in the exam portal.') + resumeBanner() + '<div class="grid grid-2">' + cards + '</div>' + startNote() + '</div>');
  }
  A.startSubjectTest = function (el) {
    var cat = el.dataset.cat, s = el.dataset.subj, n = +el.dataset.n;
    guard(EP.engine.start({ title: EP.CATS[cat].short + ' ' + EP.SUBJ[s].name + ' Test', cat: cat, mode: 'exam', minutes: minutesFor(n), spec: { subjects: [s], count: n }, back: '#/cat/' + cat + '/subject-tests', kind: 'subject' }));
  };

  /* ---------- CHAPTER-WISE ---------- */
  function chapters(cat, s) {
    s = s || EP.CATS[cat].subjects[0];
    var m = EP.counts(cat).bySubject[s];
    var rows = Object.keys(m.chapters).sort().map(function (ch) {
      return '<div class="row"><div><b>' + esc(ch) + '</b><span class="muted small"> · ' + m.chapters[ch] + ' questions</span></div><div><button class="btn btn-ghost btn-sm" data-act="startChapter" data-cat="' + cat + '" data-subj="' + s + '" data-ch="' + esc(ch) + '">' + icon('play', 14) + ' Practice</button></div></div>';
    }).join('');
    setApp('<div class="container section">' + catCrumb(cat, [['Chapter-wise Practice']]) + head('Chapter-wise Practice', 'Practise one chapter at a time', 'You see the correct answer and explanation straight after each question.') + resumeBanner() + subjTabs(cat, s, 'chapters') + '<div class="glass pad rows">' + rows + '</div></div>');
  }
  A.startChapter = function (el) {
    var cat = el.dataset.cat, s = el.dataset.subj, ch = el.dataset.ch;
    guard(EP.engine.start({ title: EP.SUBJ[s].name + ': ' + ch, cat: cat, mode: 'practice', minutes: 0, spec: { subjects: [s], chapter: ch }, back: '#/cat/' + cat + '/chapters/' + s, kind: 'chapter' }));
  };

  /* ---------- PYQ-STYLE ---------- */
  function pyq(cat) {
    var c = EP.CATS[cat], cnt = EP.counts(cat);
    var cards = c.subjects.map(function (s) {
      var n = cnt.bySubject[s].pyq, take = Math.min(20, n);
      return '<div class="glass pad subj-test"><div class="st-h"><span class="feat-ic">' + icon(EP.SUBJ[s].icon, 22) + '</span><div><h3>' + EP.SUBJ[s].name + '</h3><p class="muted small">' + n + ' PYQ-style questions</p></div></div><div class="st-b"><button class="btn btn-primary btn-sm" data-act="startPyq" data-cat="' + cat + '" data-subj="' + s + '" data-n="' + take + '" data-mode="practice">' + icon('play', 14) + ' Practice ' + take + '</button><button class="btn btn-ghost btn-sm" data-act="startPyq" data-cat="' + cat + '" data-subj="' + s + '" data-n="' + take + '" data-mode="exam">Timed ' + take + ' Q</button></div></div>';
    }).join('');
    setApp('<div class="container section">' + catCrumb(cat, [['PYQ-style Practice']]) + head('PYQ-style Practice', 'Questions in the pattern of past examinations', 'These are original questions written to match the style and difficulty of previous examinations.') +
      '<div class="note-box glass"><b>Please note.</b> These are not official past papers. They are original, PYQ-style practice questions created for EDUPULSE. We never label our own questions as official previous-year questions.</div>' + resumeBanner() + '<div class="grid grid-2">' + cards + '</div></div>');
  }
  A.startPyq = function (el) {
    var cat = el.dataset.cat, s = el.dataset.subj, n = +el.dataset.n, mode = el.dataset.mode;
    guard(EP.engine.start({ title: EP.CATS[cat].short + ' ' + EP.SUBJ[s].name + ' PYQ-style Practice', cat: cat, mode: mode, minutes: mode === 'exam' ? minutesFor(n) : 0, spec: { subjects: [s], tag: 'Y', count: n }, back: '#/cat/' + cat + '/pyq', kind: 'pyq' }));
  };

  /* ---------- IMPORTANT QUESTIONS ---------- */
  function important(cat, s) {
    s = s || EP.CATS[cat].subjects[0];
    setApp('<div class="container section">' + catCrumb(cat, [['Important Questions']]) + head('Important Questions', 'High-yield questions', 'Medium and hard questions, grouped by topic. Tap a question to reveal the answer.') + subjTabs(cat, s, 'important') + '<p class="muted">Loading…</p></div>');
    guard(EP.loadBank(cat, s).then(function (bank) {
      var list = EP.attach(cat, s, bank).filter(function (q) { return q.d === 'H' || (q.d === 'M' && q.t === 'Y'); });
      var groups = {};
      list.forEach(function (q) { (groups[q.c] = groups[q.c] || []).push(q); });
      var html = Object.keys(groups).sort().map(function (ch) {
        return '<div class="glass pad imp-g"><h3>' + esc(ch) + ' <small class="muted">· ' + groups[ch].length + '</small></h3>' + groups[ch].map(function (q) {
          return '<details class="imp"><summary><span class="chip chip-d chip-' + q.d + '">' + EP.DIFF[q.d] + '</span> ' + esc(q.q) + '</summary>' + (q.p ? '<div class="passage"><b>Passage</b><p>' + esc(q.p) + '</p></div>' : '') +
            '<ol class="imp-o" type="A">' + q.o.map(function (o, i) { return '<li' + (i === q.a ? ' class="correct"' : '') + '>' + esc(o) + '</li>'; }).join('') + '</ol><p class="explain"><b>Answer: ' + 'ABCD'[q.a] + '.</b> ' + esc(q.e) + '</p>' +
            '<button class="icon-btn' + (EP.saved.has(q.i) ? ' on' : '') + '" data-act="save" data-id="' + q.i + '" aria-label="Save question">' + icon('bookmark', 18) + '</button></details>';
        }).join('') + '</div>';
      }).join('');
      document.querySelector('#app .container').innerHTML = catCrumb(cat, [['Important Questions']]) + head('Important Questions', esc(EP.SUBJ[s].name) + ': ' + list.length + ' high-yield questions', 'Medium and hard questions, grouped by topic. Tap a question to reveal the answer.',
        '<button class="btn btn-primary" data-act="startImportant" data-cat="' + cat + '" data-subj="' + s + '">' + icon('play', 16) + ' Practise these</button>') + subjTabs(cat, s, 'important') + html;
    }));
  }
  A.startImportant = function (el) {
    var cat = el.dataset.cat, s = el.dataset.subj;
    guard(EP.loadBank(cat, s).then(function (bank) {
      var ids = EP.shuffle(bank.filter(function (q) { return q.d === 'H' || (q.d === 'M' && q.t === 'Y'); })).slice(0, 25).map(function (q) { return q.i; });
      return EP.engine.start({ title: EP.SUBJ[s].name + ': Important Questions', cat: cat, mode: 'practice', ids: ids, back: '#/cat/' + cat + '/important/' + s, kind: 'important' });
    }));
  };

  /* ---------- DAILY PRACTICE ---------- */
  function streak() {
    var d = EP.store.get('daily', {}), n = 0, day = new Date();
    for (var i = 0; i < 400; i++) {
      var k = day.getFullYear() + '-' + ('0' + (day.getMonth() + 1)).slice(-2) + '-' + ('0' + day.getDate()).slice(-2);
      var has = Object.keys(d).some(function (x) { return x.indexOf(k + ':') === 0; });
      if (has) n++; else if (i > 0) break;
      day.setDate(day.getDate() - 1);
    }
    return n;
  }
  function daily(cat) {
    var c = EP.CATS[cat], key = EP.todayKey(), done = EP.store.get('daily', {})[key + ':' + cat];
    var nice = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    setApp('<div class="container section">' + catCrumb(cat, [['Daily Practice']]) + head('Daily Practice', 'Today\'s 10 questions', nice + '. A new mixed set is prepared every day for ' + esc(c.name) + '.') + resumeBanner() +
      '<div class="stat-grid"><div class="stat glass"><b>' + streak() + '</b><span>Day streak</span></div><div class="stat glass"><b>10</b><span>Questions today</span></div><div class="stat glass"><b>' + (done ? done.correct + '/' + done.n : '–') + '</b><span>Today\'s score</span></div></div>' +
      '<div class="glass pad center"><h3>' + (done ? 'You completed today\'s set' : 'Ready for today\'s set?') + '</h3><p class="muted">The set mixes ' + c.subjects.map(function (s) { return EP.SUBJ[s].name; }).join(', ') + '. Answers and explanations appear as you go.</p><button class="btn btn-primary btn-lg" data-act="startDaily" data-cat="' + cat + '">' + icon('play', 18) + ' ' + (done ? 'Practise again' : 'Start today\'s set') + '</button></div></div>');
  }
  A.startDaily = function (el) {
    var cat = el.dataset.cat, c = EP.CATS[cat];
    guard(EP.engine.start({ title: 'Daily Practice · ' + EP.todayKey(), cat: cat, mode: 'practice', minutes: 0, spec: { subjects: c.subjects, perSubject: Math.ceil(10 / c.subjects.length) + 1, mix: true, max: 10, seed: EP.todayKey() + ':' + cat }, back: '#/cat/' + cat + '/daily', kind: 'daily' }));
  };

  /* ---------- QUICK REVISION ---------- */
  function revisionIndex(cat) {
    var c = EP.CATS[cat];
    var cards = c.subjects.map(function (s) {
      return '<a class="subj-card glass" href="#/cat/' + cat + '/revision/' + s + '"><span class="feat-ic">' + icon(EP.SUBJ[s].icon, 22) + '</span><div><h3>' + EP.SUBJ[s].name + '</h3><p class="muted small">Formulas, definitions, key concepts and last-minute points</p></div></a>';
    }).join('');
    setApp('<div class="container section">' + catCrumb(cat, [['Quick Revision']]) + head('Quick Revision', 'Revise faster', 'Concise notes for every subject. Use them before a test or the night before the exam.') + '<div class="grid grid-3">' + cards + '</div></div>');
  }
  function revision(cat, s) {
    var c = EP.CATS[cat], secs = (EP.REV[s] || []).filter(function (x) { return c.level === 'all' || x.lv === 'both' || x.lv === c.level; });
    var order = ['formulas', 'defs', 'concepts', 'reactions', 'notes', 'diagram', 'freq', 'last'];
    secs.sort(function (a, b) { return order.indexOf(a.k) - order.indexOf(b.k); });
    var lvLabel = function (x) { return c.level === 'all' && x.lv !== 'both' ? ' <span class="chip">Class ' + x.lv + ' syllabus</span>' : ''; };
    var body = secs.map(function (x) {
      var h = '<section class="rev glass pad" id="rv-' + x.k + '"><h2>' + x.t + lvLabel(x) + '</h2>';
      if (x.k === 'formulas') h += '<div class="grid grid-2 tight">' + x.items.map(function (i) { return '<div class="formula"><span class="muted small">' + esc(i[0]) + '</span><code>' + esc(i[1]) + '</code></div>'; }).join('') + '</div>';
      else if (x.k === 'defs') h += '<dl class="defs">' + x.items.map(function (i) { return '<dt>' + esc(i[0]) + '</dt><dd>' + esc(i[1]) + '</dd>'; }).join('') + '</dl>';
      else if (x.k === 'concepts') h += '<div class="grid grid-2 tight">' + x.items.map(function (i) { return '<div class="concept"><h4>' + esc(i[0]) + '</h4><p class="muted">' + esc(i[1]) + '</p></div>'; }).join('') + '</div>';
      else if (x.k === 'reactions') h += '<div class="grid grid-2 tight">' + x.items.map(function (i) { return '<div class="formula"><span class="muted small">' + esc(i[0]) + '</span><code>' + esc(i[1]) + '</code></div>'; }).join('') + '</div>';
      else if (x.k === 'notes') h += '<ul class="ticks">' + x.items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>';
      else if (x.k === 'freq') h += '<div class="chips">' + x.items.map(function (i) { return '<span class="chip chip-lg">' + esc(i) + '</span>'; }).join('') + '</div>';
      else if (x.k === 'last') h += '<ul class="ticks last">' + x.items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>';
      else if (x.k === 'diagram') { var d = EP.DIAGRAMS[x.key]; h = '<section class="rev glass pad"><h2>Diagram: ' + d.title + '</h2><div class="diagram">' + d.svg + '</div><p class="muted">' + d.note + '</p>'; }
      return h + '</section>';
    }).join('');
    setApp('<div class="container section">' + catCrumb(cat, [['Quick Revision', '#/cat/' + cat + '/revision'], [EP.SUBJ[s].name]]) +
      head('Quick Revision', esc(EP.SUBJ[s].name) + ' revision notes', esc(c.name), '<button class="btn btn-primary" data-act="startSubjectTest" data-cat="' + cat + '" data-subj="' + s + '" data-n="15">' + icon('play', 16) + ' Test yourself</button><button class="btn btn-ghost" data-act="print">' + icon('printer', 16) + ' Print notes</button>') + subjTabs(cat, s, 'revision') + body + '</div>');
  }

  /* ---------- SAMPLE PAPERS ---------- */
  function papers(cat) {
    var list = EP.papers.list(cat);
    var card = function (p) {
      return '<div class="glass pad paper-card"><div class="st-h"><span class="feat-ic">' + icon(p.full ? 'layers' : EP.SUBJ[p.subj].icon, 22) + '</span><div><h3>' + esc(p.title) + '</h3><p class="muted small">' + (p.full ? 'All subjects · sectioned by subject' : 'Three difficulty sections') + '</p></div></div><div class="st-b"><a class="btn btn-primary btn-sm" href="#/cat/' + cat + '/paper/' + p.id + '">' + icon('file', 14) + ' Open paper</a><button class="btn btn-ghost btn-sm" data-act="startPaper" data-cat="' + cat + '" data-id="' + p.id + '">' + icon('play', 14) + ' Attempt online</button></div></div>';
    };
    setApp('<div class="container section">' + catCrumb(cat, [['Sample Papers']]) + head('Sample Papers', 'Complete sample papers', 'Each paper has instructions, sections, a marking scheme and real questions. Print it, save it as a PDF or attempt it online.') + resumeBanner() +
      '<h2 class="h2">Full-length model papers</h2><div class="grid grid-2">' + list.filter(function (p) { return p.full; }).map(card).join('') + '</div>' +
      '<h2 class="h2">Subject papers</h2><div class="grid grid-2">' + list.filter(function (p) { return !p.full; }).map(card).join('') + '</div></div>');
  }
  function paper(cat, id) {
    setApp('<div class="container section"><p class="muted">Preparing paper…</p></div>');
    guard(EP.papers.build(cat, id).then(function (p) {
      var n = 0, key = [];
      var secs = p.sections.map(function (s) {
        return '<section class="p-sec"><h3>' + esc(s.name) + '</h3><p class="muted small">' + esc(s.note) + '</p>' + s.qs.map(function (x) {
          n++; key.push([n, 'ABCD'[x.q.a], x.q.e]);
          return '<div class="p-q">' + (x.q.p ? '<div class="passage"><b>Passage</b><p>' + esc(x.q.p) + '</p></div>' : '') + '<p><b>' + n + '.</b> ' + esc(x.q.q) + ' <span class="marks">[' + x.w + ']</span></p><ol class="p-o" type="A">' + x.q.o.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ol></div>';
        }).join('') + '</section>';
      }).join('');
      setApp('<div class="container section"><div class="no-print">' + catCrumb(cat, [['Sample Papers', '#/cat/' + cat + '/papers'], [p.title]]) +
        '<div class="paper-bar glass"><div class="paper-bar-t"><b>' + esc(p.title) + '</b><span class="muted small">Print or save as PDF: choose "Save as PDF" as the printer in the print window.</span></div><div class="paper-bar-a"><label class="check"><input type="checkbox" data-act="toggleKey"/><span>Include answer key</span></label><button class="btn btn-ghost btn-sm" data-act="print">' + icon('printer', 16) + ' Print / Save PDF</button><button class="btn btn-primary btn-sm" data-act="startPaper" data-cat="' + cat + '" data-id="' + id + '">' + icon('play', 14) + ' Attempt online</button></div></div></div>' +
        '<article class="paper" id="paper"><header class="paper-h"><div class="paper-brand">' + EP.logoMini() + '<b>EDUPULSE</b><span>Your Goals. Your Pace. Your Success.</span></div><h2>' + esc(p.title) + '</h2><p>' + esc(p.subtitle) + '</p><div class="paper-meta"><span>Total marks: <b>' + p.total + '</b></span><span>Time: <b>' + p.minutes + ' minutes</b></span><span>Questions: <b>' + p.count + '</b></span></div>' +
        '<div class="instr"><b>Instructions</b><ol>' + p.instructions.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ol></div></header>' + secs +
        '<section class="p-key"><h3>Answer key and explanations</h3><ol class="key">' + key.map(function (k) { return '<li value="' + k[0] + '"><b>' + k[1] + '.</b> ' + esc(k[2]) + '</li>'; }).join('') + '</ol></section>' +
        '<footer class="paper-f">Original practice paper by EDUPULSE · Model Secondary School, Janakpurdham · Not an official examination paper</footer></article></div>');
    }));
  }
  A.startPaper = function (el) {
    var cat = el.dataset.cat, id = el.dataset.id;
    guard(EP.papers.build(cat, id).then(function (p) {
      var ids = [], w = {};
      p.sections.forEach(function (s) { s.qs.forEach(function (x) { ids.push(x.q.i); w[x.q.i] = x.w; }); });
      return EP.engine.start({ title: p.title, cat: cat, mode: 'exam', minutes: p.minutes, ids: ids, weights: w, fixedOrder: true, back: '#/cat/' + cat + '/papers', kind: 'paper' });
    }));
  };
  A.print = function () { window.print(); };
  A.toggleKey = function (el) { var p = document.getElementById('paper'); if (p) p.classList.toggle('show-key', el.checked); };

  /* ---------- HISTORY / SAVED ---------- */
  function history() {
    var h = EP.history.all();
    var avg = h.length ? Math.round(h.reduce(function (a, r) { return a + r.percent; }, 0) / h.length) : 0;
    var best = h.length ? Math.max.apply(null, h.map(function (r) { return r.percent; })) : 0;
    var rows = h.map(function (r) {
      return '<a class="hrow" href="#/result/' + r.id + '"><span><b>' + esc(r.title) + '</b><small class="muted"> · ' + esc(EP.CATS[r.cat].short) + ' · ' + EP.fmtDate(r.date) + '</small></span><span class="hr-r"><small class="muted">' + r.correct + '/' + r.n + ' correct</small><b>' + r.percent + '%</b></span></a>';
    }).join('');
    setApp('<div class="container section">' + crumbs([['Home', '#/'], ['My Progress']]) + head('My Progress', 'Your test history', 'Stored privately in this browser. Nothing is sent to any server.', h.length ? '<button class="btn btn-ghost" data-act="clearHistory">' + icon('trash', 16) + ' Clear history</button>' : '') + resumeBanner() +
      '<div class="stat-grid"><div class="stat glass"><b>' + h.length + '</b><span>Tests taken</span></div><div class="stat glass"><b>' + avg + '%</b><span>Average score</span></div><div class="stat glass"><b>' + best + '%</b><span>Best score</span></div><div class="stat glass"><b>' + EP.saved.all().length + '</b><span><a href="#/saved">Saved questions</a></span></div></div>' +
      (h.length ? '<div class="glass pad hlist">' + rows + '</div>' : '<div class="glass pad center"><h3>No tests yet</h3><p class="muted">Take a mock test or a practice set and your results will appear here.</p><a class="btn btn-primary" href="#/">Choose a category</a></div>') + '</div>');
  }
  A.clearHistory = function () {
    EP.modal('<h3>Clear all history?</h3><p class="muted">All saved results on this device will be deleted.</p><div class="modal-actions"><button class="btn btn-ghost" data-act="closeModal">Cancel</button><button class="btn btn-primary" data-act="confirmClear">Clear</button></div>');
  };
  A.confirmClear = function () { EP.history.clear(); EP.closeModal(); history(); };

  function saved() {
    var ids = EP.saved.all();
    setApp('<div class="container section">' + crumbs([['Home', '#/'], ['Saved Questions']]) + head('Saved Questions', 'Your saved questions', 'Questions you bookmarked during tests and practice.') + '<p class="muted">Loading…</p></div>');
    if (!ids.length) { setApp('<div class="container section">' + crumbs([['Home', '#/'], ['Saved Questions']]) + head('Saved Questions', 'Your saved questions') + '<div class="glass pad center"><h3>Nothing saved yet</h3><p class="muted">Tap the bookmark icon on any question to save it here.</p></div></div>'); return; }
    guard(EP.getQuestions(ids).then(function (qs) {
      var html = qs.map(function (q) {
        return '<details class="imp glass pad"><summary><span class="chip chip-sub">' + esc(EP.SUBJ[q.subj].name) + '</span> ' + esc(q.q) + '</summary>' + (q.p ? '<div class="passage"><b>Passage</b><p>' + esc(q.p) + '</p></div>' : '') + '<ol class="imp-o" type="A">' + q.o.map(function (o, i) { return '<li' + (i === q.a ? ' class="correct"' : '') + '>' + esc(o) + '</li>'; }).join('') + '</ol><p class="explain"><b>Answer: ' + 'ABCD'[q.a] + '.</b> ' + esc(q.e) + '</p><button class="btn btn-ghost btn-sm" data-act="unsave" data-id="' + q.i + '">Remove</button></details>';
      }).join('');
      setApp('<div class="container section">' + crumbs([['Home', '#/'], ['Saved Questions']]) + head('Saved Questions', qs.length + ' saved questions', 'Tap a question to see its answer.', '<button class="btn btn-primary" data-act="startSaved">' + icon('play', 16) + ' Practise saved</button>') + html + '</div>');
    }));
  }
  A.unsave = function (el) { EP.saved.toggle(el.dataset.id); saved(); };
  A.startSaved = function () {
    var ids = EP.saved.all().slice(0, 50);
    var cat = EP.parseId(ids[0]).cat;
    guard(EP.engine.start({ title: 'Saved Questions Practice', cat: cat, mode: 'practice', ids: ids, back: '#/saved', kind: 'saved' }));
  };

  /* ---------- ABOUT ---------- */
  function about() {
    var team = MEMBERS.map(function (m, i) { return '<li>' + (i + 1) + '. ' + m + '</li>'; }).join('');
    setApp('<div class="container section narrow">' + crumbs([['Home', '#/'], ['About']]) + head('About', 'About EDUPULSE', 'Your Goals. Your Pace. Your Success.') +
      '<div class="glass pad prose"><h2>Our mission</h2><p>EDUPULSE is a free online educational platform designed to help students prepare for school examinations and competitive entrance examinations. It brings practice questions, mock tests, sample papers, chapter-wise exercises, quick revision and performance analysis into one accessible place.</p><p>Our mission is to make quality exam preparation <b>free, accessible, interactive and effective</b> for students.</p></div>' +
      '<div class="glass pad prose" id="credits"><h2>Credits</h2><p>EDUPULSE was created by a group of Class 11 Science students of <b>' + SCHOOL + '</b>.</p><ul class="team">' + team + '</ul><p class="muted">Project for the school exhibition. Built with plain HTML, CSS and JavaScript so that it can be hosted for free on GitHub Pages.</p></div>' +
      '<div class="glass pad prose"><h2>About the questions</h2><ul class="ticks"><li>Every question is original practice material with four options, a checked answer key and an explanation.</li><li>Questions labelled <b>PYQ-style</b> follow the pattern of past examinations. They are <b>not</b> official previous-year questions.</li><li>Numerical questions are computed from formulas, so their answer keys are exact.</li><li>If you find a mistake, please tell your teacher or the creators so that it can be corrected.</li></ul></div>' +
      '<div class="glass pad prose"><h2>Your data</h2><p>Test history, saved questions and progress are stored only in your own browser (localStorage). No account is needed and nothing is uploaded.</p></div></div>');
  }

  function notFound() {
    setApp('<div class="container section"><div class="glass pad center"><h2>Page not found</h2><p class="muted">The page you opened does not exist.</p><a class="btn btn-primary" href="#/">Go to home</a></div></div>');
  }

  /* ---------- shared actions ---------- */
  A.go = function (el) { location.hash = el.dataset.go; };
  A.scroll = function (el) { var t = document.getElementById(el.dataset.target); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  A.resumeTest = function () { location.hash = '#/test'; };
  A.discardTest = function () { EP.engine.discard(); EP.toast('Test discarded'); EP.route(); };
  A.navToggle = function () { document.body.classList.toggle('nav-open'); };
  A.save = A.save || function (el) { var on = EP.saved.toggle(el.dataset.id); el.classList.toggle('on', on); EP.toast(on ? 'Question saved' : 'Removed from saved'); };

  EP.views = { home: home, cat: catDash, subject: subject, mock: mock, subjectTests: subjectTests, chapters: chapters, pyq: pyq, important: important, daily: daily, revisionIndex: revisionIndex, revision: revision, papers: papers, paper: paper, history: history, saved: saved, about: about, notFound: notFound };
})();
