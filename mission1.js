/* Cyber World — Mission 1: Connect Your First PC
 *
 * Guided teaching mission with a PRE-PLACED preset: the desk, PC and Switch
 * are already in the hall before the student starts. The student only does
 * mission work — connect the cable, then use the PC desktop, File Explorer,
 * PowerShell, Command Prompt and Settings. Picking and placing devices is
 * Open World free design, never a mission step.
 *
 * Activation: open-world.html loads cyberos.js, then this file.
 *   ?mission=1      start Mission 1
 *   ?missiontest=1  start Mission 1 + expose window.__missionTestResult
 * Without either parameter this file only exports its definitions.
 *
 * Future missions: add an entry to MISSIONS with a preset layout (devices
 * placed for the student) and a steps list (tasks the student performs).
 */
(function () {
  'use strict';

  var root = typeof window !== 'undefined' ? window : globalThis;
  if (root.Mission1 && root.Mission1.__initialized) return;

  var STORAGE_KEY = 'cyberworld_mission1';
  var PC_IP = '192.168.1.10';
  var SWITCH_IP = '192.168.1.1';

  /* ------------------------------------------------------------------ */
  /* Mission definitions: preset layout + student tasks                  */
  /* ------------------------------------------------------------------ */

  var STEPS = [
    {
      id: 'walk-to-desk', xp: 10,
      title: 'Walk to your desk',
      instruction: 'Your lab is ready: a desk, a PC and a Switch are already placed for you. Walk to the glowing marker near the desk. Use W A S D to walk and the mouse to look around.',
      hint: 'Walk forward toward the desk. There is no time limit.'
    },
    {
      id: 'pick-wire', xp: 10,
      title: 'Pick up the Copper Straight-Through wire',
      instruction: 'Press C, then choose Copper Straight-Through (the blue wire). You can also press Tab, open Connections, and choose it there.',
      hint: 'PC to Switch always uses a Copper Straight-Through cable.'
    },
    {
      id: 'connect-pc', xp: 15,
      title: 'Connect the first head to the PC',
      instruction: 'Look at the port on the PC and walk close to it. The wire head plugs in by itself — no clicking and no keys.',
      hint: 'Aim at the glowing PC port and keep walking closer until it slides in.'
    },
    {
      id: 'connect-switch', xp: 15,
      title: 'Connect the other head to the Switch',
      instruction: 'Now take the other head to the Switch. Look at a free Switch port and walk close. It plugs in by itself.',
      hint: 'Any free FastEthernet port on the Switch is fine, for example FastEthernet0/1.'
    },
    {
      id: 'open-desktop', xp: 10,
      title: 'Open the PC desktop',
      instruction: 'Press Esc to put the wire down, then click the PC to open its desktop.',
      hint: 'If you are still holding a wire head, press Esc first, then click the PC.'
    },
    {
      id: 'open-explorer', xp: 10,
      title: 'Open File Explorer',
      instruction: 'On the desktop, open File Explorer from the taskbar or the Start menu.',
      hint: 'File Explorer is the folder icon. It shows the files and folders on this PC.'
    },
    {
      id: 'create-in-explorer', xp: 15,
      title: 'Create a folder or file',
      instruction: 'In File Explorer, create a new folder. Name it My Lab. A new file also counts.',
      hint: 'Use the New folder button in File Explorer, type My Lab, then press Enter.'
    },
    {
      id: 'open-powershell', xp: 10,
      title: 'Open PowerShell',
      instruction: 'Open PowerShell from the Start menu or the taskbar.',
      hint: 'PowerShell is where network engineers type commands to check a PC.'
    },
    {
      id: 'run-ipconfig', xp: 15,
      title: 'Run ipconfig in PowerShell',
      instruction: 'In PowerShell, type ipconfig and press Enter. Find the IPv4 Address of this PC: ' + PC_IP + '.',
      hint: 'Type exactly: ipconfig — then press Enter.'
    },
    {
      id: 'ping-switch', xp: 20,
      title: 'Ping the Switch',
      instruction: 'In PowerShell, type ping ' + SWITCH_IP + ' and press Enter. Look for lines that say Reply from ' + SWITCH_IP + '.',
      hint: 'A reply means your cable works and the PC can talk to the Switch.'
    },
    {
      id: 'cmd-hostname', xp: 15,
      title: 'Run hostname in Command Prompt',
      instruction: 'Open Command Prompt, type hostname and press Enter. This shows the name of this PC.',
      hint: 'Use Command Prompt for this step, not PowerShell.'
    },
    {
      id: 'settings-network', xp: 15,
      title: 'Check Network & Internet in Settings',
      instruction: 'Open Settings, then click Network & Internet. Check that the PC shows as connected.',
      hint: 'Settings shows the same connection you tested with ping, in a friendly page.'
    },
    {
      id: 'mission-complete', xp: 20,
      title: 'Mission complete',
      instruction: 'You connected a PC to a Switch and proved it works. Great work.',
      hint: 'Mission complete.'
    }
  ];

  var TOTAL_XP = STEPS.reduce(function (sum, s) { return sum + s.xp; }, 0);

  var MISSIONS = {
    mission1: {
      id: 'mission1',
      title: 'Mission 1 — Connect Your First PC',
      subtitle: 'Your desk, PC and Switch are already placed. You only connect the cable and use the PC.',
      /* Pre-placed preset: placed for the student before the mission starts.
         Entries with on:'desk' sit on top of the desk entry. */
      preset: [
        { role: 'desk', id: 'desk', label: 'Desk', x: 0, z: 2.6, rot: 0 },
        { role: 'pc', id: 'pc_pt', label: 'PC', x: -0.45, z: 2.6, rot: 0, on: 'desk' },
        { role: 'switch', id: 'switch_pt', label: 'Switch', x: 0.45, z: 2.6, rot: 0, on: 'desk' }
      ],
      steps: STEPS,
      totalXp: TOTAL_XP
    }
  };

  /* ------------------------------------------------------------------ */
  /* Pure state machine (no DOM — unit-testable in Node)                 */
  /* ------------------------------------------------------------------ */

  function createState() {
    return {
      missionId: 'mission1',
      step: 0,               // index into STEPS; STEPS.length when finished
      stepId: STEPS[0].id,
      xp: 0,
      totalXp: TOTAL_XP,
      done: [],              // step ids completed for XP
      skipped: [],           // step ids skipped (no XP)
      completed: false,
      presetReady: false,
      preparing: true,
      error: '',
      hint: STEPS[0].hint,
      startedAt: null,
      completedAt: null,
      /* Counts of CyberOS activity that existed before this run, so a
         restart must be earned again instead of auto-completing from
         commands and apps left over from the previous run. */
      baseline: { openedApps: 0, explorerCreated: 0, commandsRun: 0, settingsViewed: 0 }
    };
  }

  function syncStepId(state) {
    state.stepId = state.step < STEPS.length ? STEPS[state.step].id : 'finished';
    return state;
  }

  /* Complete (or skip) the current step. Returns the finished step or null. */
  function completeCurrent(state, skipped) {
    if (state.completed || state.step >= STEPS.length) return null;
    var step = STEPS[state.step];
    if (skipped) {
      if (state.skipped.indexOf(step.id) < 0) state.skipped.push(step.id);
    } else {
      if (state.done.indexOf(step.id) < 0) {
        state.done.push(step.id);
        state.xp += step.xp;
      }
    }
    state.step += 1;
    if (state.step >= STEPS.length) {
      state.completed = true;
      state.completedAt = Date.now();
    }
    syncStepId(state);
    return step;
  }

  function resetState(state, baseline) {
    var fresh = createState();
    fresh.presetReady = state.presetReady;
    fresh.preparing = state.preparing;
    fresh.startedAt = Date.now();
    if (baseline) fresh.baseline = baseline;
    Object.keys(fresh).forEach(function (k) { state[k] = fresh[k]; });
    return state;
  }

  /* ------------------------------------------------------------------ */
  /* Step detectors (pure: they read a plain context object)             */
  /* ------------------------------------------------------------------ */

  function norm(value) {
    if (value == null) return '';
    if (typeof value === 'object') {
      value = value.id || value.name || value.app || value.title || value.view || '';
    }
    return String(value).toLowerCase().replace(/[\s_-]+/g, ' ').trim();
  }

  function afterBaseline(list, baselineCount) {
    if (!Array.isArray(list)) return [];
    var from = (typeof baselineCount === 'number' && baselineCount <= list.length)
      ? baselineCount : 0;
    return list.slice(from);
  }

  function appSeen(ctx, names) {
    var fresh = afterBaseline(ctx.openedApps, ctx.baseline && ctx.baseline.openedApps);
    for (var i = 0; i < fresh.length; i++) {
      if (names.indexOf(norm(fresh[i])) >= 0) return true;
    }
    return names.indexOf(norm(ctx.lastApp)) >= 0;
  }

  function commandSeen(ctx, shells, lineTest, outputTest) {
    var fresh = afterBaseline(ctx.commandsRun, ctx.baseline && ctx.baseline.commandsRun);
    for (var i = 0; i < fresh.length; i++) {
      var c = fresh[i] || {};
      var shell = norm(c.shell || c.app || '');
      var line = String(c.line || c.command || c.cmd || c.input || '').trim().toLowerCase();
      var output = String(c.output || c.out || c.result || '');
      if (shells && shells.indexOf(shell) < 0) continue;
      if (!lineTest(line)) continue;
      if (outputTest && !outputTest(output)) continue;
      return true;
    }
    return false;
  }

  function isPresetObj(obj, presetObj) {
    if (!obj || !presetObj) return false;
    if (obj === presetObj) return true;
    return !!(obj.userData && obj.userData.missionPreset === 'mission1' &&
      presetObj.userData && obj.userData.missionRole === presetObj.userData.missionRole);
  }

  function connectionBetween(ctx, objA, objB) {
    var list = Array.isArray(ctx.connections) ? ctx.connections : [];
    for (var i = 0; i < list.length; i++) {
      var c = list[i] || {};
      var a = c.aObj || c.objA || c.a || c.fromObj || c.from || (c.ends && c.ends[0] && (c.ends[0].obj || c.ends[0]));
      var b = c.bObj || c.objB || c.b || c.toObj || c.to || (c.ends && c.ends[1] && (c.ends[1].obj || c.ends[1]));
      if ((isPresetObj(a, objA) && isPresetObj(b, objB)) ||
          (isPresetObj(a, objB) && isPresetObj(b, objA))) return c;
    }
    return null;
  }

  function connectionInvolving(ctx, obj) {
    var list = Array.isArray(ctx.connections) ? ctx.connections : [];
    for (var i = 0; i < list.length; i++) {
      var c = list[i] || {};
      var a = c.aObj || c.objA || c.a || c.fromObj || c.from || (c.ends && c.ends[0] && (c.ends[0].obj || c.ends[0]));
      var b = c.bObj || c.objB || c.b || c.toObj || c.to || (c.ends && c.ends[1] && (c.ends[1].obj || c.ends[1]));
      if (isPresetObj(a, obj) || isPresetObj(b, obj)) return c;
    }
    return null;
  }

  var PS_SHELLS = ['powershell', 'power shell', 'ps', 'windows powershell'];
  var CMD_SHELLS = ['cmd', 'command prompt', 'commandprompt', 'windows command prompt'];

  var DETECTORS = {
    'walk-to-desk': function (ctx) {
      if (!ctx.playerPos || !ctx.deskPos) return false;
      var dx = ctx.playerPos.x - ctx.deskPos.x;
      var dz = ctx.playerPos.z - ctx.deskPos.z;
      return Math.hypot(dx, dz) <= 2.2;
    },
    'pick-wire': function (ctx) {
      if (ctx.connectMode && ctx.selectedWireId === 'copper_straight') return true;
      /* Already plugging in means the right wire was picked up. */
      return !!ctx.firstPickObj || !!connectionBetween(ctx, ctx.pcObj, ctx.switchObj);
    },
    'connect-pc': function (ctx) {
      if (isPresetObj(ctx.firstPickObj, ctx.pcObj)) return true;
      return !!connectionInvolving(ctx, ctx.pcObj);
    },
    'connect-switch': function (ctx) {
      return !!connectionBetween(ctx, ctx.pcObj, ctx.switchObj);
    },
    'open-desktop': function (ctx) {
      if (!ctx.desktopOpen) return false;
      if (ctx.desktopObj && ctx.pcObj) return isPresetObj(ctx.desktopObj, ctx.pcObj);
      if (ctx.desktopName && ctx.pcName) return norm(ctx.desktopName) === norm(ctx.pcName);
      return true;
    },
    'open-explorer': function (ctx) {
      return appSeen(ctx, ['explorer', 'file explorer', 'files', 'windows explorer']);
    },
    'create-in-explorer': function (ctx) {
      var base = (ctx.baseline && ctx.baseline.explorerCreated) || 0;
      var count = Array.isArray(ctx.explorerCreated) ? ctx.explorerCreated.length : 0;
      return count > (base <= count ? base : 0);
    },
    'open-powershell': function (ctx) {
      return appSeen(ctx, PS_SHELLS);
    },
    'run-ipconfig': function (ctx) {
      return commandSeen(ctx, PS_SHELLS, function (line) {
        return /^ipconfig(\s|$)/.test(line);
      });
    },
    'ping-switch': function (ctx) {
      return commandSeen(ctx, null, function (line) {
        return /^ping(\s|$)/.test(line) && line.indexOf(SWITCH_IP) >= 0;
      }, function (output) {
        /* A real reply comes from the Switch itself. Failure lines such as
           "Reply from 192.168.1.10: Destination host unreachable" must not
           count, so require the Switch IP and a byte count. */
        return output.indexOf('Reply from ' + SWITCH_IP) >= 0 &&
          /bytes[=<]/i.test(output) &&
          !/unreachable|timed out/i.test(output);
      });
    },
    'cmd-hostname': function (ctx) {
      return commandSeen(ctx, CMD_SHELLS, function (line) {
        return /^hostname(\s|$)/.test(line);
      });
    },
    'settings-network': function (ctx) {
      if (!Array.isArray(ctx.settingsViewed)) {
        /* Older CyberOS without settingsViewed: opening Settings counts. */
        return appSeen(ctx, ['settings', 'windows settings']);
      }
      var names = ['network', 'network & internet', 'network and internet', 'network internet'];
      var fresh = afterBaseline(ctx.settingsViewed, ctx.baseline && ctx.baseline.settingsViewed);
      for (var i = 0; i < fresh.length; i++) {
        if (names.indexOf(norm(fresh[i])) >= 0) return true;
      }
      /* Viewed in a previous run and Settings is open again now. */
      var seenBefore = ctx.settingsViewed.some(function (v) { return names.indexOf(norm(v)) >= 0; });
      return seenBefore && norm(ctx.lastApp) === 'settings';
    },
    'mission-complete': function () { return true; }
  };

  /* Gentle, specific hint for the current step, or '' for the default. */
  function dynamicHint(stepId, ctx) {
    switch (stepId) {
      case 'walk-to-desk': {
        if (ctx.playerPos && ctx.deskPos) {
          var d = Math.hypot(ctx.playerPos.x - ctx.deskPos.x, ctx.playerPos.z - ctx.deskPos.z);
          return 'The desk is about ' + d.toFixed(1) + ' m away. Walk to the glowing marker near it.';
        }
        return '';
      }
      case 'pick-wire':
        if (ctx.connectMode && ctx.selectedWireId && ctx.selectedWireId !== 'copper_straight') {
          return 'That is a different wire. Press C and choose Copper Straight-Through (the blue wire).';
        }
        return '';
      case 'connect-pc':
        if (isPresetObj(ctx.firstPickObj, ctx.switchObj)) {
          return 'That head is in the Switch — that still works. Connect the other head to the PC port.';
        }
        return '';
      case 'open-desktop':
        if (ctx.connectMode) return 'Press Esc first to put the wire down, then click the PC.';
        return '';
      case 'open-explorer':
      case 'create-in-explorer':
      case 'open-powershell':
      case 'run-ipconfig':
      case 'ping-switch':
      case 'cmd-hostname':
      case 'settings-network':
        if (!ctx.desktopOpen) return 'Open the PC desktop first: click the PC, then continue this step.';
        break;
      default:
        break;
    }
    if (stepId === 'run-ipconfig' &&
        commandSeen(ctx, CMD_SHELLS, function (l) { return /^ipconfig(\s|$)/.test(l); })) {
      return 'You ran ipconfig in Command Prompt. Open PowerShell and run it there for this step.';
    }
    if (stepId === 'ping-switch' &&
        commandSeen(ctx, null, function (l) {
          return /^ping(\s|$)/.test(l) && l.indexOf(SWITCH_IP) >= 0;
        })) {
      return 'No reply yet. Check the cable is plugged into both the PC and the Switch, then ping again.';
    }
    if (stepId === 'cmd-hostname' &&
        commandSeen(ctx, PS_SHELLS, function (l) { return /^hostname(\s|$)/.test(l); })) {
      return 'Open Command Prompt (not PowerShell) and run hostname there.';
    }
    if (stepId === 'settings-network' && norm(ctx.lastApp) === 'settings') {
      return 'In Settings, click Network & Internet.';
    }
    return '';
  }

  /* ------------------------------------------------------------------ */
  /* Browser runtime                                                     */
  /* ------------------------------------------------------------------ */

  var state = createState();
  var presetObjects = { desk: null, pc: null, switch: null, list: [] };
  var active = false;
  var testMode = false;
  var pollTimer = null;
  var waitTimer = null;
  var markerMesh = null;
  var ui = null;
  var collapsed = false;
  var desktopMini = false;
  var lastRenderedStep = -1;
  var celebratedThisLoad = false;

  function params() {
    try {
      return new URLSearchParams(root.location ? root.location.search : '');
    } catch (e) { return new URLSearchParams(''); }
  }

  function cw() { return root.__cw || null; }
  function cyberOS() { return root.CyberOS || null; }
  function osState() {
    var os = cyberOS();
    return (os && os.state) || {};
  }

  function toast(message) {
    var api = cw();
    if (api && typeof api.showToast === 'function') {
      try { api.showToast(message); return; } catch (e) { /* fall through */ }
    }
    if (ui && ui.status) ui.status.textContent = message;
  }

  /* ---- persistence ---- */

  function save() {
    try {
      if (!root.localStorage) return;
      root.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        step: state.step,
        xp: state.xp,
        done: state.done,
        skipped: state.skipped,
        completed: state.completed,
        ts: Date.now()
      }));
    } catch (e) { /* storage unavailable: mission still works */ }
  }

  function loadSaved() {
    try {
      if (!root.localStorage) return;
      var raw = root.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var saved = JSON.parse(raw);
      var known = {};
      STEPS.forEach(function (s) { known[s.id] = true; });
      state.done = (Array.isArray(saved.done) ? saved.done : []).filter(function (id) { return known[id]; });
      state.skipped = (Array.isArray(saved.skipped) ? saved.skipped : []).filter(function (id) { return known[id]; });
      state.xp = typeof saved.xp === 'number' ? Math.max(0, Math.min(TOTAL_XP, saved.xp)) : 0;
      state.step = typeof saved.step === 'number'
        ? Math.max(0, Math.min(STEPS.length, Math.floor(saved.step))) : 0;
      state.completed = !!saved.completed || state.step >= STEPS.length;
      if (state.completed) {
        state.step = STEPS.length;
        STEPS.forEach(function (s) {
          if (state.done.indexOf(s.id) < 0 && state.skipped.indexOf(s.id) < 0) state.done.push(s.id);
        });
      }
      syncStepId(state);
    } catch (e) { /* corrupted save: start fresh */ }
  }

  /* ---- live context for the detectors ---- */

  function captureBaseline() {
    var s = osState();
    return {
      openedApps: Array.isArray(s.openedApps) ? s.openedApps.length : 0,
      explorerCreated: Array.isArray(s.explorerCreated) ? s.explorerCreated.length : 0,
      commandsRun: Array.isArray(s.commandsRun) ? s.commandsRun.length : 0,
      settingsViewed: Array.isArray(s.settingsViewed) ? s.settingsViewed.length : 0
    };
  }

  function buildContext() {
    var api = cw() || {};
    var s = osState();
    var player = api.player || {};
    var playerPos = player.pos || player.position || null;
    var desk = presetObjects.desk;
    var firstPick = api.firstPick || null;
    var selectedWire = api.selectedWire || null;
    var pcName = '';
    var os = cyberOS();
    if (os && typeof os.identityFor === 'function' && presetObjects.pc) {
      try { pcName = (os.identityFor(presetObjects.pc) || {}).name || ''; } catch (e) { pcName = ''; }
    }
    if (!pcName && presetObjects.pc && typeof api.deviceLabel === 'function') {
      try { pcName = api.deviceLabel(presetObjects.pc) || ''; } catch (e) { pcName = ''; }
    }
    return {
      playerPos: playerPos ? { x: playerPos.x, z: playerPos.z } : null,
      deskPos: desk && desk.position
        ? { x: desk.position.x, z: desk.position.z }
        : { x: MISSIONS.mission1.preset[0].x, z: MISSIONS.mission1.preset[0].z },
      connectMode: !!api.connectMode,
      selectedWireId: typeof selectedWire === 'string'
        ? selectedWire
        : (selectedWire && (selectedWire.id || selectedWire.wireId)) || '',
      firstPickObj: firstPick ? (firstPick.obj || firstPick.aObj || firstPick.device || null) : null,
      connections: Array.isArray(api.connections) ? api.connections : [],
      pcObj: presetObjects.pc,
      switchObj: presetObjects.switch,
      desktopOpen: !!s.open,
      desktopName: s.currentName || '',
      desktopObj: s.currentObj || s.current || null,
      pcName: pcName,
      openedApps: s.openedApps,
      explorerCreated: s.explorerCreated,
      commandsRun: s.commandsRun,
      settingsViewed: s.settingsViewed,
      lastApp: s.lastApp || '',
      baseline: state.baseline
    };
  }

  /* ---- preset placement ---- */

  function findExistingPreset(entry) {
    var api = cw();
    var placed = (api && Array.isArray(api.placedDevices)) ? api.placedDevices : [];
    var i, obj;
    for (i = 0; i < placed.length; i++) {
      obj = placed[i];
      if (obj && obj.userData && obj.userData.missionPreset === 'mission1' &&
          obj.userData.missionRole === entry.role) return obj;
    }
    /* Adopt an identical device already sitting at the preset spot instead
       of placing a duplicate (for example after a restart). */
    for (i = 0; i < placed.length; i++) {
      obj = placed[i];
      if (obj && obj.userData && obj.userData.device &&
          obj.userData.device.id === entry.id && obj.position &&
          Math.hypot(obj.position.x - entry.x, obj.position.z - entry.z) < 0.35) return obj;
    }
    return null;
  }

  function tagPreset(obj, entry, support) {
    obj.userData = obj.userData || {};
    obj.userData.missionPreset = 'mission1';
    obj.userData.missionRole = entry.role;
    if (support) obj.userData.support = support;
    var api = cw();
    if (api && typeof api.initPorts === 'function') {
      try { api.initPorts(obj); } catch (e) { /* ports initialise on demand */ }
    }
    presetObjects[entry.role] = obj;
    if (presetObjects.list.indexOf(obj) < 0) presetObjects.list.push(obj);
    return obj;
  }

  function placePreset() {
    var api = cw();
    var entries = MISSIONS.mission1.preset;
    var chain = Promise.resolve();
    entries.forEach(function (entry) {
      chain = chain.then(function () {
        var existing = findExistingPreset(entry);
        if (existing) {
          var support = entry.on ? presetObjects[entry.on] : null;
          tagPreset(existing, entry, support || existing.userData.support || null);
          return existing;
        }
        var y = 0;
        var supportObj = null;
        if (entry.on) {
          supportObj = presetObjects[entry.on] || null;
          if (typeof api.surfaceHeightAt === 'function') {
            try {
              var surf = api.surfaceHeightAt(entry.x, entry.z, null) || {};
              if (typeof surf.y === 'number' && surf.y > 0.05) y = surf.y;
              if (surf.support) supportObj = surf.support;
            } catch (e) { /* use fallback height below */ }
          }
          if (!y) y = 0.75; /* desk-top fallback if the surface ray found nothing */
        }
        return Promise.resolve(api.placeDeviceAt(entry.id, entry.x, entry.z, entry.rot, y))
          .then(function (obj) {
            if (!obj) obj = findExistingPreset(entry);
            if (!obj) throw new Error('Could not place ' + entry.label);
            return tagPreset(obj, entry, supportObj);
          });
      });
    });
    return chain.then(function () {
      if (!presetObjects.desk || !presetObjects.pc || !presetObjects.switch) {
        throw new Error('Mission preset is incomplete');
      }
      return presetObjects;
    });
  }

  /* ---- glowing marker near the desk (only if THREE is exposed) ---- */

  function addMarker() {
    if (markerMesh || state.step > 0 || state.completed) return;
    var api = cw();
    var THREE = (api && api.THREE) || root.THREE || null;
    if (!THREE || !api || !api.scene || typeof api.scene.add !== 'function') return;
    try {
      var geo = new THREE.RingGeometry(0.42, 0.58, 48);
      var mat = new THREE.MeshBasicMaterial({
        color: 0x4f46e5, transparent: true, opacity: 0.85, side: THREE.DoubleSide
      });
      markerMesh = new THREE.Mesh(geo, mat);
      markerMesh.rotation.x = -Math.PI / 2;
      markerMesh.position.set(0, 0.03, 4.35);
      api.scene.add(markerMesh);
    } catch (e) { markerMesh = null; }
  }

  function removeMarker() {
    if (!markerMesh) return;
    var api = cw();
    try {
      if (api && api.scene && typeof api.scene.remove === 'function') api.scene.remove(markerMesh);
      if (markerMesh.geometry && markerMesh.geometry.dispose) markerMesh.geometry.dispose();
      if (markerMesh.material && markerMesh.material.dispose) markerMesh.material.dispose();
    } catch (e) { /* marker already gone */ }
    markerMesh = null;
  }

  function pulseMarker() {
    if (!markerMesh) return;
    var k = 1 + Math.sin(Date.now() / 280) * 0.12;
    if (markerMesh.scale && markerMesh.scale.setScalar) markerMesh.scale.setScalar(k);
  }

  /* ---- UI ---- */

  var CSS = [
    '#cw-mission1-panel{position:fixed;right:16px;top:84px;width:324px;max-width:calc(100vw - 24px);max-height:calc(100vh - 110px);overflow:auto;z-index:40;background:rgba(255,255,255,.95);backdrop-filter:blur(10px);border:1px solid #e3e9f4;border-radius:16px;box-shadow:0 14px 38px rgba(15,27,45,.16);color:#0f1b2d;font-family:inherit;padding:14px 16px;box-sizing:border-box}',
    '#cw-mission1-panel *{box-sizing:border-box}',
    '#cw-mission1-panel.m1-mini{position:absolute;top:10px;right:10px;width:min(292px,calc(100% - 20px));max-height:calc(100% - 72px);z-index:65}',
    '#cw-mission1-panel.m1-mini .m1-checklist,#cw-mission1-panel.m1-mini .m1-subtitle{display:none}',
    '#cw-mission1-panel.m1-collapsed .m1-checklist,#cw-mission1-panel.m1-collapsed .m1-subtitle{display:none}',
    '.m1-head{display:flex;align-items:flex-start;gap:8px}',
    '.m1-title{font-size:16px;font-weight:800;line-height:1.3;flex:1}',
    '.m1-subtitle{font-size:12.5px;color:#43536b;font-weight:600;line-height:1.45;margin-top:3px}',
    '.m1-collapse{border:1px solid #e3e9f4;background:#fff;border-radius:999px;width:32px;height:32px;font:inherit;font-weight:800;cursor:pointer;color:#0f1b2d;flex:0 0 auto}',
    '.m1-xprow{display:flex;align-items:center;gap:10px;margin:12px 0 4px;font-size:12.5px;font-weight:800;color:#43536b}',
    '.m1-xpbar{flex:1;height:10px;background:#e3e9f4;border-radius:999px;overflow:hidden}',
    '.m1-xpbar i{display:block;height:100%;width:0%;background:linear-gradient(90deg,#4f46e5,#0891b2);border-radius:999px;transition:width .35s ease}',
    '.m1-current{background:#eef2ff;border:1px solid #c7d2fe;border-radius:12px;padding:11px 12px;margin:10px 0}',
    '.m1-current-title{font-size:14px;font-weight:800;line-height:1.35}',
    '.m1-instruction{font-size:13px;font-weight:600;color:#263449;line-height:1.55;margin-top:4px}',
    '.m1-hint{font-size:12.5px;font-weight:700;color:#0891b2;line-height:1.5;margin-top:7px}',
    '.m1-status{font-size:12.5px;font-weight:700;color:#43536b;line-height:1.5;margin:8px 0}',
    '.m1-status:empty{display:none}',
    '.m1-checklist{list-style:none;margin:6px 0 2px;padding:0}',
    '.m1-checklist li{display:flex;align-items:center;gap:9px;padding:7px 9px;border-radius:10px;border:1px solid transparent;font-size:13px;font-weight:700;color:#64748b;line-height:1.35}',
    '.m1-checklist li.m1-now{background:#eef2ff;border-color:#c7d2fe;color:#0f1b2d}',
    '.m1-checklist li.m1-done{color:#166534}',
    '.m1-checklist li.m1-skipped{color:#94a3b8;text-decoration:line-through}',
    '.m1-mark{width:22px;height:22px;border-radius:50%;background:#e3e9f4;color:#43536b;display:inline-flex;align-items:center;justify-content:center;font-size:11.5px;font-weight:800;flex:0 0 auto}',
    'li.m1-now .m1-mark{background:#4f46e5;color:#fff}',
    'li.m1-done .m1-mark{background:#22c55e;color:#fff}',
    'li.m1-skipped .m1-mark{background:#e2e8f0;color:#94a3b8}',
    '.m1-step-title{flex:1}',
    '.m1-step-xp{font-size:11px;font-weight:800;color:#94a3b8;white-space:nowrap}',
    '.m1-actions{display:flex;gap:8px;margin-top:11px;flex-wrap:wrap}',
    '.m1-btn{border:1px solid #e3e9f4;background:#fff;color:#0f1b2d;border-radius:999px;padding:9px 14px;font:inherit;font-size:13px;font-weight:800;cursor:pointer;min-height:40px}',
    '.m1-btn:hover{border-color:#a5b4fc}',
    '.m1-btn:disabled{opacity:.45;cursor:default}',
    '.m1-btn-primary{background:linear-gradient(135deg,#4f46e5,#0891b2);color:#fff;border-color:transparent}',
    '.m1-btn:focus-visible,.m1-collapse:focus-visible{outline:3px solid rgba(79,70,229,.35);outline-offset:2px}',
    '#cw-mission1-celebration{position:fixed;inset:0;z-index:45;display:none;align-items:center;justify-content:center;padding:20px;background:rgba(238,242,255,.72);backdrop-filter:blur(6px);box-sizing:border-box}',
    '#cw-mission1-celebration.m1-show{display:flex}',
    '#cw-mission1-celebration.m1-above-desktop{position:absolute;z-index:85}',
    '.m1-card{background:#fff;border:1px solid #e3e9f4;border-radius:20px;box-shadow:0 24px 70px rgba(15,27,45,.25);max-width:560px;width:100%;max-height:calc(100vh - 40px);overflow:auto;padding:26px 28px;color:#0f1b2d;font-family:inherit;box-sizing:border-box;text-align:center}',
    '.m1-badge{width:64px;height:64px;margin:0 auto 12px;border-radius:50%;background:linear-gradient(135deg,#4f46e5,#0891b2);color:#fff;font-size:30px;font-weight:800;display:flex;align-items:center;justify-content:center}',
    '.m1-card h2{font-size:24px;font-weight:800;line-height:1.25}',
    '.m1-card p{font-size:14px;font-weight:600;color:#43536b;line-height:1.6;margin-top:8px}',
    '.m1-summary{text-align:left;margin:16px 0 4px;padding:14px 16px;background:#f8faff;border:1px solid #e3e9f4;border-radius:14px;font-size:13.5px;font-weight:700;color:#263449;line-height:1.9}',
    '.m1-card .m1-actions{justify-content:center;margin-top:18px}',
    '@media (max-width:760px){#cw-mission1-panel{left:12px;right:12px;width:auto;top:76px;max-height:48vh}#cw-mission1-panel.m1-mini{left:auto;right:10px;width:min(292px,calc(100% - 20px));top:10px}}'
  ].join('\n');

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function buildUI() {
    if (ui || typeof document === 'undefined') return;
    var style = el('style');
    style.id = 'cw-mission1-style';
    style.textContent = CSS;
    (document.head || document.body).appendChild(style);

    var panel = el('section');
    panel.id = 'cw-mission1-panel';
    panel.setAttribute('aria-label', 'Mission 1 checklist');

    var head = el('div', 'm1-head');
    var headText = el('div');
    headText.style.flex = '1';
    var title = el('div', 'm1-title', MISSIONS.mission1.title);
    var subtitle = el('div', 'm1-subtitle', MISSIONS.mission1.subtitle);
    headText.appendChild(title);
    headText.appendChild(subtitle);
    var collapseBtn = el('button', 'm1-collapse', '–');
    collapseBtn.type = 'button';
    collapseBtn.setAttribute('aria-label', 'Collapse mission panel');
    collapseBtn.addEventListener('click', function () {
      collapsed = !collapsed;
      collapseBtn.textContent = collapsed ? '+' : '–';
      render();
    });
    head.appendChild(headText);
    head.appendChild(collapseBtn);
    panel.appendChild(head);

    var xpRow = el('div', 'm1-xprow');
    var xpLabel = el('span', '', '0 XP');
    var xpBar = el('div', 'm1-xpbar');
    var xpFill = el('i');
    xpBar.appendChild(xpFill);
    var stepLabel = el('span', '', 'Step 1 of ' + STEPS.length);
    xpRow.appendChild(xpLabel);
    xpRow.appendChild(xpBar);
    xpRow.appendChild(stepLabel);
    panel.appendChild(xpRow);

    var current = el('div', 'm1-current');
    var currentTitle = el('div', 'm1-current-title', 'Preparing your lab');
    var instruction = el('div', 'm1-instruction', 'Mission 1: preparing your lab...');
    var hint = el('div', 'm1-hint', '');
    hint.setAttribute('aria-live', 'polite');
    current.appendChild(currentTitle);
    current.appendChild(instruction);
    current.appendChild(hint);
    panel.appendChild(current);

    var status = el('div', 'm1-status', '');
    status.setAttribute('aria-live', 'polite');
    panel.appendChild(status);

    var checklist = el('ol', 'm1-checklist');
    panel.appendChild(checklist);

    var actions = el('div', 'm1-actions');
    var skipBtn = el('button', 'm1-btn', 'Skip step');
    skipBtn.type = 'button';
    skipBtn.addEventListener('click', function () { skipStep(); });
    var restartBtn = el('button', 'm1-btn', 'Restart mission');
    restartBtn.type = 'button';
    restartBtn.addEventListener('click', function () { restart(); });
    var retryBtn = el('button', 'm1-btn m1-btn-primary', 'Retry preparing lab');
    retryBtn.type = 'button';
    retryBtn.style.display = 'none';
    retryBtn.addEventListener('click', function () { startPreset(); });
    actions.appendChild(skipBtn);
    actions.appendChild(restartBtn);
    actions.appendChild(retryBtn);
    panel.appendChild(actions);

    document.body.appendChild(panel);

    var celebration = el('div');
    celebration.id = 'cw-mission1-celebration';
    celebration.setAttribute('role', 'dialog');
    celebration.setAttribute('aria-label', 'Mission 1 complete');
    var card = el('div', 'm1-card');
    card.appendChild(el('div', 'm1-badge', '✓'));
    card.appendChild(el('h2', '', 'Mission 1 complete'));
    var celebText = el('p', '', '');
    card.appendChild(celebText);
    var summary = el('div', 'm1-summary', '');
    card.appendChild(summary);
    card.appendChild(el('p', '',
      'Want to practise picking and placing devices yourself? That is Open World free design — ' +
      'explore freely here, or leave the mission and build your own setup in the hall.'));
    var celebActions = el('div', 'm1-actions');
    var exploreBtn = el('button', 'm1-btn m1-btn-primary', 'Explore freely');
    exploreBtn.type = 'button';
    exploreBtn.addEventListener('click', function () { exploreFreely(); });
    var celebRestartBtn = el('button', 'm1-btn', 'Restart mission');
    celebRestartBtn.type = 'button';
    celebRestartBtn.addEventListener('click', function () { restart(); });
    celebActions.appendChild(exploreBtn);
    celebActions.appendChild(celebRestartBtn);
    card.appendChild(celebActions);
    celebration.appendChild(card);
    document.body.appendChild(celebration);

    ui = {
      panel: panel, xpLabel: xpLabel, xpFill: xpFill, stepLabel: stepLabel,
      currentTitle: currentTitle, instruction: instruction, hint: hint,
      status: status, checklist: checklist, skipBtn: skipBtn,
      restartBtn: restartBtn, retryBtn: retryBtn,
      celebration: celebration, celebText: celebText, summary: summary
    };
  }

  /* While the PC desktop is open it sits inside a monitor frame; the mini
     panel (and celebration) move inside that screen so they stay visible,
     then return to the page when the desktop closes. */
  function syncDesktopHosts() {
    if (!ui || typeof document === 'undefined' || !document.querySelector) return;
    try {
      var screen = desktopMini
        ? document.querySelector('#cyberos-root .cos-screen') : null;
      var host = screen || document.body;
      if (!host) return;
      if (ui.panel && ui.panel.parentNode !== host) host.appendChild(ui.panel);
      if (ui.celebration && ui.celebration.parentNode !== host) {
        host.appendChild(ui.celebration);
      }
    } catch (e) { /* panel stays where it is */ }
  }

  function render() {
    if (!ui) return;
    syncDesktopHosts();
    ui.panel.className = (desktopMini ? 'm1-mini' : '') + (collapsed ? ' m1-collapsed' : '');
    ui.xpLabel.textContent = state.xp + ' / ' + TOTAL_XP + ' XP';
    ui.xpFill.style.width = Math.round((state.xp / TOTAL_XP) * 100) + '%';
    ui.stepLabel.textContent = state.completed
      ? 'Complete'
      : 'Step ' + Math.min(state.step + 1, STEPS.length) + ' of ' + STEPS.length;

    if (state.error) {
      ui.currentTitle.textContent = 'Your lab could not be prepared';
      ui.instruction.textContent = state.error + ' Check your connection, then retry.';
      ui.hint.textContent = '';
    } else if (!state.presetReady) {
      ui.currentTitle.textContent = 'Preparing your lab';
      ui.instruction.textContent = 'Mission 1: preparing your lab... Your desk, PC and Switch are being placed for you.';
      ui.hint.textContent = 'One moment — no need to place anything yourself.';
    } else if (state.completed) {
      ui.currentTitle.textContent = 'Mission 1 complete — ' + state.xp + ' XP earned';
      ui.instruction.textContent = 'You connected the PC to the Switch and proved it works with ping. ' +
        'Explore freely, or restart the mission to practise again. Picking and placing devices is Open World free design.';
      ui.hint.textContent = '';
    } else {
      var step = STEPS[state.step];
      ui.currentTitle.textContent = 'Step ' + (state.step + 1) + ': ' + step.title;
      ui.instruction.textContent = step.instruction;
      ui.hint.textContent = state.hint || step.hint;
    }

    ui.retryBtn.style.display = state.error ? '' : 'none';
    ui.skipBtn.disabled = !state.presetReady || state.completed || state.step >= STEPS.length - 1;

    while (ui.checklist.firstChild) ui.checklist.removeChild(ui.checklist.firstChild);
    STEPS.forEach(function (step, index) {
      var li = el('li');
      var mark = String(index + 1);
      if (state.done.indexOf(step.id) >= 0) { li.className = 'm1-done'; mark = '✓'; }
      else if (state.skipped.indexOf(step.id) >= 0) { li.className = 'm1-skipped'; mark = '–'; }
      else if (index === state.step && !state.completed) { li.className = 'm1-now'; }
      li.appendChild(el('span', 'm1-mark', mark));
      li.appendChild(el('span', 'm1-step-title', step.title));
      li.appendChild(el('span', 'm1-step-xp', step.xp + ' XP'));
      ui.checklist.appendChild(li);
      if (li.className === 'm1-now' && lastRenderedStep !== state.step &&
          typeof li.scrollIntoView === 'function') {
        try { li.scrollIntoView({ block: 'nearest' }); } catch (e) { /* older browser */ }
      }
    });
    lastRenderedStep = state.step;
  }

  function showCelebration() {
    if (!ui) return;
    var doneCount = state.done.length;
    var skippedCount = state.skipped.length;
    ui.celebText.textContent = 'You earned ' + state.xp + ' of ' + TOTAL_XP + ' XP. ' +
      'Your PC (' + PC_IP + ') is connected to the Switch (' + SWITCH_IP + ') and answered your ping.';
    var lines = [
      'Steps completed: ' + doneCount + ' of ' + STEPS.length +
        (skippedCount ? ' (' + skippedCount + ' skipped)' : ''),
      'Cable: Copper Straight-Through, PC to Switch',
      'Desktop skills: File Explorer, PowerShell, Command Prompt, Settings',
      'Network checks: ipconfig, ping ' + SWITCH_IP + ', hostname'
    ];
    ui.summary.textContent = '';
    lines.forEach(function (line) {
      ui.summary.appendChild(el('div', '', '✓ ' + line));
    });
    desktopMini = !!osState().open;
    syncDesktopHosts();
    ui.celebration.className = 'm1-show' + (desktopMini ? ' m1-above-desktop' : '');
  }

  function hideCelebration() {
    if (ui) ui.celebration.className = '';
  }

  function exploreFreely() {
    hideCelebration();
    collapsed = true;
    render();
    toast('Explore freely. In Open World you can pick and place devices yourself to build your own setup.');
  }

  function updateTitleCard() {
    if (typeof document === 'undefined') return;
    try { document.title = 'Mission Room — Mission 1 | Cyber World'; } catch (e) { /* ignore */ }
    var card = document.getElementById && document.getElementById('titleCard');
    if (!card) return;
    var heading = null;
    var text = null;
    if (typeof card.querySelector === 'function') {
      heading = card.querySelector('h1');
      text = card.querySelector('p');
    }
    if (!heading && card.children && card.children[0]) heading = card.children[0];
    if (!text && card.children && card.children[1]) text = card.children[1];
    if (heading) heading.textContent = 'Mission Room — Mission 1';
    if (text) text.textContent = 'Your desk, PC and Switch are ready. Follow the mission checklist on the right.';
  }

  /* ---- mission flow ---- */

  function finishStep(skipped, quiet) {
    var step = completeCurrent(state, skipped);
    if (!step) return null;
    if (state.step > 0) removeMarker();
    save();
    if (!quiet) {
      toast(skipped
        ? 'Step skipped: ' + step.title + '. No XP for this step.'
        : 'Step done: ' + step.title + ' (+' + step.xp + ' XP)');
    }
    if (state.completed && !celebratedThisLoad) {
      celebratedThisLoad = true;
      showCelebration();
    }
    render();
    return step;
  }

  function pollOnce() {
    if (!active || !state.presetReady) return;
    pulseMarker();
    var ctx = buildContext();

    var mini = !!ctx.desktopOpen;
    if (mini !== desktopMini) {
      desktopMini = mini;
      render();
    }
    if (state.completed) return;

    var completedNow = [];
    var guard = 0;
    while (!state.completed && state.step < STEPS.length && guard < STEPS.length) {
      guard += 1;
      var step = STEPS[state.step];
      var detector = DETECTORS[step.id];
      if (!detector || !detector(ctx)) break;
      completedNow.push(finishStep(false, true));
    }
    if (completedNow.length) {
      var last = completedNow[completedNow.length - 1];
      if (last && !state.completed) {
        toast('Step done: ' + last.title + ' (+' + last.xp + ' XP)');
      } else if (state.completed) {
        toast('Mission 1 complete. You earned ' + state.xp + ' XP.');
      }
      render();
      return;
    }

    var current = STEPS[state.step];
    if (current) {
      var hint = dynamicHint(current.id, ctx) || current.hint;
      if (hint !== state.hint) {
        state.hint = hint;
        if (ui) ui.hint.textContent = hint;
      }
    }
  }

  function skipStep() {
    if (!state.presetReady || state.completed) return false;
    finishStep(true, false);
    pollOnce(); /* lets the final auto step complete after a skip */
    return true;
  }

  function restart() {
    var api = cw();
    hideCelebration();
    celebratedThisLoad = false;
    collapsed = false;

    /* Remove cables made during the mission; keep the preset devices. */
    if (api && Array.isArray(api.connections) && typeof api.removeWire === 'function') {
      api.connections.slice().forEach(function (conn) {
        var a = conn && (conn.aObj || conn.a);
        var b = conn && (conn.bObj || conn.b);
        if (isPresetObj(a, presetObjects.pc) || isPresetObj(b, presetObjects.pc) ||
            isPresetObj(a, presetObjects.switch) || isPresetObj(b, presetObjects.switch)) {
          try { api.removeWire(conn, true); } catch (e) { /* leave the cable */ }
        }
      });
    }
    if (api && typeof api.exitConnect === 'function') {
      try { api.exitConnect(); } catch (e) { /* ignore */ }
    } else if (api && typeof api.cancelCarrying === 'function') {
      try { api.cancelCarrying(); } catch (e) { /* ignore */ }
    }
    var os = cyberOS();
    if (os && typeof os.close === 'function') {
      try { os.close(); } catch (e) { /* ignore */ }
    }

    resetState(state, captureBaseline());
    state.hint = STEPS[0].hint;
    save();
    addMarker();
    render();
    toast('Mission restarted. Your desk, PC and Switch are still ready — walk to the desk to begin.');
    pollOnce();
    return state;
  }

  function setLoadingOverlay(mode, message) {
    if (typeof document === 'undefined') return;
    var loading = document.getElementById && document.getElementById('loading');
    if (!loading) return;
    if (mode === 'hide') { loading.style.display = 'none'; return; }
    loading.style.display = 'flex';
    loading.classList.toggle('error', mode === 'error');
    var h = loading.querySelector && loading.querySelector('h2');
    var t = loading.querySelector && loading.querySelector('p');
    var err = document.getElementById('loadErr');
    if (h) h.textContent = 'Mission Room';
    if (t) t.textContent = message || 'Preparing your mission room... placing your desk, PC and Switch.';
    if (err) err.textContent = mode === 'error' ? (message || 'The mission room could not be prepared.') : '';
    var retry = document.getElementById('loadRetry');
    if (retry && !retry.__cwMissionRetry) {
      retry.__cwMissionRetry = true;
      retry.addEventListener('click', function () { startPreset(); });
    }
  }

  function presetVerified() {
    var api = cw();
    if (!api || !Array.isArray(api.placedDevices)) return false;
    return ['desk', 'pc', 'switch'].every(function (role) {
      var obj = presetObjects[role];
      return !!obj && api.placedDevices.indexOf(obj) >= 0;
    });
  }

  function startPreset(attempt) {
    attempt = attempt || 1;
    state.error = '';
    state.preparing = true;
    render();
    setLoadingOverlay('show', 'Preparing your mission room... placing your desk, PC and Switch.');
    toast('Preparing your mission room...');
    return placePreset().then(function () {
      if (!presetVerified()) throw new Error('Mission preset was not verified in the room');
      root.__cwMissionReady = true;
      setLoadingOverlay('hide');
      var api0 = cw();
      if (api0 && api0.player && api0.player.pos && state.step === 0) {
        api0.player.pos.set(0, 0, 4.7);
        api0.player.yaw = 0;
        api0.player.pitch = 0.52;
      }
      state.presetReady = true;
      state.preparing = false;
      if (!state.startedAt) state.startedAt = Date.now();
      state.baseline = captureBaseline();
      addMarker();
      render();
      if (state.completed) {
        toast('Mission 1 already complete. Restart it any time to practise again.');
      } else if (state.step > 0) {
        toast('Mission 1 ready. Continuing at step ' + (state.step + 1) + ': ' + STEPS[state.step].title);
      } else {
        toast('Mission 1 ready. Your desk, PC and Switch are placed. Walk to the desk to begin.');
      }
      if (testMode) {
        root.__missionTestResult = {
          presetPlaced: presetObjects.list.map(function (obj) {
            return obj.userData && obj.userData.device && obj.userData.device.id;
          }),
          steps: STEPS.length,
          state: state
        };
      }
      pollOnce();
      return presetObjects;
    }).catch(function (err) {
      if (attempt < 2) return startPreset(attempt + 1); /* one automatic retry */
      state.preparing = false;
      state.error = 'Mission 1 could not place your lab' +
        (err && err.message ? ' (' + err.message + ')' : '') + '.';
      render();
      setLoadingOverlay('error', state.error + ' Press Retry to prepare the room again.');
      toast(state.error);
      return null;
    });
  }

  function stop() {
    if (pollTimer) clearInterval(pollTimer);
    if (waitTimer) clearInterval(waitTimer);
    pollTimer = null;
    waitTimer = null;
  }

  function init() {
    var search = params();
    testMode = search.get('missiontest') === '1';
    active = testMode || search.get('mission') === '1';
    if (!active || typeof document === 'undefined') return;

    loadSaved();
    if (state.completed) celebratedThisLoad = true; /* no surprise overlay on reload */
    buildUI();
    updateTitleCard();
    render();

    var waited = 0;
    waitTimer = setInterval(function () {
      var api = cw();
      waited += 200;
      if (api && typeof api.placeDeviceAt === 'function' && Array.isArray(api.placedDevices)) {
        clearInterval(waitTimer);
        waitTimer = null;
        startPreset();
      } else if (waited === 10000 && ui) {
        ui.status.textContent = 'Still waiting for the hall to load...';
      }
    }, 200);
    if (waitTimer && typeof waitTimer.unref === 'function') waitTimer.unref();

    pollTimer = setInterval(pollOnce, 300);
    if (pollTimer && typeof pollTimer.unref === 'function') pollTimer.unref();
  }

  var api = {
    __initialized: true,
    state: state,
    steps: STEPS,
    MISSIONS: MISSIONS,
    totalXp: TOTAL_XP,
    skipStep: skipStep,
    startPreset: startPreset,
    presetVerified: presetVerified,
    restart: restart,
    checkNow: pollOnce,
    stop: stop,
    get presetObjects() { return presetObjects; }
  };
  root.Mission1 = api;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      MISSIONS: MISSIONS,
      steps: STEPS,
      totalXp: TOTAL_XP,
      createState: createState,
      completeCurrent: completeCurrent,
      resetState: resetState,
      DETECTORS: DETECTORS,
      dynamicHint: dynamicHint,
      Mission1: api
    };
  }

  init();
})();
