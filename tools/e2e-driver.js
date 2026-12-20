(function () {
  if (window.top !== window) return; // iframes used for layout checks load this page too
  var out = [], errs = [];
  var P = 0, F = 0;
  window.addEventListener('error', function (e) { errs.push('ERR ' + e.message + ' @' + String(e.filename || '').split('/').pop() + ':' + e.lineno); });
  window.addEventListener('unhandledrejection', function (e) { errs.push('REJ ' + (e.reason && e.reason.message || e.reason)); });
  function log(s) { out.push(s); }
  function check(name, cond, extra) { if (cond) { P++; } else { F++; log('FAIL ' + name + (extra ? ' :: ' + extra : '')); } }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function app() { return document.getElementById('app'); }
  function click(sel) { var el = document.querySelector(sel); if (!el) { check('click ' + sel, false, 'not found'); return false; } el.click(); return true; }
  async function visit(h, ms) {
    location.hash = h; await wait(ms || 400);
    var t = app().textContent;
    var bad = /Something went wrong|Page not found|Loading…|Preparing paper/.test(t) || t.length < 80;
    check('route ' + h, !bad, 'len=' + t.length + ' ' + t.slice(0, 80));
  }
  function flush() { document.getElementById('e2e-out').textContent = out.join('\n'); }

  async function run() {
    var EP = window.EP;
    await wait(500);
    if (/only=responsive/.test(location.search)) {
      if (!EP.history.all().length) {
        await EP.engine.start({ title: 'Seed', cat: 'class11', mode: 'exam', minutes: 10, spec: { subjects: ['physics'], count: 3 } });
        await wait(600); EP.actions.confirmSubmit(); await wait(600);
      }
      return responsive();
    }
    check('manifest total >= 900', EP.totalQuestions() >= 900, '' + EP.totalQuestions());
    await visit('#/');
    check('home has 4 category cards', document.querySelectorAll('.cat-card').length === 4);
    check('home lists all four creators', ['Piyush Jha', 'Himanshu Yadav', 'Rishant Jha', 'Dhiraj Mahoto'].every(function (n) { return document.body.textContent.indexOf(n) > -1; }));
    check('school name present', document.body.textContent.indexOf('Model Secondary School') > -1 && document.body.textContent.indexOf('Janakpurdham') > -1);
    check('tagline present', document.body.textContent.indexOf('Your Goals. Your Pace. Your Success.') > -1);

    var cats = EP.CAT_ORDER;
    for (var ci = 0; ci < cats.length; ci++) {
      var cat = cats[ci], c = EP.CATS[cat];
      await visit('#/cat/' + cat);
      check(cat + ' has 8 feature cards', document.querySelectorAll('.feat-link').length === 8, '' + document.querySelectorAll('.feat-link').length);
      check(cat + ' has all subject cards', document.querySelectorAll('.subj-card').length === c.subjects.length);
      var feats = ['mock', 'papers', 'pyq', 'chapters', 'subject-tests', 'revision', 'important', 'daily'];
      for (var fi = 0; fi < feats.length; fi++) await visit('#/cat/' + cat + '/' + feats[fi]);
      for (var si = 0; si < c.subjects.length; si++) {
        var s = c.subjects[si];
        await visit('#/cat/' + cat + '/subject/' + s);
        await visit('#/cat/' + cat + '/chapters/' + s);
        await visit('#/cat/' + cat + '/revision/' + s);
        check(cat + '/' + s + ' revision has sections', document.querySelectorAll('.rev').length >= 4, '' + document.querySelectorAll('.rev').length);
        await visit('#/cat/' + cat + '/important/' + s, 600);
        check(cat + '/' + s + ' important has questions', document.querySelectorAll('details.imp').length > 0);
        await visit('#/cat/' + cat + '/paper/' + s + '-1', 600);
        check(cat + '/' + s + ' paper 1 has questions', document.querySelectorAll('.p-q').length >= 15, '' + document.querySelectorAll('.p-q').length);
        await visit('#/cat/' + cat + '/paper/' + s + '-2', 600);
        check(cat + '/' + s + ' paper 2 has questions', document.querySelectorAll('.p-q').length >= 15, '' + document.querySelectorAll('.p-q').length);
        // bank integrity
        var bank = await EP.loadBank(cat, s);
        check(cat + '/' + s + ' bank >= 50', bank.length >= 50, '' + bank.length);
        var badQ = bank.filter(function (q) { return !(q.o.length === 4 && q.a >= 0 && q.a < 4 && q.e && q.q && q.c && 'EMH'.indexOf(q.d) > -1); });
        check(cat + '/' + s + ' all questions valid', badQ.length === 0, badQ.length ? badQ[0].i : '');
      }
      await visit('#/cat/' + cat + '/paper/full-1', 800);
      check(cat + ' full paper has questions', document.querySelectorAll('.p-q').length >= 20);
      await visit('#/cat/' + cat + '/paper/full-2', 800);
      check(cat + ' full paper 2 has questions', document.querySelectorAll('.p-q').length >= 20);
    }
    flush();

    /* ---- mock test flow with negative marking ---- */
    await visit('#/cat/ioe/mock');
    document.getElementById('neg').checked = true;
    click('input[name=preset][value="10"]');
    click('[data-act=startMock]');
    await wait(1200);
    check('mock test started', location.hash === '#/test', location.hash);
    check('exam header hidden', document.body.classList.contains('in-exam'));
    var total = document.querySelectorAll('.pgrid .pq').length;
    check('IOE quick mock has 40 questions', total === 40, '' + total);
    check('timer shown', /\d\d:\d\d/.test(document.getElementById('timerText').textContent));
    // answer: first 10 correct, next 5 wrong, mark some, leave rest
    var expect = { c: 0, w: 0 };
    for (var i = 0; i < total; i++) {
      click('.pgrid .pq:nth-child(' + (i + 1) + ')');
      await wait(20);
      var qno = document.querySelector('.q-no').textContent;
      if (i < 10 || (i >= 10 && i < 15)) {
        // determine the correct option by reading the question text and matching to the bank
        var qText = document.querySelector('.q-text').textContent;
        var optTexts = [].slice.call(document.querySelectorAll('.opt .opt-t')).map(function (e) { return e.textContent; });
        var found = null;
        var subs = ['physics', 'chemistry', 'math', 'english'];
        for (var k = 0; k < subs.length && !found; k++) { var b = await EP.loadBank('ioe', subs[k]); found = b.filter(function (q) { return q.q === qText && q.o.slice().sort().join('|') === optTexts.slice().sort().join('|'); })[0]; }
        check('question ' + (i + 1) + ' found in bank', !!found, qText.slice(0, 40));
        var correctText = found.o[found.a];
        var idxCorrect = optTexts.indexOf(correctText);
        var pick = i < 10 ? idxCorrect : (idxCorrect + 1) % 4;
        click('.opt:nth-child(' + (pick + 1) + ')');
        if (i < 10) expect.c++; else expect.w++;
      }
      if (i === 20) click('[data-act=flag]');
    }
    check('palette answered count', document.querySelectorAll('.pgrid .pq.answered').length === 15, '' + document.querySelectorAll('.pgrid .pq.answered').length);
    check('palette marked count', document.querySelectorAll('.pgrid .pq.flagged').length === 1);
    // clear one wrong answer (question 15) -> becomes unanswered
    click('.pgrid .pq:nth-child(15)'); await wait(20); click('[data-act=clear]'); await wait(20);
    expect.w--;
    // back button / reload resilience: persisted progress exists
    check('progress persisted', !!EP.store.get('progress', null));
    click('[data-act=submit]'); await wait(50);
    check('submit modal appears', document.getElementById('modal').classList.contains('open'));
    click('[data-act=confirmSubmit]'); await wait(600);
    check('went to result page', /^#\/result\//.test(location.hash), location.hash);
    var r = EP.history.all()[0];
    check('result correct count', r.correct === expect.c, r.correct + ' vs ' + expect.c);
    check('result wrong count', r.wrong === expect.w, r.wrong + ' vs ' + expect.w);
    check('result unanswered', r.un === 40 - expect.c - expect.w, '' + r.un);
    check('negative marking marks', Math.abs(r.marks - (expect.c - 0.25 * expect.w)) < 1e-9, r.marks + '');
    check('percent', Math.abs(r.percent - Math.round((expect.c - 0.25 * expect.w) / 40 * 1000) / 10) < 0.11, '' + r.percent);
    check('progress cleared after submit', !EP.store.get('progress', null));
    var rt = app().textContent;
    ['Total marks', 'Marks obtained', 'Percentage', 'Accuracy', 'Correct', 'Incorrect', 'Unanswered', 'Time taken', 'Topic-wise performance', 'Retake test', 'Review answers', 'Return to dashboard'].forEach(function (w) { check('result shows ' + w, rt.indexOf(w) > -1); });
    // independent re-score from stored items and the bank
    var ids = r.items.map(function (x) { return x.id; });
    var qs = await EP.getQuestions(ids), cc = 0, ww = 0;
    r.items.forEach(function (it, n) { var q = qs[n]; if (it.sel < 0) return; if (q.o[it.order[it.sel]] === q.o[q.a]) cc++; else ww++; });
    check('independent re-score matches', cc === r.correct && ww === r.wrong, cc + '/' + ww);
    // review page
    await visit('#/review/' + r.id, 700);
    check('review lists all questions', document.querySelectorAll('.rv').length === 40, '' + document.querySelectorAll('.rv').length);
    check('review shows explanations', document.querySelectorAll('.rv .explain').length === 40);
    await visit('#/review/' + r.id + '/bad', 700);
    check('review incorrect filter', document.querySelectorAll('.rv').length === r.wrong, '' + document.querySelectorAll('.rv').length);
    // retake
    await visit('#/result/' + r.id);
    click('[data-act=retake]'); await wait(1000);
    check('retake started', location.hash === '#/test');
    check('retake same question count', document.querySelectorAll('.pgrid .pq').length === 40);
    var nowIds = EP.store.get('progress').items.map(function (x) { return x.id; });
    check('retake uses same questions', nowIds.slice().sort().join() === ids.slice().sort().join());
    EP.engine.discard(); location.hash = '#/'; await wait(300);

    /* ---- auto submit on timer expiry ---- */
    await EP.engine.start({ title: 'Timer test', cat: 'class11', mode: 'exam', minutes: 0.04, spec: { subjects: ['physics'], count: 5 } });
    await wait(600);
    check('timed test running', location.hash === '#/test');
    await wait(3600);
    check('auto-submitted when time ended', /^#\/result\//.test(location.hash), location.hash);
    var ra = EP.history.all()[0];
    check('auto flag set and all unanswered', ra.auto === true && ra.un === 5, JSON.stringify([ra.auto, ra.un]));

    /* ---- practice mode shows feedback ---- */
    await visit('#/cat/class12/chapters/physics');
    click('[data-act=startChapter]'); await wait(900);
    check('practice test started', location.hash === '#/test');
    click('.opt:nth-child(1)'); await wait(30);
    check('practice mode shows explanation', !!document.querySelector('.feedback'));
    check('practice mode locks answer', document.querySelector('.opt').disabled === true);
    EP.engine.discard(); location.hash = '#/'; await wait(200);

    /* ---- sample paper attempt, saved, daily, history ---- */
    await visit('#/cat/class12/papers');
    click('[data-act=startPaper]'); await wait(1000);
    check('paper attempt started', location.hash === '#/test');
    var prog = EP.store.get('progress');
    var wsum = prog.items.reduce(function (a, b) { return a + b.w; }, 0);
    check('paper has weighted marks', wsum > prog.items.length, wsum + ' vs ' + prog.items.length);
    click('[data-act=save]'); await wait(30);
    check('question saved', EP.saved.all().length === 1);
    click('[data-act=submit]'); await wait(30); click('[data-act=confirmSubmit]'); await wait(500);
    check('paper result', /^#\/result\//.test(location.hash));
    var rp = EP.history.all()[0];
    check('paper total marks equals sum of weights', rp.total === wsum, rp.total + ' vs ' + wsum);
    await visit('#/saved', 700);
    check('saved page lists question', document.querySelectorAll('details.imp').length === 1);
    await visit('#/cat/ioe/daily');
    click('[data-act=startDaily]'); await wait(900);
    check('daily started with 10 questions', location.hash === '#/test' && document.querySelectorAll('.pgrid .pq').length === 10, document.querySelectorAll('.pgrid .pq').length + '');
    var d1 = EP.store.get('progress').items.map(function (x) { return x.id; }).sort().join();
    EP.engine.discard();
    await visit('#/cat/ioe/daily');
    click('[data-act=startDaily]'); await wait(900);
    var d2 = EP.store.get('progress').items.map(function (x) { return x.id; }).sort().join();
    check('daily set is the same within a day', d1 === d2);
    EP.engine.discard();
    location.hash = '#/history'; await wait(400);
    check('history lists results', document.querySelectorAll('.hrow').length >= 3, '' + document.querySelectorAll('.hrow').length);
    await visit('#/about');
    check('about lists creators', ['Piyush Jha', 'Himanshu Yadav', 'Rishant Jha', 'Dhiraj Mahoto'].every(function (n) { return app().textContent.indexOf(n) > -1; }));
    location.hash = '#/cat/nothing'; await wait(300); check('unknown category handled', /not found/i.test(app().textContent));
    return responsive();
  }

  /* ---- responsive layout: no horizontal overflow at common device widths ---- */
  async function responsive() {
    var EP = window.EP;
    var widths = [320, 360, 390, 414, 768, 820, 1024, 1280];
    var pages = ['', '#/cat/ioe', '#/cat/class11/mock', '#/cat/class12/subject/math', '#/cat/cee/revision/biology', '#/cat/class12/paper/full-1', '#/cat/ioe/important/physics', '#/cat/class11/daily', '#/about', '#/history', 'EXAM', 'RESULT'];
    var lastResult = EP.history.all()[0].id;
    for (var wi = 0; wi < widths.length; wi++) {
      var W = widths[wi];
      for (var pi = 0; pi < pages.length; pi++) {
        var pg = pages[pi];
        var fr = document.createElement('iframe');
        fr.style.cssText = 'width:' + W + 'px;height:800px;border:0;position:absolute;left:-99999px;top:0';
        fr.src = location.href.split('#')[0] + (pg === 'EXAM' || pg === 'RESULT' ? (pg === 'RESULT' ? '#/result/' + lastResult : '') : pg);
        document.body.appendChild(fr);
        await new Promise(function (r) { fr.onload = r; });
        await wait(pg === '' ? 500 : 800);
        var fw = fr.contentWindow, fd = fr.contentDocument;
        if (pg === 'EXAM') {
          await fw.EP.engine.start({ title: 'A rather long test title to check that it is shortened on small screens', cat: 'ioe', mode: 'exam', minutes: 30, spec: { subjects: ['physics', 'english'], perSubject: 20 } });
          await wait(900);
          var passageBtn = fd.querySelector('.pgrid .pq:last-child'); if (passageBtn) passageBtn.click();
          await wait(100);
        }
        var sw = fd.documentElement.scrollWidth;
        var wide = [].slice.call(fd.querySelectorAll('body *')).filter(function (e) {
          var b = e.getBoundingClientRect();
          if (!(b.width > 0 && b.right > W + 1)) return false;
          for (var p = e; p && p !== fd.body; p = p.parentElement) { var cs = fw.getComputedStyle(p); if (cs.position === 'fixed' || cs.overflowX === 'auto' || cs.overflowX === 'hidden') return false; }
          return true;
        }).slice(0, 3).map(function (e) { return e.tagName + '.' + String(e.className && e.className.baseVal != null ? e.className.baseVal : e.className); });
        var label = W + 'px ' + (pg || 'home');
        check('no horizontal overflow ' + label, sw <= W + 1 && wide.length === 0, 'scrollWidth=' + sw + ' ' + wide.join(','));
        if (pg === 'EXAM' && !fd.querySelector('.exam-top')) { check('exam opened ' + label, false, 'hash=' + fw.location.hash + ' body=' + fd.body.className); fw.EP.engine.discard(); document.body.removeChild(fr); continue; }
        if (pg !== 'EXAM') {
          var nb = fd.querySelector('.nav-btn'), nav = fd.querySelector('.nav');
          if (!nb || !nav) { check('header present ' + label, false, 'body=' + fd.body.className + ' hash=' + fw.location.hash); document.body.removeChild(fr); continue; }
          var menuMode = fw.getComputedStyle(nb).display !== 'none';
          check('header fits ' + label, menuMode ? nb.getBoundingClientRect().right <= W : nav.getBoundingClientRect().right <= W && nav.getBoundingClientRect().height < 60, 'menu=' + menuMode);
          if (menuMode && pi === 0) {
            nb.click(); await wait(50);
            check('menu opens ' + label, fw.getComputedStyle(nav).display === 'flex' && nav.querySelectorAll('a').length === 7, 'display=' + fw.getComputedStyle(nav).display + ' body=' + fd.body.className + ' links=' + nav.querySelectorAll('a').length);
            nav.querySelector('a[href="#/about"]').click(); await wait(300);
            check('menu closes after tapping a link ' + label, !fd.body.classList.contains('nav-open'));
          }
        } else {
          var top = fd.querySelector('.exam-top').getBoundingClientRect();
          check('exam header one row ' + label, top.height < 80, 'h=' + top.height);
          var tog = fd.querySelector('.palette-toggle'), pal = fd.getElementById('palette');
          if (fw.getComputedStyle(tog).display !== 'none') {
            pal.style.transition = 'none'; // off-screen frames pause CSS transitions; check the end position
            tog.click(); await wait(300);
            var pb = pal.getBoundingClientRect();
            check('palette sheet opens on screen ' + label, pb.top < 800 && pb.bottom <= 801, 'top=' + pb.top);
            fd.querySelector('.pgrid .pq').click(); await wait(300);
            check('palette sheet closes after jump ' + label, !pal.classList.contains('open'));
          } else {
            check('palette beside question ' + label, pal.getBoundingClientRect().left > fd.getElementById('qcard').getBoundingClientRect().right);
          }
          var o = fd.querySelector('.opt').getBoundingClientRect();
          check('options are large tap targets ' + label, o.height >= 44, 'h=' + o.height);
          fw.EP.engine.discard();
        }
        document.body.removeChild(fr);
      }
    }
    errs.forEach(function (e) { log(e); });
    log('--- ' + P + ' checks passed, ' + F + ' failed, ' + errs.length + ' script errors ---');
    flush();
  }
  window.addEventListener('load', function () { run().catch(function (e) { log('FAIL driver crashed: ' + (e && e.stack || e)); errs.forEach(function (x) { log(x); }); flush(); }); });
})();
