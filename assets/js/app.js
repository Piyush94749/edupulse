/* EDUPULSE app shell: hash router and global event delegation. */
(function () {
  'use strict';
  var EP = window.EP;
  var A = EP.actions;
  var app = function () { return document.getElementById('app'); };

  document.addEventListener('click', function (e) {
    if (e.target && e.target.id === 'modal') { EP.closeModal(); return; }
    if (e.target.closest && e.target.closest('.nav a')) document.body.classList.remove('nav-open');
    if (document.body.classList.contains('nav-open') && !e.target.closest('.site-header')) document.body.classList.remove('nav-open');
    var el = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var fn = A[el.dataset.act];
    if (typeof fn === 'function') { try { fn(el, e); } catch (err) { console.error(err); EP.toast('Something went wrong. Please try again.'); } }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') EP.closeModal(); });

  var TITLES = { mock: 'Mock Tests', papers: 'Sample Papers', pyq: 'PYQ-style Practice', chapters: 'Chapter-wise Practice', 'subject-tests': 'Subject-wise Tests', revision: 'Quick Revision', important: 'Important Questions', daily: 'Daily Practice', subject: 'Subject', paper: 'Sample Paper' };

  EP.route = function () {
    EP.engine.leave();
    document.body.classList.remove('nav-open');
    var raw = (location.hash || '#/').replace(/^#\/?/, '');
    var p = raw.split('/').filter(Boolean).map(function (x) { try { return decodeURIComponent(x); } catch (e) { return x; } });
    var V = EP.views, title = 'EDUPULSE – Your Free Exam Preparation Hub';
    try {
      if (!p.length) V.home();
      else if (p[0] === 'cat') {
        var cat = p[1], f = p[2], s = p[3], c = EP.CATS[cat];
        if (!c) V.notFound();
        else {
          title = c.name + (f ? ' · ' + (TITLES[f] || '') : '') + ' – EDUPULSE';
          var okS = !s || c.subjects.indexOf(s) > -1;
          if (!f) V.cat(cat);
          else if (f === 'mock') V.mock(cat);
          else if (f === 'papers') V.papers(cat);
          else if (f === 'paper' && s) V.paper(cat, s);
          else if (f === 'pyq') V.pyq(cat);
          else if (f === 'subject-tests') V.subjectTests(cat);
          else if (f === 'daily') V.daily(cat);
          else if (f === 'chapters' && okS) V.chapters(cat, s);
          else if (f === 'important' && okS) V.important(cat, s);
          else if (f === 'revision' && okS) { if (s) V.revision(cat, s); else V.revisionIndex(cat); }
          else if (f === 'subject' && s && okS) V.subject(cat, s);
          else V.notFound();
        }
      } else if (p[0] === 'test') {
        EP.engine.resume().then(function (ok) {
          if (!ok) { EP.toast('No test in progress'); location.hash = '#/'; return; }
          if (location.hash === '#/test') EP.engine.renderTest(app());
        }).catch(function (e) { EP.toast(e.message); location.hash = '#/'; });
        title = 'Exam in progress – EDUPULSE';
      } else if (p[0] === 'result') { EP.engine.renderResult(app(), p[1]); title = 'Result – EDUPULSE'; }
      else if (p[0] === 'review') { EP.engine.renderReview(app(), p[1], p[2]); title = 'Answer review – EDUPULSE'; }
      else if (p[0] === 'history') { V.history(); title = 'My Progress – EDUPULSE'; }
      else if (p[0] === 'saved') { V.saved(); title = 'Saved Questions – EDUPULSE'; }
      else if (p[0] === 'about') { V.about(); title = 'About – EDUPULSE'; }
      else V.notFound();
    } catch (err) {
      console.error(err);
      app().innerHTML = '<div class="container section"><div class="glass pad center"><h2>Something went wrong</h2><p class="muted">Please go back to the home page and try again.</p><a class="btn btn-primary" href="#/">Home</a></div></div>';
    }
    document.title = title;
    window.scrollTo(0, 0);
    var h = location.hash || '#/';
    EP.$$('.nav a').forEach(function (a) {
      var t = a.getAttribute('href');
      var on = t === '#/' ? (h === '#/' || h === '' || h === '#') : (h === t || h.indexOf(t + '/') === 0);
      a.classList.toggle('active', on);
    });
  };

  window.addEventListener('hashchange', EP.route);
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', EP.route); else EP.route();
})();
