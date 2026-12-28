/* Cyber World Network Academy — XP, levels, ranks and skills.
   Everything is derived from saved progress, so XP can never be counted twice. */
(function (root) {
  'use strict';

  var LAB_KEY = 'cyberworld_parta_labs';
  var ROOM_KEY = 'cyberworld_parta_rooms';
  var LESSON_KEY = 'cyberworld_parta_lessons';
  var MODULE_MISSIONS = { 1: [1, 2], 2: [], 3: [3], 4: [4], 5: [5], 6: [6], 7: [7], 8: [8], 9: [9], 10: [10] };
  var MISSION_XP = { 1: 180, 2: 170, 3: 140, 4: 175, 5: 160, 6: 170, 7: 190, 8: 160, 9: 185, 10: 195 };

  /* rank[i] is earned after clearing modules A1..Ai, in order. */
  var RANKS = [
    { title: 'Explorer', job: 'New student', can: 'You are ready to begin.' },
    { title: 'Network Student', job: 'Student', can: 'Explain what a network is, its types, shapes and speed words.' },
    { title: 'IT Support Trainee', job: 'IT help desk trainee', can: 'Identify every common device and say where it is used.' },
    { title: 'Cabling Technician', job: 'Field / cabling technician (entry)', can: 'Choose, wire and test the right cable.' },
    { title: 'Network Support Technician', job: 'Network support (entry)', can: 'Follow data through the OSI layers and read switch behaviour.' },
    { title: 'Junior Network Technician', job: 'Junior network technician', can: 'Plan IPv4 subnets and fix addressing faults.' },
    { title: 'Junior Network Administrator', job: 'Junior network admin', can: 'Build VLANs, trunks and inter-VLAN routing.' },
    { title: 'Network Administrator', job: 'Network administrator', can: 'Configure and verify static routing between sites.' },
    { title: 'Wireless & Network Administrator', job: 'Network + Wi-Fi admin', can: 'Plan channels and fix Wi-Fi problems.' },
    { title: 'Network Services Administrator', job: 'Network / systems admin', can: 'Run and repair DNS, DHCP and core services.' },
    { title: 'Network Engineer (Foundation)', job: 'Foundation for CCNA / Network+ study', can: 'Troubleshoot a whole office network methodically.' }
  ];
  RANKS.push(
    { title: 'Security Trainee', job: 'Security trainee', can: 'Judge risk with the CIA triad and layered defence.' },
    { title: 'Threat Spotter', job: 'Junior security support', can: 'Recognise common attacks and phishing and name the defence.' },
    { title: 'Crypto and PKI Associate', job: 'Security support, certificates', can: 'Check certificates and choose secure protocols.' },
    { title: 'Firewall Administrator', job: 'Junior firewall admin', can: 'Write and test firewall rules and design a DMZ.' },
    { title: 'Secure Access Administrator', job: 'VPN / remote access admin', can: 'Plan VPNs and lock down device management.' },
    { title: 'Identity and Access Associate', job: 'IAM / NAC support', can: 'Control who joins the network and harden switches.' },
    { title: 'Wireless and Endpoint Defender', job: 'Wireless security support', can: 'Secure Wi-Fi, hunt rogue APs and protect devices.' },
    { title: 'Cloud Network Defender', job: 'Junior cloud security', can: 'Spot exposed cloud resources and fix rules.' },
    { title: 'SOC Analyst (Foundation)', job: 'Entry SOC analyst track', can: 'Triage alerts and follow incident response.' },
    { title: 'Network Security Engineer (Foundation)', job: 'Foundation for Security+ study and real lab practice', can: 'Audit and defend a small network.' }
  );

  var SKILLS = [
    { id: 'basics', name: 'Network fundamentals', mod: [1] },
    { id: 'devices', name: 'Network devices', mod: [2] },
    { id: 'cabling', name: 'Cabling and physical layer', mod: [3] },
    { id: 'osi', name: 'OSI, Ethernet and switching logic', mod: [4] },
    { id: 'ip', name: 'IP addressing and subnetting', mod: [5] },
    { id: 'vlan', name: 'VLANs and switch configuration', mod: [6] },
    { id: 'routing', name: 'Routing', mod: [7] },
    { id: 'wifi', name: 'Wireless networking', mod: [8] },
    { id: 'services', name: 'DNS, DHCP and services', mod: [9] },
    { id: 'trouble', name: 'Troubleshooting and operations', mod: [10] },
    { id: 'secbasics', name: 'Security foundations', mod: [11] },
    { id: 'attacks', name: 'Attack recognition', mod: [12] },
    { id: 'crypto', name: 'Cryptography and PKI', mod: [13] },
    { id: 'firewall', name: 'Firewalls and access lists', mod: [14] },
    { id: 'vpn', name: 'VPN and secure administration', mod: [15] },
    { id: 'identity', name: 'Identity and switch hardening', mod: [16] },
    { id: 'wsec', name: 'Wireless and endpoint security', mod: [17] },
    { id: 'cloud', name: 'Cloud network security', mod: [18] },
    { id: 'soc', name: 'Monitoring and incident response', mod: [19] },
    { id: 'design', name: 'Secure design and audit', mod: [20] }
  ];

  function read(storage, key) {
    try {
      var raw = storage && storage.getItem(key);
      return raw ? JSON.parse(raw) || {} : {};
    } catch (e) { return {}; }
  }
  function write(storage, key, value) {
    try { storage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  }
  function store() { try { return root.localStorage; } catch (e) { return null; } }

  function lessonXp(p) { return p && p.done ? 40 + (p.score >= 5 ? 10 : 0) : 0; }
  function labXp(lab, stars) {
    return stars ? Math.round(lab.xp * [0, 0.6, 0.8, 1][stars]) : 0;
  }
  function roomXp(r) {
    if (!r) return 0;
    return 5 * ((r.seen && r.seen.length) || 0) + (r.challenge ? 50 : 0);
  }
  function levelStart(n) { return 20 * (n - 1) * (n + 2); }
  function levelFor(xp) {
    var n = 1;
    while (xp >= levelStart(n + 1)) n++;
    return { level: n, into: xp - levelStart(n), need: levelStart(n + 1) - levelStart(n) };
  }

  function missionState(storage, num) {
    var s = read(storage, 'cyberworld_mission' + num);
    var done = !!(s.completed || s.everCompleted);
    var xp = Math.min(MISSION_XP[num], Math.max(s.xp || 0, s.bestXp || 0));
    return { done: done, xp: done && !xp ? MISSION_XP[num] : xp };
  }

  /* modules: PARTA_MODULES, labs: ACADEMY_LABS */
  function summary(storage, modules, labs) {
    var lessons = read(storage, LESSON_KEY), labP = read(storage, LAB_KEY), rooms = read(storage, ROOM_KEY);
    var xp = 0;
    var mods = modules.slice().sort(function (a, b) { return a.num - b.num; }).map(function (m) {
      var lDone = 0, labDone = 0, mDone = 0;
      m.lessons.forEach(function (l) {
        xp += lessonXp(lessons[l.id]);
        if (lessons[l.id] && lessons[l.id].done) lDone++;
      });
      var myLabs = labs.filter(function (x) { return x.mod === m.num; });
      myLabs.forEach(function (lab) {
        var s = labP[lab.id] && labP[lab.id].stars;
        xp += labXp(lab, s);
        if (s) labDone++;
      });
      var missions = MODULE_MISSIONS[m.num] || [];
      missions.forEach(function (n) {
        var st = missionState(storage, n);
        xp += st.xp;
        if (st.done) mDone++;
      });
      var room = rooms[m.id];
      xp += roomXp(room);
      var total = m.lessons.length + myLabs.length + missions.length;
      var done = lDone + labDone + mDone;
      return {
        num: m.num, id: m.id, title: m.title, desc: m.desc,
        lessons: m.lessons.length, lessonsDone: lDone,
        labs: myLabs.length, labsDone: labDone,
        missions: missions, missionsDone: mDone,
        room: room || { seen: [], challenge: false },
        unlocked: m.num === 1 || (m.num <= 11 && missionState(storage, m.num - 1).done),
        pct: total ? Math.round(done / total * 100) : 0,
        cleared: total > 0 && done === total
      };
    });
    /* Part B: B1 opens after Mission 10, then each module after the one before it. */
    for (var i = 11; i < mods.length; i++) {
      var prev = mods[i - 1];
      mods[i].unlocked = prev.unlocked && prev.lessonsDone === prev.lessons && prev.labsDone === prev.labs;
    }
    var rank = 0;
    while (mods[rank] && mods[rank].cleared) rank++;
    var skills = SKILLS.map(function (s) {
      var ms = mods.filter(function (m) { return s.mod.indexOf(m.num) >= 0; });
      var pct = ms.length ? Math.round(ms.reduce(function (a, m) { return a + m.pct; }, 0) / ms.length) : 0;
      return { id: s.id, name: s.name, pct: pct, tier: pct === 100 ? 'Mastered' : pct >= 50 ? 'Practising' : pct > 0 ? 'Learning' : 'Not started' };
    });
    return {
      xp: xp, level: levelFor(xp), rank: rank, rankInfo: RANKS[rank],
      nextRank: RANKS[rank + 1] || null, modules: mods, skills: skills
    };
  }

  function saveLab(labId, stars, storage) {
    var st = storage || store(), all = read(st, LAB_KEY);
    var best = (all[labId] && all[labId].stars) || 0;
    all[labId] = { stars: Math.max(best, stars), ts: Date.now() };
    write(st, LAB_KEY, all);
    return best;
  }
  function saveRoom(roomId, patch, storage) {
    var st = storage || store(), all = read(st, ROOM_KEY);
    var r = all[roomId] || { seen: [], challenge: false };
    if (patch.seen && r.seen.indexOf(patch.seen) < 0) r.seen.push(patch.seen);
    if (patch.challenge) r.challenge = true;
    all[roomId] = r;
    write(st, ROOM_KEY, all);
    return r;
  }

  function code(num) { return num > 10 ? 'B' + (num - 10) : 'A' + num; }
  function lockText(num) {
    if (num <= 10) return 'Complete Mission ' + (num - 1) + ' to unlock it.';
    if (num === 11) return 'Complete Part A (Mission 10) to unlock Part B.';
    return 'Finish all lessons and labs of Module ' + code(num - 1) + ' to unlock it.';
  }

  var api = {
    code: code, lockText: lockText, RANKS: RANKS, SKILLS: SKILLS, MODULE_MISSIONS: MODULE_MISSIONS,
    MISSION_XP: MISSION_XP, lessonXp: lessonXp, labXp: labXp, levelFor: levelFor,
    levelStart: levelStart, summary: summary, saveLab: saveLab, saveRoom: saveRoom, read: read,
    LAB_KEY: LAB_KEY, ROOM_KEY: ROOM_KEY
  };
  root.CWAcademy = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
