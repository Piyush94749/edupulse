/* EDUPULSE examination engine: test creation, timer, scoring, results and answer review. */
(function () {
  'use strict';
  var EP = window.EP;
  var esc = EP.esc, icon = EP.icon;
  var T = null;          // active test
  var timer = null;
  var LETTERS = ['A', 'B', 'C', 'D'];
  EP.actions = EP.actions || {};
  var A = EP.actions;

  /* ---------- selection ---------- */
  function select(cfg) {
    var spec = cfg.spec;
    var rnd = spec.seed ? EP.rng(EP.hash(spec.seed)) : Math.random;
    return EP.loadBanks(cfg.cat, spec.subjects).then(function (banks) {
      var out = [];
      spec.subjects.forEach(function (s) {
        var pool = EP.attach(cfg.cat, s, banks[s]).filter(function (q) {
          if (spec.chapter && q.c !== spec.chapter) return false;
          if (spec.tag && q.t !== spec.tag) return false;
          if (spec.diffs && spec.diffs.indexOf(q.d) < 0) return false;
          return true;
        });
        var n = spec.perSubject || spec.count || pool.length;
        out = out.concat(EP.shuffle(pool, rnd).slice(0, n));
      });
      if (spec.mix) out = EP.shuffle(out, rnd);
      if (spec.max) out = out.slice(0, spec.max);
      return out;
    });
  }

  function makeItems(qs, cfg, saved) {
    return qs.map(function (q, i) {
      var s = saved && saved[i];
      var order = s ? s.order : (cfg.fixedOrder ? [0, 1, 2, 3] : EP.shuffle([0, 1, 2, 3]));
      return { id: q.i, q: q, order: order, sel: s ? s.sel : -1, flag: s ? s.flag : false, w: (cfg.weights && cfg.weights[q.i]) || 1 };
    });
  }
  function ansIdx(it) { return it.order.indexOf(it.q.a); }

  function persist() {
    if (!T) return;
    EP.store.set('progress', {
      id: T.id, cfg: T.cfg, cur: T.cur, start: T.start, duration: T.duration,
      items: T.items.map(function (it) { return { id: it.id, order: it.order, sel: it.sel, flag: it.flag, w: it.w }; })
    });
  }

  EP.engine = {
    active: function () { return !!T; },
    hasProgress: function () { return !!EP.store.get('progress', null); },
    progressInfo: function () { var p = EP.store.get('progress', null); return p ? { title: p.cfg.title, cat: p.cfg.cat } : null; },
    discard: function () { EP.store.del('progress'); T = null; },
    start: function (cfg) {
      var qsP;
      if (cfg.ids) qsP = EP.getQuestions(cfg.ids); else qsP = select(cfg);
      return qsP.then(function (qs) {
        if (!qs.length) throw new Error('No questions match this selection.');
        var c = { title: cfg.title, cat: cfg.cat, mode: cfg.mode || 'exam', minutes: cfg.minutes || 0, neg: cfg.neg || 0, ids: qs.map(function (q) { return q.i; }), weights: cfg.weights || null, back: cfg.back || ('#/cat/' + cfg.cat), kind: cfg.kind || 'test', fixedOrder: !!cfg.fixedOrder };
        T = { id: EP.uid(), cfg: c, items: makeItems(qs, c), cur: 0, start: Date.now(), duration: (c.minutes || 0) * 60 };
        persist();
        location.hash = '#/test';
      });
    },
    resume: function () {
      if (T) return Promise.resolve(true);
      var p = EP.store.get('progress', null);
      if (!p) return Promise.resolve(false);
      return EP.getQuestions(p.items.map(function (i) { return i.id; })).then(function (qs) {
        if (qs.length !== p.items.length) { EP.store.del('progress'); return false; }
        T = { id: p.id, cfg: p.cfg, items: makeItems(qs, p.cfg, p.items), cur: p.cur || 0, start: p.start, duration: p.duration };
        return true;
      });
    },
    leave: function () { clearInterval(timer); timer = null; document.body.classList.remove('in-exam'); },
    renderTest: renderTest,
    renderResult: renderResult,
    renderReview: renderReview
  };

  /* ---------- exam UI ---------- */
  function counts() {
    var a = 0, f = 0;
    T.items.forEach(function (it) { if (it.sel > -1) a++; if (it.flag) f++; });
    return { answered: a, unanswered: T.items.length - a, marked: f };
  }
  function remaining() { return T.duration ? Math.round((T.start + T.duration * 1000 - Date.now()) / 1000) : Math.round((Date.now() - T.start) / 1000); }

  function renderTest(root) {
    document.body.classList.add('in-exam');
    root.innerHTML =
      '<div class="exam">' +
      '<header class="exam-top"><div class="exam-brand">' + EP.logoMini() + '<span>EDUPULSE</span></div>' +
      '<div class="exam-title" title="' + esc(T.cfg.title) + '">' + esc(T.cfg.title) + '</div>' +
      '<div class="exam-timer" id="timer" aria-live="off">' + icon('clock', 18) + '<span id="timerText">--:--</span></div>' +
      '<button class="btn btn-primary btn-sm" data-act="submit">Submit</button></header>' +
      '<div class="exam-body"><section class="qcard glass" id="qcard"></section>' +
      '<aside class="palette glass" id="palette"></aside></div>' +
      '<button class="palette-toggle btn btn-ghost" data-act="togglePalette">' + icon('list', 18) + ' Questions</button>' +
      '</div>';
    paint();
    tick();
    clearInterval(timer);
    timer = setInterval(tick, 1000);
  }

  function tick() {
    if (!T) return;
    var el = document.getElementById('timerText');
    var box = document.getElementById('timer');
    var r = remaining();
    if (T.duration) {
      if (r <= 0) { if (el) el.textContent = '00:00'; return finish(true); }
      if (el) el.textContent = EP.fmtTime(r);
      if (box) box.classList.toggle('warn', r <= 300);
    } else if (el) {
      el.textContent = EP.fmtTime(r);
    }
  }

  function paint() {
    var it = T.items[T.cur];
    var q = it.q;
    var practice = T.cfg.mode === 'practice';
    var locked = practice && it.sel > -1;
    var correctIdx = ansIdx(it);
    var opts = it.order.map(function (orig, j) {
      var cls = 'opt';
      if (it.sel === j) cls += ' selected';
      if (locked) { if (j === correctIdx) cls += ' correct'; else if (it.sel === j) cls += ' wrong'; }
      return '<button class="' + cls + '" data-act="opt" data-i="' + j + '"' + (locked ? ' disabled' : '') + ' role="radio" aria-checked="' + (it.sel === j) + '"><span class="opt-l">' + LETTERS[j] + '</span><span class="opt-t">' + esc(q.o[orig]) + '</span></button>';
    }).join('');
    var feedback = '';
    if (locked) {
      var ok = it.sel === correctIdx;
      feedback = '<div class="feedback ' + (ok ? 'ok' : 'bad') + '"><strong>' + (ok ? 'Correct.' : 'Incorrect.') + '</strong> The correct answer is <b>' + LETTERS[correctIdx] + '</b>. ' + esc(q.e) + '</div>';
    }
    var saved = EP.saved.has(q.i);
    document.getElementById('qcard').innerHTML =
      '<div class="q-meta"><span class="q-no">Question ' + (T.cur + 1) + ' <small>of ' + T.items.length + '</small></span>' +
      '<span class="chip chip-sub">' + esc(EP.SUBJ[q.subj].name) + '</span><span class="chip chip-d chip-' + q.d + '">' + EP.DIFF[q.d] + '</span>' +
      (it.w > 1 ? '<span class="chip">' + it.w + ' marks</span>' : '') +
      '<button class="icon-btn' + (saved ? ' on' : '') + '" data-act="save" data-id="' + q.i + '" title="Save question" aria-label="Save question">' + icon('bookmark', 18) + '</button></div>' +
      (q.p ? '<div class="passage"><b>Passage</b><p>' + esc(q.p) + '</p></div>' : '') +
      '<h2 class="q-text">' + esc(q.q) + '</h2><div class="opts" role="radiogroup">' + opts + '</div>' + feedback +
      '<div class="q-actions"><button class="btn btn-ghost" data-act="prev"' + (T.cur === 0 ? ' disabled' : '') + '>' + icon('back', 16) + ' Previous</button>' +
      '<button class="btn btn-ghost' + (it.flag ? ' flagged' : '') + '" data-act="flag">' + icon('flag', 16) + (it.flag ? ' Marked' : ' Mark for review') + '</button>' +
      '<button class="btn btn-ghost" data-act="clear"' + (it.sel < 0 || locked ? ' disabled' : '') + '>Clear</button>' +
      (T.cur === T.items.length - 1 ? '<button class="btn btn-primary" data-act="submit">Finish ' + icon('check', 16) + '</button>' : '<button class="btn btn-primary" data-act="next">Next ' + icon('arrow', 16) + '</button>') + '</div>';
    paintPalette();
  }

  function paintPalette() {
    var c = counts();
    var cells = T.items.map(function (it, i) {
      var cls = 'pq';
      if (it.sel > -1) cls += ' answered';
      if (it.flag) cls += ' flagged';
      if (i === T.cur) cls += ' current';
      return '<button class="' + cls + '" data-act="jump" data-i="' + i + '" aria-label="Question ' + (i + 1) + '">' + (i + 1) + '</button>';
    }).join('');
    document.getElementById('palette').innerHTML =
      '<h3>Question palette</h3><div class="pcount"><div><b>' + c.answered + '</b><span>Answered</span></div><div><b>' + c.unanswered + '</b><span>Unanswered</span></div><div><b>' + c.marked + '</b><span>Marked</span></div></div>' +
      '<div class="pgrid">' + cells + '</div>' +
      '<div class="plegend"><span><i class="pq answered"></i>Answered</span><span><i class="pq"></i>Not answered</span><span><i class="pq flagged"></i>Marked</span><span><i class="pq current"></i>Current</span></div>' +
      (T.cfg.neg ? '<p class="muted small">Negative marking: −' + T.cfg.neg + ' per wrong answer.</p>' : '') +
      '<button class="btn btn-primary btn-block" data-act="submit">Submit test</button>';
  }

  function go(i) { T.cur = Math.max(0, Math.min(T.items.length - 1, i)); persist(); paint(); var qc = document.getElementById('qcard'); if (qc && window.innerWidth < 900) qc.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  A.opt = function (el) {
    if (!T) return;
    var it = T.items[T.cur];
    if (T.cfg.mode === 'practice' && it.sel > -1) return;
    it.sel = +el.dataset.i; persist(); paint();
  };
  A.next = function () { go(T.cur + 1); };
  A.prev = function () { go(T.cur - 1); };
  A.jump = function (el) { go(+el.dataset.i); document.getElementById('palette').classList.remove('open'); };
  A.flag = function () { var it = T.items[T.cur]; it.flag = !it.flag; persist(); paint(); };
  A.clear = function () { var it = T.items[T.cur]; if (T.cfg.mode === 'practice') return; it.sel = -1; persist(); paint(); };
  A.togglePalette = function () { document.getElementById('palette').classList.toggle('open'); };
  A.save = function (el) {
    var on = EP.saved.toggle(el.dataset.id);
    el.classList.toggle('on', on);
    EP.toast(on ? 'Question saved' : 'Removed from saved');
  };
  A.submit = function () {
    var c = counts();
    EP.modal('<h3>Submit test?</h3><p class="muted">You have answered <b>' + c.answered + '</b> of ' + T.items.length + ' questions.' +
      (c.unanswered ? ' <b>' + c.unanswered + '</b> unanswered.' : '') + (c.marked ? ' <b>' + c.marked + '</b> marked for review.' : '') + '</p>' +
      '<div class="modal-actions"><button class="btn btn-ghost" data-act="closeModal">Continue test</button><button class="btn btn-primary" data-act="confirmSubmit">Submit now</button></div>');
  };
  A.confirmSubmit = function () { EP.closeModal(); finish(false); };

  document.addEventListener('keydown', function (e) {
    if (!T || location.hash !== '#/test' || e.target.closest('input,textarea,select')) return;
    var k = e.key.toLowerCase();
    if (e.key === 'ArrowRight') { A.next(); }
    else if (e.key === 'ArrowLeft') { A.prev(); }
    else if (['1', '2', '3', '4', 'a', 'b', 'c', 'd'].indexOf(k) > -1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      var j = '1234'.indexOf(k); if (j < 0) j = 'abcd'.indexOf(k);
      A.opt({ dataset: { i: j } });
    } else if (k === 'm') { A.flag(); }
  });

  /* ---------- scoring ---------- */
  function finish(auto) {
    if (!T) return;
    clearInterval(timer); timer = null;
    var t = T, neg = t.cfg.neg || 0;
    var correct = 0, wrong = 0, un = 0, marks = 0, total = 0;
    var topics = {}, subjects = {};
    t.items.forEach(function (it) {
      total += it.w;
      var key = it.q.c, sk = it.q.subj;
      topics[key] = topics[key] || { c: 0, t: 0, s: sk };
      subjects[sk] = subjects[sk] || { c: 0, t: 0 };
      topics[key].t++; subjects[sk].t++;
      if (it.sel < 0) { un++; return; }
      if (it.sel === ansIdx(it)) { correct++; marks += it.w; topics[key].c++; subjects[sk].c++; }
      else { wrong++; marks -= neg * it.w; }
    });
    var elapsed = Math.round((Date.now() - t.start) / 1000);
    if (t.duration) elapsed = Math.min(elapsed, t.duration);
    var res = {
      id: t.id, date: Date.now(), title: t.cfg.title, cat: t.cfg.cat, mode: t.cfg.mode, kind: t.cfg.kind,
      n: t.items.length, correct: correct, wrong: wrong, un: un,
      marks: Math.round(marks * 100) / 100, total: total,
      percent: total ? Math.max(0, Math.round(marks / total * 1000) / 10) : 0,
      accuracy: (correct + wrong) ? Math.round(correct / (correct + wrong) * 1000) / 10 : 0,
      time: elapsed, duration: t.duration, auto: !!auto, neg: neg,
      topics: topics, subjects: subjects, cfg: t.cfg,
      items: t.items.map(function (it) { return { id: it.id, order: it.order, sel: it.sel, flag: it.flag, w: it.w }; })
    };
    EP.history.add(res);
    EP.store.del('progress');
    if (t.cfg.kind === 'daily') { var d = EP.store.get('daily', {}); d[EP.todayKey() + ':' + t.cfg.cat] = { id: res.id, correct: correct, n: res.n }; EP.store.set('daily', d); }
    T = null;
    document.body.classList.remove('in-exam');
    location.hash = '#/result/' + res.id;
  }

  /* ---------- result ---------- */
  function verdict(p) {
    if (p >= 85) return ['Outstanding', 'Excellent command of this material. Keep testing yourself on harder questions.'];
    if (p >= 70) return ['Very good', 'A strong result. Review the incorrect answers to close the remaining gaps.'];
    if (p >= 50) return ['Good effort', 'You are on the right track. Revise the weaker topics below and try again.'];
    if (p >= 30) return ['Needs more practice', 'Spend time on the Quick Revision notes, then retake the test.'];
    return ['Keep going', 'Start with chapter-wise practice and revision, then attempt the test again.'];
  }
  function bar(c, t) {
    var p = t ? Math.round(c / t * 100) : 0;
    return '<div class="bar"><i style="width:' + p + '%"></i></div><span class="bar-v">' + c + '/' + t + ' (' + p + '%)</span>';
  }
  function renderResult(root, id) {
    var r = EP.history.get(id);
    if (!r) { root.innerHTML = '<div class="container section"><div class="glass pad center"><h2>Result not found</h2><p class="muted">This result is not stored on this device.</p><a class="btn btn-primary" href="#/">Go home</a></div></div>'; return; }
    var v = verdict(r.percent);
    var C = 2 * Math.PI * 54, off = C - (C * Math.min(100, r.percent) / 100);
    var topics = Object.keys(r.topics).map(function (k) { return { k: k, c: r.topics[k].c, t: r.topics[k].t, s: r.topics[k].s, p: r.topics[k].c / r.topics[k].t }; }).sort(function (a, b) { return a.p - b.p; });
    var subs = Object.keys(r.subjects);
    var back = r.cfg.back || ('#/cat/' + r.cat);
    root.innerHTML =
      '<div class="container section result">' +
      '<div class="result-hero glass"><div class="ring"><svg viewBox="0 0 120 120" width="150" height="150"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b82f6"/><stop offset="0.5" stop-color="#22d3ee"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs><circle cx="60" cy="60" r="54" fill="none" stroke="rgba(148,163,255,.15)" stroke-width="9"/><circle cx="60" cy="60" r="54" fill="none" stroke="url(#rg)" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '" transform="rotate(-90 60 60)"/></svg><div class="ring-t"><b>' + r.percent + '%</b><span>Score</span></div></div>' +
      '<div class="result-txt"><span class="eyebrow">' + esc(r.title) + '</span><h1>' + v[0] + '</h1><p class="muted">' + v[1] + '</p>' + (r.auto ? '<p class="note">The test was submitted automatically when the time ended.</p>' : '') +
      '<div class="result-actions"><button class="btn btn-primary" data-act="retake" data-id="' + r.id + '">' + icon('refresh', 16) + ' Retake test</button><a class="btn btn-ghost" href="#/review/' + r.id + '">' + icon('eye', 16) + ' Review answers</a><a class="btn btn-ghost" href="' + back + '">' + icon('home', 16) + ' Return to dashboard</a></div></div></div>' +
      '<div class="stat-grid">' +
      stat('Total marks', r.total) + stat('Marks obtained', r.marks) + stat('Percentage', r.percent + '%') + stat('Accuracy', r.accuracy + '%') +
      stat('Correct', r.correct, 'good') + stat('Incorrect', r.wrong, 'bad') + stat('Unanswered', r.un) + stat('Time taken', EP.fmtDur(r.time)) + '</div>' +
      (r.neg ? '<p class="muted small">Negative marking applied: −' + r.neg + ' per wrong answer.</p>' : '') +
      (subs.length > 1 ? '<div class="glass pad"><h3>Subject-wise performance</h3><div class="perf">' + subs.map(function (s) { return '<div class="perf-row"><span>' + esc(EP.SUBJ[s].name) + '</span>' + bar(r.subjects[s].c, r.subjects[s].t) + '</div>'; }).join('') + '</div></div>' : '') +
      '<div class="glass pad"><h3>Topic-wise performance</h3><p class="muted small">Sorted from weakest to strongest.</p><div class="perf">' +
      topics.map(function (t) { return '<div class="perf-row"><span>' + esc(t.k) + (subs.length > 1 ? ' <small class="muted">· ' + esc(EP.SUBJ[t.s].name) + '</small>' : '') + '</span>' + bar(t.c, t.t) + '</div>'; }).join('') + '</div></div></div>';
  }
  A.retake = function (el) {
    var r = EP.history.get(el.dataset.id);
    if (!r) return;
    var c = r.cfg;
    EP.engine.start({ title: c.title, cat: c.cat, mode: c.mode, minutes: c.minutes, neg: c.neg, ids: c.ids, weights: c.weights, back: c.back, kind: c.kind === 'daily' ? 'test' : c.kind, fixedOrder: c.fixedOrder }).catch(function (e) { EP.toast(e.message); });
  };
  function stat(label, val, cls) { return '<div class="stat glass ' + (cls || '') + '"><b>' + esc(val) + '</b><span>' + label + '</span></div>'; }

  /* ---------- review ---------- */
  function renderReview(root, id, filter) {
    var r = EP.history.get(id);
    if (!r) { root.innerHTML = '<div class="container section"><div class="glass pad center"><h2>Result not found</h2><a class="btn btn-primary" href="#/">Go home</a></div></div>'; return; }
    filter = filter || 'all';
    root.innerHTML = '<div class="container section"><p class="muted">Loading review…</p></div>';
    EP.getQuestions(r.items.map(function (i) { return i.id; })).then(function (qs) {
      var map = {}; qs.forEach(function (q) { map[q.i] = q; });
      var list = r.items.map(function (it, n) {
        var q = map[it.id]; if (!q) return null;
        var ci = it.order.indexOf(q.a);
        var st = it.sel < 0 ? 'un' : (it.sel === ci ? 'ok' : 'bad');
        return { n: n + 1, it: it, q: q, ci: ci, st: st };
      }).filter(Boolean);
      var shown = list.filter(function (x) { return filter === 'all' ? true : filter === 'marked' ? x.it.flag : x.st === filter; });
      var tabs = [['all', 'All', list.length], ['ok', 'Correct', r.correct], ['bad', 'Incorrect', r.wrong], ['un', 'Unanswered', r.un], ['marked', 'Marked', list.filter(function (x) { return x.it.flag; }).length]]
        .map(function (t) { return '<a class="tab' + (filter === t[0] ? ' active' : '') + '" href="#/review/' + id + (t[0] === 'all' ? '' : '/' + t[0]) + '">' + t[1] + ' <small>' + t[2] + '</small></a>'; }).join('');
      root.innerHTML = '<div class="container section"><div class="page-head"><div><span class="eyebrow">Answer review</span><h1>' + esc(r.title) + '</h1><p class="muted">Score ' + r.marks + ' / ' + r.total + ' · ' + r.percent + '%</p></div><div class="head-actions"><a class="btn btn-ghost" href="#/result/' + id + '">' + icon('back', 16) + ' Back to result</a><a class="btn btn-ghost" href="' + (r.cfg.back || '#/') + '">Dashboard</a></div></div>' +
        '<div class="tabs">' + tabs + '</div>' +
        (shown.length ? shown.map(function (x) {
          var q = x.q;
          var opts = x.it.order.map(function (orig, j) {
            var cls = 'opt static';
            if (j === x.ci) cls += ' correct';
            else if (j === x.it.sel) cls += ' wrong';
            var tag = j === x.ci ? '<em>Correct answer</em>' : (j === x.it.sel ? '<em>Your answer</em>' : '');
            return '<div class="' + cls + '"><span class="opt-l">' + LETTERS[j] + '</span><span class="opt-t">' + esc(q.o[orig]) + '</span>' + tag + '</div>';
          }).join('');
          return '<article class="glass pad rv rv-' + x.st + '"><div class="q-meta"><span class="q-no">Q' + x.n + '</span><span class="chip chip-sub">' + esc(EP.SUBJ[q.subj].name) + '</span><span class="chip">' + esc(q.c) + '</span><span class="chip chip-d chip-' + q.d + '">' + EP.DIFF[q.d] + '</span>' +
            '<span class="chip st-' + x.st + '">' + (x.st === 'ok' ? 'Correct' : x.st === 'bad' ? 'Incorrect' : 'Unanswered') + '</span>' +
            '<button class="icon-btn' + (EP.saved.has(q.i) ? ' on' : '') + '" data-act="save" data-id="' + q.i + '" aria-label="Save question">' + icon('bookmark', 18) + '</button></div>' +
            (q.p ? '<div class="passage"><b>Passage</b><p>' + esc(q.p) + '</p></div>' : '') +
            '<h3 class="q-text">' + esc(q.q) + '</h3><div class="opts">' + opts + '</div><div class="explain"><b>Explanation.</b> ' + esc(q.e) + '</div></article>';
        }).join('') : '<div class="glass pad center muted">No questions in this category.</div>') + '</div>';
    }).catch(function (e) { root.innerHTML = '<div class="container section"><div class="glass pad"><p>' + esc(e.message) + '</p></div></div>'; });
  }
})();
