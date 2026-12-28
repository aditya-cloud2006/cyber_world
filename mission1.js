/* Cyber World — Mission 1: Connect Your First PC
 *                 Mission 2: Connect Two PCs
 *
 * Guided teaching mission with a PRE-PLACED preset: the desk, PC and Switch
 * are already in the hall before the student starts. The student only does
 * mission work — connect the cable, then use the PC desktop, File Explorer,
 * PowerShell, Command Prompt and Settings. Picking and placing devices is
 * Open World free design, never a mission step.
 *
 * Activation: open-world.html loads cyberos.js, then this file.
 *   ?mission=1      start Mission 1
 *   ?mission=2      start Mission 2
 *   ?missiontest=1  start Mission 1 + expose window.__missionTestResult
 *   ?missiontest=2  start Mission 2 + expose window.__missionTestResult
 * Without either parameter this file only exports its definitions.
 *
 * Future missions: add an entry to MISSIONS with a preset layout (devices
 * placed for the student) and a steps list (tasks the student performs).
 */
(function () {
  'use strict';

  var root = typeof window !== 'undefined' ? window : globalThis;
  if (root.Mission1 && root.Mission1.__initialized) return;

  var PC_IP = '192.168.1.10';
  var PC2_IP = '192.168.1.11';
  var SWITCH_IP = '192.168.1.1';

  /* ------------------------------------------------------------------ */
  /* Mission definitions: preset layout + student tasks                  */
  /* ------------------------------------------------------------------ */


  /* ---- CTF Mission Key: final extra-work step for every mission ----
     The key file does NOT exist on the PC before the final step. It is
     injected into PC-01's virtual file system only when the final step
     becomes active, and purged on mission start / restart, so searching
     early finds nothing. Entering the correct key completes the mission. */
  var KEY_SPOTS = {
    1: 'Documents\\CyberWorld', 2: 'Documents\\Lab Notes',
    3: 'Downloads\\CyberWorld', 4: 'Documents\\OSI Lab',
    5: 'Documents\\IP Plan', 6: 'Documents\\VLAN Office',
    7: 'Documents\\Routing', 8: 'Downloads\\WiFi Setup',
    9: 'Documents\\Server Room', 10: 'Documents\\Outage Report'
  };
  var KEY_WORDS = {
    1: 'FIRST_PC', 2: 'TWO_PCS', 3: 'RIGHT_CABLE', 4: 'OSI_FRAME',
    5: 'SUBNET_FIXED', 6: 'TWO_VLANS', 7: 'ROUTE_ADDED', 8: 'WIFI_READY',
    9: 'DNS_DHCP', 10: 'OUTAGE_FIXED'
  };
  function keySpot(num) { return KEY_SPOTS[num] || KEY_SPOTS[1]; }
  function keyPath(num) {
    return 'C:\\Users\\Student\\' + keySpot(num) + '\\mission-key.txt';
  }
  function generateMissionKey(num, rand) {
    var alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var r = typeof rand === 'function' ? rand : Math.random;
    var suffix = '';
    for (var i = 0; i < 6; i++) suffix += alphabet[Math.floor(r() * alphabet.length) % alphabet.length];
    return 'CW{M' + num + '_' + (KEY_WORDS[num] || 'MISSION') + '_' + suffix + '}';
  }
  function keyStep(num) {
    var spot = keySpot(num).replace(/\\/g, ' > ');
    return {
      id: 'find-mission-key', xp: 20,
      title: 'Extra work: find the Mission Key',
      instruction: 'Final extra work. A hidden file named mission-key.txt has just appeared on PC-01 in ' +
        spot + '. Open the PC desktop, open File Explorer, go to ' + spot +
        ', open mission-key.txt, read the key (it looks like CW{...}), and type it in the Mission Key box in this panel. ' +
        'The mission completes only when the correct key is entered.',
      hint: 'The key file appears only at this final step. Look in ' + spot + ' on PC-01. If the mouse is locked, press Esc once to free it, then click the Mission Key box.',
      detect: { type: 'key' }
    };
  }
  function ensureFolder(fs, pc, folderPath) {
    var parts = String(folderPath).split('\\').filter(Boolean);
    var cur = 'C:\\Users\\Student';
    parts.forEach(function (part) {
      cur += '\\' + part;
      if (!fs.exists(pc, cur)) fs.mkdir(pc, cur);
    });
    return cur;
  }
  /* Inject the key file. Called ONLY when the final step is active. */
  function injectMissionKey(os, pc, num, key) {
    if (!os || !os.fs || !pc || !key) return false;
    try {
      ensureFolder(os.fs, pc, keySpot(num));
      var content = 'Cyber World — Mission ' + num + ' Key\r\n' +
        '--------------------------------\r\n' +
        'You found the hidden Mission Key.\r\n\r\n' + key + '\r\n\r\n' +
        'Type this key exactly in the Mission Key box in the mission panel.\r\n';
      var res = os.fs.write(pc, keyPath(num), content);
      return !!(res && res.ok);
    } catch (e) { return false; }
  }
  /* Remove every mission key file from this PC (early search finds none). */
  function purgeMissionKeys(os, pc) {
    if (!os || !os.fs || !pc) return 0;
    var removed = 0;
    for (var n = 1; n <= 10; n++) {
      try {
        if (os.fs.exists(pc, keyPath(n))) {
          var res = os.fs.remove(pc, keyPath(n), null, true);
          if (res && res.ok) removed++;
        }
      } catch (e) { /* keep purging the rest */ }
    }
    return removed;
  }
  function keyFilePresent(os, pc, num) {
    try { return !!(os && os.fs && pc && os.fs.exists(pc, keyPath(num))); }
    catch (e) { return false; }
  }
  /* Pure validation: correct key only on the final step. */
  function validateMissionKey(state, input) {
    var list = missionDef(state.missionId).steps;
    var step = list[state.step];
    if (state.completed || !step || step.id !== 'find-mission-key') {
      return { ok: false, error: 'The Mission Key step is not active yet.' };
    }
    var typed = String(input || '').trim();
    if (!typed) return { ok: false, error: 'Type the key from mission-key.txt first.' };
    if (!state.missionKey || typed !== state.missionKey) {
      return { ok: false, error: 'Wrong key. Open mission-key.txt on PC-01 and copy the key exactly, including CW{ and }.' };
    }
    return { ok: true };
  }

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
      instruction: 'The PC network port is on the BACK of the tower, like a real PC. Walk around the right side of the desk to the back of the tower, look at the glowing port on its back panel, and walk close. The wire head plugs in by itself — no clicking and no keys.',
      hint: 'Aim at the glowing port on the back of the PC tower and keep walking closer until it slides in.'
    },
    {
      id: 'connect-switch', xp: 15,
      title: 'Connect the other head to the Switch',
      instruction: 'Now take the other head to the Switch. Its ports are in a row on the FRONT face. Look at a free Switch port and walk close. It plugs in by itself.',
      hint: 'Any free FastEthernet port in the front row of the Switch is fine, for example FastEthernet0/1.'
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
    keyStep(1)
  ];

  var TOTAL_XP = STEPS.reduce(function (sum, s) { return sum + s.xp; }, 0);

  var STEPS2 = [
    {
      id: 'walk-to-desk', xp: 10,
      title: 'Walk to the long desk',
      instruction: 'Your lab is ready: PC-01 on the left, a Switch in the centre and PC-02 on the right are already placed on the long desk. Walk to the glowing marker near the desk.',
      hint: 'Use W A S D to walk and the mouse to look around. There is no time limit.'
    },
    {
      id: 'pick-wire', xp: 10,
      title: 'Pick up the Copper Straight-Through wire',
      instruction: 'Press C, then choose Copper Straight-Through (the blue wire). Each PC needs its own cable to the Switch.',
      hint: 'PC to Switch always uses a Copper Straight-Through cable.'
    },
    {
      id: 'connect-pc1-switch', xp: 15,
      title: 'Connect PC-01 to the Switch',
      instruction: 'The network port is on the BACK of each PC tower, like a real PC. Walk around the desk to the back of PC-01 (the left PC), look at the glowing back-panel port and walk close so the head plugs in by itself. Then take the other head to a free port in the FRONT row of the Switch and walk close again.',
      hint: 'No clicking and no keys: aim at the glowing port and walk closer until it slides in.'
    },
    {
      id: 'connect-pc2-switch', xp: 15,
      title: 'Connect PC-02 to the Switch',
      instruction: 'A fresh wire head is ready. Connect PC-02 (the right PC) the same way: its port is on the back of the tower, and the Switch port is in its front row. Look at each glowing port and walk close.',
      hint: 'Use a different free FastEthernet port on the Switch, for example FastEthernet0/2.'
    },
    {
      id: 'open-desktop', xp: 10,
      title: 'Open the PC-01 desktop',
      instruction: 'Press Esc to put the wire down, then click PC-01 (the left PC) to open its desktop inside the monitor screen.',
      hint: 'If you are still holding a wire head, press Esc first, then click PC-01.'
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
      instruction: 'In PowerShell, type ipconfig and press Enter. Find the IPv4 Address of PC-01: ' + PC_IP + '.',
      hint: 'Type exactly: ipconfig — then press Enter.'
    },
    {
      id: 'ping-pc2', xp: 20,
      title: 'Ping PC-02',
      instruction: 'In PowerShell, type ping ' + PC2_IP + ' and press Enter. Look for lines that say Reply from ' + PC2_IP + '. For this lab, PC-02 is set to allow ping replies.',
      hint: 'A reply means both cables work: PC-01 to Switch and PC-02 to Switch.'
    },
    {
      id: 'arp-pc2', xp: 15,
      title: 'Run arp -a in Command Prompt',
      instruction: 'Open Command Prompt, type arp -a and press Enter. Find ' + PC2_IP + ' in the list — the address next to it is the MAC address of PC-02.',
      hint: 'Use Command Prompt for this step. The ARP table shows IP addresses matched to MAC addresses.'
    },
    {
      id: 'create-shared-lab', xp: 15,
      title: 'Create the Shared Lab folder',
      instruction: 'Open File Explorer and create a new folder. Name it Shared Lab.',
      hint: 'Use the New folder button in File Explorer, type Shared Lab, then press Enter.'
    },
    {
      id: 'settings-network', xp: 15,
      title: 'Check Network & Internet in Settings',
      instruction: 'Open Settings, then click Network & Internet. Check that PC-01 shows as connected.',
      hint: 'Settings shows the same connection you tested with ping, in a friendly page.'
    },
    keyStep(2)
  ];

  var TOTAL_XP2 = STEPS2.reduce(function (sum, s) { return sum + s.xp; }, 0);

  var MISSIONS = {
    mission1: {
      id: 'mission1', num: 1,
      storageKey: 'cyberworld_mission1',
      title: 'Mission 1 — Connect Your First PC',
      subtitle: 'Your desk, PC and Switch are already placed. You only connect the cable and use the PC.',
      preparing: 'Preparing your Part A mission lab... placing your desk, PC and Switch.',
      spawn: { x: 0, z: 4.7, pitch: 0.52 },
      marker: { x: 0, z: 4.35 },
      preset: [
        { role: 'desk', id: 'desk', label: 'Desk', x: 0, z: 2.6, rot: 0 },
        { role: 'pc', id: 'pc_pt', label: 'PC', x: -0.32, z: 2.55, rot: 0, on: 'desk' },
        { role: 'switch', id: 'switch_pt', label: 'Switch', x: 0.52, z: 2.48, rot: 0, on: 'desk' }
      ],
      steps: STEPS,
      totalXp: TOTAL_XP,
      identities: { pc: { ip: PC_IP }, switch: { ip: SWITCH_IP, isGateway: true } },
      nextLabel: 'Open Mission 2 Now',
      nextHref: 'open-world.html?mission=2&v=20261228b'
    },
    mission2: {
      id: 'mission2', num: 2,
      storageKey: 'cyberworld_mission2',
      title: 'Mission 2 — Connect Two PCs',
      subtitle: 'PC-01, the Switch and PC-02 are already placed on the long desk. You only connect the cables and use PC-01.',
      preparing: 'Preparing your Part A mission lab... placing the long desk, PC-01, the Switch and PC-02.',
      spawn: { x: 0, z: 5.3, pitch: 0.45 },
      marker: { x: 0, z: 4.7 },
      preset: [
        { role: 'desk', id: 'desk', label: 'Desk', x: -0.85, z: 2.6, rot: 0 },
        { role: 'desk2', id: 'desk', label: 'Desk', x: 0.85, z: 2.6, rot: 0 },
        { role: 'pc', id: 'pc_pt', label: 'PC-01', x: -1.05, z: 2.55, rot: 0, on: 'desk' },
        { role: 'switch', id: 'switch_pt', label: 'Switch', x: 0, z: 2.48, rot: 0, on: 'desk' },
        { role: 'pc2', id: 'pc_pt', label: 'PC-02', x: 0.95, z: 2.55, rot: 0, on: 'desk2' }
      ],
      steps: STEPS2,
      totalXp: TOTAL_XP2,
      identities: { pc: { ip: PC_IP }, pc2: { ip: PC2_IP, firewallOn: false },
        switch: { ip: SWITCH_IP, isGateway: true } },
      nextLabel: 'Open Mission 3 Now',
      nextHref: 'open-world.html?mission=3&v=20261228b'
    }
  };

  /* ---- Missions 3-10 (one per Part A module A3-A10) ---- */
  function S(id, xp, title, instruction, hint, detect) {
    return { id: id, xp: xp, title: title, instruction: instruction, hint: hint, detect: detect };
  }
  function deskPreset(extra) {
    return [{ role: 'desk', id: 'desk', label: 'Desk', x: -0.85, z: 2.6, rot: 0 },
            { role: 'desk2', id: 'desk', label: 'Desk', x: 0.85, z: 2.6, rot: 0 }].concat(extra);
  }
  var PC_L = { role: 'pc', id: 'pc_pt', label: 'PC-01', x: -1.05, z: 2.55, rot: 0, on: 'desk' };
  var PC_R = { role: 'pc2', id: 'pc_pt', label: 'PC-02', x: 0.95, z: 2.55, rot: 0, on: 'desk2' };
  var SW_C = { role: 'switch', id: 'switch_pt', label: 'Switch', x: 0, z: 2.48, rot: 0, on: 'desk' };
  function addMission(num, title, subtitle, preset, steps, identities, labState, spawnZ) {
    steps = steps.slice();
    steps[steps.length - 1] = keyStep(num); /* final extra work: Mission Key */
    var total = steps.reduce(function (a, x) { return a + x.xp; }, 0);
    MISSIONS['mission' + num] = {
      id: 'mission' + num, num: num, storageKey: 'cyberworld_mission' + num,
      title: 'Mission ' + num + ' — ' + title, subtitle: subtitle,
      preparing: 'Preparing your Part A mission lab... placing your pre-setup lab.',
      spawn: { x: 0, z: spawnZ || 5.3, pitch: 0.45 }, marker: { x: 0, z: 4.7 },
      preset: preset, steps: steps, totalXp: total,
      identities: identities || {}, labState: labState || {},
      nextLabel: num < 10 ? 'Open Mission ' + (num + 1) + ' Now' : 'View Part B — Network Security',
      nextHref: num < 10 ? 'open-world.html?mission=' + (num + 1) + '&v=20261228b' : 'part-b.html?v=20261228b'
    };
  }
  var WALK = S('walk-to-desk', 10, 'Walk to the desk',
    'Your lab is already placed for you, with every computer straight on the desk. Walk to the glowing marker near the desk.',
    'Use W A S D to walk and the mouse to look around.', { type: 'walk' });
  var PICK = S('pick-wire', 10, 'Pick up the Copper Straight-Through wire',
    'Press C, then choose Copper Straight-Through (the blue wire). Unlike devices (PC to Switch) use straight-through.',
    'PC to Switch and Switch to Router use Copper Straight-Through.', { type: 'pick', wire: 'copper_straight' });
  var DESKTOP = S('open-desktop', 10, 'Open the PC-01 desktop',
    'Press Esc to put the wire down, then click PC-01 to open its desktop inside the monitor screen.',
    'Click the PC, or aim at it and press E.', { type: 'desktop' });
  var PS = S('open-powershell', 10, 'Open PowerShell',
    'Open PowerShell from the Start menu or the taskbar.',
    'PowerShell is where you will run the lab commands.', { type: 'app', names: ['powershell'] });
  function connStep(id, title, a, b, what) {
    return S(id, 15, title,
      'Connect ' + what + '. PC ports are on the BACK of the tower — walk around the desk. Switch and Router ports are on the front. Look at the glowing port and walk close; the head plugs in by itself.',
      'No clicking: aim at the glowing port and walk closer.', { type: 'connect', a: a, b: b });
  }
  function cmdStep(id, xp, title, instruction, hint, re, out) {
    return S(id, xp, title, instruction, hint, { type: 'cmd', re: re, out: out || '' });
  }
  function pingStep(id, ip, who) {
    return cmdStep(id, 20, 'Ping ' + who,
      'In PowerShell, type ping ' + ip + ' and press Enter. Look for Reply from ' + ip + ' with bytes=32.',
      'A reply proves the whole path works.', '^ping\\s.*' + ip.replace(/\./g, '\\.'),
      'Reply from ' + ip + ': bytes=');
  }
  function createStep(name) {
    return S('create-' + name.toLowerCase().replace(/[^a-z]+/g, '-'), 15,
      'Create the ' + name + ' folder',
      'Open File Explorer and create a new folder named ' + name + '. Write your lab notes inside it later.',
      'New folder button, type ' + name + ', press Enter.', { type: 'create', name: name });
  }
  var DONE = S('mission-complete', 20, 'Mission complete',
    'You finished this module mission. Great work.', 'Mission complete.', { type: 'complete' });

  addMission(3, 'Choose and Connect the Right Cables',
    'PC-01, Switch and Router are placed straight on the desk. Choose the right cable for each link.',
    deskPreset([PC_L, SW_C, { role: 'router', id: 'router_pt', label: 'Router', x: 0.95, z: 2.5, rot: 0, on: 'desk2' }]),
    [WALK, PICK,
     connStep('connect-pc-switch', 'Connect PC-01 to the Switch', 'pc', 'switch', 'PC-01 to the Switch with Copper Straight-Through'),
     connStep('connect-switch-router', 'Connect the Switch to the Router', 'switch', 'router', 'the Switch to the Router with a fresh Copper Straight-Through head'),
     DESKTOP, PS,
     cmdStep('adapter-speed', 15, 'Check the link speed',
       'In PowerShell, type Get-NetAdapter and press Enter. The Status should be Up and LinkSpeed 1 Gbps — Cat5e or better gives gigabit up to 100 m.',
       'Type exactly: Get-NetAdapter', '^get-netadapter', '1 Gbps'),
     pingStep('ping-router', '192.168.1.1', 'the Router'),
     createStep('Cable Plan'), DONE],
    { pc: { ip: '192.168.1.10' }, switch: { ip: '192.168.1.2' }, router: { ip: '192.168.1.1', isGateway: true } }, {});

  addMission(4, 'Follow a Frame Through the OSI Layers',
    'PC-01, Switch and PC-02 are placed. First run the OSI simulator, then watch real frames with ARP and the MAC table.',
    deskPreset([PC_L, SW_C, PC_R]),
    [WALK,
     S('osi-run', 20, 'Run the OSI Model Simulator',
       'Press Esc, then click the OSI Simulator button in this panel (or press O). Send one message from Sender PC to Receiver PC and watch encapsulation, signals on the cable, Switch MAC reading, Router IP reading and decapsulation. Then come back to this tab.',
       'Complete one full simulator run, then return here.', { type: 'osi' }),
     PICK,
     connStep('connect-pc1-switch', 'Connect PC-01 to the Switch', 'pc', 'switch', 'PC-01 to the Switch'),
     connStep('connect-pc2-switch', 'Connect PC-02 to the Switch', 'pc2', 'switch', 'PC-02 to the Switch'),
     DESKTOP, PS,
     cmdStep('frame-show', 15, 'Read an Ethernet frame',
       'In PowerShell, type lab frame show and press Enter. Read Destination MAC, Source MAC, EtherType and FCS.',
       'Type exactly: lab frame show', '^lab frame show', 'Destination MAC'),
     pingStep('ping-pc2', '192.168.1.11', 'PC-02'),
     cmdStep('arp-table', 15, 'Check the ARP table',
       'Type arp -a and press Enter. Find 192.168.1.11 matched to the MAC address of PC-02.',
       'ARP maps IP addresses to MAC addresses.', '^arp\\s+-a', '192.168.1.11'),
     cmdStep('mac-table', 15, 'Check the Switch MAC table',
       'Type show mac address-table and press Enter. The Switch learned MAC addresses on its ports — that is Layer 2 forwarding.',
       'Type exactly: show mac address-table', '^show mac', 'DYNAMIC'),
     DONE],
    { pc: { ip: '192.168.1.10' }, pc2: { ip: '192.168.1.11', firewallOn: false }, switch: { ip: '192.168.1.1', isGateway: true } }, {});

  addMission(5, 'Fix the IP Address and Subnet',
    'PC-01 has the wrong subnet. Connect the lab, find the fault, and fix the IP plan.',
    deskPreset([PC_L, SW_C, PC_R]),
    [WALK, PICK,
     connStep('connect-pc1-switch', 'Connect PC-01 to the Switch', 'pc', 'switch', 'PC-01 to the Switch'),
     connStep('connect-pc2-switch', 'Connect PC-02 to the Switch', 'pc2', 'switch', 'PC-02 to the Switch'),
     DESKTOP, PS,
     cmdStep('ipconfig-wrong', 15, 'Run ipconfig and find the fault',
       'Type ipconfig and press Enter. PC-01 is 192.168.5.10 — the wrong subnet. PC-02 is 192.168.1.11/24, so they cannot talk directly.',
       'Network part must match: 192.168.1.x with mask 255.255.255.0.', '^ipconfig', '192.168.5.10'),
     S('fix-ip', 20, 'Set PC-01 to 192.168.1.10',
       'Open Settings, then Network & Internet, and set IPv4 Address to 192.168.1.10, Subnet Mask 255.255.255.0, Gateway 192.168.1.1, DNS 192.168.1.1. Save.',
       '192.168.1.10/24 gives network 192.168.1.0, broadcast 192.168.1.255, 254 usable hosts.',
       { type: 'ip', role: 'pc', ip: '192.168.1.10' }),
     pingStep('ping-pc2', '192.168.1.11', 'PC-02'),
     createStep('IP Plan'), DONE],
    { pc: { ip: '192.168.5.10', gateway: '192.168.5.1', dns: '192.168.5.1' },
      pc2: { ip: '192.168.1.11', firewallOn: false }, switch: { ip: '192.168.1.1', isGateway: true } }, {});

  addMission(6, 'Build a Two-VLAN Office',
    'Students and Teachers share one Switch but must not see each other. Build VLAN 10 and VLAN 20.',
    deskPreset([PC_L, SW_C, PC_R]),
    [WALK, PICK,
     connStep('connect-pc1-switch', 'Connect PC-01 (Students) to the Switch', 'pc', 'switch', 'PC-01 to the Switch'),
     connStep('connect-pc2-switch', 'Connect PC-02 (Teachers) to the Switch', 'pc2', 'switch', 'PC-02 to the Switch'),
     DESKTOP, PS,
     cmdStep('vlan-assign-1', 15, 'Put PC-01 in VLAN 10 (Students)',
       'In PowerShell, type lab vlan assign pc-01 10 and press Enter.',
       'Type exactly: lab vlan assign pc-01 10', '^lab vlan assign pc-01 10', 'VLAN 10'),
     cmdStep('vlan-assign-2', 15, 'Put PC-02 in VLAN 20 (Teachers)',
       'Type lab vlan assign pc-02 20 and press Enter.',
       'Type exactly: lab vlan assign pc-02 20', '^lab vlan assign pc-02 20', 'VLAN 20'),
     cmdStep('vlan-show', 15, 'Verify with show vlan',
       'Type show vlan and press Enter. Check both assignments.',
       'Type exactly: show vlan', '^show vlan', 'VLAN 20'),
     cmdStep('vlan-ping-blocked', 20, 'Prove the VLANs are separate',
       'Type ping 192.168.1.11 and press Enter. It must time out: different VLANs cannot talk without inter-VLAN routing. That timeout is success here.',
       'Timeout = correct separation.', '^ping\\s.*192\\.168\\.1\\.11', 'VLAN separation'),
     createStep('VLAN Plan'), DONE],
    { pc: { ip: '192.168.1.10' }, pc2: { ip: '192.168.1.11', firewallOn: false }, switch: { ip: '192.168.1.1', isGateway: true } },
    { vlan: {} });

  addMission(7, 'Route Between Two Networks',
    'Head office 192.168.1.0/24 and branch 192.168.2.0/24, joined by a Router. Add the route and prove it.',
    deskPreset([PC_L, SW_C,
      { role: 'router', id: 'router_pt', label: 'Router', x: 0.55, z: 2.5, rot: 0, on: 'desk2' },
      { role: 'switch2', id: 'switch_pt', label: 'Branch Switch', x: 1.15, z: 2.48, rot: 0, on: 'desk2' },
      { role: 'pc2', id: 'pc_pt', label: 'PC-02', x: 1.55, z: 2.55, rot: 0, on: 'desk2' }]),
    [WALK, PICK,
     connStep('connect-pc-switch', 'Connect PC-01 to the Switch', 'pc', 'switch', 'PC-01 to the head-office Switch'),
     connStep('connect-switch-router', 'Connect Switch to Router', 'switch', 'router', 'the head-office Switch to the Router'),
     connStep('connect-router-branch', 'Connect Router to Branch Switch', 'router', 'switch2', 'the Router to the Branch Switch'),
     connStep('connect-pc2-branch', 'Connect PC-02 to Branch Switch', 'pc2', 'switch2', 'PC-02 to the Branch Switch'),
     DESKTOP, PS,
     cmdStep('route-show', 15, 'Read the routing table',
       'Type lab show route and press Enter. There is a default route via 192.168.1.1, but no route to 192.168.2.0/24 yet.',
       'Type exactly: lab show route', '^lab show route', 'default route'),
     cmdStep('route-add', 20, 'Add the route to the branch',
       'Type lab route add 192.168.2.0/24 via 192.168.1.1 and press Enter.',
       'Longest-prefix match will choose this route for branch addresses.',
       '^lab route add 192\\.168\\.2\\.0/24 via 192\\.168\\.1\\.1', 'Route added'),
     pingStep('ping-branch', '192.168.2.11', 'PC-02 in the branch'),
     cmdStep('tracert-branch', 15, 'Trace the path',
       'Type tracert 192.168.2.11 and press Enter. Watch the hops through the Router.',
       'Type exactly: tracert 192.168.2.11', '^tracert\\s.*192\\.168\\.2\\.11', 'Trace complete'),
     DONE],
    { pc: { ip: '192.168.1.10' }, switch: { ip: '192.168.1.2' },
      router: { ip: '192.168.1.1', isGateway: true }, switch2: { ip: '192.168.2.2' },
      pc2: { ip: '192.168.2.11', gateway: '192.168.2.1', firewallOn: false } },
    { requireRoute: true, routes: [] });

  addMission(8, 'Set Up Office Wi-Fi',
    'PC-01, Switch, Access Point and Laptop are placed. Configure the AP with no channel overlap.',
    deskPreset([PC_L, SW_C,
      { role: 'ap', id: 'ap_pt', label: 'Access Point', x: 0.55, z: 2.5, rot: 0, on: 'desk2' },
      { role: 'laptop', id: 'laptop_pt', label: 'Laptop', x: 1.25, z: 2.55, rot: 0, on: 'desk2' }]),
    [WALK, PICK,
     connStep('connect-pc-switch', 'Connect PC-01 to the Switch', 'pc', 'switch', 'PC-01 to the Switch'),
     connStep('connect-ap-switch', 'Connect the Access Point to the Switch', 'ap', 'switch', 'the Access Point to the Switch (PoE carries power and data on one cable)'),
     DESKTOP, PS,
     cmdStep('wifi-set', 20, 'Configure SSID and channel',
       'In PowerShell, type lab wifi set ssid CyberWorld channel 36 and press Enter. Channel 36 is 5 GHz, away from crowded 2.4 GHz channels 1, 6 and 11.',
       'Type exactly: lab wifi set ssid CyberWorld channel 36', '^lab wifi set', 'CyberWorld'),
     cmdStep('wifi-verify', 15, 'Verify the wireless interface',
       'Type netsh wlan show interfaces and press Enter. Check SSID, band, channel and signal.',
       'Type exactly: netsh wlan show interfaces', '^netsh wlan show', 'CyberWorld'),
     pingStep('ping-ap', '192.168.1.2', 'the Access Point'),
     createStep('WiFi Plan'), DONE],
    { pc: { ip: '192.168.1.10' }, switch: { ip: '192.168.1.1', isGateway: true },
      ap: { ip: '192.168.1.2' }, laptop: { ip: '192.168.1.12', firewallOn: false } }, { wifi: {} });

  addMission(9, 'Bring the Website Back: DNS and DHCP',
    'The office PC lost its address and DNS is wrong. Fix DHCP first, then DNS, then prove the website name works.',
    deskPreset([PC_L, SW_C,
      { role: 'server', id: 'server_pt', label: 'Server', x: 0.95, z: 2.55, rot: 0, on: 'desk2' }]),
    [WALK, PICK,
     connStep('connect-pc-switch', 'Connect PC-01 to the Switch', 'pc', 'switch', 'PC-01 to the Switch'),
     connStep('connect-server-switch', 'Connect the Server to the Switch', 'server', 'switch', 'the Server (DHCP + DNS) to the Switch'),
     DESKTOP, PS,
     cmdStep('ipconfig-apipa', 15, 'Diagnose with ipconfig',
       'Type ipconfig and press Enter. PC-01 has an APIPA address 169.254.x.x — DHCP failed earlier.',
       'APIPA means no DHCP server answered.', '^ipconfig', '169.254'),
     cmdStep('dhcp-renew', 20, 'Renew the address with DHCP',
       'Type lab dhcp renew and press Enter. Watch DORA: Discover, Offer, Request, Acknowledge.',
       'Type exactly: lab dhcp renew', '^lab dhcp renew', 'DORA'),
     cmdStep('dns-fix', 20, 'Fix the DNS server',
       'Type lab dns set 192.168.1.1 and press Enter. The old DNS address was wrong.',
       'Type exactly: lab dns set 192.168.1.1', '^lab dns set 192\\.168\\.1\\.1', 'DNS server set'),
     cmdStep('nslookup-ok', 20, 'Prove the name resolves',
       'Type nslookup cyberworld.local and press Enter. You should get an IP address answer.',
       'DNS turns names into IP addresses.', '^nslookup\\s+cyberworld\\.local', 'Address:'),
     pingStep('ping-server', '192.168.1.5', 'the Server'),
     DONE],
    { pc: { ip: '169.254.10.20', mask: '255.255.0.0', gateway: '169.254.1.1', dns: '10.0.0.99' },
      switch: { ip: '192.168.1.1', isGateway: true }, server: { ip: '192.168.1.5', firewallOn: false } },
    { dnsBroken: true, dnsCorrect: '192.168.1.1', dhcpBroken: true,
      dhcpOffer: { ip: '192.168.1.10', mask: '255.255.255.0', gateway: '192.168.1.1', dns: '192.168.1.1' } });

  addMission(10, 'Monday-Morning Outage: Fix Five Faults',
    'Final Part A mission. Five faults, one office: cable, IP, gateway, DNS and firewall. Fix them in order and write the report.',
    deskPreset([PC_L, SW_C, PC_R]),
    [WALK, PICK,
     connStep('fault1-cable', 'Fault 1: connect PC-01 to the Switch', 'pc', 'switch', 'PC-01 to the Switch — the cable was missing'),
     connStep('fault1b-cable2', 'Connect PC-02 to the Switch', 'pc2', 'switch', 'PC-02 to the Switch'),
     DESKTOP, PS,
     cmdStep('diagnose', 15, 'Diagnose with ipconfig',
       'Type ipconfig and press Enter. Note the faults: wrong subnet, wrong gateway and wrong DNS.',
       'Identify first, theorise, then test — the 7-step method.', '^ipconfig', '192.168.9.10'),
     cmdStep('fault2-dhcp', 20, 'Faults 2-4: renew IP, gateway and DNS',
       'Type lab dhcp renew and press Enter. DHCP gives the correct IP, mask, gateway and DNS in one DORA exchange.',
       'Type exactly: lab dhcp renew', '^lab dhcp renew', 'DORA'),
     cmdStep('fault5-firewall', 20, 'Fault 5: check the firewall path',
       'PC-02 blocks ping with its firewall. For this lab it is set to allow replies after you verify: type netsh advfirewall show allprofiles and press Enter to read the profile state.',
       'Type exactly: netsh advfirewall show allprofiles', '^netsh advfirewall show', 'State'),
     pingStep('ping-pc2', '192.168.1.11', 'PC-02'),
     cmdStep('nslookup-ok', 15, 'Verify DNS works',
       'Type nslookup cyberworld.local and press Enter.',
       'Names must resolve after the fix.', '^nslookup\\s+cyberworld\\.local', 'Address:'),
     createStep('Outage Report'), DONE],
    { pc: { ip: '192.168.9.10', gateway: '192.168.9.1', dns: '10.0.0.99' },
      pc2: { ip: '192.168.1.11', firewallOn: false }, switch: { ip: '192.168.1.1', isGateway: true } },
    { dnsBroken: true, dnsCorrect: '192.168.1.1',
      dhcpOffer: { ip: '192.168.1.10', mask: '255.255.255.0', gateway: '192.168.1.1', dns: '192.168.1.1' } });


  var mission = MISSIONS.mission1;
  function steps() { return mission.steps; }
  function totalXp() { return mission.totalXp; }
  function missionDef(id) { return MISSIONS[id] || MISSIONS.mission1; }

  /* ------------------------------------------------------------------ */
  /* Pure state machine (no DOM — unit-testable in Node)                 */
  /* ------------------------------------------------------------------ */

  function createState(missionId) {
    var def = missionDef(missionId || mission.id);
    return {
      missionId: def.id,
      step: 0,               // index into steps; steps.length when finished
      stepId: def.steps[0].id,
      xp: 0,
      totalXp: def.totalXp,
      done: [],              // step ids completed for XP
      skipped: [],           // step ids skipped (no XP)
      completed: false,
      everCompleted: false,  // once complete, always shown Completed (Retry keeps it)
      bestXp: 0,
      presetReady: false,
      preparing: true,
      error: '',
      hint: def.steps[0].hint,
      startedAt: null,
      completedAt: null,
      missionKey: '',        // generated only when the final key step activates
      keyInjected: false,
      keyAttempts: 0,
      keyError: '',
      /* Counts of CyberOS activity that existed before this run, so a
         restart must be earned again instead of auto-completing from
         commands and apps left over from the previous run. */
      baseline: { openedApps: 0, explorerCreated: 0, commandsRun: 0, settingsViewed: 0, osiRuns: 0 }
    };
  }

  function syncStepId(state) {
    var list = missionDef(state.missionId).steps;
    state.stepId = state.step < list.length ? list[state.step].id : 'finished';
    return state;
  }

  /* Complete (or skip) the current step. Returns the finished step or null. */
  function completeCurrent(state, skipped) {
    var list = missionDef(state.missionId).steps;
    if (state.completed || state.step >= list.length) return null;
    var step = list[state.step];
    if (skipped && step.id === 'find-mission-key') return null; /* key gate cannot be skipped */
    if (skipped) {
      if (state.skipped.indexOf(step.id) < 0) state.skipped.push(step.id);
    } else {
      if (state.done.indexOf(step.id) < 0) {
        state.done.push(step.id);
        state.xp = Math.min(missionDef(state.missionId).totalXp, state.xp + step.xp);
      }
    }
    state.step += 1;
    if (state.step >= list.length) {
      state.completed = true;
      state.everCompleted = true;
      state.bestXp = Math.max(state.bestXp || 0, state.xp);
      state.completedAt = Date.now();
    }
    syncStepId(state);
    return step;
  }

  function resetState(state, baseline) {
    var fresh = createState(state.missionId);
    fresh.everCompleted = !!state.everCompleted || !!state.completed;
    fresh.bestXp = Math.max(state.bestXp || 0, state.xp || 0);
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
    return !!(obj.userData && presetObj.userData && obj.userData.missionPreset &&
      obj.userData.missionPreset === presetObj.userData.missionPreset &&
      obj.userData.missionRole === presetObj.userData.missionRole);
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
    'connect-pc1-switch': function (ctx) {
      return !!connectionBetween(ctx, ctx.pcObj, ctx.switchObj);
    },
    'connect-pc2-switch': function (ctx) {
      return !!connectionBetween(ctx, ctx.pc2Obj, ctx.switchObj);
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
    'create-shared-lab': function (ctx) {
      var base = (ctx.baseline && ctx.baseline.explorerCreated) || 0;
      var list = Array.isArray(ctx.explorerCreated) ? ctx.explorerCreated : [];
      var fresh = afterBaseline(list, base);
      return fresh.some(function (e) {
        return norm(e && e.name) === 'shared lab';
      }) || fresh.length > 0 && list.length > (base <= list.length ? base : 0) &&
        fresh.some(function (e) { return e && e.type === 'folder'; });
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
    'ping-pc2': function (ctx) {
      return commandSeen(ctx, null, function (line) {
        return /^ping(\s|$)/.test(line) && line.indexOf(PC2_IP) >= 0;
      }, function (output) {
        return output.indexOf('Reply from ' + PC2_IP) >= 0 &&
          /bytes[=<]/i.test(output) &&
          !/unreachable|timed out/i.test(output);
      });
    },
    'arp-pc2': function (ctx) {
      return commandSeen(ctx, CMD_SHELLS, function (line) {
        return /^arp(\s|$)/.test(line) && line.indexOf('-a') >= 0;
      }, function (output) {
        return output.indexOf(PC2_IP) >= 0 &&
          /([0-9a-f]{2}[-:]){5}[0-9a-f]{2}/i.test(output);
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
    'mission-complete': function () { return true; },
    'find-mission-key': function () { return false; }
  };


  function genericDetect(step, ctx) {
    var d = step.detect; if (!d) return false;
    var roles = ctx.roles || {};
    switch (d.type) {
      case 'walk': return DETECTORS['walk-to-desk'](ctx);
      case 'pick':
        if (ctx.connectMode && ctx.selectedWireId === d.wire) return true;
        return !!ctx.firstPickObj || (ctx.connections || []).length > 0;
      case 'connect': return !!connectionBetween(ctx, roles[d.a], roles[d.b]);
      case 'desktop': return DETECTORS['open-desktop'](ctx);
      case 'app': return appSeen(ctx, d.names);
      case 'cmd': {
        var re = new RegExp(d.re, 'i');
        return commandSeen(ctx, null, function (l) { return re.test(l); },
          d.out ? function (o) { return o.indexOf(d.out) >= 0; } : null);
      }
      case 'create': {
        var base = (ctx.baseline && ctx.baseline.explorerCreated) || 0;
        var fresh = afterBaseline(ctx.explorerCreated, base);
        return fresh.some(function (e) { return norm(e && e.name) === norm(d.name); });
      }
      case 'settings': return DETECTORS['settings-network'](ctx);
      case 'ip': return !!(ctx.roleIps && ctx.roleIps[d.role] === d.ip);
      case 'osi': {
        var base2 = (ctx.baseline && ctx.baseline.osiRuns) || 0;
        return (ctx.osiRuns || 0) > base2;
      }
      case 'key': return false; /* only entering the correct key completes it */
      case 'complete': return true;
      default: return false;
    }
  }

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
      case 'connect-pc1-switch':
        if (isPresetObj(ctx.firstPickObj, ctx.switchObj) &&
            !connectionBetween(ctx, ctx.pcObj, ctx.switchObj)) {
          return 'That head is in the Switch — that still works. Connect the other head to PC-01.';
        }
        return '';
      case 'connect-pc2-switch':
        if (!connectionBetween(ctx, ctx.pcObj, ctx.switchObj)) {
          return 'PC-01 is not connected to the Switch yet. Connect that cable first, then PC-02.';
        }
        return '';
      case 'open-explorer':
      case 'create-in-explorer':
      case 'create-shared-lab':
      case 'open-powershell':
      case 'run-ipconfig':
      case 'ping-switch':
      case 'ping-pc2':
      case 'arp-pc2':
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
    if (stepId === 'ping-pc2' &&
        commandSeen(ctx, null, function (l) {
          return /^ping(\s|$)/.test(l) && l.indexOf(PC2_IP) >= 0;
        })) {
      return 'No reply yet. Check both cables: PC-01 to Switch and PC-02 to Switch, then ping again.';
    }
    if (stepId === 'arp-pc2' &&
        commandSeen(ctx, PS_SHELLS, function (l) { return /^arp(\s|$)/.test(l); })) {
      return 'Open Command Prompt (not PowerShell) and run arp -a there.';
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
  var presetObjects = { list: [] };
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
  var autoOpenTimer = null;
  var autoOpenLeft = 0;
  var missionLocked = false;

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

  /* Sequential unlock: Mission 2 opens only after Mission 1 is complete.
     Pure helper so the rule is unit-testable without a browser. */
  function missionUnlocked(num, storage) {
    if (num <= 1) return true;
    try {
      var prev = MISSIONS['mission' + (num - 1)];
      if (!prev || !storage || !storage.getItem) return false;
      var saved = null; try { saved = JSON.parse(storage.getItem(prev.storageKey) || 'null'); } catch (e) { saved = null; }
      return !!saved && (!!saved.completed ||
        (typeof saved.step === 'number' && saved.step >= prev.steps.length));
    } catch (e) { return false; }
  }

  /* ---- persistence ---- */

  function save() {
    try {
      if (!root.localStorage) return;
      root.localStorage.setItem(mission.storageKey, JSON.stringify({
        step: state.step,
        xp: state.xp,
        done: state.done,
        skipped: state.skipped,
        completed: state.completed,
        everCompleted: !!state.everCompleted || !!state.completed,
        bestXp: Math.max(state.bestXp || 0, state.xp || 0),
        missionKey: state.missionKey || '',
        keyInjected: !!state.keyInjected,
        keyAttempts: state.keyAttempts || 0,
        ts: Date.now()
      }));
    } catch (e) { /* storage unavailable: mission still works */ }
  }

  function loadSaved() {
    try {
      if (!root.localStorage) return;
      var raw = root.localStorage.getItem(mission.storageKey);
      if (!raw) return;
      var saved = null; try { saved = JSON.parse(raw); } catch (e) { saved = null; } if (!saved) return;
      var known = {};
      steps().forEach(function (s) { known[s.id] = true; });
      state.done = (Array.isArray(saved.done) ? saved.done : []).filter(function (id) { return known[id]; });
      state.skipped = (Array.isArray(saved.skipped) ? saved.skipped : []).filter(function (id) { return known[id]; });
      state.xp = typeof saved.xp === 'number' ? Math.max(0, Math.min(totalXp(), saved.xp)) : 0;
      state.step = typeof saved.step === 'number'
        ? Math.max(0, Math.min(steps().length, Math.floor(saved.step))) : 0;
      state.everCompleted = !!saved.everCompleted || !!saved.completed ||
        state.step >= steps().length;
      state.bestXp = Math.max(typeof saved.bestXp === 'number' ? saved.bestXp : 0, state.xp);
      state.missionKey = typeof saved.missionKey === 'string' ? saved.missionKey : '';
      state.keyInjected = !!saved.keyInjected;
      state.keyAttempts = typeof saved.keyAttempts === 'number' ? saved.keyAttempts : 0;
      state.completed = !!saved.completed || state.step >= steps().length;
      if (state.completed) {
        state.step = steps().length;
        steps().forEach(function (s) {
          if (state.done.indexOf(s.id) < 0 && state.skipped.indexOf(s.id) < 0) state.done.push(s.id);
        });
      }
      syncStepId(state);
    } catch (e) { /* corrupted save: start fresh */ }
  }

  /* ---- live context for the detectors ---- */

  function osiRuns() {
    try {
      var n = parseInt(root.localStorage && root.localStorage.getItem('cyberworld_osi_runs'), 10);
      return isNaN(n) ? 0 : n;
    } catch (e) { return 0; }
  }
  function captureBaseline() {
    var s = osState();
    return {
      openedApps: Array.isArray(s.openedApps) ? s.openedApps.length : 0,
      explorerCreated: Array.isArray(s.explorerCreated) ? s.explorerCreated.length : 0,
      commandsRun: Array.isArray(s.commandsRun) ? s.commandsRun.length : 0,
      settingsViewed: Array.isArray(s.settingsViewed) ? s.settingsViewed.length : 0,
      osiRuns: osiRuns()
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
        ? { x: mission.num >= 2 ? 0 : desk.position.x, z: desk.position.z }
        : { x: mission.marker.x, z: mission.preset[0].z },
      connectMode: !!api.connectMode,
      selectedWireId: typeof selectedWire === 'string'
        ? selectedWire
        : (selectedWire && (selectedWire.id || selectedWire.wireId)) || '',
      firstPickObj: firstPick ? (firstPick.obj || firstPick.aObj || firstPick.device || null) : null,
      connections: Array.isArray(api.connections) ? api.connections : [],
      pcObj: presetObjects.pc,
      pc2Obj: presetObjects.pc2 || null,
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
      roles: presetObjects,
      roleIps: roleIps(),
      osiRuns: osiRuns(),
      baseline: state.baseline
    };
  }

  function roleIps() {
    var out = {}; var os = cyberOS();
    if (!os || typeof os.identityFor !== 'function') return out;
    Object.keys(presetObjects).forEach(function (role) {
      if (role === 'list') return;
      try {
        var obj = presetObjects[role];
        var id = obj && os.identityFor(obj);
        var st = obj && typeof os.getSettings === 'function' ? os.getSettings(obj) : null;
        out[role] = (st && st.ip) || (id && id.ip) || '';
      } catch (e) { out[role] = ''; }
    });
    return out;
  }

  /* ---- preset placement ---- */

  function findExistingPreset(entry) {
    var api = cw();
    var placed = (api && Array.isArray(api.placedDevices)) ? api.placedDevices : [];
    var i, obj;
    for (i = 0; i < placed.length; i++) {
      obj = placed[i];
      if (obj && obj.userData && obj.userData.missionPreset === mission.id &&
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
    if (obj.position && typeof entry.x === 'number') {
      obj.position.x = entry.x;
      obj.position.z = entry.z;
    }
    if (obj.rotation && typeof entry.rot === 'number') obj.rotation.y = entry.rot;
    obj.userData.missionPreset = mission.id;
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
    var entries = mission.preset;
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
      var missing = mission.preset.filter(function (e) { return !presetObjects[e.role]; });
      if (missing.length) {
        throw new Error('Mission preset is incomplete: ' +
          missing.map(function (e) { return e.label; }).join(', '));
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
      markerMesh.position.set(mission.marker.x, 0.03, mission.marker.z);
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
    '.m1-keybox{margin-top:11px;background:#f0fdf4;border:1px solid #86efac;border-radius:12px;padding:11px 12px}',
    '.m1-keybox label{display:block;font-size:12.5px;font-weight:800;color:#166534;margin-bottom:7px}',
    '.m1-keyrow{display:flex;gap:8px}.m1-keyrow input{flex:1;min-width:0;min-height:42px;border:1px solid #bbf7d0;border-radius:10px;padding:9px 11px;font:inherit;font-size:13px;font-weight:700}',
    '.m1-key-error{font-size:12.5px;font-weight:800;color:#9f1239;line-height:1.5;margin-top:8px}',
    '.m1-key-error:empty{display:none}',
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
    panel.setAttribute('aria-label', mission.title + ' checklist');

    var head = el('div', 'm1-head');
    var headText = el('div');
    headText.style.flex = '1';
    var title = el('div', 'm1-title', mission.title);
    var subtitle = el('div', 'm1-subtitle', mission.subtitle);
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
    var stepLabel = el('span', '', 'Step 1 of ' + steps().length);
    xpRow.appendChild(xpLabel);
    xpRow.appendChild(xpBar);
    xpRow.appendChild(stepLabel);
    panel.appendChild(xpRow);

    var current = el('div', 'm1-current');
    var currentTitle = el('div', 'm1-current-title', 'Preparing your lab');
    var instruction = el('div', 'm1-instruction', mission.preparing);
    var hint = el('div', 'm1-hint', '');
    hint.setAttribute('aria-live', 'polite');
    current.appendChild(currentTitle);
    current.appendChild(instruction);
    current.appendChild(hint);
    panel.appendChild(current);

    var status = el('div', 'm1-status', '');
    status.setAttribute('aria-live', 'polite');
    panel.appendChild(status);

    var keyBox = el('div', 'm1-keybox');
    keyBox.style.display = 'none';
    var keyLabel = el('label', '', 'Mission Key — type the key from mission-key.txt');
    keyLabel.setAttribute('for', 'cw-mission-key-input');
    var keyRow = el('div', 'm1-keyrow');
    var keyInput = el('input');
    keyInput.id = 'cw-mission-key-input';
    keyInput.type = 'text';
    keyInput.placeholder = 'CW{...}';
    keyInput.setAttribute('autocomplete', 'off');
    keyInput.setAttribute('aria-label', 'Mission Key');
    ['keydown', 'keyup', 'keypress'].forEach(function (type) {
      keyInput.addEventListener(type, function (e) { e.stopPropagation(); });
    });
    var keyBtn = el('button', 'm1-btn m1-btn-primary', 'Submit Key');
    keyBtn.type = 'button';
    var doSubmitKey = function () { submitMissionKey(keyInput.value); };
    keyBtn.addEventListener('click', doSubmitKey);
    keyInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); doSubmitKey(); }
    });
    keyRow.appendChild(keyInput);
    keyRow.appendChild(keyBtn);
    var keyError = el('div', 'm1-key-error', '');
    keyError.setAttribute('aria-live', 'polite');
    keyBox.appendChild(keyLabel);
    keyBox.appendChild(keyRow);
    keyBox.appendChild(keyError);
    panel.appendChild(keyBox);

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
    var osiBtn = el('button', 'm1-btn', 'OSI Simulator');
    osiBtn.type = 'button';
    osiBtn.style.display = mission.num === 4 ? '' : 'none';
    osiBtn.addEventListener('click', function () {
      try { root.open('osi-simulator.html?v=20261228b', '_blank'); } catch (e) { /* ignore */ }
    });
    actions.appendChild(osiBtn);
    actions.appendChild(skipBtn);
    actions.appendChild(restartBtn);
    actions.appendChild(retryBtn);
    panel.appendChild(actions);

    document.body.appendChild(panel);

    var celebration = el('div');
    celebration.id = 'cw-mission1-celebration';
    celebration.setAttribute('role', 'dialog');
    celebration.setAttribute('aria-label', 'Mission ' + mission.num + ' complete');
    var card = el('div', 'm1-card');
    card.appendChild(el('div', 'm1-badge', '✓'));
    var celebHeading = el('h2', '', 'Mission ' + mission.num + ' complete');
    card.appendChild(celebHeading);
    var celebText = el('p', '', '');
    card.appendChild(celebText);
    var summary = el('div', 'm1-summary', '');
    card.appendChild(summary);
    var celebNextText = el('p', '', '');
    card.appendChild(celebNextText);
    var celebCountdown = el('p', '', '');
    celebCountdown.setAttribute('aria-live', 'polite');
    card.appendChild(celebCountdown);
    var celebActions = el('div', 'm1-actions');
    var exploreBtn = el('button', 'm1-btn m1-btn-primary', 'Explore freely');
    exploreBtn.type = 'button';
    exploreBtn.addEventListener('click', function () { exploreFreely(); });
    var celebRestartBtn = el('button', 'm1-btn', 'Restart mission');
    celebRestartBtn.type = 'button';
    celebRestartBtn.addEventListener('click', function () { restart(); });
    var nextBtn = el('a', 'm1-btn m1-btn-primary', mission.nextLabel);
    nextBtn.href = mission.nextHref;
    nextBtn.style.textDecoration = 'none';
    nextBtn.style.display = 'inline-flex';
    nextBtn.style.alignItems = 'center';
    var stayBtn = el('button', 'm1-btn', 'Stay Here');
    stayBtn.type = 'button';
    stayBtn.addEventListener('click', function () { cancelAutoOpen('Auto-open cancelled. The next mission stays unlocked in Part A.'); });
    celebActions.appendChild(nextBtn);
    celebActions.appendChild(stayBtn);
    celebActions.appendChild(exploreBtn);
    celebActions.appendChild(celebRestartBtn);
    card.appendChild(celebActions);
    celebration.appendChild(card);
    document.body.appendChild(celebration);

    ui = {
      panel: panel, xpLabel: xpLabel, xpFill: xpFill, stepLabel: stepLabel,
      currentTitle: currentTitle, instruction: instruction, hint: hint,
      status: status, checklist: checklist, skipBtn: skipBtn,
      keyBox: keyBox, keyInput: keyInput, keyError: keyError,
      restartBtn: restartBtn, retryBtn: retryBtn,
      celebration: celebration, celebText: celebText, summary: summary,
      celebHeading: celebHeading, celebNextText: celebNextText, nextBtn: nextBtn,
      celebCountdown: celebCountdown, stayBtn: stayBtn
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
    ui.xpLabel.textContent = state.xp + ' / ' + totalXp() + ' XP';
    ui.xpFill.style.width = Math.round((state.xp / totalXp()) * 100) + '%';
    ui.stepLabel.textContent = state.completed
      ? 'Complete'
      : 'Step ' + Math.min(state.step + 1, steps().length) + ' of ' + steps().length;

    if (state.error) {
      ui.currentTitle.textContent = 'Your lab could not be prepared';
      ui.instruction.textContent = state.error + ' Check your connection, then retry.';
      ui.hint.textContent = '';
    } else if (!state.presetReady) {
      ui.currentTitle.textContent = 'Preparing your lab';
      ui.instruction.textContent = mission.preparing + ' Everything is being placed for you.';
      ui.hint.textContent = 'One moment — no need to place anything yourself.';
    } else if (state.completed) {
      ui.currentTitle.textContent = 'Mission ' + mission.num + ' complete — ' + state.xp + ' XP earned';
      ui.instruction.textContent = (mission.num >= 10
        ? 'Part A complete. You fixed the Monday-morning outage. Your Part A certificate is ready and Part B is unlocked. '
        : 'Mission ' + (mission.num + 1) + ' is unlocked. ') +
        'Explore freely, or restart the mission to practise again. Picking and placing devices is Open World free design.';
      ui.hint.textContent = '';
    } else {
      var step = steps()[state.step];
      ui.currentTitle.textContent = 'Step ' + (state.step + 1) + ': ' + step.title;
      ui.instruction.textContent = step.instruction;
      ui.hint.textContent = state.hint || step.hint;
    }

    if (ui.keyBox) {
      var showKey = state.presetReady && onKeyStep();
      ui.keyBox.style.display = showKey ? '' : 'none';
      if (ui.keyError) ui.keyError.textContent = state.keyError || '';
    }
    ui.retryBtn.style.display = state.error ? '' : 'none';
    ui.skipBtn.disabled = !state.presetReady || state.completed || state.step >= steps().length - 1;

    while (ui.checklist.firstChild) ui.checklist.removeChild(ui.checklist.firstChild);
    steps().forEach(function (step, index) {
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

  function cancelAutoOpen(message) {
    if (autoOpenTimer) { clearInterval(autoOpenTimer); autoOpenTimer = null; }
    autoOpenLeft = 0;
    if (ui && ui.celebCountdown) ui.celebCountdown.textContent = message || '';
  }

  /* Completing Mission 1 unlocks Mission 2 and opens it automatically
     after a short countdown, unless the student chooses Stay Here. */
  function startAutoOpen() {
    cancelAutoOpen('');
    if (mission.num >= 10 || testMode) return;
    autoOpenLeft = 5;
    var tick = function () {
      if (!ui || !ui.celebCountdown) return;
      ui.celebCountdown.textContent = 'Mission ' + (mission.num + 1) + ' unlocked — opening in ' +
        autoOpenLeft + 's. Choose Stay Here to remain in this mission.';
    };
    tick();
    autoOpenTimer = setInterval(function () {
      autoOpenLeft -= 1;
      if (autoOpenLeft <= 0) {
        cancelAutoOpen('Opening Mission ' + (mission.num + 1) + '...');
        try { root.location.href = mission.nextHref; } catch (e) { /* link stays */ }
        return;
      }
      tick();
    }, 1000);
    if (autoOpenTimer && typeof autoOpenTimer.unref === 'function') autoOpenTimer.unref();
  }

  function showCelebration() {
    if (!ui) return;
    var doneCount = state.done.length;
    var skippedCount = state.skipped.length;
    ui.celebHeading.textContent = 'Mission ' + mission.num + ' complete';
    ui.nextBtn.textContent = mission.nextLabel;
    ui.nextBtn.href = mission.nextHref;
    if (mission.num >= 10) {
      ui.celebHeading.textContent = 'Part A Complete — Certificate Earned';
      ui.celebText.textContent = 'You earned ' + state.xp + ' of ' + totalXp() + ' XP in the final mission. ' +
        'Certificate: Cyber World Part A — Computer Networks. You can identify and connect devices, cable a lab, ' +
        'read frames, subnet, build VLANs, route between networks, set up Wi-Fi, fix DNS/DHCP and troubleshoot methodically.';
      ui.celebNextText.textContent = 'Part B — Network Security is now unlocked. ' +
        'Ready for Network+ / CCNA study and Cyber World security domains.';
    } else if (mission.num === 2) {
      ui.celebText.textContent = 'You earned ' + state.xp + ' of ' + totalXp() + ' XP. ' +
        'PC-01 (' + PC_IP + ') and PC-02 (' + PC2_IP + ') are connected through the Switch and answered your ping.';
      ui.celebNextText.textContent = 'Mission 3 unlocked. Next: choose and connect the right cables (Module A3).';
    } else if (mission.num === 1) {
      ui.celebText.textContent = 'You earned ' + state.xp + ' of ' + totalXp() + ' XP. ' +
        'Your PC (' + PC_IP + ') is connected to the Switch (' + SWITCH_IP + ') and answered your ping.';
      ui.celebNextText.textContent = 'Mission 2 unlocked. Next, Mission 2 connects two PCs through the Switch.';
    } else {
      ui.celebText.textContent = 'You earned ' + state.xp + ' of ' + totalXp() + ' XP. ' + mission.subtitle;
      ui.celebNextText.textContent = 'Mission ' + (mission.num + 1) + ' unlocked. It opens automatically, or start it from Part A.';
    }
    var lines = mission.num === 2 ? [
      'Steps completed: ' + doneCount + ' of ' + steps().length +
        (skippedCount ? ' (' + skippedCount + ' skipped)' : ''),
      'Cables: Copper Straight-Through, PC-01 to Switch and PC-02 to Switch',
      'Desktop skills: PowerShell, Command Prompt, File Explorer, Settings',
      'Network checks: ipconfig, ping ' + PC2_IP + ', arp -a'
    ] : [
      'Steps completed: ' + doneCount + ' of ' + steps().length +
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
    if (ui.stayBtn) ui.stayBtn.style.display = mission.num < 10 ? '' : 'none';
    startAutoOpen();
  }

  function hideCelebration() {
    cancelAutoOpen('');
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
    try { document.title = 'Part A · Mission ' + mission.num + ' | Cyber World'; } catch (e) { /* ignore */ }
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
    if (heading) heading.textContent = 'Part A · Mission ' + mission.num;
    if (text) text.textContent = mission.subtitle + ' Follow the mission checklist on the right.';
  }

  /* ---- mission flow ---- */

  function currentStep() { return steps()[state.step] || null; }
  function onKeyStep() {
    var s = currentStep();
    return !state.completed && !!s && s.id === 'find-mission-key';
  }
  /* Final step active -> generate (once) + inject the hidden key file.
     Any earlier step -> purge, so the file cannot be found early. */
  function syncMissionKey() {
    var os = cyberOS();
    var pc = presetObjects.pc;
    if (!os || !pc || !state.presetReady) return false;
    if (onKeyStep()) {
      if (!state.missionKey) {
        state.missionKey = generateMissionKey(mission.num);
        state.keyInjected = false;
      }
      if (!state.keyInjected || !keyFilePresent(os, pc, mission.num)) {
        state.keyInjected = injectMissionKey(os, pc, mission.num, state.missionKey);
        if (state.keyInjected) {
          save();
          toast('Extra work unlocked: a hidden mission-key.txt file just appeared on PC-01. Find it and enter the key.');
        }
      }
      return state.keyInjected;
    }
    if (!state.completed) {
      purgeMissionKeys(os, pc);
      if (state.keyInjected) { state.keyInjected = false; save(); }
    }
    return false;
  }
  function submitMissionKey(input) {
    var check = validateMissionKey(state, input);
    if (!check.ok) {
      state.keyAttempts = (state.keyAttempts || 0) + 1;
      state.keyError = check.error;
      save();
      render();
      return check;
    }
    state.keyError = '';
    finishStep(false, false);
    return { ok: true };
  }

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
    syncMissionKey();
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
    syncMissionKey();

    var completedNow = [];
    var guard = 0;
    while (!state.completed && state.step < steps().length && guard < steps().length) {
      guard += 1;
      var step = steps()[state.step];
      var okStep = step.detect ? genericDetect(step, ctx)
        : (DETECTORS[step.id] && DETECTORS[step.id](ctx));
      if (!okStep) break;
      completedNow.push(finishStep(false, true));
    }
    if (completedNow.length) {
      var last = completedNow[completedNow.length - 1];
      if (last && !state.completed) {
        toast('Step done: ' + last.title + ' (+' + last.xp + ' XP)');
      } else if (state.completed) {
        toast('Mission ' + mission.num + ' complete. You earned ' + state.xp + ' XP.');
      }
      render();
      return;
    }

    var current = steps()[state.step];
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
    if (onKeyStep()) {
      state.keyError = 'The Mission Key cannot be skipped. Find mission-key.txt on PC-01 and enter the key.';
      render();
      return false;
    }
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
        if (presetObjects.list.indexOf(a) >= 0 || presetObjects.list.indexOf(b) >= 0) {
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

    purgeMissionKeys(cyberOS(), presetObjects.pc);
    prepareIdentities();
    resetState(state, captureBaseline());
    purgeMissionKeys(cyberOS(), presetObjects.pc);
    state.hint = steps()[0].hint;
    save();
    addMarker();
    render();
    toast('Mission restarted. Your lab is still ready — walk to the desk to begin.');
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
    if (h) h.textContent = 'Part A · Mission ' + mission.num;
    if (t) t.textContent = message || mission.preparing;
    if (err) err.textContent = mode === 'error' ? (message || 'The mission lab could not be prepared.') : '';
    var retry = document.getElementById('loadRetry');
    if (retry && !retry.__cwMissionRetry) {
      retry.__cwMissionRetry = true;
      retry.addEventListener('click', function () { startPreset(); });
    }
  }

  function presetVerified() {
    var api = cw();
    if (!api || !Array.isArray(api.placedDevices)) return false;
    return mission.preset.every(function (entry) {
      var obj = presetObjects[entry.role];
      return !!obj && api.placedDevices.indexOf(obj) >= 0;
    });
  }

  /* Give the preset PCs their mission addresses. PC-02 allows ping replies
     for this lab, so ping never fails mysteriously behind a firewall. */
  function prepareIdentities() {
    var os = cyberOS();
    if (!os || typeof os.identityFor !== 'function') return;
    try {
      if (mission.labState && typeof os.setLabState === 'function') {
        var labPatch = { __replace: true };
        Object.keys(mission.labState).forEach(function (k) { labPatch[k] = mission.labState[k]; });
        os.setLabState(labPatch);
      }
      var conf = mission.identities || {};
      var roleNames = { pc: 'PC-01', pc2: 'PC-02', switch: 'SWITCH-01',
        switch2: 'SWITCH-02', router: 'ROUTER-01', ap: 'AP-01',
        laptop: 'LAPTOP-01', server: 'SERVER-01' };
      Object.keys(presetObjects).forEach(function (role) {
        if (role === 'list' || role === 'desk' || role === 'desk2') return;
        var obj = presetObjects[role];
        if (!obj) return;
        var patch = conf[role];
        if (!patch) {
          if (role === 'pc') patch = { ip: PC_IP };
          else if (role === 'pc2') patch = { ip: PC2_IP, firewallOn: false };
          else if (role === 'switch') patch = { ip: SWITCH_IP, isGateway: true };
          else return;
        }
        var full = { name: roleNames[role] || undefined,
          mask: '255.255.255.0', gateway: '192.168.1.1', dns: '192.168.1.1' };
        Object.keys(patch).forEach(function (k) { full[k] = patch[k]; });
        if (typeof os.pinIdentity === 'function') {
          os.pinIdentity(obj, full);
        } else {
          var id = os.identityFor(obj);
          if (id) {
            if (full.name) { id.name = full.name; id.hostname = full.name; }
            if (full.ip) id.ip = full.ip;
            id.mask = full.mask; id.gateway = full.gateway; id.dns = full.dns;
            if (full.firewallOn !== undefined) id.firewallOn = !!full.firewallOn;
            id.isGateway = full.isGateway !== undefined ? !!full.isGateway : id.ip === '192.168.1.1';
            id.released = false;
          }
          if (typeof os.updateSettings === 'function') os.updateSettings(obj, full);
        }
      });
    } catch (e) { /* identities still assigned by CyberOS defaults */ }
  }

  function startPreset(attempt) {
    attempt = attempt || 1;
    state.error = '';
    state.preparing = true;
    render();
    setLoadingOverlay('show', mission.preparing);
    toast('Preparing your Part A mission lab...');
    return placePreset().then(function () {
      if (!presetVerified()) throw new Error('Mission preset was not verified in the lab');
      prepareIdentities();
      root.__cwMissionReady = true;
      setLoadingOverlay('hide');
      var api0 = cw();
      if (api0 && api0.player && api0.player.pos && state.step === 0) {
        api0.player.pos.set(mission.spawn.x, 0, mission.spawn.z);
        api0.player.yaw = 0;
        api0.player.pitch = mission.spawn.pitch;
      }
      state.presetReady = true;
      state.preparing = false;
      if (!onKeyStep()) {
        purgeMissionKeys(cyberOS(), presetObjects.pc);
        state.keyInjected = false;
        if (!state.completed) state.missionKey = '';
      }
      syncMissionKey();
      if (!state.startedAt) state.startedAt = Date.now();
      state.baseline = captureBaseline();
      addMarker();
      render();
      if (state.completed) {
        toast('Mission ' + mission.num + ' already complete. Restart it any time to practise again.');
      } else if (state.step > 0) {
        toast('Mission ' + mission.num + ' ready. Continuing at step ' + (state.step + 1) + ': ' + steps()[state.step].title);
      } else {
        toast('Mission ' + mission.num + ' ready. Your lab is placed. Walk to the desk to begin.');
      }
      if (testMode) {
        root.__missionTestResult = {
          presetPlaced: presetObjects.list.map(function (obj) {
            return obj.userData && obj.userData.device && obj.userData.device.id;
          }),
          steps: steps().length,
          state: state
        };
      }
      pollOnce();
      return presetObjects;
    }).catch(function (err) {
      if (attempt < 2) return startPreset(attempt + 1); /* one automatic retry */
      state.preparing = false;
      state.error = 'Mission ' + mission.num + ' could not place your lab' +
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
    var wanted = search.get('mission') || search.get('missiontest');
    testMode = /^([1-9]|10)$/.test(search.get('missiontest') || '');
    active = /^([1-9]|10)$/.test(wanted || '');
    if (!active || typeof document === 'undefined') return;
    mission = missionDef('mission' + wanted);
    var freshState = createState(mission.id);
    Object.keys(freshState).forEach(function (k) { state[k] = freshState[k]; });
    presetObjects = { list: [] };

    loadSaved();
    if (state.completed) celebratedThisLoad = true; /* no surprise overlay on reload */
    missionLocked = !testMode && !missionUnlocked(mission.num, root.localStorage);
    buildUI();
    if (missionLocked) {
      state.error = 'Mission ' + mission.num + ' is locked. Complete Mission ' +
        (mission.num - 1) + ' in Part A, Module A1 to unlock it — it will then open automatically.';
      state.preparing = false;
      updateTitleCard();
      render();
      setLoadingOverlay('error', state.error);
      var retryLocked = document.getElementById && document.getElementById('loadRetry');
      if (retryLocked) {
        retryLocked.textContent = 'Start Mission ' + (mission.num - 1);
        retryLocked.onclick = function () {
          root.location.href = 'open-world.html?mission=' + (mission.num - 1) + '&v=20261228b';
        };
      }
      return;
    }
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

    if (mission.num === 4 && document.addEventListener) {
      document.addEventListener('keydown', function (e) {
        if ((e.key === 'o' || e.key === 'O') && !osState().open) {
          try { root.open('osi-simulator.html?v=20261228b', '_blank'); } catch (err) { /* ignore */ }
        }
      });
    }
    pollTimer = setInterval(pollOnce, 300);
    if (pollTimer && typeof pollTimer.unref === 'function') pollTimer.unref();
  }

  var api = {
    __initialized: true,
    state: state,
    get steps() { return steps(); },
    get mission() { return mission; },
    MISSIONS: MISSIONS,
    get totalXp() { return totalXp(); },
    skipStep: skipStep,
    submitMissionKey: submitMissionKey,
    syncMissionKey: syncMissionKey,
    startPreset: startPreset,
    presetVerified: presetVerified,
    restart: restart,
    missionUnlocked: missionUnlocked,
    cancelAutoOpen: cancelAutoOpen,
    checkNow: pollOnce,
    stop: stop,
    get presetObjects() { return presetObjects; }
  };
  root.Mission1 = api;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      MISSIONS: MISSIONS,
      steps: STEPS,
      steps2: STEPS2,
      totalXp: TOTAL_XP,
      totalXp2: TOTAL_XP2,
      createState: createState,
      completeCurrent: completeCurrent,
      resetState: resetState,
      DETECTORS: DETECTORS,
      dynamicHint: dynamicHint,
      missionUnlocked: missionUnlocked,
      genericDetect: genericDetect,
      KEY_SPOTS: KEY_SPOTS, keyStep: keyStep, keyPath: keyPath, keySpot: keySpot,
      generateMissionKey: generateMissionKey, injectMissionKey: injectMissionKey,
      purgeMissionKeys: purgeMissionKeys, keyFilePresent: keyFilePresent,
      validateMissionKey: validateMissionKey,
      Mission1: api
    };
  }

  init();
})();
