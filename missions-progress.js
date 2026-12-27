/* Cyber World — Part A mission progress and sequential unlocking.
   Missions live inside Part A (Module A1), in sequence with the lessons.
   Mission 2 stays locked until Mission 1 is complete; completing a
   mission unlocks the next one automatically. */
(function (root) {
  'use strict';

  var VERSION = '20261227g';
  var MISSIONS = [
    { num: 1, key: 'cyberworld_mission1', title: 'Mission 1 — Connect Your First PC', totalXp: 180, steps: 13,
      href: 'open-world.html?mission=1&v=' + VERSION },
    { num: 2, key: 'cyberworld_mission2', title: 'Mission 2 — Connect Two PCs', totalXp: 170, steps: 12,
      href: 'open-world.html?mission=2&v=' + VERSION },
    { num: 3, key: 'cyberworld_mission3', title: 'Mission 3 — Choose and Connect the Right Cables', totalXp: 140, steps: 10,
      href: 'open-world.html?mission=3&v=' + VERSION },
    { num: 4, key: 'cyberworld_mission4', title: 'Mission 4 — Follow a Frame Through the OSI Layers', totalXp: 175, steps: 12,
      href: 'open-world.html?mission=4&v=' + VERSION },
    { num: 5, key: 'cyberworld_mission5', title: 'Mission 5 — Fix the IP Address and Subnet', totalXp: 160, steps: 11,
      href: 'open-world.html?mission=5&v=' + VERSION },
    { num: 6, key: 'cyberworld_mission6', title: 'Mission 6 — Build a Two-VLAN Office', totalXp: 170, steps: 12,
      href: 'open-world.html?mission=6&v=' + VERSION },
    { num: 7, key: 'cyberworld_mission7', title: 'Mission 7 — Route Between Two Networks', totalXp: 190, steps: 13,
      href: 'open-world.html?mission=7&v=' + VERSION },
    { num: 8, key: 'cyberworld_mission8', title: 'Mission 8 — Set Up Office Wi-Fi', totalXp: 160, steps: 11,
      href: 'open-world.html?mission=8&v=' + VERSION },
    { num: 9, key: 'cyberworld_mission9', title: 'Mission 9 — Bring the Website Back: DNS and DHCP', totalXp: 185, steps: 12,
      href: 'open-world.html?mission=9&v=' + VERSION },
    { num: 10, key: 'cyberworld_mission10', title: 'Mission 10 — Monday-Morning Outage: Fix Five Faults', totalXp: 195, steps: 13,
      href: 'open-world.html?mission=10&v=' + VERSION }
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
      var completed = !!saved.completed || !!saved.everCompleted ||
        (typeof saved.step === 'number' && saved.step >= def.steps);
      var xp = Math.max(
        typeof saved.xp === 'number' ? saved.xp : 0,
        typeof saved.bestXp === 'number' ? saved.bestXp : 0);
      xp = Math.max(0, Math.min(def.totalXp, xp));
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
            ? '✓ Completed · ' + m.xp + ' XP'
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
              ? 'Retry Mission ' + m.num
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
          : ' · Part A complete — certificate earned, Part B unlocked');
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
    var partBDone = progress.missions[9] && progress.missions[9].completed;
    doc.querySelectorAll('[data-partb-status]').forEach(function (node) {
      node.textContent = partBDone
        ? 'Part A complete — Part B is unlocked. Start Network Security.'
        : 'Part B is locked until Part A is complete (finish Mission 10).';
    });
    doc.querySelectorAll('[data-partb-action]').forEach(function (action) {
      if (!partBDone) {
        action.removeAttribute('href');
        action.setAttribute('aria-disabled', 'true');
        action.classList.add('btn-disabled');
        action.textContent = 'Locked — Complete Part A';
      }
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
