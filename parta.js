/* Cyber World Part A — data-driven module/lesson pages, sequential unlock. */
(function (root) {
  'use strict';
  var VERSION = '20261228a';
  var MISSION_TITLES = {
    1: 'Connect Your First PC', 2: 'Connect Two PCs',
    3: 'Choose and Connect the Right Cables', 4: 'Follow a Frame Through the OSI Layers',
    5: 'Fix the IP Address and Subnet', 6: 'Build a Two-VLAN Office',
    7: 'Route Between Two Networks', 8: 'Set Up Office Wi-Fi',
    9: 'Bring the Website Back: DNS and DHCP', 10: 'Monday-Morning Outage: Fix Five Faults'
  };
  /* Mission that belongs to each module (M1+M2 in A1, then one per module). */
  var MODULE_MISSIONS = { 1: [1, 2], 2: [], 3: [3], 4: [4], 5: [5], 6: [6], 7: [7], 8: [8], 9: [9], 10: [10] };

  function modules() {
    return (root.PARTA_MODULES || []).slice().sort(function (a, b) { return a.num - b.num; });
  }
  function findModule(id) {
    return modules().filter(function (m) { return m.id === id; })[0] || null;
  }
  function findLesson(id) {
    var found = null;
    modules().forEach(function (m) {
      m.lessons.forEach(function (l, i) {
        if (l.id === id) found = { module: m, lesson: l, index: i };
      });
    });
    return found;
  }
  function readJSON(key, fallback) {
    try {
      var raw = root.localStorage && root.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function missionDone(num, storage) {
    var store = storage || root.localStorage;
    try {
      var saved = JSON.parse((store && store.getItem('cyberworld_mission' + num)) || 'null');
      return !!saved && (!!saved.completed || !!saved.everCompleted);
    } catch (e) { return false; }
  }
  function lessonProgress() { return readJSON('cyberworld_parta_lessons', {}); }
  function lessonDone(id) {
    var p = lessonProgress()[id];
    return !!(p && p.done);
  }
  /* Module N unlocks after Mission N-1 (A1 always open). */
  function moduleUnlocked(num) {
    if (num <= 1) return true;
    if (num > 10) {
      var sum = root.CWAcademy.summary(root.localStorage, modules(), root.ACADEMY_LABS || []);
      var m = sum.modules.filter(function (x) { return x.num === num; })[0];
      return !!(m && m.unlocked);
    }
    return missionDone(num - 1);
  }
  /* Lessons inside an unlocked module are independent: any order. */
  function lessonUnlocked(mod, index) {
    return moduleUnlocked(mod.num);
  }
  function lessonStarted(id) {
    var p = lessonProgress()[id];
    return !!(p && (p.started || p.done));
  }
  function moduleLessonsDone(mod) {
    return mod.lessons.length > 0 &&
      mod.lessons.every(function (l) { return lessonDone(l.id); });
  }
  function partAComplete() { return missionDone(10); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function missionCard(num, keyReady) {
    return '<article class="lesson locked' + (keyReady ? ' mission-key-ready' : '') +
      '" data-mission-card="' + num + '">' +
      '<div class="lesson-num" aria-hidden="true">M' + num + '</div>' +
      '<div><h3 style="font-size:18px">Mission ' + num + ': ' + esc(MISSION_TITLES[num]) + '</h3>' +
      '<p style="color:var(--ink-2);font-size:14.5px">Pre-setup 3D lab inside Part A. Devices and furniture are already placed straight on the desk — you only do the mission work. ' +
      'The final step is extra work: find the hidden Mission Key file on the PC and enter the key to complete the mission.</p>' +
      '<div class="type-chips"><span>Part A Mission</span><span>Pre-Setup Lab</span><span>Final step: Mission Key</span>' +
      (keyReady ? '<span class="key-ready-chip">Extra work ready — all lessons complete. Find the Mission Key.</span>' : '') +
      '<span data-mission-status>Locked</span></div></div>' +
      '<a class="btn btn-primary btn-disabled" data-mission-action aria-disabled="true">Locked</a></article>';
  }
  function lessonRow(mod, l, i) {
    var unlocked = moduleUnlocked(mod.num);
    var done = lessonDone(l.id);
    var started = lessonStarted(l.id);
    var status = done ? '✓ Completed' : (!unlocked ? 'Locked — complete Mission ' + (mod.num - 1)
      : started ? 'Continue' : 'Start');
    var action = done ? 'Retry Lesson' : started ? 'Continue Lesson' : 'Start Lesson';
    return '<div class="acc-lesson' + (done ? ' acc-done' : '') + '">' +
      '<span class="acc-num" aria-hidden="true">' + (done ? '✓' : (i + 1)) + '</span>' +
      '<span class="acc-lesson-main"><b>Lesson ' + (i + 1) + ': ' + esc(l.title) + '</b>' +
      '<small>' + esc((l.topics || []).slice(0, 3).join(' • ')) + '</small></span>' +
      '<span class="acc-status' + (done ? ' acc-status-done' : '') + '">' + status + '</span>' +
      (unlocked
        ? '<a class="btn btn-ghost acc-btn" href="lesson.html?l=' + l.id + '&v=' + VERSION + '">' + action + '</a>'
        : '<span class="status soon">Locked</span>') + '</div>';
  }

  function renderPartA() {
    var missionHost = document.getElementById('missionList');
    if (missionHost) {
      /* All 10 missions always stay listed: completed ones turn green with
         a Completed badge and a Retry button, never disappear. */
      missionHost.innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(missionCard).join('');
      if (root.CWMissionProgress) {
        try { root.CWMissionProgress.applyToPage(document, root.localStorage); } catch (e) { /* static */ }
      }
    }
    var list = document.getElementById('moduleList');
    if (list) {
      /* Accordion: click a module card and its lessons + mission list
         open below it, in place. Lessons in an unlocked module can be
         completed independently, in any order. */
      list.innerHTML = modules().map(function (m) {
        var unlocked = moduleUnlocked(m.num);
        var doneLessons = m.lessons.filter(function (l) { return lessonDone(l.id); }).length;
        var allDone = moduleLessonsDone(m);
        var missions = MODULE_MISSIONS[m.num] || [];
        var panelId = 'module-lessons-a' + m.num;
        return '<article class="module module-acc ' + (unlocked ? 'unlocked' : 'locked') + '">' +
          '<button type="button" class="mod-toggle" aria-expanded="false" aria-controls="' + panelId +
          '" data-acc-toggle="' + panelId + '">' +
          '<span class="mod-num" aria-hidden="true">A' + m.num + '</span>' +
          '<span class="mod-head-text"><h3>A' + m.num + '. ' + esc(m.title) + '</h3><p>' + esc(m.desc) + '</p>' +
          '<span class="meta"><span>' + m.lessons.length + ' lessons</span>' +
          '<span>' + doneLessons + '/' + m.lessons.length + ' done</span>' +
          missions.map(function (n) { return '<span>Mission ' + n + '</span>'; }).join('') +
          (m.num === 4 ? '<span>OSI Simulator</span>' : '') + '<span>Quiz</span>' +
          (allDone ? '<span class="key-ready-chip">All lessons complete — Mission Key extra work ready</span>' : '') +
          '</span>' +
          (unlocked
            ? '<span class="acc-hint">Click to see lessons — complete them in any order.</span>'
            : '<span class="acc-hint">Complete Mission ' + (m.num - 1) + ' to unlock this module. Click to preview its lessons.</span>') +
          '</span><span class="acc-chevron" aria-hidden="true">▾</span></button>' +
          (unlocked
            ? '<a class="btn btn-primary mod-open" href="module.html?m=' + m.id + '&v=' + VERSION + '">Open Module</a>'
            : '<span class="status soon mod-open">Locked</span>') +
          '<div class="acc-panel" id="' + panelId + '" hidden>' +
          '<div class="acc-lessons">' +
          m.lessons.map(function (l, i) { return lessonRow(m, l, i); }).join('') +
          '</div>' +
          (missions.length
            ? '<h4 class="acc-mission-head">Module Mission' + (missions.length > 1 ? 's' : '') +
              ' — final step: find the Mission Key</h4>' +
              '<div class="lesson-list">' + missions.map(function (n) {
                return missionCard(n, allDone && !missionDone(n));
              }).join('') + '</div>'
            : '<p class="note" style="text-align:left;margin-top:14px">Module A2 knowledge is used inside Mission 3 (cabling).</p>') +
          '</div></article>';
      }).join('');
      list.querySelectorAll('[data-acc-toggle]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var panel = document.getElementById(btn.getAttribute('data-acc-toggle'));
          if (!panel) return;
          var open = panel.hidden;
          panel.hidden = !open;
          btn.setAttribute('aria-expanded', open ? 'true' : 'false');
          btn.closest('.module-acc').classList.toggle('acc-open', open);
          if (open && root.CWMissionProgress) {
            try { root.CWMissionProgress.applyToPage(document, root.localStorage); } catch (e) { /* static */ }
          }
        });
      });
      if (root.CWMissionProgress) {
        try { root.CWMissionProgress.applyToPage(document, root.localStorage); } catch (e) { /* static */ }
      }
    }
    var cert = document.getElementById('partaCertificate');
    if (cert && partAComplete()) {
      cert.style.display = 'block';
      cert.innerHTML = '<h2>Part A Certificate Earned</h2>' +
        '<p><b>Cyber World Part A — Computer Networks.</b> You completed all 10 modules and 10 missions. ' +
        'Part B — Network Security is now unlocked.</p>' +
        '<p style="margin-top:14px"><a class="btn btn-primary" href="part-b.html?v=' + VERSION + '">Start Part B</a></p>';
    }
    var note = document.getElementById('partaCounts');
    if (note) {
      var totalLessons = modules().reduce(function (a, m) { return a + m.lessons.length; }, 0);
      note.textContent = modules().length + ' modules • ' + totalLessons +
        ' lessons • 10 missions • Beginner to Intermediate';
    }
  }

  function lockMsg(num) {
    return num > 10 ? root.CWAcademy.lockText(num) : 'Complete Mission ' + (num - 1) + ' to unlock it.';
  }

  /* Part B pages: same lesson cards, no 3D missions. */
  function partBModule(host, mod) {
    var open = moduleUnlocked(mod.num), code = 'B' + (mod.num - 10);
    document.title = 'Module ' + code + ': ' + mod.title + ' | Cyber World';
    host.innerHTML =
      '<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> <span>/</span>' +
      '<a href="part-b.html">Part B</a> <span>/</span><span aria-current="page">Module ' + code + '</span></nav>' +
      '<span class="eyebrow">Part B • Module ' + code + '</span><h1>' + esc(mod.title) + '</h1><p class="lead">' + esc(mod.desc) + '</p>' +
      (open ? '' : '<div class="banner">This module is locked. ' + esc(lockMsg(mod.num)) + '</div>') +
      '<div id="academyModule"></div><h2 style="margin:34px 0 18px">Lessons</h2><div class="lesson-list">' +
      mod.lessons.map(function (l, i) {
        var done = lessonDone(l.id);
        return '<article class="lesson ' + (open ? 'unlocked' : 'locked') + (done ? ' mission-done' : '') + '">' +
          '<div class="lesson-num" aria-hidden="true">' + (done ? '✓' : (i + 1)) + '</div><div><h3 style="font-size:18px">Lesson ' + (i + 1) + ': ' + esc(l.title) + '</h3>' +
          '<p style="color:var(--ink-2);font-size:14.5px">' + esc(l.topics.join(' • ')) + '</p></div>' +
          (open ? '<a class="btn btn-primary" href="lesson.html?l=' + l.id + '&v=' + VERSION + '">' + (done ? 'Retry Lesson' : 'Start Lesson') + '</a>' : '<span class="status soon">Locked</span>') + '</article>';
      }).join('') + '</div><a class="back-link" href="part-b.html">← Back to Part B</a>';
  }

  function renderModule() {
    var host = document.getElementById('moduleHost');
    if (!host) return;
    var id = new URLSearchParams(location.search).get('m') || 'a1';
    var mod = findModule(id);
    if (!mod) { host.innerHTML = '<div class="empty">Module not found. <a href="part-a.html">Back to Part A</a></div>'; return; }
    if (mod.num > 10) { partBModule(host, mod); return; }
    document.title = 'Module A' + mod.num + ': ' + mod.title + ' | Cyber World';
    var unlocked = moduleUnlocked(mod.num);
    var lessonsHtml = mod.lessons.map(function (l, i) {
      var open = lessonUnlocked(mod, i);
      var done = lessonDone(l.id);
      return '<article class="lesson ' + (open ? 'unlocked' : 'locked') + (done ? ' mission-done' : '') + '">' +
        '<div class="lesson-num" aria-hidden="true">' + (done ? '✓' : (i + 1)) + '</div>' +
        '<div><h3 style="font-size:18px">Lesson ' + (i + 1) + ': ' + esc(l.title) + '</h3>' +
        '<p style="color:var(--ink-2);font-size:14.5px">' + esc((l.topics || []).join(' • ')) + '</p>' +
        '<div class="type-chips"><span>Concept</span><span>3D Task</span><span>Terminal</span><span>Quiz</span>' +
        '<span>' + (done ? '✓ Completed' : open ? (lessonStarted(l.id) ? 'Continue' : 'Start — any order') : 'Locked — complete the previous mission') + '</span></div></div>' +
        (open
          ? '<a class="btn btn-primary" href="lesson.html?l=' + l.id + '&v=' + VERSION + '">' +
            (done ? 'Retry Lesson' : lessonStarted(l.id) ? 'Continue Lesson' : 'Start Lesson') + '</a>'
          : '<span class="status soon">Locked</span>') + '</article>';
    }).join('');
    var missions = MODULE_MISSIONS[mod.num] || [];
    host.innerHTML =
      '<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> <span>/</span>' +
      '<a href="networking.html">Networking</a> <span>/</span><a href="part-a.html">Part A</a> <span>/</span>' +
      '<span aria-current="page">Module A' + mod.num + '</span></nav>' +
      '<span class="eyebrow">Part A • Module A' + mod.num + '</span>' +
      '<h1>' + esc(mod.title) + '</h1><p class="lead">' + esc(mod.desc) + '</p>' +
      (unlocked ? '' : '<div class="banner">This module is locked. Complete Mission ' +
        (mod.num - 1) + ' in Part A to unlock it — the next mission opens automatically.</div>') +
      '<div id="academyModule"></div>' +
      (mod.num === 4
        ? '<div class="lesson-section" style="margin-top:26px"><h2>OSI Model Simulator</h2>' +
          '<p>Send a message from Sender PC to Receiver PC. Watch encapsulation down the 7 layers, ' +
          'signals travelling on the cable, the Switch reading the MAC address, the Router reading the IP address, ' +
          'and decapsulation at the receiver.</p>' +
          '<a class="btn btn-primary" href="osi-simulator.html?v=' + VERSION + '">Open OSI Simulator</a></div>'
        : '') +
      '<h2 style="margin:34px 0 18px">Lessons</h2><div class="lesson-list">' + lessonsHtml + '</div>' +
      (missions.length
        ? '<div class="missions-head" id="missions"><h2 style="font-size:24px">Module Mission' +
          (missions.length > 1 ? 's' : '') + '</h2>' +
          '<span class="missions-summary" data-missions-summary></span></div>' +
          '<p style="color:var(--ink-2);margin-bottom:18px">Lessons can be completed in any order. Finish the mission work, then find the hidden Mission Key file on the PC and enter the key — only then is the mission complete and the next one unlocks and opens automatically.</p>' +
          '<div class="lesson-list">' + missions.map(function (n) { return missionCard(n, moduleLessonsDone(mod) && !missionDone(n)); }).join('') + '</div>'
        : '<p class="note" style="text-align:left;margin-top:22px">Module A2 knowledge is used inside Mission 3 (cabling) — finish these lessons, then Mission 2 unlocks Module A3.</p>') +
      '<a class="back-link" href="part-a.html">← Back to Part A modules</a>';
    if (root.CWMissionProgress) {
      try { root.CWMissionProgress.applyToPage(document, root.localStorage); } catch (e) { /* static */ }
    }
  }

  function terminalReply(cmd, lesson) {
    var c = String(cmd || '').trim().toLowerCase();
    if (!c) return '';
    if (c === 'help') return 'Try the lesson command: ' + lesson.terminal.command;
    if (c === 'clear' || c === 'cls') return '__CLEAR__';
    var want = lesson.terminal.command.toLowerCase();
    if (c === want || c.indexOf(want.split(' ')[0]) === 0) {
      return 'Good. ' + lesson.terminal.expect +
        '\n(In the 3D mission PC, PowerShell and CMD give the full real output.)';
    }
    if (/^ping/.test(c)) return 'Reply from 192.168.1.1: bytes=32 time=1ms TTL=64\nPing statistics: Sent = 4, Received = 4, Lost = 0 (0% loss)';
    if (/^ipconfig/.test(c)) return 'IPv4 Address. . . . . . . . . . . : 192.168.1.10\nSubnet Mask . . . . . . . . . . . : 255.255.255.0\nDefault Gateway . . . . . . . . . : 192.168.1.1';
    if (/^arp/.test(c)) return '192.168.1.1    aa-bb-cc-dd-ee-01    dynamic\n192.168.1.11   aa-bb-cc-dd-ee-02    dynamic';
    if (/^nslookup/.test(c)) return 'Server:  cyberworld.local\nAddress:  192.168.1.1\n\nName:    cyberworld.local\nAddress:  192.168.1.1';
    if (/^hostname/.test(c)) return 'PC-01';
    if (/^tracert/.test(c)) return '1  1 ms  192.168.1.1\nTrace complete.';
    return 'Command not recognised in this practice terminal. Type help, or run: ' + lesson.terminal.command;
  }

  function renderLesson() {
    var host = document.getElementById('lessonHost');
    if (!host) return;
    var id = new URLSearchParams(location.search).get('l') || 'a1-1';
    var found = findLesson(id);
    if (!found) { host.innerHTML = '<div class="empty">Lesson not found. <a href="part-a.html">Back to Part A</a></div>'; return; }
    var mod = found.module, lesson = found.lesson, index = found.index;
    var isB = mod.num > 10, code = isB ? 'B' + (mod.num - 10) : 'A' + mod.num;
    var partPage = isB ? 'part-b.html' : 'part-a.html';
    document.title = code + ' Lesson ' + (index + 1) + ': ' + lesson.title + ' | Cyber World';
    if (!lessonUnlocked(mod, index)) {
      host.innerHTML = '<div class="banner">This module is locked. ' + esc(lockMsg(mod.num)) + '</div>' +
        '<a class="back-link" href="module.html?m=' + mod.id + '">← Back to Module ' + code + '</a>';
      return;
    }
    try {
      var startedProgress = lessonProgress();
      if (!startedProgress[lesson.id] || !startedProgress[lesson.id].done) {
        startedProgress[lesson.id] = { started: true, ts: Date.now() };
        root.localStorage.setItem('cyberworld_parta_lessons', JSON.stringify(startedProgress));
      }
    } catch (e) { /* ignore */ }
    var missions = MODULE_MISSIONS[mod.num] || [];
    var missionNum = missions.length ? missions[missions.length - 1] : Math.min(10, mod.num);
    var nextLesson = mod.lessons[index + 1] || null;
    host.innerHTML =
      '<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> <span>/</span>' +
      '<a href="' + partPage + '">' + (isB ? 'Part B' : 'Part A') + '</a> <span>/</span><a href="module.html?m=' + mod.id + '">Module ' + code + '</a> <span>/</span>' +
      '<span aria-current="page">Lesson ' + (index + 1) + '</span></nav>' +
      '<span class="eyebrow">Module ' + code + ' • Lesson ' + (index + 1) + ' of ' + mod.lessons.length + '</span>' +
      '<h1>' + esc(lesson.title) + '</h1>' +
      '<p class="lead">' + esc((lesson.topics || []).join(' • ')) + '</p>' +
      '<div class="steps"><div class="step-pill"><b>1</b>Concept</div><div class="step-pill"><b>2</b>3D Task</div>' +
      '<div class="step-pill"><b>3</b>Terminal</div><div class="step-pill"><b>4</b>Quiz</div></div>' +
      '<section class="lesson-section"><span class="eyebrow">Step 1 • Concept</span><h2>Understand it simply</h2>' +
      (lesson.concept || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
      '<h3 style="margin:18px 0 10px">Key facts</h3><ul class="outcomes" style="margin-top:0">' +
      (lesson.facts || []).map(function (f) {
        return '<li><span><b>' + esc(f[0]) + ':</b> ' + esc(f[1]) + '</span></li>';
      }).join('') + '</ul></section>' +
      (mod.num === 4
        ? '<section class="lesson-section"><span class="eyebrow">Step 2 • OSI Simulator</span>' +
          '<h2>See the layers move a real message</h2>' +
          '<p>Open the OSI Model Simulator: encapsulation, header stacking, signals on the cable, ' +
          'Switch MAC reading, Router IP reading and decapsulation — step by step.</p>' +
          '<a class="btn btn-primary" href="osi-simulator.html?v=' + VERSION + '">Open OSI Simulator</a></section>'
        : '') +
      (isB
        ? '<section class="lesson-section"><span class="eyebrow">Step 2 • 3D Task</span><h2>See it in the hall</h2>' +
          '<p>Visit this module\'s 3D room, then do its hands-on labs.</p>' +
          '<a class="btn btn-primary" href="open-world.html?room=' + mod.id + '">Open the 3D room</a></section>'
        : '<section class="lesson-section"><span class="eyebrow">Step 2 • 3D Task</span>' +
      '<h2>Do it in the pre-setup lab</h2>' +
      '<p>Mission ' + missionNum + ' (' + esc(MISSION_TITLES[missionNum]) + ') is this module\'s 3D task. ' +
      'Devices and furniture are already placed straight on the desk — you only connect, configure and verify.</p>' +
      '<div class="lesson-list">' + missionCard(missionNum) + '</div></section>') +
      '<section class="lesson-section"><span class="eyebrow">Step 3 • Terminal Practice</span>' +
      '<h2>' + esc(lesson.terminal.task) + '</h2>' +
      '<p>Run this command: <code>' + esc(lesson.terminal.command) + '</code>. ' + esc(lesson.terminal.expect) + '</p>' +
      '<div class="terminal" id="termOut" aria-live="polite">Cyber World practice terminal. Type help and press Enter.</div>' +
      '<form class="term-form" id="termForm"><input id="termInput" autocomplete="off" ' +
      'placeholder="' + esc(lesson.terminal.command) + '" aria-label="Terminal command" />' +
      '<button class="btn btn-primary" type="submit">Run</button></form></section>' +
      '<section class="lesson-section"><span class="eyebrow">Step 4 • Quiz</span><h2>Check yourself (5 questions)</h2>' +
      '<form id="quizForm">' +
      lesson.quiz.map(function (q, qi) {
        return '<fieldset class="quiz-q"><legend>' + (qi + 1) + '. ' + esc(q.q) + '</legend>' +
          q.options.map(function (_, i) { return i; })
            .sort(function () { return Math.random() - 0.5; })
            .map(function (oi) {
            var opt = q.options[oi];
            return '<label class="option"><input type="radio" name="q' + qi + '" value="' + oi + '" />' +
              '<span>' + esc(opt) + '</span></label>';
          }).join('') +
          '<p class="quiz-why" id="why' + qi + '" style="display:none;margin-top:8px"></p></fieldset>';
      }).join('') +
      '<button class="btn btn-primary" type="submit">Check answers</button>' +
      '<div class="result" id="quizResult" role="status"></div></form>' +
      '<div id="nextBox" style="margin-top:18px"></div></section>' +
      '<a class="back-link" href="module.html?m=' + mod.id + '">← Back to Module ' + code + ' lessons</a>';

    if (root.CWMissionProgress) {
      try { root.CWMissionProgress.applyToPage(document, root.localStorage); } catch (e) { /* static */ }
    }
    var termForm = document.getElementById('termForm');
    termForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = document.getElementById('termInput');
      var out = document.getElementById('termOut');
      var reply = terminalReply(input.value, lesson);
      if (reply === '__CLEAR__') { out.textContent = 'Cyber World practice terminal.'; }
      else {
        out.textContent += '\n> ' + input.value + '\n' + reply;
        out.scrollTop = out.scrollHeight;
      }
      input.value = '';
    });
    var quizForm = document.getElementById('quizForm');
    quizForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var score = 0;
      lesson.quiz.forEach(function (q, qi) {
        var picked = quizForm.querySelector('input[name="q' + qi + '"]:checked');
        var ok = picked && Number(picked.value) === q.answer;
        if (ok) score++;
        var why = document.getElementById('why' + qi);
        why.style.display = 'block';
        why.textContent = (ok ? 'Correct. ' : 'Not quite. Correct answer: ' +
          q.options[q.answer] + '. ') + q.why;
        why.style.color = ok ? '#166534' : '#9f1239';
        why.style.fontWeight = '700';
      });
      var result = document.getElementById('quizResult');
      var passed = score >= 4;
      result.className = 'result show ' + (passed ? 'good' : 'try');
      result.textContent = 'You scored ' + score + ' / 5. ' + (passed
        ? 'Lesson complete. Every lesson in this module is open — pick any lesson next, in any order.'
        : 'Read the explanations above and try again — you need 4 / 5 to complete the lesson.');
      if (passed) {
        var progress = lessonProgress();
        var old = progress[lesson.id];
        var best = old && old.done ? Math.max(old.score || 0, score) : score;
        var xpOf = function (p) { return p && p.done ? 40 + (p.score >= 5 ? 10 : 0) : 0; };
        var gained = xpOf({ done: true, score: best }) - xpOf(old);
        if (gained > 0) result.textContent += ' +' + gained + ' XP!';
        progress[lesson.id] = { done: true, score: best, ts: Date.now() };
        try { root.localStorage.setItem('cyberworld_parta_lessons', JSON.stringify(progress)); } catch (err) { /* ignore */ }
        var box = document.getElementById('nextBox');
        if (nextLesson) {
          var href = 'lesson.html?l=' + nextLesson.id + '&v=' + VERSION;
          box.innerHTML = '<p style="font-weight:800;margin-bottom:10px">Next lesson — opening in ' +
            '<span id="nextCount">5</span>s.</p><a class="btn btn-primary" href="' + href + '">Open Next Lesson Now</a> ' +
            '<button class="btn btn-ghost" type="button" id="stayBtn">Stay Here</button>';
          var left = 5;
          var timer = setInterval(function () {
            left--;
            var c = document.getElementById('nextCount');
            if (c) c.textContent = String(left);
            if (left <= 0) { clearInterval(timer); location.href = href; }
          }, 1000);
          document.getElementById('stayBtn').addEventListener('click', function () {
            clearInterval(timer);
            box.innerHTML = '<a class="btn btn-primary" href="' + href + '">Open Next Lesson</a>';
          });
        } else if (isB) {
          box.innerHTML = '<p style="font-weight:800;margin-bottom:10px">Module lessons complete. Now do the labs and the module mission.</p>' +
            '<a class="btn btn-primary" href="module.html?m=' + mod.id + '">Go to the module labs</a>';
        } else {
          box.innerHTML = '<p style="font-weight:800;margin-bottom:10px">Module lessons complete. Now do the hands-on labs. ' +
            'Extra work is ready: do the module mission, and at the final step find the hidden Mission Key file on the PC and enter the key. Only then is the mission complete, unlocking the next module and opening the next mission.</p>' +
            '<a class="btn btn-primary" href="module.html?m=' + mod.id + '">Go to the module labs and mission</a>';
        }
      }
    });
  }

  var api = {
    modules: modules, findModule: findModule, findLesson: findLesson,
    moduleUnlocked: moduleUnlocked, lessonUnlocked: lessonUnlocked,
    lessonDone: lessonDone, lessonStarted: lessonStarted, moduleLessonsDone: moduleLessonsDone,
    missionDone: missionDone, partAComplete: partAComplete,
    terminalReply: terminalReply, MISSION_TITLES: MISSION_TITLES,
    MODULE_MISSIONS: MODULE_MISSIONS
  };
  root.CWPartA = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  if (typeof document !== 'undefined') {
    var run = function () { renderPartA(); renderModule(); renderLesson(); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
    else run();
  }
})(typeof window !== 'undefined' ? window : globalThis);
