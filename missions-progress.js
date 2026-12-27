/* Cyber World — Part A mission progress and sequential unlocking.
   Missions live inside Part A (Module A1), in sequence with the lessons.
   Mission 2 stays locked until Mission 1 is complete; completing a
   mission unlocks the next one automatically. */
(function (root) {
  'use strict';

  var VERSION = '20261227e';
  var MISSIONS = [
    { num: 1, key: 'cyberworld_mission1', title: 'Mission 1 — Connect Your First PC', totalXp: 180, steps: 13,
      href: 'open-world.html?mission=1&v=' + VERSION },
    { num: 2, key: 'cyberworld_mission2', title: 'Mission 2 — Connect Two PCs', totalXp: 170, steps: 12,
      href: 'open-world.html?mission=2&v=' + VERSION }
  ];

  function readSaved(storage, key) {
    try {
      var raw = storage && storage.getItem ? storage.getItem(key) : null;
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  /* Pure: progress from any storage-like object (unit-testable). */
  function progressFromStorage(storage) {
    var missions = MISSIONS.map(function (def, index) {
      var saved = readSaved(storage, def.key) || {};
      var completed = !!saved.completed ||
        (typeof saved.step === 'number' && saved.step >= def.steps);
      var xp = typeof saved.xp === 'number'
        ? Math.max(0, Math.min(def.totalXp, saved.xp)) : 0;
      if (completed && xp === 0) xp = def.totalXp;
      return {
        num: def.num, title: def.title, href: def.href,
        totalXp: def.totalXp, xp: xp, completed: completed,
        started: !completed && (xp > 0 || (typeof saved.step === 'number' && saved.step > 0)),
        unlocked: index === 0
      };
    });
    missions.forEach(function (m, index) {
      if (index > 0) m.unlocked = missions[index - 1].completed;
    });
    var completedCount = missions.filter(function (m) { return m.completed; }).length;
    var xpEarned = missions.reduce(function (sum, m) { return sum + m.xp; }, 0);
    var totalXp = missions.reduce(function (sum, m) { return sum + m.totalXp; }, 0);
    var next = null;
    for (var i = 0; i < missions.length; i++) {
      if (missions[i].unlocked && !missions[i].completed) { next = missions[i]; break; }
    }
    return {
      missions: missions,
      completedCount: completedCount,
      totalMissions: missions.length,
      xpEarned: xpEarned,
      totalXp: totalXp,
      nextMission: next
    };
  }

  function isMissionUnlocked(num, progress) {
    var m = progress.missions.filter(function (x) { return x.num === num; })[0];
    return !!(m && m.unlocked);
  }

  function applyToPage(doc, storage) {
    var progress = progressFromStorage(storage);
    progress.missions.forEach(function (m) {
      var cards = doc.querySelectorAll('[data-mission-card="' + m.num + '"]');
      cards.forEach(function (card) {
        card.classList.toggle('locked', !m.unlocked);
        card.classList.toggle('unlocked', m.unlocked && !m.completed);
        card.classList.toggle('mission-done', m.completed);
        card.classList.toggle('mission-next',
          !!(progress.nextMission && progress.nextMission.num === m.num));
        var status = card.querySelector('[data-mission-status]');
        if (status) {
          status.textContent = m.completed
            ? 'Completed · ' + m.xp + ' XP'
            : (!m.unlocked
              ? 'Locked — complete Mission ' + (m.num - 1) + ' to unlock'
              : (m.started ? 'In progress · ' + m.xp + ' / ' + m.totalXp + ' XP'
                           : 'Unlocked · ' + m.totalXp + ' XP'));
        }
        var action = card.querySelector('[data-mission-action]');
        if (action) {
          if (!m.unlocked) {
            action.removeAttribute('href');
            action.setAttribute('aria-disabled', 'true');
            action.classList.add('btn-disabled');
            action.textContent = 'Locked';
          } else {
            action.setAttribute('href', m.href);
            action.removeAttribute('aria-disabled');
            action.classList.remove('btn-disabled');
            action.textContent = m.completed
              ? 'Replay Mission ' + m.num
              : (m.started ? 'Continue Mission ' + m.num : 'Start Mission ' + m.num);
          }
        }
      });
    });
    doc.querySelectorAll('[data-missions-summary]').forEach(function (node) {
      node.textContent = progress.completedCount + ' of ' + progress.totalMissions +
        ' missions completed · ' + progress.xpEarned + ' / ' + progress.totalXp + ' XP' +
        (progress.nextMission
          ? ' · Next: Mission ' + progress.nextMission.num
          : ' · All missions complete — Mission 3 is coming soon');
    });
    doc.querySelectorAll('[data-missions-bar]').forEach(function (bar) {
      var pct = progress.totalXp
        ? Math.round((progress.xpEarned / progress.totalXp) * 100) : 0;
      bar.style.width = pct + '%';
      var wrap = bar.closest ? bar.closest('[role="progressbar"]') : null;
      if (wrap) wrap.setAttribute('aria-valuenow', String(pct));
    });
    doc.querySelectorAll('[data-mission2-note]').forEach(function (node) {
      node.textContent = isMissionUnlocked(2, progress)
        ? 'Mission 2 is unlocked. It opens automatically when you finish Mission 1, or start it from Part A, Module A1.'
        : 'Mission 2 is locked. Complete Mission 1 and Mission 2 will unlock and open automatically.';
    });
    return progress;
  }

  var api = {
    MISSIONS: MISSIONS,
    progressFromStorage: progressFromStorage,
    isMissionUnlocked: isMissionUnlocked,
    applyToPage: applyToPage
  };
  root.CWMissionProgress = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  if (typeof document !== 'undefined' && document.querySelectorAll) {
    var run = function () {
      try { applyToPage(document, root.localStorage); } catch (e) { /* static fallback stays */ }
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', run);
    } else { run(); }
  }
})(typeof window !== 'undefined' ? window : globalThis);
