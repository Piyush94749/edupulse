/* EDUPULSE sample papers. Papers are assembled deterministically from the question bank,
   so every visitor sees the same paper and printed copies always match the online version. */
(function () {
  'use strict';
  var EP = window.EP;
  var W = { E: 1, M: 2, H: 3 };

  EP.papers = {
    list: function (cat) {
      var c = EP.CATS[cat], out = [];
      c.subjects.forEach(function (s) {
        [1, 2].forEach(function (n) { out.push({ id: s + '-' + n, subj: s, n: n, title: EP.SUBJ[s].name + ' Sample Paper ' + n, full: false }); });
      });
      [1, 2].forEach(function (n) { out.push({ id: 'full-' + n, subj: null, n: n, title: c.name + ' Full Model Paper ' + n, full: true }); });
      return out;
    },
    build: function (cat, id) {
      var c = EP.CATS[cat];
      var parts = id.split('-'), key = parts[0], n = +parts[1];
      if (!(n === 1 || n === 2)) return Promise.reject(new Error('Unknown paper'));
      var subjects = key === 'full' ? c.subjects : [key];
      if (key !== 'full' && c.subjects.indexOf(key) < 0) return Promise.reject(new Error('Unknown paper'));
      return EP.loadBanks(cat, subjects).then(function (banks) {
        var sections = [], total = 0, count = 0;
        subjects.forEach(function (s) {
          var rnd = EP.rng(EP.hash(cat + s + 'paper'));
          var all = EP.shuffle(EP.attach(cat, s, banks[s]), rnd);
          var mine = all.filter(function (q, i) { return i % 2 === n - 1; });
          var other = all.filter(function (q, i) { return i % 2 !== n - 1; });
          var target = key === 'full' ? { E: 4, M: 4, H: 2 } : { E: 10, M: 10, H: 5 };
          var want = target.E + target.M + target.H;
          var chosen = { E: [], M: [], H: [] };
          ['H', 'M', 'E'].forEach(function (d) { chosen[d] = mine.filter(function (q) { return q.d === d; }).slice(0, target[d]); });
          var have = function () { return chosen.E.length + chosen.M.length + chosen.H.length; };
          // top up from this paper's own leftovers, then the other half, favouring medium
          [mine, other].forEach(function (pool) {
            ['M', 'E', 'H'].forEach(function (d) {
              pool.filter(function (q) { return q.d === d && chosen[d].indexOf(q) < 0; }).forEach(function (q) {
                if (have() < want) chosen[d].push(q);
              });
            });
          });
          var order = { E: 'Easy', M: 'Medium', H: 'Hard' };
          if (key === 'full') {
            var qs = chosen.E.concat(chosen.M, chosen.H);
            sections.push({ name: 'Section ' + String.fromCharCode(65 + sections.length) + ': ' + EP.SUBJ[s].name, note: 'Easy (1 mark), Medium (2 marks), Hard (3 marks)', qs: qs.map(function (q) { return { q: q, w: W[q.d] }; }) });
          } else {
            ['E', 'M', 'H'].forEach(function (d) {
              if (!chosen[d].length) return;
              sections.push({ name: 'Section ' + String.fromCharCode(65 + sections.length) + ': ' + order[d] + ' questions', note: W[d] + (W[d] === 1 ? ' mark' : ' marks') + ' each', qs: chosen[d].map(function (q) { return { q: q, w: W[d] }; }) });
            });
          }
        });
        sections.forEach(function (s) { s.qs.forEach(function (x) { total += x.w; count++; }); });
        var minutes = Math.ceil(count * 1.5);
        return {
          id: id, cat: cat, subj: key === 'full' ? null : key,
          title: (key === 'full' ? c.name + ' Full Model Paper ' + n : EP.SUBJ[key].name + ' Sample Paper ' + n),
          subtitle: c.name + (key === 'full' ? ' · ' + subjects.map(function (s) { return EP.SUBJ[s].name; }).join(', ') : ' · ' + EP.SUBJ[key].name),
          sections: sections, total: total, count: count, minutes: minutes,
          instructions: [
            'This paper contains ' + count + ' multiple-choice questions. Each has exactly one correct answer.',
            'Full marks: ' + total + '. Time allowed: ' + minutes + ' minutes.',
            'Marks for each question are shown in brackets. There is no negative marking in this practice paper.',
            'Attempt all questions. Choose the best option and mark it clearly.',
            'These are original practice questions written for EDUPULSE in the style of the examination. They are not official past papers.'
          ]
        };
      });
    }
  };
})();
