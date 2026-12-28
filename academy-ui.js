/* Network Academy dashboard (part-a.html) and module path panel (module.html). */
(function () {
  'use strict';
  var A = window.CWAcademy, LABS = window.ACADEMY_LABS, ROOMS = window.ACADEMY_ROOMS;
  var MT = (window.CWPartA && window.CWPartA.MISSION_TITLES) || {};

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function bar(pct, label) {
    return '<div class="ac-bar" role="progressbar" aria-label="' + esc(label) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%"></i></div>';
  }
  function step(done, href, text, side) {
    var inner = '<span>' + (done ? '✓ ' : '') + esc(text) + '</span><small>' + esc(side) + '</small>';
    return href ? '<a class="ac-step' + (done ? ' done' : '') + '" href="' + href + '">' + inner + '</a>'
      : '<span class="ac-step' + (done ? ' done' : '') + '">' + inner + '</span>';
  }

  function path(m) {
    var labP = A.read(localStorage, A.LAB_KEY), lessons = A.read(localStorage, 'cyberworld_parta_lessons');
    var open = m.unlocked, id = m.id;
    var mod = window.PARTA_MODULES.filter(function (x) { return x.id === id; })[0];
    var items = ROOMS[id].items.length, seen = m.room.seen.length;
    var first = mod.lessons.filter(function (l) { return !(lessons[l.id] && lessons[l.id].done); })[0];
    var html = step(seen >= items && m.room.challenge, open && 'open-world.html?room=' + id, '1. 3D room: ' + ROOMS[id].name, seen + '/' + items + (m.room.challenge ? ' • passed' : ''));
    html += step(m.lessonsDone === m.lessons, open && (first ? 'lesson.html?l=' + first.id : 'module.html?m=' + id), '2. Lessons', m.lessonsDone + '/' + m.lessons);
    LABS.filter(function (l) { return l.mod === m.num; }).forEach(function (l) {
      var s = (labP[l.id] && labP[l.id].stars) || 0;
      var isMission = m.num > 10 && l === LABS.filter(function (x) { return x.mod === m.num; }).slice(-1)[0];
      html += step(!!s, open && 'open-world.html?lab=' + l.id, isMission ? '4. ' + l.title : '3. Lab: ' + l.title, s ? '★★★'.slice(0, s) : l.xp + ' XP');
    });
    m.missions.forEach(function (n) {
      var saved = A.read(localStorage, 'cyberworld_mission' + n);
      var done = !!(saved.completed || saved.everCompleted);
      var ready = n === 1 || (function () { var p = A.read(localStorage, 'cyberworld_mission' + (n - 1)); return !!(p.completed || p.everCompleted); })();
      html += step(done, ready && 'open-world.html?mission=' + n, '4. Mission ' + n + ': ' + (MT[n] || ''), done ? 'Done' : ready ? A.MISSION_XP[n] + ' XP' : 'Locked');
    });
    return '<div class="ac-path">' + html + '</div>';
  }

  /* The single most useful thing to do now: first unfinished step in order. */
  function nextAction(sum) {
    var m = sum.modules.filter(function (x) { return !x.cleared && x.unlocked; })[0];
    if (!m) return null;
    var lessons = A.read(localStorage, 'cyberworld_parta_lessons'), labP = A.read(localStorage, A.LAB_KEY);
    var mod = window.PARTA_MODULES.filter(function (x) { return x.id === m.id; })[0];
    if (!m.room.challenge) return { href: 'open-world.html?room=' + m.id, text: 'Explore the ' + ROOMS[m.id].name };
    var l = mod.lessons.filter(function (x) { return !(lessons[x.id] && lessons[x.id].done); })[0];
    if (l) return { href: 'lesson.html?l=' + l.id, text: 'Lesson: ' + l.title };
    var lab = LABS.filter(function (x) { return x.mod === m.num && !(labP[x.id] && labP[x.id].stars); })[0];
    if (lab) return { href: 'open-world.html?lab=' + lab.id, text: 'Lab: ' + lab.title };
    var n = m.missions.filter(function (x) { var s = A.read(localStorage, 'cyberworld_mission' + x); return !(s.completed || s.everCompleted); })[0];
    return n ? { href: 'open-world.html?mission=' + n, text: 'Mission ' + n + ': ' + MT[n] } : null;
  }

  function dashboard(host) {
    var isB = host.getAttribute('data-part') === 'B';
    var sum = A.summary(localStorage, window.PARTA_MODULES, LABS);
    var lv = sum.level;
    var mine = sum.modules.filter(function (m) { return (m.num > 10) === isB; });
    var next = nextAction({ modules: mine });
    var myLabs = LABS.filter(function (l) { return (l.mod > 10) === isB; }).length;
    var lessonTotal = mine.reduce(function (a, m) { return a + m.lessons; }, 0);
    var lessons = mine.reduce(function (a, m) { return a + m.lessonsDone; }, 0);
    var labs = mine.reduce(function (a, m) { return a + m.labsDone; }, 0);
    var missions = mine.reduce(function (a, m) { return a + m.missionsDone; }, 0);
    var h = '<section class="ac-card ac-hero"><div class="ac-muted">Network Academy • ' + (isB ? 'Part B: Network Security' : 'Part A: Computer Networks') + '</div>' +
      '<h1>You are: ' + esc(sum.rankInfo.title) + '</h1><p>' + esc(sum.rankInfo.can) + '</p>' +
      '<div class="ac-stats"><div class="ac-stat"><b>' + lv.level + '</b><span>LEVEL</span></div>' +
      '<div class="ac-stat"><b>' + sum.xp + '</b><span>TOTAL XP</span></div>' +
      '<div class="ac-stat"><b>' + labs + '/' + myLabs + '</b><span>LABS PASSED</span></div>' +
      '<div class="ac-stat"><b>' + (isB ? lessons + '/' + lessonTotal : missions + '/10') + '</b><span>' + (isB ? 'LESSONS DONE' : 'MISSIONS (LESSONS: ' + lessons + ')') + '</span></div></div>' +
      bar(Math.round(lv.into / lv.need * 100), 'Level progress') +
      '<p class="ac-muted">' + (lv.need - lv.into) + ' XP to level ' + (lv.level + 1) +
      (sum.nextRank ? ' • Next rank: ' + esc(sum.nextRank.title) + ' (clear Module ' + A.code(sum.rank + 1) + ')' : ' • All ranks earned') + '</p>' +
      (next ? '<a class="ac-btn primary" href="' + next.href + '">Continue ▸ ' + esc(next.text) + '</a>' : '') + '</section>';

    if (isB && !mine[0].unlocked) {
      h += '<section class="ac-card"><h2>Part B is locked</h2><p>Complete Part A (Mission 10) first. Security needs strong networking basics.</p><a class="ac-btn primary" href="part-a.html">Go to Part A</a></section>';
    }
    if (!isB && sum.modules[9].missionsDone) {
      h += '<section class="ac-card"><h2>Part B is open</h2><p>Network Security is the road to Network Security Engineer.</p><a class="ac-btn primary" href="part-b.html">Start Part B</a></section>';
    }

    h += '<h2 style="margin:30px 0 12px">Campus: your 10 modules</h2><div class="ac-grid">' + mine.map(function (m) {
      return '<article class="ac-card ac-module' + (m.unlocked ? '' : ' locked') + (m.cleared ? ' cleared' : '') + '">' +
        '<div class="ac-muted">' + A.code(m.num) + ' • ' + (m.cleared ? 'Cleared' : m.unlocked ? m.pct + '% done' : 'Locked. ' + A.lockText(m.num)) + '</div>' +
        '<h3>' + esc(m.title) + '</h3>' + bar(m.pct, m.title + ' progress') + path(m) +
        '<p style="margin:12px 0 0"><a class="ac-btn" href="module.html?m=' + m.id + '">All lessons of ' + A.code(m.num) + '</a></p></article>';
    }).join('') + '</div>';

    h += '<section class="ac-card"><h2>Career path</h2><p class="ac-muted">A rank needs every lesson, lab and mission of its module, in order from A1. XP alone cannot skip a rank. Job titles show the direction you are training for; real jobs also need practice on real equipment and interviews.</p><ul class="ac-ladder">' +
      A.RANKS.slice(1).map(function (r, i) {
        var n = i + 1, cls = n <= sum.rank ? 'done' : n === sum.rank + 1 ? 'now' : 'later';
        return '<li class="' + cls + '"><b>' + (n <= sum.rank ? '✓' : n) + '</b><span><b>' + esc(r.title) + '</b><br><span class="ac-muted">' + esc(r.job) + ' • ' + esc(r.can) + '</span></span><small class="ac-muted">' + A.code(n) + '</small></li>';
      }).join('') + '</ul></section>';

    h += '<section class="ac-card"><h2>Your skills</h2>' + sum.skills.map(function (s) {
      return '<div class="ac-skill"><span>' + esc(s.name) + '</span><span class="ac-muted">' + s.tier + ' • ' + s.pct + '%</span>' + bar(s.pct, s.name) + '</div>';
    }).join('') + '</section>';
    host.innerHTML = h;
  }

  function modulePanel(host) {
    var id = new URLSearchParams(location.search).get('m') || 'a1';
    var sum = A.summary(localStorage, window.PARTA_MODULES, LABS);
    var m = sum.modules.filter(function (x) { return x.id === id; })[0];
    if (!m) return;
    host.innerHTML = '<section class="ac-card" style="margin:24px 0"><h2>Your path through this module</h2>' +
      '<p class="ac-muted">Level ' + sum.level.level + ' • ' + sum.xp + ' XP • ' + esc(sum.rankInfo.title) + '</p>' + path(m) + '</section>';
  }

  function run() {
    var d = document.getElementById('academyHost'), p = document.getElementById('academyModule');
    if (d) dashboard(d);
    if (p) modulePanel(p);
  }
  /* parta.js builds the module page on DOMContentLoaded, so wait for it */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  /* refresh when the learner comes back with the browser Back button */
  window.addEventListener('pageshow', function (e) { if (e.persisted) run(); });
})();
