/* CyberOS — original Windows-like desktop + PowerShell/CMD for Cyber World.
   Original design and artwork (hexagon mark, gradients, icons drawn in code).
   No Microsoft logos or artwork. Pure English UI.
   Plain script, no modules. Pure logic (identity / network / FS / shell)
   loads in Node for tests; DOM UI only initialises when document exists. */
(function () {
  'use strict';

  var VERSION = '1.0.0';
  var END_IDS = ['pc_pt','laptop_pt','server_pt','printer_pt','tablet_pt','smartphone_pt',
    'wired_end_device','embedded_server','registration_server','home_gateway','tv_pt'];
  var PREFIX = {
    pc_pt:'PC', laptop_pt:'LAPTOP', server_pt:'SERVER', printer_pt:'PRINTER',
    tablet_pt:'TABLET', smartphone_pt:'PHONE', wired_end_device:'PC',
    embedded_server:'SERVER', registration_server:'SERVER', home_gateway:'GATEWAY',
    tv_pt:'TV', monitor:'MONITOR', wireless_end_device:'LAPTOP', lap_pt:'LAPTOP'
  };

  function cw() {
    if (typeof window !== 'undefined' && window.__cw) return window.__cw;
    if (typeof globalThis !== 'undefined' && globalThis.__cw) return globalThis.__cw;
    return null;
  }
  function placed() { var c = cw(); return (c && c.placedDevices) || []; }
  function conns() { var c = cw(); return (c && c.connections) || []; }
  function devOf(obj) { return (obj && obj.userData && obj.userData.device) || {}; }
  function devId(obj) { return String(devOf(obj).id || ''); }
  function devCat(obj) { return String(devOf(obj).cat || ''); }
  function isRouter(obj) {
    var id = devId(obj), cat = devCat(obj);
    return cat === 'routers' || id.indexOf('router') === 0 || id === 'home_router' ||
      id === 'wrt300n' || id === 'home_router_ac' || id === 'firewall';
  }
  function isSwitch(obj) {
    var id = devId(obj), cat = devCat(obj);
    return cat === 'switches' || cat === 'hubs' || id.indexOf('switch') === 0 ||
      id === 'hub' || id === 'hub_pt';
  }
  function isEnd(obj) { return END_IDS.indexOf(devId(obj)) >= 0; }
  function labelOf(obj) {
    var c = cw();
    if (c && typeof c.deviceLabel === 'function') {
      try { var l = c.deviceLabel(obj); if (l) return String(l); } catch (e) {}
    }
    return devOf(obj).name || devId(obj) || 'Device';
  }

  /* ---------------- storage (localStorage with memory fallback) ---------------- */
  var memStore = {};
  var store = {
    get: function (k) {
      try {
        var ls = (typeof localStorage !== 'undefined') ? localStorage : globalThis.localStorage;
        if (ls) { var v = ls.getItem(k); if (v != null) return v; }
      } catch (e) {}
      return Object.prototype.hasOwnProperty.call(memStore, k) ? memStore[k] : null;
    },
    set: function (k, v) {
      memStore[k] = v;
      try {
        var ls = (typeof localStorage !== 'undefined') ? localStorage : globalThis.localStorage;
        if (ls) ls.setItem(k, v);
      } catch (e) {}
    },
    remove: function (k) {
      delete memStore[k];
      try {
        var ls = (typeof localStorage !== 'undefined') ? localStorage : globalThis.localStorage;
        if (ls) ls.removeItem(k);
      } catch (e) {}
    }
  };
  function loadJSON(k, fallback) {
    try { var raw = store.get(k); if (raw) return JSON.parse(raw); } catch (e) {}
    return fallback;
  }
  function saveJSON(k, v) { try { store.set(k, JSON.stringify(v)); } catch (e) {} }

  /* ---------------- identity ---------------- */
  var identities = (typeof WeakMap !== 'undefined') ? new WeakMap() : null;
  var identityList = [];           // [{obj, id}] in assignment order
  var prefixCounters = {};
  var nextHost = 10;               // end devices: 192.168.1.10, .11, ...
  var nextInfra = 2;               // extra switches/routers: .2, .3, ...
  var macSeq = 0;

  function makeMac(seedStr) {
    macSeq++;
    var h = 0, s = String(seedStr) + '#' + macSeq;
    for (var i = 0; i < s.length; i++) h = ((h * 31) + s.charCodeAt(i)) >>> 0;
    function b(n) { return ('0' + (n & 255).toString(16).toUpperCase()).slice(-2); }
    return '02:43:59:' + b(h >> 16) + ':' + b(h >> 8) + ':' + b(h);
  }
  function ipInUse(ip, exceptObj) {
    for (var i = 0; i < identityList.length; i++) {
      if (identityList[i].obj !== exceptObj && identityList[i].id.ip === ip) return true;
    }
    return false;
  }
  function allocHostIp() {
    while (nextHost < 250 && ipInUse('192.168.1.' + nextHost, null)) nextHost++;
    return '192.168.1.' + (nextHost++);
  }
  function allocInfraIp() {
    while (nextInfra < 250 && ipInUse('192.168.1.' + nextInfra, null)) nextInfra++;
    return '192.168.1.' + (nextInfra++);
  }
  function gatewayHolder() {
    for (var i = 0; i < identityList.length; i++) {
      if (identityList[i].id.ip === '192.168.1.1') return identityList[i];
    }
    return null;
  }
  function prefixFor(obj) {
    var id = devId(obj);
    if (PREFIX[id]) return PREFIX[id];
    if (isRouter(obj)) return 'ROUTER';
    if (isSwitch(obj)) return 'SWITCH';
    var clean = id.replace(/[^a-z0-9]/gi, '').toUpperCase().slice(0, 8);
    return clean || 'DEVICE';
  }

  function identityFor(obj) {
    if (!obj || typeof obj !== 'object') return null;
    if (identities && identities.has(obj)) return identities.get(obj);
    if (obj.userData && obj.userData.cyberos) {
      if (identities) identities.set(obj, obj.userData.cyberos);
      return obj.userData.cyberos;
    }
    var prefix = prefixFor(obj);
    prefixCounters[prefix] = (prefixCounters[prefix] || 0) + 1;
    var name = prefix + '-' + ('0' + prefixCounters[prefix]).slice(-2);
    var router = isRouter(obj), sw = isSwitch(obj);
    var ip;
    if (router) {
      var holder = gatewayHolder();
      if (!holder) ip = '192.168.1.1';
      else if (isSwitch(holder.obj)) {
        /* A switch held .1 only because no router existed. Router takes .1,
           the switch moves to the next free infrastructure address. */
        holder.id.ip = allocInfraIp();
        holder.id.isGateway = false;
        ip = '192.168.1.1';
      } else ip = allocInfraIp();
    } else if (sw) {
      var anyRouter = placed().some(function (o) { return isRouter(o); });
      ip = (!gatewayHolder() && !anyRouter) ? '192.168.1.1' : allocInfraIp();
    } else {
      ip = allocHostIp();
    }
    var id = {
      name: name, hostname: name, deviceId: devId(obj), label: labelOf(obj),
      ip: ip, mask: '255.255.255.0', gateway: '192.168.1.1', dns: '192.168.1.1',
      mac: makeMac(name + devId(obj)),
      isEnd: isEnd(obj), isSwitch: sw, isRouter: router,
      isGateway: ip === '192.168.1.1', firewallOn: true, released: false, obj: obj
    };
    /* Restore saved settings (IP / firewall) for this name, if any. */
    var saved = loadJSON('cyberos_settings_' + name, null);
    if (saved) {
      if (saved.ip && validIp(saved.ip) && !ipInUse(saved.ip, obj)) id.ip = saved.ip;
      if (saved.mask) id.mask = saved.mask;
      if (saved.gateway) id.gateway = saved.gateway;
      if (saved.dns) id.dns = saved.dns;
      if (typeof saved.firewallOn === 'boolean') id.firewallOn = saved.firewallOn;
      id.isGateway = id.ip === '192.168.1.1';
    }
    if (identities) identities.set(obj, id);
    if (!obj.userData) obj.userData = {};
    obj.userData.cyberos = id;
    identityList.push({ obj: obj, id: id });
    return id;
  }
  function allIdentities() {
    placed().forEach(function (o) {
      if (isEnd(o) || isSwitch(o) || isRouter(o)) identityFor(o);
    });
    return identityList
      .filter(function (e) { return placed().length === 0 || placed().indexOf(e.obj) >= 0; })
      .map(function (e) { return e.id; });
  }
  function gatewayObj() {
    var list = placed(), i;
    for (i = 0; i < list.length; i++) if (isRouter(list[i])) { identityFor(list[i]); return list[i]; }
    for (i = 0; i < list.length; i++) if (isSwitch(list[i])) { identityFor(list[i]); return list[i]; }
    var h = gatewayHolder();
    return h ? h.obj : null;
  }

  /* ---------------- network graph ---------------- */
  function isEthernetConn(c) {
    if (!c) return false;
    var st = String(c.status || '').toLowerCase();
    if (st && /(blocked|disconnected|error|invalid|wrong|failed)/.test(st)) return false;
    var w = (String(c.wireId || '') + ' ' + String(c.wireName || '')).toLowerCase();
    if (/(console|serial|usb|power)/.test(w)) return false;
    return true; /* copper / fibre / unspecified test cables carry Ethernet */
  }
  function neighbours(obj) {
    var out = [];
    conns().forEach(function (c) {
      if (!isEthernetConn(c)) return;
      var other = null;
      if (c.aObj === obj) other = c.bObj;
      else if (c.bObj === obj) other = c.aObj;
      if (other && out.indexOf(other) < 0) out.push(other);
    });
    return out;
  }
  function isConnected(obj) { return neighbours(obj).length > 0; }
  function pathTo(fromObj, toObj) {
    if (!fromObj || !toObj) return null;
    if (fromObj === toObj) return [fromObj];
    var prev = new Map(); prev.set(fromObj, null);
    var queue = [fromObj];
    while (queue.length) {
      var cur = queue.shift();
      var ns = neighbours(cur);
      for (var i = 0; i < ns.length; i++) {
        if (!prev.has(ns[i])) {
          prev.set(ns[i], cur);
          if (ns[i] === toObj) {
            var path = [toObj], p = cur;
            while (p) { path.unshift(p); p = prev.get(p); }
            return path;
          }
          queue.push(ns[i]);
        }
      }
    }
    return null;
  }
  function reachable(fromObj, toObj) { return !!pathTo(fromObj, toObj); }

  function validIp(s) {
    if (typeof s !== 'string') return false;
    var parts = s.trim().split('.');
    if (parts.length !== 4) return false;
    return parts.every(function (p) {
      return /^\d{1,3}$/.test(p) && Number(p) >= 0 && Number(p) <= 255 &&
        String(Number(p)) === String(parseInt(p, 10));
    });
  }
  function resolveTarget(fromObj, hostOrIp) {
    if (!hostOrIp) return null;
    var q = String(hostOrIp).trim();
    var low = q.toLowerCase();
    var self = fromObj ? identityFor(fromObj) : null;
    if (low === 'localhost' || low === '127.0.0.1' || low === '::1' || low === '.') {
      return self ? { obj: fromObj, ip: '127.0.0.1', name: 'localhost', identity: self } : null;
    }
    if (self && (low === self.name.toLowerCase() || q === self.ip)) {
      return { obj: fromObj, ip: self.ip, name: self.name, identity: self };
    }
    if (low === 'cyberworld.local' || low === 'gateway' || low === 'router.local') {
      var g = gatewayObj();
      if (g) { var gi = identityFor(g); return { obj: g, ip: gi.ip, name: gi.name, identity: gi }; }
      return { obj: null, ip: '192.168.1.1', name: 'cyberworld.local', identity: null };
    }
    var ids = allIdentities();
    for (var i = 0; i < ids.length; i++) {
      var id = ids[i];
      if (q === id.ip || low === id.name.toLowerCase() ||
          low === String(id.label || '').toLowerCase() ||
          low === labelOf(id.obj).toLowerCase()) {
        return { obj: id.obj, ip: id.ip, name: id.name, identity: id };
      }
    }
    return null;
  }

  /* ---------------- settings ---------------- */
  var WALLPAPERS = ['Aurora', 'Sunset', 'Ocean', 'Graphite'];
  var settingsCache = {};
  function nameOf(pc) {
    if (!pc) return 'PC-01';
    if (typeof pc === 'string') return pc;
    var id = identityFor(pc);
    return id ? id.name : 'PC-01';
  }
  function defaultSettings(id) {
    return {
      ip: id ? id.ip : '192.168.1.10', mask: '255.255.255.0',
      gateway: '192.168.1.1', dns: '192.168.1.1',
      wallpaper: 0, accent: '#2563eb', firewallOn: true,
      privacy: { location: false, camera: true, microphone: true, diagnostics: true, advertisingId: false },
      updateChecked: null, lastScan: null, volume: 70, brightness: 80
    };
  }
  function getSettings(pc) {
    var name = nameOf(pc);
    if (settingsCache[name]) return settingsCache[name];
    var id = (pc && typeof pc === 'object') ? identityFor(pc) : null;
    var s = loadJSON('cyberos_settings_' + name, null) || defaultSettings(id);
    var d = defaultSettings(id);
    for (var k in d) if (s[k] === undefined) s[k] = d[k];
    if (!s.privacy) s.privacy = d.privacy;
    settingsCache[name] = s;
    return s;
  }
  function saveSettings(pc) {
    var name = nameOf(pc);
    saveJSON('cyberos_settings_' + name, getSettings(pc));
  }
  function updateSettings(pc, patch) {
    var s = getSettings(pc);
    patch = patch || {};
    var fields = ['ip', 'mask', 'gateway', 'dns'];
    for (var i = 0; i < fields.length; i++) {
      var f = fields[i];
      if (patch[f] !== undefined && patch[f] !== '' && !validIp(String(patch[f]).trim())) {
        return { ok: false, error: 'Invalid ' + f.toUpperCase() + ' address: ' + patch[f] };
      }
    }
    if (patch.ip && patch.ip !== s.ip && ipInUse(patch.ip, (pc && typeof pc === 'object') ? pc : null)) {
      return { ok: false, error: 'IP address ' + patch.ip + ' is already used by another device.' };
    }
    for (var k in patch) {
      if (k === 'privacy') { for (var p in patch.privacy) s.privacy[p] = patch.privacy[p]; }
      else s[k] = patch[k];
    }
    saveSettings(pc);
    if (pc && typeof pc === 'object') {
      var id = identityFor(pc);
      if (id) {
        if (s.ip) id.ip = s.ip;
        id.mask = s.mask; id.gateway = s.gateway; id.dns = s.dns;
        id.firewallOn = !!s.firewallOn;
        id.isGateway = id.ip === '192.168.1.1';
      }
    }
    return { ok: true, settings: s };
  }


  /* Pin a mission preset identity deterministically. Unlike updateSettings
     (which refuses an IP another device holds), pinning evicts stale holders
     to a free address and forces identity + Settings + storage to agree, so
     a preset PC is always PC-01 / 192.168.1.10 even if earlier Open World
     devices drifted the auto-assign counter to .13. */
  function freeIpFor(id, reservedIp) {
    var base = (id.isSwitch || id.isRouter) ? 2 : 10, n = base;
    while (n < 250 && ('192.168.1.' + n === reservedIp ||
      ipInUse('192.168.1.' + n, id.obj))) n++;
    return '192.168.1.' + n;
  }
  function syncSettingsToIdentity(id) {
    var s = getSettings(id.obj);
    s.ip = id.ip; s.mask = id.mask; s.gateway = id.gateway; s.dns = id.dns;
    s.firewallOn = !!id.firewallOn;
    saveJSON('cyberos_settings_' + id.name, s);
    settingsCache[id.name] = s;
  }
  function pinIdentity(obj, patch) {
    if (!obj || typeof obj !== 'object') return null;
    patch = patch || {};
    var id = identityFor(obj);
    if (!id) return null;
    if (patch.name && patch.name !== id.name) {
      identityList.forEach(function (e) {
        if (e.obj === obj || e.id.name !== patch.name) return;
        var prefix = e.id.name.replace(/-\d+$/, ''), n = 3, fresh = prefix + '-03';
        while (identityList.some(function (x) { return x.obj !== e.obj && x.id.name === fresh; })) {
          n++; fresh = prefix + '-' + ('0' + n).slice(-2);
        }
        if (settingsCache[e.id.name]) { settingsCache[fresh] = settingsCache[e.id.name]; delete settingsCache[e.id.name]; }
        e.id.name = fresh; e.id.hostname = fresh;
        syncSettingsToIdentity(e.id);
      });
      if (settingsCache[id.name]) { settingsCache[patch.name] = settingsCache[id.name]; delete settingsCache[id.name]; }
      id.name = patch.name; id.hostname = patch.name;
    }
    if (patch.ip && validIp(patch.ip)) {
      identityList.forEach(function (e) {
        if (e.obj === obj || e.id.ip !== patch.ip) return;
        e.id.ip = freeIpFor(e.id, patch.ip);
        e.id.isGateway = e.id.ip === '192.168.1.1';
        syncSettingsToIdentity(e.id);
      });
      id.ip = patch.ip;
    }
    ['mask', 'gateway', 'dns'].forEach(function (f) {
      if (patch[f] && validIp(patch[f])) id[f] = patch[f];
    });
    if (patch.firewallOn !== undefined) id.firewallOn = !!patch.firewallOn;
    id.isGateway = patch.isGateway !== undefined ? !!patch.isGateway : id.ip === '192.168.1.1';
    id.released = false;
    id.pinned = true;
    syncSettingsToIdentity(id);
    return id;
  }

  /* ---------------- Part A lab simulation state ----------------
     Missions set a scenario (VLANs, routes, DNS/DHCP faults, Wi-Fi).
     The `lab` command changes it; ping/nslookup read it, so the
     simulation stays truthful inside the mission. */
  function getLabState() {
    return loadJSON('cyberworld_lab_state', null) || {};
  }
  function setLabState(patch) {
    var cur = patch && patch.__replace ? {} : getLabState();
    if (patch) for (var k in patch) if (k !== '__replace') cur[k] = patch[k];
    saveJSON('cyberworld_lab_state', cur);
    return cur;
  }
  function labKey(name) {
    return String(name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  }
  function subnetOf(ip, mask) {
    if (!validIp(ip || '') || !validIp(mask || '')) return '';
    var a = ip.split('.'), m = mask.split('.');
    return a.map(function (v, i) { return String(Number(v) & Number(m[i])); }).join('.');
  }

  /* ---------------- virtual file system ---------------- */
  var HOME = 'C:\\Users\\Student';
  var fsCache = {};
  function nowIso() { return new Date().toISOString(); }
  function dirNode(name) { return { type: 'dir', name: name, children: [], modified: nowIso() }; }
  function fileNode(name, content) {
    return { type: 'file', name: name, content: content || '', modified: nowIso() };
  }
  function defaultFs() {
    var root = dirNode('C:');
    var users = dirNode('Users'), student = dirNode('Student');
    var desktop = dirNode('Desktop'), docs = dirNode('Documents'),
        downloads = dirNode('Downloads'), pictures = dirNode('Pictures'),
        music = dirNode('Music'), videos = dirNode('Videos');
    desktop.children.push(fileNode('Welcome.txt',
      'Welcome to CyberOS!\r\n\r\nThis is your computer inside Cyber World.\r\n' +
      'Open PowerShell and try:  ipconfig\r\nThen try:  ping 192.168.1.1\r\n' +
      'Your files are saved on this PC.\r\n'));
    docs.children.push(fileNode('Network Notes.txt',
      'Network notes\r\n-------------\r\n' +
      'A switch connects devices in one local network (LAN).\r\n' +
      'A router connects networks together and is usually the gateway.\r\n' +
      'Every device needs a unique IP address.\r\n' +
      'ping tests if another device can be reached.\r\n'));
    docs.children.push(fileNode('Homework.txt', 'Homework\r\n\r\n1. Connect this PC to a switch with a copper cable.\r\n2. Run ipconfig and note your IP address.\r\n3. Ping the gateway: ping 192.168.1.1\r\n'));
    student.children.push(desktop, docs, downloads, pictures, music, videos);
    users.children.push(student);
    var windows = dirNode('Windows'), system32 = dirNode('System32');
    system32.children.push(fileNode('cmd.exe', '[CyberOS system program]'),
      fileNode('powershell.exe', '[CyberOS system program]'),
      fileNode('notepad.exe', '[CyberOS system program]'),
      fileNode('ping.exe', '[CyberOS system program]'),
      fileNode('ipconfig.exe', '[CyberOS system program]'));
    windows.children.push(system32, fileNode('win.ini', '[CyberOS]\r\nVersion=1.0\r\n'));
    var programFiles = dirNode('Program Files');
    programFiles.children.push(dirNode('CyberOS Apps'));
    root.children.push(users, windows, programFiles);
    return { root: root, recycle: [] };
  }
  function getFs(pc) {
    var name = nameOf(pc);
    if (fsCache[name]) return fsCache[name];
    var data = loadJSON('cyberos_fs_' + name, null);
    if (!data || !data.root) data = defaultFs();
    if (!data.recycle) data.recycle = [];
    fsCache[name] = data;
    saveFs(pc);
    return data;
  }
  function saveFs(pc) {
    var name = nameOf(pc);
    if (fsCache[name]) saveJSON('cyberos_fs_' + name, fsCache[name]);
  }
  function expandEnvPath(p, pc) {
    var id = (pc && typeof pc === 'object') ? identityFor(pc) : null;
    return String(p)
      .replace(/%USERPROFILE%/gi, HOME).replace(/%HOME%/gi, HOME)
      .replace(/%USERNAME%/gi, 'Student')
      .replace(/%COMPUTERNAME%/gi, id ? id.name : 'PC-01')
      .replace(/%SystemRoot%/gi, 'C:\\Windows').replace(/%windir%/gi, 'C:\\Windows')
      .replace(/\$env:USERPROFILE/gi, HOME).replace(/\$HOME\b/g, HOME)
      .replace(/^~(?=\\|\/|$)/, HOME);
  }
  function resolvePath(cwd, path, pc) {
    var p = expandEnvPath(path == null || path === '' ? (cwd || HOME) : path, pc)
      .replace(/\//g, '\\').trim();
    if (p.length >= 2 && p[1] === ':' && p[2] !== '\\') p = p[0] + ':\\' + p.slice(2);
    var base;
    if (/^[a-zA-Z]:\\/.test(p)) base = [];
    else if (p.charAt(0) === '\\') { base = []; p = p.slice(1); }
    else base = String(cwd || HOME).replace(/\//g, '\\').split('\\').filter(Boolean).slice(1);
    if (/^[a-zA-Z]:\\/.test(p)) p = p.slice(3);
    var parts = base.slice();
    p.split('\\').forEach(function (seg) {
      if (!seg || seg === '.') return;
      if (seg === '..') { parts.pop(); return; }
      parts.push(seg);
    });
    return 'C:' + (parts.length ? '\\' + parts.join('\\') : '\\');
  }
  function parentPath(path) {
    var p = resolvePath(HOME, path);
    if (p === 'C:\\') return 'C:\\';
    var idx = p.lastIndexOf('\\');
    return idx <= 2 ? 'C:\\' : p.slice(0, idx);
  }
  function baseName(path) {
    var p = String(path).replace(/[\\/]+$/, '');
    var idx = Math.max(p.lastIndexOf('\\'), p.lastIndexOf('/'));
    return idx >= 0 ? p.slice(idx + 1) : p;
  }
  function nodeAt(pc, absPath) {
    var data = getFs(pc);
    var parts = resolvePath(HOME, absPath).split('\\').filter(Boolean).slice(1);
    var node = data.root;
    for (var i = 0; i < parts.length; i++) {
      if (!node || node.type !== 'dir') return null;
      var want = parts[i].toLowerCase(), found = null;
      for (var j = 0; j < node.children.length; j++) {
        if (node.children[j].name.toLowerCase() === want) { found = node.children[j]; break; }
      }
      node = found;
    }
    return node;
  }
  function validName(name) {
    return !!name && !/[\\/:*?"<>|]/.test(name) && name !== '.' && name !== '..';
  }
  function fsList(pc, path, cwd) {
    var abs = resolvePath(cwd || HOME, path || cwd || HOME, pc);
    var node = nodeAt(pc, abs);
    if (!node) return null;
    if (node.type === 'file') return [node];
    return node.children.slice();
  }
  function fsMkdir(pc, path, cwd) {
    var abs = resolvePath(cwd || HOME, path, pc);
    if (nodeAt(pc, abs)) return { ok: false, error: 'A file or folder with that name already exists.' };
    var parent = nodeAt(pc, parentPath(abs));
    if (!parent || parent.type !== 'dir') return { ok: false, error: 'The system cannot find the path specified.' };
    var name = baseName(abs);
    if (!validName(name)) return { ok: false, error: 'The name contains characters that are not allowed.' };
    var node = dirNode(name);
    parent.children.push(node); parent.modified = nowIso(); saveFs(pc);
    return { ok: true, path: abs, node: node };
  }
  function fsCreateFile(pc, path, content, cwd) {
    var abs = resolvePath(cwd || HOME, path, pc);
    var existing = nodeAt(pc, abs);
    if (existing) {
      if (existing.type === 'dir') return { ok: false, error: 'Access is denied. That name is a folder.' };
      return { ok: true, path: abs, node: existing, existed: true };
    }
    var parent = nodeAt(pc, parentPath(abs));
    if (!parent || parent.type !== 'dir') return { ok: false, error: 'The system cannot find the path specified.' };
    var name = baseName(abs);
    if (!validName(name)) return { ok: false, error: 'The name contains characters that are not allowed.' };
    var node = fileNode(name, content || '');
    parent.children.push(node); parent.modified = nowIso(); saveFs(pc);
    return { ok: true, path: abs, node: node };
  }
  function fsRead(pc, path, cwd) {
    var node = nodeAt(pc, resolvePath(cwd || HOME, path, pc));
    if (!node) return null;
    if (node.type === 'dir') return null;
    return node.content || '';
  }
  function fsWrite(pc, path, content, cwd) {
    var abs = resolvePath(cwd || HOME, path, pc);
    var node = nodeAt(pc, abs);
    if (node && node.type === 'dir') return { ok: false, error: 'Access is denied. That name is a folder.' };
    if (!node) {
      var made = fsCreateFile(pc, abs, content, HOME);
      return made.ok ? { ok: true, path: abs } : made;
    }
    node.content = content || ''; node.modified = nowIso(); saveFs(pc);
    return { ok: true, path: abs };
  }
  function fsAppend(pc, path, content, cwd) {
    var abs = resolvePath(cwd || HOME, path, pc);
    var node = nodeAt(pc, abs);
    if (!node) return fsWrite(pc, abs, content, HOME);
    if (node.type === 'dir') return { ok: false, error: 'Access is denied. That name is a folder.' };
    node.content = (node.content || '') + (content || '');
    node.modified = nowIso(); saveFs(pc);
    return { ok: true, path: abs };
  }
  function fsRename(pc, path, newName, cwd) {
    var abs = resolvePath(cwd || HOME, path, pc);
    var node = nodeAt(pc, abs);
    if (!node) return { ok: false, error: 'The system cannot find the file specified.' };
    var name = baseName(String(newName || ''));
    if (!validName(name)) return { ok: false, error: 'The name contains characters that are not allowed.' };
    var parent = nodeAt(pc, parentPath(abs));
    var clash = parent.children.some(function (c) {
      return c !== node && c.name.toLowerCase() === name.toLowerCase();
    });
    if (clash) return { ok: false, error: 'A file or folder with that name already exists.' };
    node.name = name; node.modified = nowIso(); saveFs(pc);
    return { ok: true, path: resolvePath(parentPath(abs), name), node: node };
  }
  function fsRemove(pc, path, cwd, permanent) {
    var abs = resolvePath(cwd || HOME, path, pc);
    if (abs === 'C:\\' || abs === HOME) return { ok: false, error: 'Access is denied.' };
    var node = nodeAt(pc, abs);
    if (!node) return { ok: false, error: 'The system cannot find the file specified.' };
    var parent = nodeAt(pc, parentPath(abs));
    parent.children = parent.children.filter(function (c) { return c !== node; });
    parent.modified = nowIso();
    if (!permanent) getFs(pc).recycle.push({ node: node, from: parentPath(abs), deleted: nowIso() });
    saveFs(pc);
    return { ok: true, path: abs, node: node };
  }
  function fsRestore(pc, indexOrName) {
    var data = getFs(pc);
    var idx = -1;
    if (typeof indexOrName === 'number') idx = indexOrName;
    else idx = data.recycle.findIndex(function (r) {
      return r.node.name.toLowerCase() === String(indexOrName).toLowerCase();
    });
    if (idx < 0 || idx >= data.recycle.length) return { ok: false, error: 'Item not found in Recycle Bin.' };
    var item = data.recycle[idx];
    var dest = nodeAt(pc, item.from) || nodeAt(pc, HOME + '\\Desktop');
    var name = item.node.name, n = 1;
    while (dest.children.some(function (c) { return c.name.toLowerCase() === name.toLowerCase(); })) {
      n++; name = item.node.name.replace(/(\.[^.]+)?$/, ' (' + n + ')$1');
    }
    item.node.name = name;
    dest.children.push(item.node);
    data.recycle.splice(idx, 1); saveFs(pc);
    return { ok: true, path: resolvePath(item.from, name) };
  }
  function fsEmptyRecycle(pc) {
    var data = getFs(pc); var count = data.recycle.length;
    data.recycle = []; saveFs(pc);
    return { ok: true, count: count };
  }
  function fsTree(pc, path, cwd, showFiles) {
    var abs = resolvePath(cwd || HOME, path || cwd || HOME, pc);
    var node = nodeAt(pc, abs);
    if (!node) return null;
    var lines = [abs];
    (function walk(n, prefix) {
      var kids = n.children.filter(function (c) { return showFiles || c.type === 'dir'; });
      kids.forEach(function (c, i) {
        var last = i === kids.length - 1;
        lines.push(prefix + (last ? '└───' : '├───') + c.name);
        if (c.type === 'dir') walk(c, prefix + (last ? '    ' : '│   '));
      });
    })(node, '');
    return lines.join('\r\n');
  }
  function countFiles(node) {
    if (!node) return 0;
    if (node.type === 'file') return 1;
    return node.children.reduce(function (a, c) { return a + countFiles(c); }, 0);
  }
  function fsSize(node) {
    if (!node) return 0;
    if (node.type === 'file') return (node.content || '').length;
    return node.children.reduce(function (a, c) { return a + fsSize(c); }, 0);
  }
  function wildcardMatch(pattern, name) {
    var re = new RegExp('^' + String(pattern).replace(/[.+^${}()|[\]\\]/g, '\\$&')
      .replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i');
    return re.test(name);
  }
  var fsApi = {
    resolvePath: resolvePath, list: fsList, mkdir: fsMkdir, createFile: fsCreateFile,
    read: fsRead, readFile: fsRead, write: fsWrite, writeFile: fsWrite,
    append: fsAppend, rename: fsRename, remove: fsRemove, restore: fsRestore,
    emptyRecycle: fsEmptyRecycle, tree: fsTree,
    exists: function (pc, path, cwd) { return !!nodeAt(pc, resolvePath(cwd || HOME, path, pc)); },
    stat: function (pc, path, cwd) { return nodeAt(pc, resolvePath(cwd || HOME, path, pc)); },
    recycle: function (pc) { return getFs(pc).recycle.slice(); },
    home: HOME
  };

  /* ---------------- shell engine ---------------- */
  var state = {
    open: false, currentObj: null, currentName: null, lastApp: null,
    openedApps: [], explorerCreated: [], commandsRun: [], settingsViewed: []
  };
  var procState = {};   // per-PC killed process ids / service states
  function pcRuntime(pc) {
    var name = nameOf(pc);
    if (!procState[name]) {
      procState[name] = {
        killed: {},
        services: {
          'CyberDefend': 'Running', 'DHCP Client': 'Running', 'DNS Client': 'Running',
          'Print Spooler': 'Running', 'CyberOS Update': 'Running',
          'Remote Desktop': 'Stopped', 'Web Server': 'Stopped', 'File Sharing': 'Running'
        }
      };
    }
    return procState[name];
  }
  var PROCESSES = [
    [4, 'System', 12], [412, 'smss.exe', 2], [620, 'csrss.exe', 6], [688, 'wininit.exe', 4],
    [760, 'services.exe', 9], [812, 'lsass.exe', 14], [1024, 'svchost.exe', 38],
    [1180, 'dwm.exe', 64], [1420, 'explorer.exe', 112], [1688, 'CyberDefend.exe', 86],
    [2044, 'SearchHost.exe', 54], [2312, 'RuntimeBroker.exe', 28], [3100, 'powershell.exe', 72],
    [3240, 'cmd.exe', 9], [3560, 'Browser.exe', 148]
  ];
  function escRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function tokenize(line) {
    var out = [], cur = '', quote = null, has = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (quote) {
        if (ch === quote) quote = null;
        else cur += ch;
        has = true;
      } else if (ch === '"' || ch === "'") { quote = ch; has = true; }
      else if (/\s/.test(ch)) {
        if (has || cur) { out.push(cur); cur = ''; has = false; }
      } else { cur += ch; has = true; }
    }
    if (has || cur) out.push(cur);
    return out;
  }
  function splitOutside(line, sep) {
    var parts = [], cur = '', quote = null;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (quote) { cur += ch; if (ch === quote) quote = null; continue; }
      if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
      if (sep === ';' && ch === ';') { parts.push(cur); cur = ''; continue; }
      if (sep === '&&' && ch === '&' && line[i + 1] === '&') { parts.push(cur); cur = ''; i++; continue; }
      if (sep === '|' && ch === '|' && line[i + 1] !== '|') { parts.push(cur); cur = ''; continue; }
      cur += ch;
    }
    parts.push(cur);
    return parts;
  }
  function expandVars(text, ctx) {
    var id = ctx.id;
    var vars = {
      USERNAME: 'Student', COMPUTERNAME: id.name, USERPROFILE: HOME, HOME: HOME,
      SystemRoot: 'C:\\Windows', windir: 'C:\\Windows',
      PATH: 'C:\\Windows\\System32;C:\\Windows;C:\\Program Files\\CyberOS Apps',
      OS: 'CyberOS', PROCESSOR_ARCHITECTURE: 'AMD64', TEMP: HOME + '\\AppData\\Local\\Temp'
    };
    var out = String(text)
      .replace(/\$env:([A-Za-z_][A-Za-z0-9_]*)/g, function (m, k) {
        var v = vars[k] !== undefined ? vars[k] : vars[k.toUpperCase()];
        return v !== undefined ? v : '';
      })
      .replace(/%([A-Za-z_][A-Za-z0-9_]*)%/g, function (m, k) {
        var v = vars[k] !== undefined ? vars[k] : (ctx.session.vars || {})[k.toUpperCase()];
        return v !== undefined ? v : m;
      })
      .replace(/\$PWD\b/g, ctx.cwd).replace(/\$HOME\b/g, HOME)
      .replace(/\$([A-Za-z_][A-Za-z0-9_]*)/g, function (m, k) {
        var v = (ctx.session.vars || {})[k];
        return v !== undefined ? v : m;
      });
    return out;
  }
  function fmtDate(d) {
    function p(n) { return ('0' + n).slice(-2); }
    var days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days[d.getDay()] + ' ' + p(d.getMonth() + 1) + '/' + p(d.getDate()) + '/' + d.getFullYear();
  }
  function fmtTime(d) {
    function p(n) { return ('0' + n).slice(-2); }
    var h = d.getHours(), ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return p(h) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds()) + ' ' + ap;
  }
  function fmtStamp(iso) {
    var d = iso ? new Date(iso) : new Date();
    function p(n) { return ('0' + n).slice(-2); }
    return p(d.getMonth() + 1) + '/' + p(d.getDate()) + '/' + d.getFullYear() + '  ' + fmtTime(d).slice(0, 5) + ' ' + fmtTime(d).slice(-2);
  }
  function pad(s, n) { s = String(s); while (s.length < n) s += ' '; return s; }
  function padL(s, n) { s = String(s); while (s.length < n) s = ' ' + s; return s; }
  function editDistance(a, b) {
    var m = a.length, n = b.length, dp = [], i, j;
    for (i = 0; i <= m; i++) dp.push([i]);
    for (j = 0; j <= n; j++) dp[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) {
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    return dp[m][n];
  }
  function flagVal(args, names) {
    for (var i = 0; i < args.length; i++) {
      for (var j = 0; j < names.length; j++) {
        var a = args[i].toLowerCase(), want = names[j].toLowerCase();
        if (a === want && i + 1 < args.length) return args[i + 1];
        if (a.indexOf(want + '=') === 0) return args[i].slice(names[j].length + 1);
        if (a.indexOf(want + ':') === 0) return args[i].slice(names[j].length + 1);
      }
    }
    return null;
  }
  function hasFlag(args, names) {
    return args.some(function (a) {
      return names.some(function (n) { return a.toLowerCase() === n.toLowerCase(); });
    });
  }
  function positional(args) {
    var out = [], skipNext = false;
    var valueFlags = ['-n','-count','-port','-path','-pattern','-itemtype','-value','-name',
      '-id','-logname','-newest','-tail','-computername','-destination','-literalpath','/im','/pid'];
    for (var i = 0; i < args.length; i++) {
      var a = args[i];
      if (skipNext) { skipNext = false; continue; }
      if (/^[-/]/.test(a) && a !== '-' && a !== '..' && !/^[a-zA-Z]:/.test(a)) {
        if (valueFlags.indexOf(a.toLowerCase()) >= 0) skipNext = true;
        continue;
      }
      out.push(a);
    }
    return out;
  }

  /* ---- network command helpers (reflect real cables / IPs / firewall) ---- */
  function pingResult(ctx, host, count) {
    count = Math.max(1, Math.min(20, count || 4));
    var from = ctx.pc, id = ctx.id;
    var target = resolveTarget(from, host);
    var lines = [];
    function stats(sent, received, times) {
      var lost = sent - received;
      var pct = sent ? Math.round(lost * 100 / sent) : 0;
      var s = ['', 'Ping statistics for ' + (target ? target.ip : host) + ':',
        '    Packets: Sent = ' + sent + ', Received = ' + received + ', Lost = ' + lost + ' (' + pct + '% loss)'];
      if (times && times.length) {
        var min = Math.min.apply(null, times), max = Math.max.apply(null, times);
        var avg = Math.round(times.reduce(function (a, b) { return a + b; }, 0) / times.length);
        s.push('Approximate round trip times in milli-seconds:',
          '    Minimum = ' + min + 'ms, Maximum = ' + max + 'ms, Average = ' + avg + 'ms');
      }
      return s;
    }
    if (!target) {
      if (validIp(String(host))) {
        var gw = gatewayObj();
        if (gw && isConnected(from) && reachable(from, gw) && !id.released) {
          lines.push('Pinging ' + host + ' with 32 bytes of data:');
          var tms = [];
          for (var i = 0; i < count; i++) {
            var t = 18 + ((host.split('.')[3] * 7 + i * 3) % 22);
            tms.push(t);
            lines.push('Reply from ' + host + ': bytes=32 time=' + t + 'ms TTL=117');
          }
          return lines.concat(stats(count, count, tms)).join('\r\n');
        }
        lines.push('Pinging ' + host + ' with 32 bytes of data:');
        for (var j = 0; j < count; j++) lines.push('Reply from ' + id.ip + ': Destination host unreachable.');
        return lines.concat(stats(count, 0)).join('\r\n');
      }
      return 'Ping request could not find host ' + host + '. Please check the name and try again.';
    }
    var shownName = (target.name && target.name !== target.ip)
      ? target.name + ' [' + target.ip + ']' : target.ip;
    lines.push('Pinging ' + shownName + ' with 32 bytes of data:');
    var isSelf = target.obj === from;
    if (isSelf) {
      var st = [];
      for (var a = 0; a < count; a++) {
        st.push(0);
        lines.push('Reply from ' + target.ip + ': bytes=32 time<1ms TTL=128');
      }
      return lines.concat(stats(count, count, [0, 0, 0, 0])).join('\r\n');
    }
    if (id.released) {
      for (var b = 0; b < count; b++) lines.push('Reply from 0.0.0.0: Destination host unreachable.');
      lines.push('This PC has no IP address. Run ipconfig /renew to get one.');
      return lines.concat(stats(count, 0)).join('\r\n');
    }
    if (!isConnected(from)) {
      for (var c = 0; c < count; c++) lines.push('Reply from ' + id.ip + ': Destination host unreachable.');
      lines.push('No network cable is connected to this PC. Connect an Ethernet cable first.');
      return lines.concat(stats(count, 0)).join('\r\n');
    }
    if (!target.obj || !reachable(from, target.obj)) {
      for (var d = 0; d < count; d++) lines.push('Request timed out.');
      lines.push('No path to ' + target.name + ' (' + target.ip + '). Check the cables and switches between the devices.');
      return lines.concat(stats(count, 0)).join('\r\n');
    }
    var lab = getLabState();
    if (lab.vlan) {
      var vFrom = lab.vlan[labKey(id.name)], vTo = lab.vlan[labKey(identityFor(target.obj).name)];
      if (vFrom && vTo && String(vFrom) !== String(vTo)) {
        for (var v = 0; v < count; v++) lines.push('Request timed out.');
        lines.push(target.name + ' is in VLAN ' + vTo + ' and this PC is in VLAN ' + vFrom +
          '. Different VLANs cannot talk without inter-VLAN routing. This is correct VLAN separation.');
        return lines.concat(stats(count, 0)).join('\r\n');
      }
    }
    if (lab.requireRoute) {
      var fromNet = subnetOf(getSettings(from).ip, getSettings(from).mask);
      var toNet = subnetOf(target.ip, '255.255.255.0');
      var hasRoute = (lab.routes || []).some(function (r) {
        return String(r.network || '').indexOf(toNet) === 0;
      });
      if (fromNet && toNet && fromNet !== toNet && !hasRoute) {
        for (var r2 = 0; r2 < count; r2++) lines.push('Request timed out.');
        lines.push('No route to network ' + toNet + '/24. Add a route through the gateway ' +
          getSettings(from).gateway + ' first (Mission 7: lab route add ' + toNet + '/24 via ' +
          getSettings(from).gateway + ').');
        return lines.concat(stats(count, 0)).join('\r\n');
      }
    }
    var tSettings = getSettings(target.obj);
    var tId = identityFor(target.obj);
    if (tId.isEnd && tSettings.firewallOn) {
      for (var e = 0; e < count; e++) lines.push('Request timed out.');
      lines.push(target.name + ' is connected, but its firewall is blocking ping replies. ' +
        'Turn off the firewall in Windows Security on ' + target.name + ', then try again.');
      return lines.concat(stats(count, 0)).join('\r\n');
    }
    var path = pathTo(from, target.obj) || [];
    var hops = Math.max(1, path.length - 1);
    var times = [];
    for (var f = 0; f < count; f++) {
      var ms = hops + ((f * 2) % 3);
      times.push(ms);
      lines.push('Reply from ' + target.ip + ': bytes=32 time' + (ms < 1 ? '<1ms' : '=' + ms + 'ms') + ' TTL=' + (128 - hops));
    }
    return lines.concat(stats(count, count, times)).join('\r\n');
  }
  function ipconfigText(ctx, all) {
    var id = ctx.id, s = getSettings(ctx.pc);
    var connected = isConnected(ctx.pc);
    var ip = id.released ? '0.0.0.0' : s.ip;
    var lines = ['', 'CyberOS IP Configuration', ''];
    if (!connected) {
      lines.push('Ethernet adapter Ethernet0:', '',
        '   Media State . . . . . . . . . . . : Media disconnected',
        '   Connection-specific DNS Suffix  . : cyberworld.local');
      if (all) lines.push('   Physical Address. . . . . . . . . : ' + id.mac.replace(/:/g, '-'),
        '   DHCP Enabled. . . . . . . . . . . : Yes');
      lines.push('', 'No Ethernet cable is connected. Plug in a cable to join the network.');
      return lines.join('\r\n');
    }
    lines.push('Ethernet adapter Ethernet0:', '',
      '   Connection-specific DNS Suffix  . : cyberworld.local',
      '   IPv4 Address. . . . . . . . . . . : ' + ip,
      '   Subnet Mask . . . . . . . . . . . : ' + s.mask,
      '   Default Gateway . . . . . . . . . : ' + s.gateway);
    if (all) {
      lines = ['', 'CyberOS IP Configuration', '',
        '   Host Name . . . . . . . . . . . . : ' + id.name,
        '   Primary Dns Suffix  . . . . . . . : cyberworld.local',
        '   Node Type . . . . . . . . . . . . : Hybrid',
        '   IP Routing Enabled. . . . . . . . : No', '',
        'Ethernet adapter Ethernet0:', '',
        '   Connection-specific DNS Suffix  . : cyberworld.local',
        '   Description . . . . . . . . . . . : CyberOS Gigabit Ethernet Adapter',
        '   Physical Address. . . . . . . . . : ' + id.mac.replace(/:/g, '-'),
        '   DHCP Enabled. . . . . . . . . . . : Yes',
        '   Autoconfiguration Enabled . . . . : Yes',
        '   IPv4 Address. . . . . . . . . . . : ' + ip + '(Preferred)',
        '   Subnet Mask . . . . . . . . . . . : ' + s.mask,
        '   Default Gateway . . . . . . . . . : ' + s.gateway,
        '   DHCP Server . . . . . . . . . . . : ' + s.gateway,
        '   DNS Servers . . . . . . . . . . . : ' + s.dns,
        '   NetBIOS over Tcpip. . . . . . . . : Enabled'];
    }
    return lines.join('\r\n');
  }

  var COMMANDS = {};
  function def(names, help, fn) {
    names.forEach(function (n) { COMMANDS[n.toLowerCase()] = { name: n, help: help, fn: fn }; });
  }
  function notFoundPath(shell, p) {
    return shell === 'ps'
      ? "Cannot find path '" + p + "' because it does not exist."
      : 'The system cannot find the path specified.';
  }
  function dirListing(ctx, abs, opts) {
    opts = opts || {};
    var node = nodeAt(ctx.pc, abs);
    if (!node) return null;
    if (node.type === 'file') {
      if (opts.bare) return node.name;
      return ' Directory of ' + parentPath(abs) + '\r\n\r\n' +
        fmtStamp(node.modified) + '    ' + padL((node.content || '').length, 14) + ' ' + node.name;
    }
    var kids = node.children.slice().sort(function (a, b) {
      if (a.type !== b.type) return a.type === 'dir' ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
    if (opts.bare) return kids.map(function (c) { return c.name; }).join('\r\n');
    var lines = [];
    if (ctx.shell === 'ps') {
      lines.push('', '    Directory: ' + abs, '',
        'Mode                 LastWriteTime         Length Name',
        '----                 -------------         ------ ----');
      kids.forEach(function (c) {
        lines.push((c.type === 'dir' ? 'd----' : '-a---') + '        ' +
          fmtStamp(c.modified) + '  ' +
          padL(c.type === 'file' ? (c.content || '').length : '', 10) + ' ' + c.name);
      });
    } else {
      lines.push(' Volume in drive C is CyberOS', ' Volume Serial Number is 2026-CW01', '',
        ' Directory of ' + abs, '');
      var dirs = 0, files = 0, bytes = 0;
      if (abs !== 'C:\\') {
        lines.push(fmtStamp(node.modified) + '    <DIR>          .');
        lines.push(fmtStamp(node.modified) + '    <DIR>          ..');
        dirs += 2;
      }
      kids.forEach(function (c) {
        if (c.type === 'dir') { dirs++; lines.push(fmtStamp(c.modified) + '    <DIR>          ' + c.name); }
        else {
          files++; bytes += (c.content || '').length;
          lines.push(fmtStamp(c.modified) + '    ' + padL((c.content || '').length, 14) + ' ' + c.name);
        }
      });
      lines.push(padL(files, 16) + ' File(s) ' + padL(bytes, 14) + ' bytes');
      lines.push(padL(dirs, 16) + ' Dir(s)  84,210,000,000 bytes free');
    }
    if (opts.recurse) {
      kids.filter(function (c) { return c.type === 'dir'; }).forEach(function (c) {
        lines.push('', dirListing(ctx, resolvePath(abs, c.name), opts));
      });
    }
    return lines.join('\r\n');
  }
  function matchInDir(ctx, patternPath) {
    /* Returns [{node, abs}] supporting * and ? in the last segment. */
    var abs = resolvePath(ctx.cwd, patternPath, ctx.pc);
    if (!/[*?]/.test(abs)) {
      var n = nodeAt(ctx.pc, abs);
      return n ? [{ node: n, abs: abs }] : [];
    }
    var parent = parentPath(abs), pat = baseName(abs);
    var pnode = nodeAt(ctx.pc, parent);
    if (!pnode || pnode.type !== 'dir') return [];
    return pnode.children.filter(function (c) { return wildcardMatch(pat, c.name); })
      .map(function (c) { return { node: c, abs: resolvePath(parent, c.name) }; });
  }
  function cloneNode(node) { return JSON.parse(JSON.stringify(node)); }
  function copyInto(ctx, srcAbs, destAbs) {
    var src = nodeAt(ctx.pc, srcAbs);
    if (!src) return { ok: false, error: 'The system cannot find the file specified.' };
    var destNode = nodeAt(ctx.pc, destAbs);
    var finalAbs = destAbs;
    if (destNode && destNode.type === 'dir') finalAbs = resolvePath(destAbs, src.name);
    var parent = nodeAt(ctx.pc, parentPath(finalAbs));
    if (!parent || parent.type !== 'dir') return { ok: false, error: 'The system cannot find the path specified.' };
    var copy = cloneNode(src); copy.name = baseName(finalAbs); copy.modified = nowIso();
    parent.children = parent.children.filter(function (c) {
      return c.name.toLowerCase() !== copy.name.toLowerCase();
    });
    parent.children.push(copy); saveFs(ctx.pc);
    return { ok: true, path: finalAbs };
  }

  /* ---- file commands ---- */
  def(['dir', 'ls', 'Get-ChildItem', 'gci'], 'Lists files and folders. Usage: dir [path] [/b] [/s]', function (ctx, args) {
    var pos = positional(args);
    var bare = hasFlag(args, ['/b', '-Name']);
    var recurse = hasFlag(args, ['/s', '-Recurse', '-r']);
    var target = pos[0] || ctx.cwd;
    if (/[*?]/.test(target)) {
      var hits = matchInDir(ctx, target);
      if (!hits.length) return ctx.shell === 'ps' ? '' : 'File Not Found';
      return hits.map(function (h) { return h.node.name; }).join('\r\n');
    }
    var abs = resolvePath(ctx.cwd, target, ctx.pc);
    var out = dirListing(ctx, abs, { bare: bare, recurse: recurse });
    if (out == null) return notFoundPath(ctx.shell, abs);
    return out;
  });
  def(['cd', 'chdir', 'Set-Location', 'sl'], 'Changes folder. Usage: cd <path>', function (ctx, args) {
    var pos = positional(args);
    if (!pos.length) return ctx.shell === 'cmd' ? ctx.cwd : '';
    var abs = resolvePath(ctx.cwd, pos.join(' '), ctx.pc);
    var node = nodeAt(ctx.pc, abs);
    if (!node) return notFoundPath(ctx.shell, abs);
    if (node.type !== 'dir') return ctx.shell === 'ps'
      ? "Cannot find path '" + abs + "' because it does not exist."
      : 'The directory name is invalid.';
    ctx.cwd = abs;
    return '';
  });
  def(['Push-Location', 'pushd'], 'Saves the current folder and changes to a new one.', function (ctx, args) {
    ctx.session.dirStack = ctx.session.dirStack || [];
    ctx.session.dirStack.push(ctx.cwd);
    var pos = positional(args);
    if (pos.length) {
      var abs = resolvePath(ctx.cwd, pos[0], ctx.pc);
      if (nodeAt(ctx.pc, abs)) ctx.cwd = abs;
    }
    return '';
  });
  def(['Pop-Location', 'popd'], 'Returns to the folder saved by Push-Location.', function (ctx) {
    var st = ctx.session.dirStack || [];
    if (st.length) ctx.cwd = st.pop();
    return '';
  });
  def(['pwd', 'Get-Location', 'gl'], 'Shows the current folder.', function (ctx) {
    return ctx.shell === 'ps' ? '\r\nPath\r\n----\r\n' + ctx.cwd + '\r\n' : ctx.cwd;
  });
  def(['mkdir', 'md', 'New-Item'], 'Creates a folder or file. Usage: mkdir <name>  |  New-Item -ItemType File -Path <name>', function (ctx, args, raw) {
    var type = flagVal(args, ['-ItemType', '-Type']);
    var path = flagVal(args, ['-Path', '-Name', '-LiteralPath']) || positional(args)[0];
    var value = flagVal(args, ['-Value']);
    if (!path) return ctx.shell === 'ps' ? 'New-Item : Missing an argument for parameter \'Path\'.' : 'The syntax of the command is incorrect.';
    var isFile = type && /file/i.test(type);
    var res = isFile ? fsCreateFile(ctx.pc, path, value || '', ctx.cwd)
                     : fsMkdir(ctx.pc, path, ctx.cwd);
    if (!res.ok) {
      if (isFile && res.existed) return '';
      return ctx.shell === 'ps'
        ? 'New-Item : ' + res.error
        : (res.error.indexOf('already exists') >= 0
            ? 'A subdirectory or file ' + path + ' already exists.' : res.error);
    }
    if (ctx.shell === 'ps') {
      var node = res.node;
      return '\r\n    Directory: ' + parentPath(res.path) + '\r\n\r\n' +
        'Mode                 LastWriteTime         Length Name\r\n' +
        '----                 -------------         ------ ----\r\n' +
        (node.type === 'dir' ? 'd----' : '-a---') + '        ' + fmtStamp(node.modified) +
        '  ' + padL(node.type === 'file' ? (node.content || '').length : '', 10) + ' ' + node.name + '\r\n';
    }
    return '';
  });
  def(['rmdir', 'rd', 'Remove-Item', 'rm', 'del', 'erase', 'ri'], 'Deletes a file or folder (moves it to Recycle Bin). Usage: del <file>', function (ctx, args) {
    var pos = positional(args);
    if (!pos.length) return 'The syntax of the command is incorrect.';
    var errors = [];
    pos.forEach(function (p) {
      var hits = matchInDir(ctx, p);
      if (!hits.length) { errors.push(notFoundPath(ctx.shell, resolvePath(ctx.cwd, p, ctx.pc))); return; }
      hits.forEach(function (h) {
        var r = fsRemove(ctx.pc, h.abs, HOME, hasFlag(args, ['-Force']) && false);
        if (!r.ok) errors.push(r.error);
      });
    });
    return errors.join('\r\n');
  });
  def(['copy', 'Copy-Item', 'cp', 'cpi'], 'Copies a file. Usage: copy <source> <destination>', function (ctx, args) {
    var dest = flagVal(args, ['-Destination']);
    var pos = positional(args);
    var src = flagVal(args, ['-Path', '-LiteralPath']) || pos[0];
    if (!dest) dest = pos[1];
    if (!src || !dest) return 'The syntax of the command is incorrect.';
    var hits = matchInDir(ctx, src);
    if (!hits.length) return 'The system cannot find the file specified.';
    var destAbs = resolvePath(ctx.cwd, dest, ctx.pc);
    var msgs = [];
    hits.forEach(function (h) {
      var r = copyInto(ctx, h.abs, destAbs);
      if (!r.ok) msgs.push(r.error);
      else if (ctx.shell === 'cmd') msgs.push('        1 file(s) copied.');
    });
    return msgs.join('\r\n');
  });
  def(['move', 'Move-Item', 'mv', 'mi'], 'Moves a file or folder. Usage: move <source> <destination>', function (ctx, args) {
    var dest = flagVal(args, ['-Destination']);
    var pos = positional(args);
    var src = flagVal(args, ['-Path', '-LiteralPath']) || pos[0];
    if (!dest) dest = pos[1];
    if (!src || !dest) return 'The syntax of the command is incorrect.';
    var hits = matchInDir(ctx, src);
    if (!hits.length) return 'The system cannot find the file specified.';
    var destAbs = resolvePath(ctx.cwd, dest, ctx.pc);
    var msgs = [];
    hits.forEach(function (h) {
      var r = copyInto(ctx, h.abs, destAbs);
      if (!r.ok) { msgs.push(r.error); return; }
      fsRemove(ctx.pc, h.abs, HOME, true);
      if (ctx.shell === 'cmd') msgs.push('        1 file(s) moved.');
    });
    return msgs.join('\r\n');
  });
  def(['ren', 'rename', 'Rename-Item', 'rni'], 'Renames a file or folder. Usage: ren <old> <new>', function (ctx, args) {
    var newName = flagVal(args, ['-NewName']);
    var pos = positional(args);
    var src = flagVal(args, ['-Path', '-LiteralPath']) || pos[0];
    if (!newName) newName = pos[1];
    if (!src || !newName) return 'The syntax of the command is incorrect.';
    var r = fsRename(ctx.pc, src, newName, ctx.cwd);
    return r.ok ? '' : r.error;
  });
  def(['type', 'cat', 'Get-Content', 'gc'], 'Shows the text inside a file. Usage: type <file>', function (ctx, args) {
    var path = flagVal(args, ['-Path', '-LiteralPath']) || positional(args)[0];
    if (!path) return 'The syntax of the command is incorrect.';
    var content = fsRead(ctx.pc, path, ctx.cwd);
    if (content == null) {
      return ctx.shell === 'ps'
        ? "Get-Content : Cannot find path '" + resolvePath(ctx.cwd, path, ctx.pc) + "' because it does not exist."
        : 'The system cannot find the file specified.';
    }
    var tail = flagVal(args, ['-Tail']);
    if (tail) {
      var lines = content.split(/\r?\n/);
      content = lines.slice(-Math.max(1, parseInt(tail, 10) || 10)).join('\r\n');
    }
    return content.replace(/\r?\n/g, '\r\n');
  });
  def(['echo', 'Write-Host', 'Write-Output', 'write'], 'Prints text. Usage: echo <text>  (use > file to save)', function (ctx, args, raw) {
    var text = raw.replace(/^\s*(echo|write-host|write-output|write)\b/i, '').trim();
    text = text.replace(/^-Object\s+/i, '');
    if ((text.charAt(0) === '"' && text.charAt(text.length - 1) === '"') ||
        (text.charAt(0) === "'" && text.charAt(text.length - 1) === "'")) {
      text = text.slice(1, -1);
    }
    if (ctx.shell === 'cmd' && /^on$/i.test(text)) return 'ECHO is on.';
    if (ctx.shell === 'cmd' && text === '') return 'ECHO is on.';
    return text;
  });
  def(['Set-Content', 'sc'], 'Writes text to a file, replacing it. Usage: Set-Content -Path <file> -Value <text>', function (ctx, args) {
    var path = flagVal(args, ['-Path', '-LiteralPath']) || positional(args)[0];
    var value = flagVal(args, ['-Value']);
    if (value == null) value = positional(args).slice(1).join(' ');
    if (!path) return 'Set-Content : Missing an argument for parameter \'Path\'.';
    var r = fsWrite(ctx.pc, path, value, ctx.cwd);
    return r.ok ? '' : 'Set-Content : ' + r.error;
  });
  def(['Add-Content', 'ac'], 'Adds text to the end of a file. Usage: Add-Content -Path <file> -Value <text>', function (ctx, args) {
    var path = flagVal(args, ['-Path', '-LiteralPath']) || positional(args)[0];
    var value = flagVal(args, ['-Value']);
    if (value == null) value = positional(args).slice(1).join(' ');
    if (!path) return 'Add-Content : Missing an argument for parameter \'Path\'.';
    var existing = fsRead(ctx.pc, path, ctx.cwd);
    var prefix = existing && !/\n$/.test(existing) ? '\r\n' : '';
    var r = fsAppend(ctx.pc, path, prefix + value + '\r\n', ctx.cwd);
    return r.ok ? '' : 'Add-Content : ' + r.error;
  });
  def(['tree'], 'Shows the folder tree. Usage: tree [path] [/F]', function (ctx, args) {
    var pos = positional(args);
    var out = fsTree(ctx.pc, pos[0] || ctx.cwd, ctx.cwd, hasFlag(args, ['/f', '/F']));
    return out == null ? notFoundPath(ctx.shell, pos[0] || ctx.cwd)
      : 'Folder PATH listing\r\n' + out;
  });
  def(['attrib'], 'Shows file attributes. Usage: attrib [file]', function (ctx, args) {
    var pos = positional(args);
    var hits = matchInDir(ctx, pos[0] || '*');
    if (!hits.length) return 'File not found - ' + (pos[0] || '');
    return hits.map(function (h) {
      return (h.node.type === 'file' ? 'A            ' : '     D       ') + h.abs;
    }).join('\r\n');
  });
  def(['findstr', 'Select-String', 'sls'], 'Searches text in files. Usage: findstr <text> <file>', function (ctx, args, raw, pipeIn) {
    var pattern = flagVal(args, ['-Pattern']);
    var path = flagVal(args, ['-Path', '-LiteralPath']);
    var pos = positional(args);
    if (!pattern) pattern = pos[0];
    if (!path) path = pos[1];
    if (!pattern) return 'FINDSTR: No search strings';
    var re;
    try { re = new RegExp(pattern, 'i'); } catch (e) { re = new RegExp(escRe(pattern), 'i'); }
    if (pipeIn != null) {
      return pipeIn.split(/\r?\n/).filter(function (l) { return re.test(l); }).join('\r\n');
    }
    if (!path) return 'FINDSTR: Cannot open ' + (path || '');
    var hits = matchInDir(ctx, path);
    var out = [];
    hits.forEach(function (h) {
      if (h.node.type !== 'file') return;
      (h.node.content || '').split(/\r?\n/).forEach(function (line) {
        if (re.test(line)) out.push(h.node.name + ':' + line);
      });
    });
    return out.join('\r\n');
  });
  def(['find'], 'Searches text in a file. Usage: find "text" <file>', function (ctx, args) {
    var pos = positional(args);
    if (pos.length < 2) return 'FIND: Parameter format not correct';
    var content = fsRead(ctx.pc, pos[1], ctx.cwd);
    if (content == null) return 'FIND: ' + pos[1] + ': No such file';
    var lines = content.split(/\r?\n/).filter(function (l) {
      return l.toLowerCase().indexOf(pos[0].toLowerCase()) >= 0;
    });
    return '\r\n---------- ' + baseName(pos[1]).toUpperCase() + '\r\n' + lines.join('\r\n');
  });
  def(['notepad'], 'Opens Notepad. Usage: notepad [file]', function (ctx, args) {
    var pos = positional(args);
    var path = pos[0] ? resolvePath(ctx.cwd, pos[0], ctx.pc) : null;
    if (path && !nodeAt(ctx.pc, path)) fsCreateFile(ctx.pc, path, '', HOME);
    return { output: '', action: { type: 'openNotepad', path: path } };
  });
  def(['Test-Path'], 'Tests if a path exists. Usage: Test-Path <path>', function (ctx, args) {
    var pos = positional(args);
    return pos.length && nodeAt(ctx.pc, resolvePath(ctx.cwd, pos[0], ctx.pc)) ? 'True' : 'False';
  });
  def(['Resolve-Path'], 'Shows the full path. Usage: Resolve-Path <path>', function (ctx, args) {
    var pos = positional(args);
    return pos.length ? resolvePath(ctx.cwd, pos[0], ctx.pc) : ctx.cwd;
  });
  def(['Get-Item', 'gi'], 'Shows details of a file or folder.', function (ctx, args) {
    var pos = positional(args);
    var abs = resolvePath(ctx.cwd, pos[0] || ctx.cwd, ctx.pc);
    var node = nodeAt(ctx.pc, abs);
    if (!node) return notFoundPath(ctx.shell, abs);
    return '    Directory: ' + parentPath(abs) + '\r\n\r\n' +
      (node.type === 'dir' ? 'd----' : '-a---') + '        ' + fmtStamp(node.modified) +
      '  ' + padL(node.type === 'file' ? (node.content || '').length : '', 10) + ' ' + node.name;
  });
  def(['cls', 'clear', 'Clear-Host'], 'Clears the screen.', function () {
    return { output: '', clear: true };
  });
  def(['exit', 'quit'], 'Closes this window.', function () {
    return { output: '', exit: true };
  });
  def(['history', 'Get-History'], 'Shows commands typed in this session.', function (ctx) {
    var h = ctx.session.history || [];
    if (!h.length) return '';
    if (ctx.shell === 'ps') {
      return '  Id CommandLine\r\n  -- -----------\r\n' + h.map(function (c, i) {
        return padL(i + 1, 4) + ' ' + c;
      }).join('\r\n');
    }
    return h.map(function (c, i) { return (i + 1) + '  ' + c; }).join('\r\n');
  });
  def(['Clear-History'], 'Clears command history.', function (ctx) {
    ctx.session.history = [];
    return '';
  });
  def(['set'], 'Shows environment variables, or sets one: set NAME=value', function (ctx, args, raw) {
    var rest = raw.replace(/^\s*set\b/i, '').trim();
    if (rest && rest.indexOf('=') > 0) {
      var idx = rest.indexOf('=');
      ctx.session.vars[rest.slice(0, idx).trim().toUpperCase()] = rest.slice(idx + 1).trim();
      ctx.session.vars[rest.slice(0, idx).trim()] = rest.slice(idx + 1).trim();
      return '';
    }
    var id = ctx.id;
    var vars = {
      COMPUTERNAME: id.name, USERNAME: 'Student', USERPROFILE: HOME, HOME: HOME,
      HOMEDRIVE: 'C:', HOMEPATH: '\\Users\\Student', SystemRoot: 'C:\\Windows',
      OS: 'CyberOS', PROCESSOR_ARCHITECTURE: 'AMD64', NUMBER_OF_PROCESSORS: '8',
      PATH: 'C:\\Windows\\System32;C:\\Windows;C:\\Program Files\\CyberOS Apps'
    };
    Object.keys(ctx.session.vars || {}).forEach(function (k) { vars[k] = ctx.session.vars[k]; });
    if (rest) {
      var found = Object.keys(vars).filter(function (k) {
        return k.toLowerCase().indexOf(rest.toLowerCase()) === 0;
      });
      if (!found.length) return 'Environment variable ' + rest + ' not defined';
      return found.map(function (k) { return k + '=' + vars[k]; }).join('\r\n');
    }
    return Object.keys(vars).sort().map(function (k) { return k + '=' + vars[k]; }).join('\r\n');
  });
  def(['Get-Variable', 'gv'], 'Shows variables.', function (ctx, args) {
    var pos = positional(args);
    var vars = ctx.session.vars || {};
    if (pos.length) {
      return vars[pos[0]] !== undefined ? pos[0] + ' = ' + vars[pos[0]] : '';
    }
    return Object.keys(vars).map(function (k) { return k + ' = ' + vars[k]; }).join('\r\n');
  });
  def(['Measure-Object', 'measure'], 'Counts lines from the previous command (use with |).', function (ctx, args, raw, pipeIn) {
    var count = pipeIn ? pipeIn.split(/\r?\n/).filter(Boolean).length : 0;
    return '\r\nCount    : ' + count + '\r\nAverage  : \r\nSum      : \r\nMaximum  : \r\nMinimum  : \r\nProperty : \r\n';
  });
  def(['more', 'Out-Host', 'Format-Table', 'ft', 'Format-List', 'fl'], 'Shows output from the previous command.', function (ctx, args, raw, pipeIn) {
    return pipeIn || '';
  });
  def(['start', 'Start-Process', 'saps'], 'Opens an app. Usage: start notepad | explorer | settings | security', function (ctx, args) {
    var pos = positional(args);
    var app = (pos[0] || '').toLowerCase();
    var map = { notepad: 'notepad', explorer: 'explorer', settings: 'settings',
      security: 'security', powershell: 'powershell', cmd: 'cmd', browser: 'browser',
      calc: 'calculator', calculator: 'calculator', mspaint: 'notepad' };
    if (map[app]) return { output: '', action: { type: 'openApp', app: map[app] } };
    return 'The system cannot find the file ' + (pos[0] || '') + '.';
  });
  def(['explorer'], 'Opens File Explorer.', function () {
    return { output: '', action: { type: 'openApp', app: 'explorer' } };
  });
  def(['control'], 'Opens Settings.', function () {
    return { output: '', action: { type: 'openApp', app: 'settings' } };
  });
  def(['calc', 'calculator'], 'Opens Calculator.', function () {
    return { output: '', action: { type: 'openApp', app: 'calculator' } };
  });
  def(['title', 'color', 'prompt', 'mode', 'pause', 'rem', '::'], 'Console setting (accepted).', function () { return ''; });
  def(['whoami'], 'Shows the signed-in user.', function (ctx, args) {
    if (hasFlag(args, ['/all'])) {
      return 'USER INFORMATION\r\n----------------\r\n\r\nUser Name              SID\r\n' +
        '====================== =============================================\r\n' +
        ctx.id.name.toLowerCase() + '\\student        S-1-5-21-2026-1201-1001';
    }
    return ctx.id.name.toLowerCase() + '\\student';
  });
  def(['hostname'], 'Shows this computer name.', function (ctx) { return ctx.id.name; });
  def(['ver'], 'Shows the CyberOS version.', function () {
    return '\r\nCyberOS [Version 1.0.2026]\r\n';
  });
  def(['date', 'Get-Date'], 'Shows the current date and time.', function (ctx, args) {
    var d = new Date();
    if (ctx.shell === 'ps' || hasFlag(args, [])) {
      var fmt = flagVal(args, ['-Format']);
      if (fmt) return d.toISOString().slice(0, 10);
      return '\r\n' + fmtDate(d) + ' ' + fmtTime(d) + '\r\n';
    }
    return 'The current date is: ' + fmtDate(d);
  });
  def(['time'], 'Shows the current time.', function () {
    return 'The current time is: ' + fmtTime(new Date());
  });
  def(['systeminfo', 'Get-ComputerInfo'], 'Shows system information.', function (ctx) {
    var s = getSettings(ctx.pc);
    return [
      'Host Name:                 ' + ctx.id.name,
      'OS Name:                   CyberOS Pro',
      'OS Version:                1.0.2026 Build 2026',
      'OS Manufacturer:           Cyber World',
      'System Manufacturer:       Cyber World Labs',
      'System Model:              Virtual PC',
      'Processor(s):              CyberCore i5, 8 cores, 3.40 GHz',
      'Total Physical Memory:     16,384 MB',
      'Available Physical Memory: 9,412 MB',
      'Network Adapter:           CyberOS Gigabit Ethernet (' +
        (isConnected(ctx.pc) ? 'Connected, ' + s.ip : 'Disconnected') + ')',
      'Domain:                    cyberworld.local'
    ].join('\r\n');
  });
  def(['tasklist', 'Get-Process', 'gps', 'ps'], 'Lists running processes.', function (ctx) {
    var rt = pcRuntime(ctx.pc);
    var rows = PROCESSES.filter(function (p) { return !rt.killed[p[0]]; });
    if (ctx.shell === 'ps') {
      return ' NPM(K)    PM(M)      WS(M)     CPU(s)      Id  ProcessName\r\n' +
        ' ------    -----      -----     ------      --  -----------\r\n' +
        rows.map(function (p) {
          return padL(12, 7) + padL(p[2], 9) + padL(p[2] + 8, 11) + padL('1.20', 11) +
            padL(p[0], 8) + '  ' + p[1].replace(/\.exe$/i, '');
        }).join('\r\n');
    }
    return 'Image Name                     PID Session Name        Mem Usage\r\n' +
      '========================= ======== ================ ============\r\n' +
      rows.map(function (p) {
        return pad(p[1], 26) + padL(p[0], 8) + ' Console            ' + padL((p[2] * 1024).toLocaleString('en-US'), 10) + ' K';
      }).join('\r\n');
  });
  def(['Stop-Process', 'kill', 'taskkill'], 'Stops a process. Usage: Stop-Process -Name <name>  |  taskkill /IM <name>', function (ctx, args) {
    var name = flagVal(args, ['-Name', '/IM', '-ProcessName']) || positional(args)[0];
    var pid = flagVal(args, ['-Id', '/PID']);
    var rt = pcRuntime(ctx.pc);
    var hit = PROCESSES.filter(function (p) {
      return (pid && String(p[0]) === String(pid)) ||
        (name && p[1].toLowerCase().replace(/\.exe$/, '') === String(name).toLowerCase().replace(/\.exe$/, ''));
    })[0];
    if (!hit) return ctx.shell === 'ps'
      ? 'Stop-Process : Cannot find a process with the name "' + (name || pid) + '".'
      : 'ERROR: The process "' + (name || pid) + '" not found.';
    if (hit[0] < 1000) return 'Access is denied. System processes cannot be stopped.';
    rt.killed[hit[0]] = true;
    return ctx.shell === 'cmd' ? 'SUCCESS: The process "' + hit[1] + '" with PID ' + hit[0] + ' has been terminated.' : '';
  });
  def(['Get-Service', 'gsv'], 'Lists services.', function (ctx, args) {
    var rt = pcRuntime(ctx.pc);
    var pos = positional(args);
    var names = Object.keys(rt.services).filter(function (n) {
      return !pos.length || n.toLowerCase().indexOf(pos[0].toLowerCase()) >= 0;
    });
    return 'Status   Name               DisplayName\r\n------   ----               -----------\r\n' +
      names.map(function (n) {
        return pad(rt.services[n], 9) + pad(n.replace(/\s/g, ''), 19) + n;
      }).join('\r\n');
  });
  function serviceChange(ctx, args, to) {
    var name = flagVal(args, ['-Name']) || positional(args).join(' ');
    var rt = pcRuntime(ctx.pc);
    var hit = Object.keys(rt.services).filter(function (n) {
      return n.toLowerCase() === String(name).toLowerCase() ||
        n.replace(/\s/g, '').toLowerCase() === String(name).toLowerCase();
    })[0];
    if (!hit) return 'Cannot find any service with service name \'' + name + '\'.';
    rt.services[hit] = to;
    return '';
  }
  def(['Start-Service', 'sasv'], 'Starts a service. Usage: Start-Service -Name "Print Spooler"', function (ctx, args) {
    return serviceChange(ctx, args, 'Running');
  });
  def(['Stop-Service', 'spsv'], 'Stops a service. Usage: Stop-Service -Name "Print Spooler"', function (ctx, args) {
    return serviceChange(ctx, args, 'Stopped');
  });
  def(['Restart-Service'], 'Restarts a service.', function (ctx, args) {
    return serviceChange(ctx, args, 'Running');
  });
  def(['Get-EventLog', 'Get-WinEvent'], 'Shows recent system events.', function (ctx, args) {
    var newest = parseInt(flagVal(args, ['-Newest', '-MaxEvents']) || '8', 10);
    var events = [
      ['Information', 6005, 'The Event log service was started.'],
      ['Information', 1001, 'CyberOS started successfully on ' + ctx.id.name + '.'],
      ['Information', 7036, 'The DHCP Client service entered the running state.'],
      ['Information', 4201, isConnected(ctx.pc)
        ? 'Network adapter Ethernet0 connected at 1.0 Gbps.'
        : 'Network adapter Ethernet0 is disconnected.'],
      ['Information', 1002, 'CyberDefend real-time protection is on.'],
      ['Warning', 1014, 'Name resolution for the name cyberworld.local timed out (no DNS server reachable).'],
      ['Information', 6006, 'The Event log service was stopped.'],
      ['Information', 1074, 'The process explorer.exe has initiated a restart.']
    ];
    return '   Index Time          EntryType   Source                 InstanceID Message\r\n' +
      '   ----- ----          ---------   ------                 ---------- -------\r\n' +
      events.slice(0, Math.max(1, newest)).map(function (e, i) {
        return padL(1000 - i, 8) + ' ' + fmtStamp() + '  ' + pad(e[0], 12) +
          pad('CyberOS', 23) + padL(e[1], 10) + ' ' + e[2];
      }).join('\r\n');
  });
  def(['shutdown', 'Restart-Computer', 'Stop-Computer'], 'Shuts down or restarts this PC (closes to the hall / reboots).', function (ctx, args, raw) {
    var restart = /restart|\/r\b/i.test(raw);
    return { output: restart ? 'Restarting...' : 'Shutting down...',
      action: { type: restart ? 'restart' : 'shutdown' } };
  });
  def(['Get-Uptime'], 'Shows how long this PC has been on.', function () {
    return 'Uptime: 2 hours, 14 minutes';
  });

  /* ---- network commands ---- */
  def(['ping', 'Test-Connection'], 'Tests if a device can be reached. Usage: ping [-n count] <host>', function (ctx, args) {
    var count = parseInt(flagVal(args, ['-n', '-Count', '-count']) || '4', 10);
    var host = flagVal(args, ['-ComputerName', '-TargetName']) || positional(args)[0];
    if (!host) return ctx.shell === 'ps'
      ? 'Test-Connection : Cannot validate argument on parameter \'ComputerName\'.'
      : 'Usage: ping [-n count] target_name';
    if (ctx.shell === 'ps' && ctx.cmdName === 'test-connection') {
      var raw = pingResult(ctx, host, count);
      var ok = /Reply from .*bytes=32/.test(raw);
      var target = resolveTarget(ctx.pc, host);
      if (!ok) return raw;
      var rows = [];
      for (var i = 0; i < count; i++) {
        rows.push(pad(ctx.id.name, 14) + pad(target ? target.ip : host, 16) + '32' + padL(i + 1, 8));
      }
      return 'Source        Destination     IPV4Address      Bytes    Time(ms)\r\n' +
        '------        -----------     -----------      -----    --------\r\n' +
        rows.map(function (r, i) {
          return pad(ctx.id.name, 14) + pad(host, 16) + pad(target ? target.ip : host, 17) + '32' + padL(i + 1, 10);
        }).join('\r\n');
    }
    return pingResult(ctx, host, count);
  });
  def(['tracert', 'traceroute'], 'Traces the route to a host. Usage: tracert <host>', function (ctx, args) {
    var host = positional(args)[0];
    if (!host) return 'Usage: tracert target_name';
    var target = resolveTarget(ctx.pc, host);
    if (!target) return 'Unable to resolve target system name ' + host + '.';
    var lines = ['', 'Tracing route to ' + target.name + ' [' + target.ip + ']',
      'over a maximum of 30 hops:', ''];
    if (target.obj === ctx.pc) {
      lines.push('  1    <1 ms    <1 ms    <1 ms  ' + target.name + ' [' + target.ip + ']');
    } else if (!isConnected(ctx.pc) || !target.obj || !reachable(ctx.pc, target.obj)) {
      lines.push('  1     *        *        *     Request timed out.',
        '  2     *        *        *     Request timed out.');
      lines.push('', 'Trace complete. No path was found — check the cables.');
      return lines.join('\r\n');
    } else {
      var path = pathTo(ctx.pc, target.obj).slice(1);
      path.forEach(function (obj, i) {
        var hopId = identityFor(obj);
        var ms = i + 1;
        lines.push(padL(i + 1, 3) + '    ' + ms + ' ms    ' + ms + ' ms    ' + (ms + 1) +
          ' ms  ' + hopId.name + ' [' + hopId.ip + ']');
      });
    }
    lines.push('', 'Trace complete.');
    return lines.join('\r\n');
  });
  def(['ipconfig'], 'Shows IP configuration. Usage: ipconfig [/all] [/release] [/renew] [/flushdns]', function (ctx, args) {
    var lower = args.map(function (a) { return a.toLowerCase(); });
    if (lower.indexOf('/flushdns') >= 0) {
      return '\r\nCyberOS IP Configuration\r\n\r\nSuccessfully flushed the DNS Resolver Cache.';
    }
    if (lower.indexOf('/release') >= 0) {
      ctx.id.released = true;
      return ipconfigText(ctx, false) + '\r\n\r\nThe IP address has been released.';
    }
    if (lower.indexOf('/renew') >= 0) {
      ctx.id.released = false;
      return ipconfigText(ctx, false) + (isConnected(ctx.pc)
        ? '\r\n\r\nThe IP address has been renewed.'
        : '\r\n\r\nNo cable is connected, so no address could be renewed.');
    }
    return ipconfigText(ctx, lower.indexOf('/all') >= 0);
  });
  def(['arp'], 'Shows the ARP table. Usage: arp -a', function (ctx) {
    var s = getSettings(ctx.pc);
    var lines = ['', 'Interface: ' + (ctx.id.released ? '0.0.0.0' : s.ip) + ' --- 0x6',
      '  Internet Address      Physical Address      Type'];
    var seen = {};
    neighbours(ctx.pc).forEach(function (o) {
      var n = identityFor(o); seen[n.ip] = n;
    });
    var gw = gatewayObj();
    if (gw && reachable(ctx.pc, gw)) { var gi = identityFor(gw); seen[gi.ip] = gi; }
    /* Devices reached through a switch (for example PC-02) are learned too. */
    allIdentities().forEach(function (n) {
      if (n.obj && n.obj !== ctx.pc && n.ip !== s.ip && reachable(ctx.pc, n.obj)) seen[n.ip] = n;
    });
    delete seen[s.ip];
    Object.keys(seen).sort(function (a, b) {
      var pa = a.split('.').map(Number), pb = b.split('.').map(Number);
      for (var i = 0; i < 4; i++) if (pa[i] !== pb[i]) return pa[i] - pb[i];
      return 0;
    }).forEach(function (ip) {
      lines.push('  ' + pad(ip, 22) + pad(seen[ip].mac.replace(/:/g, '-').toLowerCase(), 22) + 'dynamic');
    });
    lines.push('  ' + pad('192.168.1.255', 22) + pad('ff-ff-ff-ff-ff-ff', 22) + 'static');
    lines.push('  ' + pad('224.0.0.22', 22) + pad('01-00-5e-00-00-16', 22) + 'static');
    if (!isConnected(ctx.pc)) lines.push('', 'No cable is connected, so no neighbours were learned.');
    return lines.join('\r\n');
  });
  def(['netstat'], 'Shows network connections. Usage: netstat -an', function (ctx) {
    var s = getSettings(ctx.pc);
    var lines = ['', 'Active Connections', '',
      '  Proto  Local Address          Foreign Address        State'];
    [[135, 'LISTENING'], [445, 'LISTENING'], [3389, 'LISTENING'], [5040, 'LISTENING']]
      .forEach(function (p) {
        lines.push('  TCP    ' + pad('0.0.0.0:' + p[0], 23) + pad('0.0.0.0:0', 23) + p[1]);
      });
    neighbours(ctx.pc).forEach(function (o, i) {
      var n = identityFor(o);
      lines.push('  TCP    ' + pad(s.ip + ':' + (52000 + i * 137), 23) +
        pad(n.ip + ':445', 23) + 'ESTABLISHED');
    });
    lines.push('  UDP    ' + pad('0.0.0.0:53', 23) + pad('*:*', 23) + '');
    lines.push('  UDP    ' + pad(s.ip + ':137', 23) + pad('*:*', 23) + '');
    return lines.join('\r\n');
  });
  function dnsLookup(ctx, host) {
    var target = resolveTarget(ctx.pc, host);
    if (target) return { ip: target.ip, name: target.name };
    if (validIp(String(host))) return { ip: host, name: host };
    var h = 0, s = String(host);
    for (var i = 0; i < s.length; i++) h = ((h * 33) + s.charCodeAt(i)) >>> 0;
    return { ip: '93.184.' + (h % 200 + 10) + '.' + (h % 240 + 5), name: host, external: true };
  }
  def(['nslookup', 'Resolve-DnsName'], 'Looks up a DNS name. Usage: nslookup <name>', function (ctx, args) {
    var host = positional(args)[0];
    if (!host) return 'Usage: nslookup <name>';
    var s = getSettings(ctx.pc);
    var gw = gatewayObj();
    var dnsReachable = isConnected(ctx.pc) && gw && reachable(ctx.pc, gw) &&
      !(getLabState().dnsBroken && s.dns !== (getLabState().dnsCorrect || '192.168.1.1'));
    var result = dnsLookup(ctx, host);
    if (ctx.shell === 'ps' && ctx.cmdName === 'resolve-dnsname') {
      return 'Name                                     Type   TTL   Section    IPAddress\r\n' +
        '----                                     ----   ---   -------    ---------\r\n' +
        pad(host, 41) + 'A      3600  Answer     ' + result.ip;
    }
    var lines = ['Server:  ' + (gw ? identityFor(gw).name + '.cyberworld.local' : 'cyberworld.local'),
      'Address:  ' + s.dns, ''];
    if (!dnsReachable && !resolveTarget(ctx.pc, host)) {
      lines.push('*** ' + s.dns + ' can\'t find ' + host + ': No response from server',
        'Connect this PC to the network so it can reach the DNS server.');
      return lines.join('\r\n');
    }
    lines.push('Name:    ' + host, 'Address:  ' + result.ip);
    return lines.join('\r\n');
  });
  def(['Test-NetConnection', 'tnc'], 'Tests a connection and port. Usage: Test-NetConnection <host> [-Port 80]', function (ctx, args) {
    var host = flagVal(args, ['-ComputerName']) || positional(args)[0];
    var port = flagVal(args, ['-Port']);
    if (!host) return 'Test-NetConnection : Missing host name.';
    var target = resolveTarget(ctx.pc, host);
    var pingOk = false, tcpOk = false;
    if (target && target.obj) {
      var pathOk = target.obj === ctx.pc || (isConnected(ctx.pc) && reachable(ctx.pc, target.obj));
      var tId = identityFor(target.obj);
      var fw = tId.isEnd && target.obj !== ctx.pc && getSettings(target.obj).firewallOn;
      pingOk = pathOk && !fw && !ctx.id.released;
      var openPorts = [80, 443, 53, 445, 3389, 22];
      tcpOk = pathOk && !fw && (!port || openPorts.indexOf(parseInt(port, 10)) >= 0);
    } else if (target && validIp(host)) {
      pingOk = tcpOk = isConnected(ctx.pc);
    }
    var lines = [
      'ComputerName           : ' + host,
      'RemoteAddress          : ' + (target ? target.ip : host),
      'InterfaceAlias         : Ethernet0',
      'SourceAddress          : ' + getSettings(ctx.pc).ip,
      'PingSucceeded          : ' + (pingOk ? 'True' : 'False'),
      'PingReplyDetails (RTT) : ' + (pingOk ? '2 ms' : '0 ms')
    ];
    if (port) {
      lines.push('RemotePort             : ' + port);
      lines.push('TcpTestSucceeded       : ' + (tcpOk ? 'True' : 'False'));
    }
    if (!pingOk) lines.push('', 'Hint: check the cable, the IP address, and the firewall on the target.');
    return lines.join('\r\n');
  });
  def(['route', 'Get-NetRoute'], 'Shows the routing table. Usage: route print', function (ctx) {
    var s = getSettings(ctx.pc);
    if (ctx.shell === 'ps' && ctx.cmdName === 'get-netroute') {
      return 'ifIndex DestinationPrefix                              NextHop                                  RouteMetric ifMetric PolicyStore\r\n' +
        '------- -----------------                              -------                                  ----------- -------- -----------\r\n' +
        '6       0.0.0.0/0                                      ' + pad(s.gateway, 41) + '0           25       ActiveStore\r\n' +
        '6       192.168.1.0/24                                 0.0.0.0                                  256         25       ActiveStore';
    }
    return ['===========================================================================',
      'Interface List',
      '  6...' + ctx.id.mac.replace(/:/g, '') + ' ......CyberOS Gigabit Ethernet Adapter',
      '  1...........................Software Loopback Interface 1',
      '===========================================================================',
      '',
      'IPv4 Route Table',
      '===========================================================================',
      'Active Routes:',
      'Network Destination        Netmask          Gateway       Interface  Metric',
      '          0.0.0.0          0.0.0.0      ' + pad(s.gateway, 14) + pad(s.ip, 12) + '25',
      '        127.0.0.0        255.0.0.0         On-link         127.0.0.1    331',
      '      192.168.1.0    255.255.255.0         On-link        ' + pad(s.ip, 12) + '281',
      '    192.168.1.255  255.255.255.255         On-link        ' + pad(s.ip, 12) + '281',
      '===========================================================================',
      'Persistent Routes:',
      '  None'].join('\r\n');
  });
  def(['Get-NetAdapter'], 'Shows network adapters.', function (ctx) {
    var up = isConnected(ctx.pc);
    return 'Name                      InterfaceDescription                    ifIndex Status       MacAddress             LinkSpeed\r\n' +
      '----                      --------------------                    ------- ------       ----------             ---------\r\n' +
      pad('Ethernet0', 26) + pad('CyberOS Gigabit Ethernet Adapter', 40) + pad('6', 8) +
      pad(up ? 'Up' : 'Disconnected', 13) + pad(ctx.id.mac.replace(/:/g, '-'), 23) + (up ? '1 Gbps' : '0 bps');
  });
  def(['Get-NetIPAddress'], 'Shows IP addresses.', function (ctx) {
    var s = getSettings(ctx.pc);
    return 'IPAddress         : ' + (ctx.id.released ? '0.0.0.0' : s.ip) + '\r\n' +
      'InterfaceIndex    : 6\r\nInterfaceAlias    : Ethernet0\r\n' +
      'AddressFamily     : IPv4\r\nPrefixLength      : 24\r\n' +
      'SubnetMask        : ' + s.mask + '\r\nDefaultGateway    : ' + s.gateway + '\r\n' +
      'DnsServers        : ' + s.dns;
  });
  def(['Get-NetIPConfiguration'], 'Shows IP configuration (PowerShell).', function (ctx) {
    return ipconfigText(ctx, true);
  });
  def(['netsh'], 'Network shell. Try: netsh interface ip show config', function (ctx, args, raw) {
    var low = raw.toLowerCase();
    var s = getSettings(ctx.pc);
    if (/advfirewall.*show/.test(low)) {
      var on = getSettings(ctx.pc).firewallOn;
      return 'Domain Profile Settings:\r\n----------------------------------------------------------------------\r\n' +
        'State                                 ' + (on ? 'ON' : 'OFF') + '\r\n' +
        'Private Profile Settings:\r\n----------------------------------------------------------------------\r\n' +
        'State                                 ' + (on ? 'ON' : 'OFF') + '\r\n' +
        'Public Profile Settings:\r\n----------------------------------------------------------------------\r\n' +
        'State                                 ' + (on ? 'ON' : 'OFF') + '\r\nOk.';
    }
    if (/advfirewall.*set.*state\s+(off|on)/.test(low)) {
      var turnOn = /state\s+on/.test(low);
      updateSettings(ctx.pc, { firewallOn: turnOn });
      return 'Ok.\r\nFirewall is now ' + (turnOn ? 'ON' : 'OFF') + ' on ' + ctx.id.name + '.';
    }
    if (/interface.*show.*(config|address)/.test(low) || /interface ip show/.test(low)) {
      return 'Configuration for interface "Ethernet0"\r\n' +
        '    DHCP enabled:                         Yes\r\n' +
        '    IP Address:                           ' + (ctx.id.released ? '0.0.0.0' : s.ip) + '\r\n' +
        '    Subnet Prefix:                        192.168.1.0/24 (mask ' + s.mask + ')\r\n' +
        '    Default Gateway:                      ' + s.gateway + '\r\n' +
        '    DNS servers configured through DHCP:  ' + s.dns;
    }
    if (/interface show interface/.test(low)) {
      return 'Admin State    State          Type             Interface Name\r\n' +
        '-------------------------------------------------------------------------\r\n' +
        'Enabled        ' + pad(isConnected(ctx.pc) ? 'Connected' : 'Disconnected', 15) +
        'Dedicated        Ethernet0';
    }
    if (/wlan show/.test(low)) {
      var wifi = getLabState().wifi || {};
      if (wifi.ssid) return 'There is 1 interface on the system:\r\n\r\n    Name                   : Wi-Fi\r\n    State                  : connected\r\n    SSID                   : ' + wifi.ssid + '\r\n    Band                   : ' + (wifi.band || '5 GHz') + '\r\n    Channel                : ' + (wifi.channel || 36) + '\r\n    Signal                 : 92%';
      return 'There is no wireless interface on this PC. It uses an Ethernet cable.';
    }
    return 'The following commands are available:\r\n' +
      'netsh interface ip show config\r\nnetsh interface show interface\r\n' +
      'netsh advfirewall show allprofiles\r\nnetsh advfirewall set allprofiles state off';
  });
  def(['getmac'], 'Shows the MAC address.', function (ctx) {
    return '\r\nPhysical Address    Transport Name\r\n' +
      '=================== ==========================================================\r\n' +
      ctx.id.mac.replace(/:/g, '-') + '   \\Device\\Tcpip_{CYBEROS-ETHERNET0}';
  });
  def(['net'], 'Network commands. Try: net user, net share, net view', function (ctx, args) {
    var sub = (args[0] || '').toLowerCase();
    if (sub === 'user') {
      if (args[1]) {
        return 'User name                    ' + args[1] + '\r\n' +
          'Full Name                    Student\r\nAccount active               Yes\r\n' +
          'Local Group Memberships      *Administrators\r\nThe command completed successfully.';
      }
      return 'User accounts for \\\\' + ctx.id.name + '\r\n' +
        '-------------------------------------------------------------------------------\r\n' +
        'Administrator            Guest                    Student\r\n' +
        'The command completed successfully.';
    }
    if (sub === 'share') {
      return 'Share name   Resource                        Remark\r\n' +
        '-------------------------------------------------------------------------------\r\n' +
        'C$           C:\\                             Default share\r\n' +
        'ADMIN$       C:\\Windows                      Remote Admin\r\n' +
        'Users        C:\\Users                        \r\n' +
        'The command completed successfully.';
    }
    if (sub === 'view') {
      var lines = ['Server Name            Remark', '---------------------------------------------'];
      allIdentities().forEach(function (id) {
        if (id.obj !== ctx.pc && reachable(ctx.pc, id.obj)) {
          lines.push('\\\\' + pad(id.name, 22) + id.label);
        }
      });
      lines.push('The command completed successfully.');
      return lines.join('\r\n');
    }
    if (sub === 'start' || sub === 'stop') {
      var rt = pcRuntime(ctx.pc);
      var svc = args.slice(1).join(' ').replace(/"/g, '');
      var hit = Object.keys(rt.services).filter(function (n) {
        return n.toLowerCase() === svc.toLowerCase();
      })[0];
      if (!hit) return 'The service name is invalid.';
      rt.services[hit] = sub === 'start' ? 'Running' : 'Stopped';
      return 'The ' + hit + ' service was ' + (sub === 'start' ? 'started' : 'stopped') + ' successfully.';
    }
    if (sub === 'accounts') {
      return 'Force user logoff how long after time expires?:       Never\r\n' +
        'Minimum password age (days):                          0\r\n' +
        'Maximum password age (days):                          42\r\n' +
        'The command completed successfully.';
    }
    return 'The syntax of this command is:\r\n\r\nNET [ ACCOUNTS | SHARE | START | STOP | USER | VIEW ]';
  });
  def(['curl', 'Invoke-WebRequest', 'iwr', 'Invoke-RestMethod', 'irm', 'wget'], 'Downloads a page. Usage: curl cyberworld.local', function (ctx, args) {
    var url = positional(args).filter(function (a) { return !/^-/.test(a); })[0] || 'cyberworld.local';
    var host = url.replace(/^https?:\/\//i, '').split('/')[0];
    var target = resolveTarget(ctx.pc, host);
    if (host.toLowerCase() === 'cyberworld.local' || target) {
      if (!isConnected(ctx.pc)) return 'curl: (6) Could not resolve host: ' + host + ' (no cable connected)';
      var gw = gatewayObj();
      if (gw && !reachable(ctx.pc, gw) && host.toLowerCase() === 'cyberworld.local') {
        return 'curl: (7) Failed to connect to ' + host + ': No route to host';
      }
      var ids = allIdentities().map(function (id) {
        return id.name + '  ' + id.ip + '  (' + id.label + ')' +
          (reachable(ctx.pc, id.obj) ? '  reachable' : '  not reachable');
      });
      return 'Cyber World — network status\r\n----------------------------\r\n' + ids.join('\r\n');
    }
    if (!isConnected(ctx.pc)) return 'curl: (6) Could not resolve host: ' + host;
    return '<!doctype html>\r\n<html><head><title>' + host + '</title></head>\r\n' +
      '<body><h1>' + host + '</h1><p>This page was loaded through the gateway ' +
      getSettings(ctx.pc).gateway + '.</p></body></html>';
  });
  def(['ssh', 'telnet', 'ftp'], 'Connects to another device (simulated).', function (ctx, args, raw) {
    var host = positional(args)[0] || '';
    host = host.split('@').pop();
    var target = resolveTarget(ctx.pc, host);
    if (!target || !target.obj || !reachable(ctx.pc, target.obj)) {
      return 'Could not connect to ' + host + ': Connection timed out. Check the cable path.';
    }
    return 'Connected to ' + target.name + ' (' + target.ip + ').\r\n' +
      'This is a simulated session inside Cyber World. Type exit in the real device console to manage it.';
  });
  def(['Get-MpComputerStatus'], 'Shows antivirus status.', function (ctx) {
    var s = getSettings(ctx.pc);
    return 'AntivirusEnabled              : True\r\n' +
      'RealTimeProtectionEnabled     : True\r\n' +
      'FirewallEnabled               : ' + (s.firewallOn ? 'True' : 'False') + '\r\n' +
      'AntivirusSignatureLastUpdated : ' + fmtDate(new Date()) + '\r\n' +
      'QuickScanEndTime              : ' + (s.lastScan || 'Never');
  });
  def(['Start-MpScan'], 'Runs a quick virus scan.', function (ctx) {
    var count = countFiles(getFs(ctx.pc).root);
    updateSettings(ctx.pc, { lastScan: new Date().toISOString() });
    return 'Quick scan complete. Scanned ' + count + ' files. No threats were found.';
  });

  /* ---- help ---- */
  function helpText(ctx, topic) {
    if (topic) {
      var entry = COMMANDS[String(topic).toLowerCase()];
      if (entry) {
        return 'NAME\r\n    ' + entry.name + '\r\n\r\nSYNOPSIS\r\n    ' + entry.help + '\r\n';
      }
      return 'No help is available for "' + topic + '". Type help to see all commands.';
    }
    var seen = {}, names = [];
    Object.keys(COMMANDS).forEach(function (k) {
      var n = COMMANDS[k].name;
      if (!seen[n]) { seen[n] = true; names.push(n); }
    });
    names.sort(function (a, b) { return a.toLowerCase().localeCompare(b.toLowerCase()); });
    var lines = ctx.shell === 'ps'
      ? ['CyberOS PowerShell — available commands:', '']
      : ['For more information on a specific command, type HELP command-name', ''];
    var row = '';
    names.forEach(function (n) {
      if (row.length + n.length + 2 > 76) { lines.push(row); row = ''; }
      row += pad(n, 22);
    });
    if (row) lines.push(row);
    lines.push('', 'Try: ipconfig, ping 192.168.1.1, dir, Get-Process, help ping');
    return lines.join('\r\n');
  }

  def(['lab'], 'Part A lab console. Try: lab show vlan | lab vlan assign pc-01 10 | lab route add 192.168.2.0/24 via 192.168.1.1 | lab dns set 192.168.1.1 | lab dhcp renew | lab wifi set ssid CyberWorld channel 36 | lab frame show | lab show mac', function (ctx, args, raw) {
    var lab = getLabState();
    var a = args.map(function (x) { return String(x).toLowerCase(); });
    function save(patch) { lab = setLabState(patch); }
    if (a[0] === 'show' && a[1] === 'vlan' || a[0] === 'vlan' && a[1] === 'show') {
      var v = lab.vlan || {};
      var rows = Object.keys(v).sort().map(function (k) {
        return pad(k.toUpperCase(), 16) + 'VLAN ' + v[k];
      });
      return ['VLAN Name                 Status    Ports',
        '---- -------------------- --------- -------------------------------',
        '1    default              active    (unassigned ports)',
        '10   Students             active',
        '20   Teachers             active', ''].concat(
        rows.length ? ['Assignments:'].concat(rows) : ['No PC is assigned to a VLAN yet. Try: lab vlan assign pc-01 10']).join('\r\n');
    }
    if (a[0] === 'vlan' && a[1] === 'assign' && a[2] && a[3]) {
      var vlan = lab.vlan || {}; vlan[labKey(a[2])] = a[3]; save({ vlan: vlan });
      return a[2].toUpperCase() + ' is now in VLAN ' + a[3] + '. Run lab show vlan to verify.';
    }
    if (a[0] === 'show' && (a[1] === 'mac' || a[1] === 'mac-address-table')) {
      var lines = ['          Mac Address Table', '-------------------------------------------',
        'Vlan    Mac Address       Type        Ports', '----    -----------       --------    -----'];
      allIdentities().forEach(function (n, i) {
        if (n.obj && n.obj !== ctx.pc && reachable(ctx.pc, n.obj)) {
          lines.push(pad(String((lab.vlan || {})[labKey(n.name)] || 1), 8) +
            pad(n.mac.toLowerCase(), 18) + pad('DYNAMIC', 12) + 'Fa0/' + (i + 1));
        }
      });
      if (lines.length === 4) lines.push('No MAC addresses learned yet. Connect a cable and ping first.');
      return lines.join('\r\n');
    }
    if (a[0] === 'frame' && a[1] === 'show') {
      var gw2 = gatewayObj(); var dst = gw2 ? identityFor(gw2).mac : 'FF:FF:FF:FF:FF:FF';
      return ['Ethernet II frame (this PC to the gateway):',
        '  Preamble        : 7 bytes + Start Frame Delimiter',
        '  Destination MAC : ' + dst,
        '  Source MAC      : ' + ctx.id.mac,
        '  EtherType       : 0x0800 (IPv4)',
        '  Payload         : IP packet (46 to 1500 bytes)',
        '  FCS             : CRC-32 error check',
        'Switches forward this frame by Destination MAC. Routers read the IP packet inside.'].join('\r\n');
    }
    if (a[0] === 'route' && a[1] === 'add' && a[2]) {
      var via = a[3] === 'via' ? a[4] : getSettings(ctx.pc).gateway;
      var routes = lab.routes || [];
      if (!routes.some(function (r) { return r.network === a[2]; })) routes.push({ network: a[2], via: via });
      save({ routes: routes });
      return 'Route added: ' + a[2] + ' via ' + via + '. Run route print or ping the other network.';
    }
    if (a[0] === 'show' && a[1] === 'route') {
      var rl = ['Routing table (lab):', '  ' + subnetOf(getSettings(ctx.pc).ip, getSettings(ctx.pc).mask) + '/24  directly connected',
        '  0.0.0.0/0  via ' + getSettings(ctx.pc).gateway + ' (default route)'];
      (lab.routes || []).forEach(function (r) { rl.push('  ' + r.network + '  via ' + r.via); });
      return rl.join('\r\n');
    }
    if (a[0] === 'dns' && a[1] === 'set' && a[2]) {
      updateSettings(ctx.pc, { dns: a[2] });
      if (a[2] === (lab.dnsCorrect || '192.168.1.1')) save({ dnsBroken: false });
      return 'DNS server set to ' + a[2] + '. Test it: nslookup cyberworld.local';
    }
    if (a[0] === 'dhcp' && a[1] === 'renew') {
      if (!isConnected(ctx.pc)) return 'DHCP failed: no cable is connected. Connect the PC to the Switch first.';
      var offer = lab.dhcpOffer || { ip: '192.168.1.10', mask: '255.255.255.0', gateway: '192.168.1.1', dns: '192.168.1.1' };
      updateSettings(ctx.pc, offer); ctx.id.released = false;
      save({ dhcpBroken: false, dnsBroken: false });
      return ['DHCP Discover -> Offer -> Request -> Acknowledge (DORA) complete.',
        '  IPv4 Address : ' + offer.ip, '  Subnet Mask  : ' + offer.mask,
        '  Gateway      : ' + offer.gateway, '  DNS Server   : ' + offer.dns].join('\r\n');
    }
    if (a[0] === 'wifi' && a[1] === 'set') {
      var wifi = lab.wifi || {};
      for (var i = 2; i < a.length; i++) {
        if (a[i] === 'ssid' && a[i + 1]) wifi.ssid = args[i + 1];
        if (a[i] === 'channel' && a[i + 1]) wifi.channel = a[i + 1];
        if (a[i] === 'band' && a[i + 1]) wifi.band = args[i + 1] + ' GHz';
      }
      if (!wifi.ssid) wifi.ssid = 'CyberWorld';
      if (!wifi.channel) wifi.channel = 36;
      if (!wifi.band) wifi.band = Number(wifi.channel) > 14 ? '5 GHz' : '2.4 GHz';
      save({ wifi: wifi });
      return 'Access point configured: SSID ' + wifi.ssid + ', ' + wifi.band + ', channel ' + wifi.channel +
        '. Verify: netsh wlan show interfaces';
    }
    if (a[0] === 'show' && a[1] === 'wifi') {
      var w = lab.wifi || {};
      return w.ssid ? 'SSID: ' + w.ssid + '\r\nBand: ' + (w.band || '5 GHz') + '\r\nChannel: ' + (w.channel || 36)
        : 'Wi-Fi is not configured yet. Try: lab wifi set ssid CyberWorld channel 36';
    }
    return 'Part A lab console commands:\r\n  lab show vlan\r\n  lab vlan assign pc-01 10\r\n  lab show mac\r\n  lab frame show\r\n  lab route add 192.168.2.0/24 via 192.168.1.1\r\n  lab show route\r\n  lab dns set 192.168.1.1\r\n  lab dhcp renew\r\n  lab wifi set ssid CyberWorld channel 36\r\n  lab show wifi';
  });
  def(['show'], 'Switch/router style show commands (lab). Try: show vlan | show mac address-table | show ip route', function (ctx, args, raw) {
    var low = raw.toLowerCase();
    if (/vlan/.test(low)) return runLabShow(ctx, 'vlan');
    if (/mac/.test(low)) return runLabShow(ctx, 'mac');
    if (/route/.test(low)) return runLabShow(ctx, 'route');
    return 'Try: show vlan | show mac address-table | show ip route';
  });
  function runLabShow(ctx, what) {
    var lab = getLabState();
    if (what === 'vlan') {
      var v = lab.vlan || {};
      var rows = Object.keys(v).sort().map(function (k) { return pad(k.toUpperCase(), 16) + 'VLAN ' + v[k]; });
      return ['VLAN Name                 Status    Ports',
        '---- -------------------- --------- -------------------------------',
        '1    default              active', '10   Students             active',
        '20   Teachers             active', ''].concat(
        rows.length ? ['Assignments:'].concat(rows) : ['No assignments yet.']).join('\r\n');
    }
    if (what === 'route') {
      var rl = ['Codes: C - connected, S - static, O - OSPF, * - default',
        'C    ' + subnetOf(getSettings(ctx.pc).ip, getSettings(ctx.pc).mask) + '/24 is directly connected, Ethernet0',
        'S*   0.0.0.0/0 via ' + getSettings(ctx.pc).gateway];
      (lab.routes || []).forEach(function (r) { rl.push('S    ' + r.network + ' via ' + r.via); });
      return rl.join('\r\n');
    }
    var lines = ['          Mac Address Table', '-------------------------------------------',
      'Vlan    Mac Address       Type        Ports'];
    allIdentities().forEach(function (n, i) {
      if (n.obj && n.obj !== ctx.pc && reachable(ctx.pc, n.obj)) {
        lines.push(pad(String((lab.vlan || {})[labKey(n.name)] || 1), 8) +
          pad(n.mac.toLowerCase(), 18) + pad('DYNAMIC', 12) + 'Fa0/' + (i + 1));
      }
    });
    return lines.join('\r\n');
  }

  def(['help', 'Get-Help', 'man'], 'Shows help. Usage: help [command]', function (ctx, args) {
    var pos = positional(args);
    return helpText(ctx, pos[0]);
  });
  def(['Get-Command', 'gcm'], 'Lists available commands.', function (ctx, args) {
    var pos = positional(args);
    var seen = {}, names = [];
    Object.keys(COMMANDS).forEach(function (k) {
      var n = COMMANDS[k].name;
      if (!seen[n] && (!pos.length || n.toLowerCase().indexOf(pos[0].toLowerCase()) >= 0)) {
        seen[n] = true; names.push(n);
      }
    });
    names.sort();
    return 'CommandType     Name                                               Version    Source\r\n' +
      '-----------     ----                                               -------    ------\r\n' +
      names.map(function (n) {
        return pad(/^[A-Z][a-z]+-/.test(n) ? 'Cmdlet' : 'Application', 16) + pad(n, 51) + '1.0        CyberOS';
      }).join('\r\n');
  });

  function unknownCommand(ctx, word) {
    var best = null, bestDist = 99;
    Object.keys(COMMANDS).forEach(function (k) {
      var d = editDistance(word.toLowerCase(), k);
      if (k.indexOf(word.toLowerCase()) === 0) d = Math.min(d, 1);
      if (d < bestDist) { bestDist = d; best = COMMANDS[k].name; }
    });
    var suggestion = (best && bestDist <= 3)
      ? '\r\nDid you mean \'' + best + '\'? Type help ' + best + ' for usage.' : '';
    if (ctx.shell === 'ps') {
      return word + ' : The term \'' + word + '\' is not recognized as the name of a cmdlet, ' +
        'function, script file, or operable program. Check the spelling of the name, or if a ' +
        'path was included, verify that the path is correct and try again.' + suggestion;
    }
    return '\'' + word + '\' is not recognized as an internal or external command,\r\n' +
      'operable program or batch file.' + suggestion;
  }

  function runSingle(ctx, segment, pipeIn) {
    var line = segment.trim();
    if (!line) return { output: pipeIn || '' };
    /* PowerShell assignment: $x = "text" */
    var assign = line.match(/^\$([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.+)$/);
    if (assign) {
      var val = assign[2].trim().replace(/^["']|["']$/g, '');
      ctx.session.vars[assign[1]] = expandVars(val, ctx);
      return { output: '' };
    }
    line = expandVars(line, ctx);
    /* Redirection > file / >> file (outside quotes) */
    var redir = null, redirAppend = false, redirFile = null;
    var inQ = null;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (inQ) { if (ch === inQ) inQ = null; continue; }
      if (ch === '"' || ch === "'") { inQ = ch; continue; }
      if (ch === '>') {
        redirAppend = line[i + 1] === '>';
        redir = line.slice(0, i).trim();
        redirFile = line.slice(i + (redirAppend ? 2 : 1)).trim().replace(/^["']|["']$/g, '');
        break;
      }
    }
    var cmdLine = redir != null ? redir : line;
    var tokens = tokenize(cmdLine);
    if (!tokens.length) return { output: '' };
    var word = tokens[0];
    /* Drive switch like D: */
    if (/^[a-zA-Z]:$/.test(word)) {
      if (/^c:$/i.test(word)) { ctx.cwd = 'C:\\'; return { output: '' }; }
      return { output: 'The system cannot find the drive specified.' };
    }
    var entry = COMMANDS[word.toLowerCase()];
    if (!entry) {
      /* Running a file by name, e.g. notes.txt or .\script */
      var asPath = resolvePath(ctx.cwd, word, ctx.pc);
      var node = nodeAt(ctx.pc, asPath);
      if (node && node.type === 'file') {
        return { output: '', action: { type: 'openNotepad', path: asPath } };
      }
      return { output: unknownCommand(ctx, word) };
    }
    ctx.cmdName = word.toLowerCase();
    var result = entry.fn(ctx, tokens.slice(1), cmdLine, pipeIn);
    if (typeof result === 'string') result = { output: result };
    result = result || { output: '' };
    if (redirFile) {
      var content = (result.output || '') + '\r\n';
      var r = redirAppend ? fsAppend(ctx.pc, redirFile, content, ctx.cwd)
                          : fsWrite(ctx.pc, redirFile, content, ctx.cwd);
      result.output = r.ok ? '' : r.error;
    }
    return result;
  }

  function runCommand(pcObj, shell, line, session) {
    session = session || {};
    if (!session.cwd) session.cwd = HOME;
    if (!session.history) session.history = [];
    if (!session.vars) session.vars = {};
    var id = identityFor(pcObj);
    var ctx = {
      pc: pcObj, id: id, shell: shell === 'ps' ? 'ps' : 'cmd',
      cwd: session.cwd, session: session, cmdName: ''
    };
    var rawLine = String(line == null ? '' : line);
    var trimmed = rawLine.trim();
    var final = { output: '' };
    if (trimmed) {
      session.history.push(trimmed);
      var outputs = [];
      var segments = splitOutside(trimmed, ';');
      if (segments.length === 1) segments = splitOutside(trimmed, '&&');
      for (var s = 0; s < segments.length; s++) {
        var pipeParts = splitOutside(segments[s], '|');
        var pipeIn = null, segResult = { output: '' };
        for (var p = 0; p < pipeParts.length; p++) {
          segResult = runSingle(ctx, pipeParts[p], pipeIn);
          pipeIn = segResult.output;
          if (segResult.clear || segResult.exit || segResult.action) break;
        }
        if (segResult.output) outputs.push(segResult.output);
        if (segResult.clear) final.clear = true;
        if (segResult.exit) final.exit = true;
        if (segResult.action) final.action = segResult.action;
        if (final.exit) break;
      }
      final.output = outputs.join('\r\n');
    }
    session.cwd = ctx.cwd;
    final.cwd = ctx.cwd;
    state.commandsRun.push({ shell: ctx.shell, line: trimmed, output: final.output });
    return final;
  }

  function completeCommand(shell, line, cwd, pc) {
    var text = String(line || '');
    var tokens = text.split(/\s+/);
    var last = tokens[tokens.length - 1] || '';
    var isFirst = tokens.length <= 1;
    var candidates = [];
    if (isFirst) {
      var seen = {};
      Object.keys(COMMANDS).forEach(function (k) {
        var n = COMMANDS[k].name;
        if (!seen[n] && n.toLowerCase().indexOf(last.toLowerCase()) === 0) {
          seen[n] = true; candidates.push(n);
        }
      });
      candidates.sort();
      return candidates;
    }
    if (!pc) return [];
    var slash = Math.max(last.lastIndexOf('\\'), last.lastIndexOf('/'));
    var dirPart = slash >= 0 ? last.slice(0, slash + 1) : '';
    var filePart = slash >= 0 ? last.slice(slash + 1) : last;
    var dirAbs = resolvePath(cwd || HOME, dirPart || '.', pc);
    var kids = fsList(pc, dirAbs, HOME) || [];
    var prefix = text.slice(0, text.length - last.length);
    kids.forEach(function (c) {
      if (c.name.toLowerCase().indexOf(filePart.toLowerCase()) === 0) {
        candidates.push(prefix + dirPart + c.name + (c.type === 'dir' ? '\\' : ''));
      }
    });
    return candidates;
  }
  function commandNames() {
    var seen = {}, out = [];
    Object.keys(COMMANDS).forEach(function (k) {
      if (!seen[COMMANDS[k].name]) { seen[COMMANDS[k].name] = true; out.push(COMMANDS[k].name); }
    });
    return out.sort();
  }

  /* ================= Desktop UI ================= */
  var ui = {
    root: null, desktopEl: null, windowsEl: null, taskbarEl: null, startEl: null,
    ctxMenuEl: null, modalEl: null, pc: null, id: null, windows: {}, z: 10,
    clockTimer: null, selectedIcon: null, zooming: false
  };
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  var ICON_PATHS = {
    pc: '<rect x="3" y="4" width="18" height="12" rx="2" fill="#3b82f6"/><rect x="5" y="6" width="14" height="8" fill="#bfdbfe"/><path d="M9 20h6M12 16v4" stroke="#334155" stroke-width="2"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="#fbbf24"/><path d="M3 10h18v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="#f59e0b"/>',
    recycle: '<path d="M5 7h14l-1.5 12a2 2 0 0 1-2 1.8h-7A2 2 0 0 1 6.5 19z" fill="#94a3b8"/><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" stroke="#64748b" stroke-width="1.8" fill="none"/><path d="M12 10l2.5 4h-5z" fill="#22c55e"/>',
    terminal: '<rect x="3" y="4" width="18" height="16" rx="2" fill="#1e3a5f"/><path d="M7 9l4 3-4 3M13 15h5" stroke="#7dd3fc" stroke-width="2" fill="none" stroke-linecap="round"/>',
    cmd: '<rect x="3" y="4" width="18" height="16" rx="2" fill="#111827"/><path d="M7 9l4 3-4 3M13 15h5" stroke="#e5e7eb" stroke-width="2" fill="none" stroke-linecap="round"/>',
    gear: '<circle cx="12" cy="12" r="3.2" fill="#fff"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" stroke="#64748b" stroke-width="2.4" stroke-linecap="round"/>',
    shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" fill="#22c55e"/><path d="M9 12l2 2 4-4" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
    globe: '<circle cx="12" cy="12" r="9" fill="#0ea5e9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" stroke="#e0f2fe" stroke-width="1.6" fill="none"/>',
    notepad: '<rect x="5" y="3" width="14" height="18" rx="2" fill="#fff" stroke="#cbd5e1"/><path d="M5 3h14v4H5z" fill="#38bdf8"/><path d="M8 11h8M8 14h8M8 17h5" stroke="#94a3b8" stroke-width="1.6"/>',
    file: '<path d="M6 3h8l4 4v14H6z" fill="#fff" stroke="#cbd5e1"/><path d="M14 3v4h4" fill="#e2e8f0"/><path d="M9 12h6M9 15h6" stroke="#94a3b8" stroke-width="1.6"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2" fill="#334155"/><rect x="8" y="6" width="8" height="3" fill="#a7f3d0"/><circle cx="9" cy="13" r="1.3" fill="#e2e8f0"/><circle cx="12" cy="13" r="1.3" fill="#e2e8f0"/><circle cx="15" cy="13" r="1.3" fill="#fbbf24"/><circle cx="9" cy="17" r="1.3" fill="#e2e8f0"/><circle cx="12" cy="17" r="1.3" fill="#e2e8f0"/><circle cx="15" cy="17" r="1.3" fill="#e2e8f0"/>',
    search: '<circle cx="11" cy="11" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    network: '<circle cx="12" cy="5" r="2.4" fill="#38bdf8"/><circle cx="5" cy="19" r="2.4" fill="#38bdf8"/><circle cx="19" cy="19" r="2.4" fill="#38bdf8"/><path d="M12 7v5M12 12L6 17M12 12l6 5" stroke="#38bdf8" stroke-width="1.8"/>',
    drive: '<rect x="3" y="8" width="18" height="9" rx="2" fill="#94a3b8"/><rect x="5" y="10" width="14" height="3" fill="#e2e8f0"/><circle cx="18" cy="15.5" r="1" fill="#22c55e"/>'
  };
  function icon(name, size) {
    size = size || 28;
    return '<svg class="cos-icon-svg" width="' + size + '" height="' + size +
      '" viewBox="0 0 24 24" aria-hidden="true">' + (ICON_PATHS[name] || ICON_PATHS.file) + '</svg>';
  }
  function logoMark(size) {
    size = size || 72;
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" aria-hidden="true">' +
      '<polygon points="50,4 90,27 90,73 50,96 10,73 10,27" fill="none" stroke="#38bdf8" stroke-width="5"/>' +
      '<polygon points="50,24 72,37 72,63 50,76 28,63 28,37" fill="rgba(56,189,248,.25)"/>' +
      '<circle cx="50" cy="50" r="7" fill="#e0f2fe"/></svg>';
  }
  var APPS = {
    thispc: { title: 'This PC', icon: 'pc' },
    explorer: { title: 'File Explorer', icon: 'folder' },
    recycle: { title: 'Recycle Bin', icon: 'recycle' },
    powershell: { title: 'PowerShell', icon: 'terminal' },
    cmd: { title: 'Command Prompt', icon: 'cmd' },
    settings: { title: 'Settings', icon: 'gear' },
    security: { title: 'Security', icon: 'shield' },
    browser: { title: 'Browser', icon: 'globe' },
    notepad: { title: 'Notepad', icon: 'notepad' },
    calculator: { title: 'Calculator', icon: 'calc' }
  };
  var DESKTOP_ICONS = ['thispc', 'explorer', 'recycle', 'powershell', 'cmd',
    'settings', 'security', 'browser', 'notepad'];
  var PINNED = ['explorer', 'powershell', 'cmd', 'settings', 'security', 'browser', 'notepad', 'thispc'];

  function toast(msg) {
    var c = cw();
    if (c && typeof c.showToast === 'function') { try { c.showToast(msg); return; } catch (e) {} }
    if (!ui.root) return;
    var t = el('div', 'cos-toast', esc(msg));
    (ui.screenEl || ui.root).appendChild(t);
    setTimeout(function () { t.remove(); }, 3200);
  }
  function applyTheme() {
    if (!ui.root || !ui.pc) return;
    var s = getSettings(ui.pc);
    ui.root.style.setProperty('--cos-accent', s.accent || '#2563eb');
    ui.desktopEl.className = 'cos-desktop cos-wp-' + (s.wallpaper || 0);
  }
  function recordApp(appId) {
    state.lastApp = appId;
    if (state.openedApps.indexOf(appId) < 0) state.openedApps.push(appId);
  }

  function showDialog(opts) {
    return new Promise(function (resolve) {
      closeModal();
      var overlay = el('div', 'cos-modal-overlay');
      var box = el('div', 'cos-modal');
      var html = '<div class="cos-modal-title">' + esc(opts.title || '') + '</div>';
      if (opts.message) html += '<div class="cos-modal-msg">' + opts.message + '</div>';
      (opts.fields || []).forEach(function (f, i) {
        html += '<label class="cos-field"><span>' + esc(f.label) + '</span>' +
          '<input class="cos-input" data-field="' + i + '" value="' + esc(f.value || '') + '"></label>';
      });
      html += '<div class="cos-modal-buttons"></div>';
      box.innerHTML = html;
      var btnRow = box.querySelector('.cos-modal-buttons');
      (opts.buttons || ['OK']).forEach(function (label) {
        var b = el('button', 'cos-btn' + (label === (opts.buttons || ['OK'])[0] ? ' cos-btn-primary' : ''), esc(label));
        b.onclick = function () {
          var values = {};
          (opts.fields || []).forEach(function (f, i) {
            values[f.key] = box.querySelector('[data-field="' + i + '"]').value;
          });
          closeModal();
          resolve({ button: label, values: values });
        };
        btnRow.appendChild(b);
      });
      overlay.appendChild(box);
      overlay.addEventListener('mousedown', function (e) {
        if (e.target === overlay) { closeModal(); resolve({ button: null, values: {} }); }
      });
      box.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { var first = btnRow.querySelector('button'); if (first) first.click(); }
        e.stopPropagation();
      });
      (ui.screenEl || ui.root).appendChild(overlay);
      ui.modalEl = overlay;
      var firstInput = box.querySelector('input');
      if (firstInput) { firstInput.focus(); firstInput.select(); }
    });
  }
  function closeModal() {
    if (ui.modalEl) { ui.modalEl.remove(); ui.modalEl = null; }
  }

  /* ---- window manager ---- */
  function focusWindow(win) {
    Object.keys(ui.windows).forEach(function (k) {
      ui.windows[k].el.classList.toggle('cos-win-active', ui.windows[k] === win);
      if (ui.windows[k].taskBtn) ui.windows[k].taskBtn.classList.toggle('cos-task-active', ui.windows[k] === win);
    });
    win.el.style.zIndex = ++ui.z;
  }
  function closeWindow(appId) {
    var win = ui.windows[appId];
    if (!win) return;
    if (win.onClose) try { win.onClose(); } catch (e) {}
    win.el.remove();
    if (win.taskBtn) win.taskBtn.remove();
    delete ui.windows[appId];
  }
  function openApp(appId, arg) {
    if (!APPS[appId] || !ui.pc) return null;
    recordApp(appId);
    hideStart(); hideContextMenu();
    var existing = ui.windows[appId];
    if (existing) {
      existing.el.style.display = '';
      focusWindow(existing);
      if (arg !== undefined && existing.onArg) existing.onArg(arg);
      else if (existing.refresh) existing.refresh();
      return existing;
    }
    var app = APPS[appId];
    var winEl = el('div', 'cos-window');
    var count = Object.keys(ui.windows).length;
    var wide = ['explorer', 'settings', 'browser', 'powershell', 'cmd'].indexOf(appId) >= 0;
    /* Windows open inside the monitor screen, never beyond its edges. */
    var areaW = ui.windowsEl.clientWidth || window.innerWidth;
    var areaH = ui.windowsEl.clientHeight || window.innerHeight;
    var winW = Math.min(wide ? 880 : 680, Math.max(280, areaW - 24));
    var winH = Math.min(wide ? 560 : 480, Math.max(240, areaH - 24));
    winEl.style.width = winW + 'px';
    winEl.style.height = winH + 'px';
    winEl.style.left = Math.max(8, Math.min(70 + count * 36, areaW - winW - 8)) + 'px';
    winEl.style.top = Math.max(8, Math.min(36 + count * 28, areaH - winH - 8)) + 'px';
    winEl.innerHTML =
      '<div class="cos-titlebar">' +
        '<span class="cos-title-icon">' + icon(app.icon, 18) + '</span>' +
        '<span class="cos-title-text">' + esc(app.title) + '</span>' +
        '<span class="cos-win-buttons">' +
          '<button class="cos-win-btn" data-act="min" title="Minimize">—</button>' +
          '<button class="cos-win-btn" data-act="max" title="Maximize">▢</button>' +
          '<button class="cos-win-btn cos-win-close" data-act="close" title="Close">✕</button>' +
        '</span></div>' +
      '<div class="cos-win-body"></div>' +
      '<div class="cos-resize"></div>';
    ui.windowsEl.appendChild(winEl);
    var win = {
      appId: appId, el: winEl, body: winEl.querySelector('.cos-win-body'),
      titleEl: winEl.querySelector('.cos-title-text'), data: {}, taskBtn: null,
      refresh: null, onArg: null, onClose: null
    };
    ui.windows[appId] = win;
    /* taskbar button */
    var tb = el('button', 'cos-task-btn', icon(app.icon, 22) + '<span>' + esc(app.title) + '</span>');
    tb.title = app.title;
    tb.onclick = function () {
      if (win.el.style.display === 'none') { win.el.style.display = ''; focusWindow(win); }
      else if (win.el.classList.contains('cos-win-active')) win.el.style.display = 'none';
      else focusWindow(win);
    };
    ui.taskbarEl.querySelector('.cos-task-apps').appendChild(tb);
    win.taskBtn = tb;
    /* window buttons */
    winEl.querySelectorAll('.cos-win-btn').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var act = b.getAttribute('data-act');
        if (act === 'close') closeWindow(appId);
        else if (act === 'min') win.el.style.display = 'none';
        else if (act === 'max') {
          win.el.classList.toggle('cos-win-max');
          b.textContent = win.el.classList.contains('cos-win-max') ? '❐' : '▢';
        }
      });
    });
    winEl.addEventListener('mousedown', function () { focusWindow(win); });
    /* drag */
    var titlebar = winEl.querySelector('.cos-titlebar');
    titlebar.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.cos-win-buttons') || win.el.classList.contains('cos-win-max')) return;
      var startX = e.clientX, startY = e.clientY;
      var origL = winEl.offsetLeft, origT = winEl.offsetTop;
      function move(ev) {
        var maxL = Math.max(0, ui.windowsEl.clientWidth - winEl.offsetWidth);
        var maxT = Math.max(0, ui.windowsEl.clientHeight - winEl.offsetHeight);
        winEl.style.left = Math.min(maxL, Math.max(0, origL + ev.clientX - startX)) + 'px';
        winEl.style.top = Math.min(maxT, Math.max(0, origT + ev.clientY - startY)) + 'px';
      }
      function up() {
        document.removeEventListener('pointermove', move);
        document.removeEventListener('pointerup', up);
      }
      document.addEventListener('pointermove', move);
      document.addEventListener('pointerup', up);
    });
    titlebar.addEventListener('dblclick', function (e) {
      if (!e.target.closest('.cos-win-buttons')) winEl.classList.toggle('cos-win-max');
    });
    /* resize */
    var handle = winEl.querySelector('.cos-resize');
    handle.addEventListener('pointerdown', function (e) {
      e.preventDefault(); e.stopPropagation();
      var startX = e.clientX, startY = e.clientY;
      var origW = winEl.offsetWidth, origH = winEl.offsetHeight;
      function move(ev) {
        var maxW = Math.max(280, ui.windowsEl.clientWidth - winEl.offsetLeft - 4);
        var maxH = Math.max(240, ui.windowsEl.clientHeight - winEl.offsetTop - 4);
        winEl.style.width = Math.min(maxW, Math.max(Math.min(380, maxW), origW + ev.clientX - startX)) + 'px';
        winEl.style.height = Math.min(maxH, Math.max(Math.min(260, maxH), origH + ev.clientY - startY)) + 'px';
      }
      function up() {
        document.removeEventListener('pointermove', move);
        document.removeEventListener('pointerup', up);
      }
      document.addEventListener('pointermove', move);
      document.addEventListener('pointerup', up);
    });
    focusWindow(win);
    RENDER[appId](win, arg);
    return win;
  }

  /* ---- apps ---- */
  var RENDER = {};
  function fileIcon(node, size) {
    if (node.type === 'dir') return icon('folder', size || 34);
    if (/\.(txt|md|log|ini)$/i.test(node.name)) return icon('notepad', size || 34);
    if (/\.(exe|bat|ps1)$/i.test(node.name)) return icon('terminal', size || 34);
    return icon('file', size || 34);
  }
  RENDER.explorer = function (win, arg) {
    var d = win.data;
    if (!d.path) { d.path = HOME; d.view = 'grid'; d.selected = null; d.search = ''; d.network = false; }
    if (arg && arg.path) { d.path = arg.path; d.network = false; }
    if (arg && arg.network) d.network = true;
    win.onArg = function (a) {
      if (a && a.path) { d.path = a.path; d.network = false; }
      if (a && a.network) d.network = true;
      render();
    };
    win.refresh = render;
    var places = [
      ['Home', HOME, 'pc'], ['Desktop', HOME + '\\Desktop', 'folder'],
      ['Documents', HOME + '\\Documents', 'folder'], ['Downloads', HOME + '\\Downloads', 'folder'],
      ['Pictures', HOME + '\\Pictures', 'folder'], ['This PC', 'C:\\', 'drive'],
      ['Network', '__network__', 'network']
    ];
    function currentItems() {
      var items = fsList(ui.pc, d.path, HOME) || [];
      if (d.search) {
        items = items.filter(function (c) {
          return c.name.toLowerCase().indexOf(d.search.toLowerCase()) >= 0;
        });
      }
      return items.slice().sort(function (a, b) {
        if (a.type !== b.type) return a.type === 'dir' ? -1 : 1;
        return a.name.localeCompare(b.name);
      });
    }
    function openItem(node) {
      var abs = resolvePath(d.path, node.name);
      if (node.type === 'dir') { d.path = abs; d.selected = null; d.search = ''; render(); }
      else openApp('notepad', { path: abs });
    }
    function properties(node) {
      var abs = resolvePath(d.path, node.name);
      var size = node.type === 'file' ? (node.content || '').length : fsSize(node);
      showDialog({
        title: node.name + ' Properties',
        message: '<table class="cos-props">' +
          '<tr><td>Type:</td><td>' + (node.type === 'dir' ? 'File folder' : 'Text Document') + '</td></tr>' +
          '<tr><td>Location:</td><td>' + esc(parentPath(abs)) + '</td></tr>' +
          '<tr><td>Size:</td><td>' + size.toLocaleString('en-US') + ' bytes</td></tr>' +
          '<tr><td>Modified:</td><td>' + esc(fmtStamp(node.modified)) + '</td></tr></table>',
        buttons: ['OK']
      });
    }
    function render() {
      win.titleEl.textContent = d.network ? 'Network' : (baseName(d.path) || 'File Explorer');
      var sidebar = places.map(function (p) {
        var active = (p[1] === '__network__' && d.network) || (!d.network && d.path === p[1]);
        return '<button class="cos-side-item' + (active ? ' cos-side-active' : '') +
          '" data-place="' + esc(p[1]) + '">' + icon(p[2], 18) + '<span>' + p[0] + '</span></button>';
      }).join('');
      var main;
      if (d.network) {
        var ids = allIdentities();
        main = '<div class="cos-net-grid">' + ids.map(function (id) {
          var reach = id.obj === ui.pc || reachable(ui.pc, id.obj);
          return '<div class="cos-net-card">' + icon(id.isSwitch || id.isRouter ? 'network' : 'pc', 36) +
            '<div class="cos-net-name">' + esc(id.name) + '</div>' +
            '<div class="cos-net-sub">' + esc(id.label) + '</div>' +
            '<div class="cos-net-sub">' + esc(id.ip) + '</div>' +
            '<span class="cos-badge ' + (reach ? 'cos-badge-ok' : 'cos-badge-off') + '">' +
            (id.obj === ui.pc ? 'This PC' : reach ? 'Reachable' : 'Not reachable') + '</span></div>';
        }).join('') + (ids.length ? '' : '<p class="cos-empty">No devices on the network yet.</p>') + '</div>';
      } else {
        var items = currentItems();
        if (!items.length) {
          main = '<p class="cos-empty">This folder is empty.</p>';
        } else if (d.view === 'grid') {
          main = '<div class="cos-file-grid">' + items.map(function (c) {
            return '<button class="cos-file-item' + (d.selected === c.name ? ' cos-file-selected' : '') +
              '" data-name="' + esc(c.name) + '">' + fileIcon(c, 40) +
              '<span>' + esc(c.name) + '</span></button>';
          }).join('') + '</div>';
        } else {
          main = '<table class="cos-table"><thead><tr><th>Name</th><th>Date modified</th><th>Type</th><th>Size</th></tr></thead><tbody>' +
            items.map(function (c) {
              return '<tr class="cos-file-row' + (d.selected === c.name ? ' cos-file-selected' : '') +
                '" data-name="' + esc(c.name) + '"><td>' + fileIcon(c, 18) + ' ' + esc(c.name) +
                '</td><td>' + esc(fmtStamp(c.modified)) + '</td><td>' +
                (c.type === 'dir' ? 'File folder' : 'Text Document') + '</td><td>' +
                (c.type === 'file' ? (c.content || '').length + ' B' : '') + '</td></tr>';
            }).join('') + '</tbody></table>';
        }
      }
      win.body.innerHTML =
        '<div class="cos-explorer">' +
          '<div class="cos-toolbar">' +
            '<button class="cos-tool" data-act="back" title="Back">←</button>' +
            '<button class="cos-tool" data-act="up" title="Up">↑</button>' +
            '<input class="cos-address" value="' + esc(d.network ? 'Network' : d.path) + '">' +
            '<input class="cos-search" placeholder="Search" value="' + esc(d.search) + '">' +
          '</div>' +
          '<div class="cos-toolbar cos-toolbar-2">' +
            '<button class="cos-tool" data-act="newfolder">+ New folder</button>' +
            '<button class="cos-tool" data-act="newfile">+ New text file</button>' +
            '<button class="cos-tool" data-act="rename">Rename</button>' +
            '<button class="cos-tool" data-act="delete">Delete</button>' +
            '<button class="cos-tool" data-act="props">Properties</button>' +
            '<span class="cos-spacer"></span>' +
            '<button class="cos-tool" data-act="view">' + (d.view === 'grid' ? 'List view' : 'Grid view') + '</button>' +
          '</div>' +
          '<div class="cos-explorer-main">' +
            '<div class="cos-sidebar">' + sidebar + '</div>' +
            '<div class="cos-file-area" tabindex="0">' + main + '</div>' +
          '</div>' +
          '<div class="cos-statusbar">' + (d.network
            ? allIdentities().length + ' device(s) on this network'
            : currentItems().length + ' item(s)' + (d.selected ? '  •  Selected: ' + esc(d.selected) : '')) +
          '</div>' +
        '</div>';
      /* wire events */
      win.body.querySelectorAll('[data-place]').forEach(function (b) {
        b.onclick = function () {
          var p = b.getAttribute('data-place');
          if (p === '__network__') d.network = true;
          else { d.network = false; d.path = p; }
          d.selected = null; d.search = '';
          render();
        };
      });
      var addr = win.body.querySelector('.cos-address');
      addr.addEventListener('keydown', function (e) {
        e.stopPropagation();
        if (e.key === 'Enter') {
          var abs = resolvePath(HOME, addr.value, ui.pc);
          var node = nodeAt(ui.pc, abs);
          if (node && node.type === 'dir') { d.path = abs; d.network = false; render(); }
          else if (node) openApp('notepad', { path: abs });
          else toast('The system cannot find the path specified.');
        }
      });
      var search = win.body.querySelector('.cos-search');
      search.addEventListener('input', function () {
        d.search = search.value;
        var pos = search.selectionStart;
        render();
        var s2 = win.body.querySelector('.cos-search');
        s2.focus(); s2.setSelectionRange(pos, pos);
      });
      search.addEventListener('keydown', function (e) { e.stopPropagation(); });
      win.body.querySelectorAll('[data-name]').forEach(function (item) {
        var name = item.getAttribute('data-name');
        item.addEventListener('click', function () { d.selected = name; render(); });
        item.addEventListener('dblclick', function () {
          var node = nodeAt(ui.pc, resolvePath(d.path, name));
          if (node) openItem(node);
        });
      });
      win.body.querySelector('.cos-file-area').addEventListener('keydown', function (e) {
        if (e.key === 'F2') { e.preventDefault(); doRename(); }
        if (e.key === 'Delete') doDelete();
        if (e.key === 'Enter' && d.selected) {
          var node = nodeAt(ui.pc, resolvePath(d.path, d.selected));
          if (node) openItem(node);
        }
        e.stopPropagation();
      });
      function selectedNode() {
        return d.selected ? nodeAt(ui.pc, resolvePath(d.path, d.selected)) : null;
      }
      function doRename() {
        var node = selectedNode();
        if (!node) { toast('Select a file or folder first.'); return; }
        showDialog({
          title: 'Rename', fields: [{ key: 'name', label: 'New name', value: node.name }],
          buttons: ['Rename', 'Cancel']
        }).then(function (r) {
          if (r.button !== 'Rename') return;
          var res = fsRename(ui.pc, resolvePath(d.path, node.name), r.values.name, HOME);
          if (!res.ok) toast(res.error);
          else d.selected = r.values.name;
          render();
        });
      }
      function doDelete() {
        var node = selectedNode();
        if (!node) { toast('Select a file or folder first.'); return; }
        var res = fsRemove(ui.pc, resolvePath(d.path, node.name), HOME, false);
        if (!res.ok) toast(res.error);
        else { toast(node.name + ' moved to Recycle Bin.'); d.selected = null; }
        render();
        if (ui.windows.recycle) ui.windows.recycle.refresh();
      }
      win.body.querySelectorAll('[data-act]').forEach(function (b) {
        b.onclick = function () {
          var act = b.getAttribute('data-act');
          if (act === 'up') { d.path = parentPath(d.path); d.network = false; render(); }
          else if (act === 'back') { d.path = HOME; d.network = false; render(); }
          else if (act === 'view') { d.view = d.view === 'grid' ? 'list' : 'grid'; render(); }
          else if (act === 'rename') doRename();
          else if (act === 'delete') doDelete();
          else if (act === 'props') {
            var node = selectedNode();
            if (node) properties(node); else toast('Select a file or folder first.');
          } else if (act === 'newfolder' || act === 'newfile') {
            if (d.network) { toast('Open a folder first.'); return; }
            var isFolder = act === 'newfolder';
            showDialog({
              title: isFolder ? 'New folder' : 'New text file',
              fields: [{ key: 'name', label: 'Name', value: isFolder ? 'New folder' : 'New Text Document.txt' }],
              buttons: ['Create', 'Cancel']
            }).then(function (r) {
              if (r.button !== 'Create') return;
              var name = r.values.name.trim();
              if (!isFolder && !/\.[a-z0-9]+$/i.test(name)) name += '.txt';
              var res = isFolder ? fsMkdir(ui.pc, name, d.path)
                                 : fsCreateFile(ui.pc, name, '', d.path);
              if (!res.ok) { toast(res.error); return; }
              state.explorerCreated.push({
                type: isFolder ? 'folder' : 'file', name: name, path: res.path
              });
              d.selected = name;
              render();
            });
          }
        };
      });
    }
    render();
  };

  RENDER.thispc = function (win) {
    function render() {
      var data = getFs(ui.pc);
      var used = 38.4 + fsSize(data.root) / 100000000;
      var total = 120;
      var pct = Math.min(96, Math.round(used * 100 / total));
      win.body.innerHTML =
        '<div class="cos-page"><h2>This PC</h2>' +
        '<div class="cos-drive">' + icon('drive', 44) + '<div class="cos-drive-info">' +
          '<div>Local Disk (C:)</div>' +
          '<div class="cos-bar"><div class="cos-bar-fill" style="width:' + pct + '%"></div></div>' +
          '<div class="cos-sub">' + (total - used).toFixed(1) + ' GB free of ' + total + ' GB</div>' +
        '</div></div>' +
        '<div class="cos-drive">' + icon('drive', 44) + '<div class="cos-drive-info">' +
          '<div>DVD Drive (D:)</div><div class="cos-sub">No disc inserted</div></div></div>' +
        '<h3>Folders</h3><div class="cos-file-grid">' +
        ['Desktop', 'Documents', 'Downloads', 'Pictures', 'Music', 'Videos'].map(function (f) {
          return '<button class="cos-file-item" data-folder="' + f + '">' + icon('folder', 38) +
            '<span>' + f + '</span></button>';
        }).join('') + '</div>' +
        '<h3>Device</h3><table class="cos-props">' +
        '<tr><td>Device name:</td><td>' + esc(ui.id.name) + '</td></tr>' +
        '<tr><td>Model:</td><td>' + esc(ui.id.label) + '</td></tr>' +
        '<tr><td>IP address:</td><td>' + esc(getSettings(ui.pc).ip) + '</td></tr>' +
        '<tr><td>Network:</td><td>' + (isConnected(ui.pc) ? 'Connected' : 'No cable connected') + '</td></tr>' +
        '</table></div>';
      win.body.querySelectorAll('[data-folder]').forEach(function (b) {
        b.ondblclick = b.onclick = function () {
          openApp('explorer', { path: HOME + '\\' + b.getAttribute('data-folder') });
        };
      });
    }
    win.refresh = render;
    render();
  };

  RENDER.recycle = function (win) {
    function render() {
      var items = getFs(ui.pc).recycle;
      win.body.innerHTML =
        '<div class="cos-page"><div class="cos-toolbar">' +
        '<button class="cos-tool" data-act="empty">Empty Recycle Bin</button>' +
        '<span class="cos-sub">' + items.length + ' item(s)</span></div>' +
        (items.length
          ? '<table class="cos-table"><thead><tr><th>Name</th><th>Original location</th><th>Date deleted</th><th></th></tr></thead><tbody>' +
            items.map(function (r, i) {
              return '<tr><td>' + fileIcon(r.node, 18) + ' ' + esc(r.node.name) + '</td><td>' +
                esc(r.from) + '</td><td>' + esc(fmtStamp(r.deleted)) + '</td>' +
                '<td><button class="cos-btn" data-restore="' + i + '">Restore</button></td></tr>';
            }).join('') + '</tbody></table>'
          : '<p class="cos-empty">Recycle Bin is empty.</p>') + '</div>';
      win.body.querySelector('[data-act="empty"]').onclick = function () {
        if (!items.length) return;
        showDialog({ title: 'Empty Recycle Bin',
          message: 'Permanently delete all items in the Recycle Bin?',
          buttons: ['Empty', 'Cancel'] }).then(function (r) {
          if (r.button === 'Empty') { fsEmptyRecycle(ui.pc); render(); }
        });
      };
      win.body.querySelectorAll('[data-restore]').forEach(function (b) {
        b.onclick = function () {
          var res = fsRestore(ui.pc, parseInt(b.getAttribute('data-restore'), 10));
          toast(res.ok ? 'Restored to ' + res.path : res.error);
          render();
          if (ui.windows.explorer) ui.windows.explorer.refresh();
        };
      });
    }
    win.refresh = render;
    render();
  };

  RENDER.notepad = function (win, arg) {
    var d = win.data;
    if (arg && arg.path) d.path = arg.path;
    if (!d.path) d.path = null;
    win.onArg = function (a) { if (a && a.path) { d.path = a.path; render(); } };
    function render() {
      var content = d.path ? (fsRead(ui.pc, d.path, HOME) || '') : (d.draft || '');
      win.titleEl.textContent = (d.path ? baseName(d.path) : 'Untitled') + ' — Notepad';
      win.body.innerHTML =
        '<div class="cos-notepad">' +
          '<div class="cos-toolbar">' +
            '<button class="cos-tool" data-act="new">New</button>' +
            '<button class="cos-tool" data-act="save">Save</button>' +
            '<button class="cos-tool" data-act="saveas">Save as</button>' +
            '<span class="cos-sub">' + esc(d.path || 'Not saved yet') + '</span>' +
            '<span class="cos-spacer"></span><span class="cos-sub" data-count></span>' +
          '</div>' +
          '<textarea class="cos-notepad-text" spellcheck="false">' + esc(content) + '</textarea>' +
        '</div>';
      var ta = win.body.querySelector('.cos-notepad-text');
      var count = win.body.querySelector('[data-count]');
      function updateCount() {
        var words = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0;
        count.textContent = words + ' word(s), ' + ta.value.length + ' character(s)';
      }
      updateCount();
      ta.addEventListener('input', updateCount);
      ta.addEventListener('keydown', function (e) {
        e.stopPropagation();
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
          e.preventDefault(); save();
        }
        if (e.key === 'Tab') {
          e.preventDefault();
          var s = ta.selectionStart;
          ta.setRangeText('    ', s, ta.selectionEnd, 'end');
        }
      });
      function save() {
        if (!d.path) { saveAs(); return; }
        var r = fsWrite(ui.pc, d.path, ta.value, HOME);
        toast(r.ok ? 'Saved ' + d.path : r.error);
        if (ui.windows.explorer) ui.windows.explorer.refresh();
      }
      function saveAs() {
        showDialog({
          title: 'Save as',
          fields: [{ key: 'path', label: 'File path', value: d.path || (HOME + '\\Desktop\\Untitled.txt') }],
          buttons: ['Save', 'Cancel']
        }).then(function (r) {
          if (r.button !== 'Save') return;
          var abs = resolvePath(HOME, r.values.path, ui.pc);
          var res = fsWrite(ui.pc, abs, ta.value, HOME);
          if (!res.ok) { toast(res.error); return; }
          d.path = abs;
          state.explorerCreated.push({ type: 'file', name: baseName(abs), path: abs });
          render();
          if (ui.windows.explorer) ui.windows.explorer.refresh();
        });
      }
      win.body.querySelector('[data-act="save"]').onclick = save;
      win.body.querySelector('[data-act="saveas"]').onclick = saveAs;
      win.body.querySelector('[data-act="new"]').onclick = function () {
        d.path = null; d.draft = ''; render();
      };
      setTimeout(function () { ta.focus(); }, 30);
    }
    win.refresh = render;
    render();
  };

  RENDER.calculator = function (win) {
    var expr = '';
    function render() {
      win.body.innerHTML = '<div class="cos-calc">' +
        '<div class="cos-calc-display">' + esc(expr || '0') + '</div>' +
        '<div class="cos-calc-grid">' +
        ['C', '(', ')', '/', '7', '8', '9', '*', '4', '5', '6', '-',
         '1', '2', '3', '+', '0', '.', '⌫', '='].map(function (k) {
          return '<button class="cos-calc-btn" data-k="' + k + '">' + k + '</button>';
        }).join('') + '</div></div>';
      win.body.querySelectorAll('[data-k]').forEach(function (b) {
        b.onclick = function () {
          var k = b.getAttribute('data-k');
          if (k === 'C') expr = '';
          else if (k === '⌫') expr = expr.slice(0, -1);
          else if (k === '=') {
            try {
              if (!/^[\d+\-*/().\s%]+$/.test(expr)) throw new Error('bad');
              expr = String(Function('"use strict";return (' + expr + ')')());
            } catch (e) { expr = 'Error'; }
          } else expr = (expr === 'Error' ? '' : expr) + k;
          render();
        };
      });
    }
    render();
  };

  RENDER.settings = function (win, arg) {
    var d = win.data;
    if (!d.section) d.section = 'System';
    if (arg && arg.section) d.section = arg.section;
    win.onArg = function (a) { if (a && a.section) { d.section = a.section; render(); } };
    win.refresh = render;
    var sections = ['System', 'Network & Internet', 'Personalization', 'Apps',
      'Accounts', 'Windows Update', 'Privacy & Security'];
    function toggle(label, key, value) {
      return '<div class="cos-setting-row"><span>' + esc(label) + '</span>' +
        '<button class="cos-toggle' + (value ? ' cos-toggle-on' : '') + '" data-toggle="' + key +
        '" aria-label="' + esc(label) + '"><span></span></button></div>';
    }
    function sectionHtml() {
      var s = getSettings(ui.pc), id = ui.id;
      if (d.section === 'System') {
        return '<h2>System</h2><h3>About</h3><table class="cos-props">' +
          '<tr><td>Device name:</td><td>' + esc(id.name) + '</td></tr>' +
          '<tr><td>Model:</td><td>' + esc(id.label) + '</td></tr>' +
          '<tr><td>Processor:</td><td>CyberCore i5, 8 cores, 3.40 GHz</td></tr>' +
          '<tr><td>Installed RAM:</td><td>16.0 GB</td></tr>' +
          '<tr><td>Edition:</td><td>CyberOS Pro</td></tr>' +
          '<tr><td>Version:</td><td>1.0.2026</td></tr>' +
          '<tr><td>System type:</td><td>64-bit operating system</td></tr></table>' +
          '<h3>Display</h3>' + toggle('Night light', 'nightLight', !!s.nightLight) +
          '<div class="cos-setting-row"><span>Brightness</span>' +
          '<input type="range" min="20" max="100" value="' + (s.brightness || 80) + '" data-range="brightness"></div>' +
          '<h3>Sound</h3><div class="cos-setting-row"><span>Volume</span>' +
          '<input type="range" min="0" max="100" value="' + (s.volume || 70) + '" data-range="volume"></div>';
      }
      if (d.section === 'Network & Internet') {
        var connected = isConnected(ui.pc);
        var nb = neighbours(ui.pc).map(function (o) { return identityFor(o).name; });
        return '<h2>Network &amp; Internet</h2>' +
          '<div class="cos-card">' + icon('network', 36) + '<div>' +
            '<div class="cos-card-title">Ethernet0</div>' +
            '<div class="cos-sub">' + (connected
              ? 'Connected' + (nb.length ? ' to ' + esc(nb.join(', ')) : '') + ' • 1.0 Gbps'
              : 'No cable connected — plug in an Ethernet cable in the hall') + '</div>' +
          '</div><span class="cos-badge ' + (connected ? 'cos-badge-ok' : 'cos-badge-off') + '">' +
          (connected ? 'Connected' : 'Disconnected') + '</span></div>' +
          '<h3>IP settings</h3>' +
          '<p class="cos-sub">These settings are used by ipconfig, ping and every network command on this PC.</p>' +
          ['ip', 'mask', 'gateway', 'dns'].map(function (f) {
            var label = { ip: 'IPv4 address', mask: 'Subnet mask', gateway: 'Default gateway', dns: 'Preferred DNS' }[f];
            return '<label class="cos-field"><span>' + label + '</span>' +
              '<input class="cos-input" data-ip="' + f + '" value="' + esc(s[f]) + '"></label>';
          }).join('') +
          '<div class="cos-error" data-ip-error></div>' +
          '<button class="cos-btn cos-btn-primary" data-act="save-ip">Save</button> ' +
          '<button class="cos-btn" data-act="open-network">View network devices</button>' +
          '<h3>Adapter details</h3><table class="cos-props">' +
          '<tr><td>Physical address (MAC):</td><td>' + esc(id.mac) + '</td></tr>' +
          '<tr><td>DNS suffix:</td><td>cyberworld.local</td></tr>' +
          '<tr><td>Firewall:</td><td>' + (s.firewallOn ? 'On' : 'Off') + '</td></tr></table>';
      }
      if (d.section === 'Personalization') {
        return '<h2>Personalization</h2><h3>Background</h3><div class="cos-wp-row">' +
          WALLPAPERS.map(function (name, i) {
            return '<button class="cos-wp-thumb cos-wp-' + i + (s.wallpaper === i ? ' cos-wp-selected' : '') +
              '" data-wp="' + i + '"><span>' + name + '</span></button>';
          }).join('') + '</div><h3>Accent colour</h3><div class="cos-accent-row">' +
          ['#2563eb', '#7c3aed', '#db2777', '#ea580c', '#16a34a', '#0891b2'].map(function (c) {
            return '<button class="cos-accent' + (s.accent === c ? ' cos-accent-selected' : '') +
              '" data-accent="' + c + '" style="background:' + c + '" aria-label="' + c + '"></button>';
          }).join('') + '</div>';
      }
      if (d.section === 'Apps') {
        return '<h2>Apps</h2><h3>Installed apps</h3>' +
          Object.keys(APPS).map(function (k) {
            return '<div class="cos-setting-row"><span>' + icon(APPS[k].icon, 20) + ' ' +
              esc(APPS[k].title) + '</span><button class="cos-btn" data-open-app="' + k + '">Open</button></div>';
          }).join('');
      }
      if (d.section === 'Accounts') {
        return '<h2>Accounts</h2><div class="cos-card"><div class="cos-avatar">S</div><div>' +
          '<div class="cos-card-title">Student</div>' +
          '<div class="cos-sub">Local account • Administrator</div>' +
          '<div class="cos-sub">' + esc(id.name) + '</div></div></div>' +
          '<h3>Sign-in options</h3>' + toggle('Require sign-in after sleep', 'requireSignIn', s.requireSignIn !== false);
      }
      if (d.section === 'Windows Update') {
        return '<h2>Windows Update</h2>' +
          '<div class="cos-card">' + icon('shield', 36) + '<div>' +
          '<div class="cos-card-title" data-update-title>' +
          (s.updateChecked ? 'You are up to date' : 'Check for updates') + '</div>' +
          '<div class="cos-sub" data-update-sub>' +
          (s.updateChecked ? 'Last checked: ' + esc(fmtStamp(s.updateChecked)) : 'CyberOS 1.0.2026') +
          '</div></div></div>' +
          '<div class="cos-bar cos-hidden" data-update-bar><div class="cos-bar-fill" style="width:0%"></div></div>' +
          '<button class="cos-btn cos-btn-primary" data-act="check-update">Check for updates</button>';
      }
      /* Privacy & Security */
      var p = s.privacy || {};
      return '<h2>Privacy &amp; Security</h2><h3>App permissions</h3>' +
        toggle('Location', 'privacy.location', !!p.location) +
        toggle('Camera', 'privacy.camera', !!p.camera) +
        toggle('Microphone', 'privacy.microphone', !!p.microphone) +
        toggle('Diagnostic data', 'privacy.diagnostics', !!p.diagnostics) +
        toggle('Advertising ID', 'privacy.advertisingId', !!p.advertisingId) +
        '<h3>Security</h3><button class="cos-btn" data-open-app="security">Open Virus &amp; Threat Protection</button>';
    }
    function render() {
      var viewName = d.section === 'Network & Internet' ? 'Network' : d.section;
      if (state.settingsViewed.indexOf(viewName) < 0) state.settingsViewed.push(viewName);
      win.body.innerHTML =
        '<div class="cos-settings">' +
          '<div class="cos-sidebar cos-settings-nav">' +
            '<div class="cos-settings-user"><div class="cos-avatar">S</div><div>' +
              '<div>Student</div><div class="cos-sub">' + esc(ui.id.name) + '</div></div></div>' +
            sections.map(function (sec) {
              return '<button class="cos-side-item' + (d.section === sec ? ' cos-side-active' : '') +
                '" data-section="' + esc(sec) + '"><span>' + esc(sec) + '</span></button>';
            }).join('') +
          '</div>' +
          '<div class="cos-page cos-settings-page">' + sectionHtml() + '</div>' +
        '</div>';
      win.body.querySelectorAll('[data-section]').forEach(function (b) {
        b.onclick = function () { d.section = b.getAttribute('data-section'); render(); };
      });
      win.body.querySelectorAll('[data-toggle]').forEach(function (b) {
        b.onclick = function () {
          var key = b.getAttribute('data-toggle');
          var s = getSettings(ui.pc);
          if (key.indexOf('privacy.') === 0) {
            var pk = key.slice(8);
            var patch = { privacy: {} };
            patch.privacy[pk] = !s.privacy[pk];
            updateSettings(ui.pc, patch);
          } else {
            var p2 = {}; p2[key] = !s[key];
            updateSettings(ui.pc, p2);
          }
          render();
        };
      });
      win.body.querySelectorAll('[data-range]').forEach(function (r) {
        r.addEventListener('input', function () {
          var p = {}; p[r.getAttribute('data-range')] = parseInt(r.value, 10);
          updateSettings(ui.pc, p);
        });
      });
      win.body.querySelectorAll('[data-wp]').forEach(function (b) {
        b.onclick = function () {
          updateSettings(ui.pc, { wallpaper: parseInt(b.getAttribute('data-wp'), 10) });
          applyTheme(); render();
        };
      });
      win.body.querySelectorAll('[data-accent]').forEach(function (b) {
        b.onclick = function () {
          updateSettings(ui.pc, { accent: b.getAttribute('data-accent') });
          applyTheme(); render();
        };
      });
      win.body.querySelectorAll('[data-open-app]').forEach(function (b) {
        b.onclick = function () { openApp(b.getAttribute('data-open-app')); };
      });
      var saveBtn = win.body.querySelector('[data-act="save-ip"]');
      if (saveBtn) saveBtn.onclick = function () {
        var patch = {};
        win.body.querySelectorAll('[data-ip]').forEach(function (input) {
          patch[input.getAttribute('data-ip')] = input.value.trim();
        });
        var res = updateSettings(ui.pc, patch);
        var err = win.body.querySelector('[data-ip-error]');
        if (!res.ok) { err.textContent = res.error; return; }
        err.textContent = '';
        toast('IP settings saved. New address: ' + patch.ip);
        updateTaskbarNetwork();
        render();
      };
      var netBtn = win.body.querySelector('[data-act="open-network"]');
      if (netBtn) netBtn.onclick = function () { openApp('explorer', { network: true }); };
      var updBtn = win.body.querySelector('[data-act="check-update"]');
      if (updBtn) updBtn.onclick = function () {
        var bar = win.body.querySelector('[data-update-bar]');
        var fill = bar.querySelector('.cos-bar-fill');
        var title = win.body.querySelector('[data-update-title]');
        bar.classList.remove('cos-hidden');
        title.textContent = 'Checking for updates...';
        updBtn.disabled = true;
        var pct = 0;
        var timer = setInterval(function () {
          pct += 20;
          fill.style.width = Math.min(100, pct) + '%';
          if (pct >= 100) {
            clearInterval(timer);
            updateSettings(ui.pc, { updateChecked: new Date().toISOString() });
            render();
            toast('You are up to date.');
          }
        }, 220);
      };
    }
    render();
  };

  RENDER.security = function (win) {
    var d = win.data;
    if (!d.section) d.section = 'home';
    win.refresh = render;
    function render() {
      var s = getSettings(ui.pc);
      var html;
      if (d.section === 'virus') {
        html = '<button class="cos-back" data-nav="home">← Back</button>' +
          '<h2>Virus &amp; Threat Protection</h2>' +
          '<div class="cos-card cos-card-ok">' + icon('shield', 44) + '<div>' +
            '<div class="cos-card-title">No current threats</div>' +
            '<div class="cos-sub">Last scan: ' + (s.lastScan ? esc(fmtStamp(s.lastScan)) : 'Never') +
            ' • 0 threats found</div></div></div>' +
          '<h3>Current threats</h3><p class="cos-sub">No current threats.</p>' +
          '<button class="cos-btn cos-btn-primary" data-act="scan">Quick scan</button>' +
          '<div class="cos-bar cos-hidden" data-scan-bar><div class="cos-bar-fill" style="width:0%"></div></div>' +
          '<p class="cos-sub" data-scan-status></p>' +
          '<h3>Protection history</h3>' +
          (s.lastScan
            ? '<p class="cos-sub">Quick scan completed ' + esc(fmtStamp(s.lastScan)) + ' — no threats found.</p>'
            : '<p class="cos-sub">No scans yet. Run a quick scan.</p>') +
          '<h3>Virus &amp; threat protection settings</h3>' +
          '<div class="cos-setting-row"><span>Real-time protection</span><span class="cos-badge cos-badge-ok">On</span></div>' +
          '<div class="cos-setting-row"><span>Cloud-delivered protection</span><span class="cos-badge cos-badge-ok">On</span></div>' +
          '<div class="cos-setting-row"><span>Automatic sample submission</span><span class="cos-badge cos-badge-ok">On</span></div>';
      } else if (d.section === 'firewall') {
        html = '<button class="cos-back" data-nav="home">← Back</button>' +
          '<h2>Firewall &amp; Network Protection</h2>' +
          '<div class="cos-card ' + (s.firewallOn ? 'cos-card-ok' : 'cos-card-warn') + '">' +
            icon('shield', 44) + '<div><div class="cos-card-title">Firewall is ' +
            (s.firewallOn ? 'on' : 'off') + '</div>' +
            '<div class="cos-sub">' + (s.firewallOn
              ? 'Incoming ping replies are blocked. Other PCs cannot ping this PC.'
              : 'Other PCs on the network can ping this PC.') + '</div></div></div>' +
          '<div class="cos-setting-row"><span>CyberOS Firewall</span>' +
          '<button class="cos-toggle' + (s.firewallOn ? ' cos-toggle-on' : '') +
          '" data-act="firewall"><span></span></button></div>' +
          '<p class="cos-sub">Try it: turn the firewall off here, then ping this PC (' +
          esc(s.ip) + ') from another PC. Turn it on and ping again.</p>';
      } else if (d.section === 'account') {
        html = '<button class="cos-back" data-nav="home">← Back</button>' +
          '<h2>Account Protection</h2>' +
          '<div class="cos-card cos-card-ok">' + icon('shield', 44) + '<div>' +
          '<div class="cos-card-title">No action needed</div>' +
          '<div class="cos-sub">Signed in as Student (Administrator) on ' + esc(ui.id.name) + '.</div></div></div>';
      } else if (d.section === 'device') {
        html = '<button class="cos-back" data-nav="home">← Back</button>' +
          '<h2>Device Security</h2>' +
          '<div class="cos-card cos-card-ok">' + icon('shield', 44) + '<div>' +
          '<div class="cos-card-title">Your device meets standard hardware security</div>' +
          '<div class="cos-sub">Secure boot is on. Core isolation is on.</div></div></div>';
      } else {
        html = '<h2>Security at a glance</h2>' +
          '<div class="cos-sec-grid">' +
          [['virus', 'Virus & Threat Protection', 'No current threats', true],
           ['firewall', 'Firewall & Network Protection', s.firewallOn ? 'Firewall is on' : 'Firewall is off', s.firewallOn],
           ['account', 'Account Protection', 'No action needed', true],
           ['device', 'Device Security', 'Standard hardware security', true]].map(function (c) {
            return '<button class="cos-sec-card" data-nav="' + c[0] + '">' + icon('shield', 36) +
              '<span class="cos-sec-title">' + c[1] + '</span>' +
              '<span class="cos-sub">' + c[2] + '</span>' +
              '<span class="cos-badge ' + (c[3] ? 'cos-badge-ok' : 'cos-badge-warn') + '">' +
              (c[3] ? '✓ Protected' : '! Attention') + '</span></button>';
          }).join('') + '</div>';
      }
      win.body.innerHTML = '<div class="cos-page">' + html + '</div>';
      win.body.querySelectorAll('[data-nav]').forEach(function (b) {
        b.onclick = function () { d.section = b.getAttribute('data-nav'); render(); };
      });
      var fw = win.body.querySelector('[data-act="firewall"]');
      if (fw) fw.onclick = function () {
        updateSettings(ui.pc, { firewallOn: !getSettings(ui.pc).firewallOn });
        toast('Firewall is now ' + (getSettings(ui.pc).firewallOn ? 'ON' : 'OFF') + ' on ' + ui.id.name + '.');
        render();
      };
      var scan = win.body.querySelector('[data-act="scan"]');
      if (scan) scan.onclick = function () {
        var total = Math.max(20, countFiles(getFs(ui.pc).root));
        var bar = win.body.querySelector('[data-scan-bar]');
        var fill = bar.querySelector('.cos-bar-fill');
        var status = win.body.querySelector('[data-scan-status]');
        bar.classList.remove('cos-hidden');
        scan.disabled = true;
        var done = 0;
        var timer = setInterval(function () {
          done += Math.ceil(total / 12);
          var pct = Math.min(100, Math.round(done * 100 / total));
          fill.style.width = pct + '%';
          status.textContent = 'Scanning... ' + Math.min(done, total) + ' of ' + total + ' files';
          if (done >= total) {
            clearInterval(timer);
            updateSettings(ui.pc, { lastScan: new Date().toISOString() });
            status.textContent = 'Quick scan complete. Scanned ' + total + ' files. No threats were found.';
            toast('Quick scan complete. No threats were found.');
            setTimeout(render, 900);
          }
        }, 160);
      };
    }
    render();
  };

  RENDER.browser = function (win, arg) {
    var d = win.data;
    if (!d.url) d.url = 'cyberworld.local';
    if (arg && arg.url) d.url = arg.url;
    win.onArg = function (a) { if (a && a.url) { d.url = a.url; render(); } };
    win.refresh = render;
    function pageHtml() {
      var host = d.url.replace(/^https?:\/\//i, '').split('/')[0].toLowerCase();
      if (host === 'home' || host === 'start' || host === '') {
        return '<h2>Good day, Student</h2><p class="cos-sub">Quick links</p>' +
          '<div class="cos-net-grid">' +
          [['cyberworld.local', 'Network status'], ['settings', 'Settings'],
           ['security', 'Security'], ['explorer', 'File Explorer']].map(function (l) {
            return '<button class="cos-net-card cos-link-card" data-go="' + l[0] + '">' +
              icon('globe', 32) + '<div class="cos-net-name">' + l[0] + '</div>' +
              '<div class="cos-net-sub">' + l[1] + '</div></button>';
          }).join('') + '</div>';
      }
      if (host === 'cyberworld.local') {
        if (!isConnected(ui.pc)) {
          return '<h2>This site can\'t be reached</h2><p>cyberworld.local refused to connect.</p>' +
            '<p class="cos-sub">No Ethernet cable is connected to this PC. Connect a cable to a switch or router in the hall, then reload.</p>';
        }
        var gw = gatewayObj();
        if (gw && !reachable(ui.pc, gw)) {
          return '<h2>This site can\'t be reached</h2><p>cyberworld.local took too long to respond.</p>' +
            '<p class="cos-sub">This PC is cabled, but there is no path to the gateway. Check the switches between them.</p>';
        }
        var ids = allIdentities();
        return '<h2>Cyber World — Network Status</h2>' +
          '<p class="cos-sub">Gateway: ' + esc(getSettings(ui.pc).gateway) +
          ' • This PC: ' + esc(ui.id.name) + ' (' + esc(getSettings(ui.pc).ip) + ')</p>' +
          '<table class="cos-table"><thead><tr><th>Device</th><th>Type</th><th>IP address</th><th>Status</th></tr></thead><tbody>' +
          ids.map(function (id) {
            var reach = id.obj === ui.pc || reachable(ui.pc, id.obj);
            return '<tr><td>' + esc(id.name) + '</td><td>' + esc(id.label) + '</td><td>' +
              esc(id.ip) + '</td><td><span class="cos-badge ' +
              (reach ? 'cos-badge-ok' : 'cos-badge-off') + '">' +
              (id.obj === ui.pc ? 'This PC' : reach ? 'Reachable' : 'Not reachable') +
              '</span></td></tr>';
          }).join('') + '</tbody></table>' +
          '<p class="cos-sub">Tip: open PowerShell and run <b>ping 192.168.1.1</b> or <b>arp -a</b>.</p>';
      }
      var target = resolveTarget(ui.pc, host);
      if (target && target.obj) {
        var reach2 = reachable(ui.pc, target.obj);
        return '<h2>' + esc(target.name) + '</h2><p>' + esc(target.identity ? target.identity.label : '') +
          ' at ' + esc(target.ip) + '.</p><p class="cos-sub">' +
          (reach2 ? 'This device is reachable over the cable network.'
                  : 'This device is not reachable. Check the cables.') + '</p>';
      }
      if (!isConnected(ui.pc)) {
        return '<h2>You are offline</h2><p>No Ethernet cable is connected, so ' + esc(host) +
          ' cannot be loaded.</p><p class="cos-sub">Connect this PC to a switch or router in the hall.</p>';
      }
      return '<h2>' + esc(host) + '</h2><p>This page was loaded through the gateway ' +
        esc(getSettings(ui.pc).gateway) + '.</p>' +
        '<p class="cos-sub">CyberOS Browser — simulated internet page for Cyber World.</p>';
    }
    function render() {
      win.body.innerHTML =
        '<div class="cos-browser">' +
          '<div class="cos-toolbar">' +
            '<button class="cos-tool" data-act="home">⌂</button>' +
            '<button class="cos-tool" data-act="reload">⟳</button>' +
            '<input class="cos-address" value="' + esc(d.url) + '">' +
            '<button class="cos-tool" data-act="go">Go</button>' +
          '</div>' +
          '<div class="cos-page cos-browser-page">' + pageHtml() + '</div>' +
        '</div>';
      var addr = win.body.querySelector('.cos-address');
      function go() { d.url = addr.value.trim() || 'cyberworld.local'; render(); }
      win.body.querySelector('[data-act="go"]').onclick = go;
      win.body.querySelector('[data-act="reload"]').onclick = render;
      win.body.querySelector('[data-act="home"]').onclick = function () { d.url = 'home'; render(); };
      addr.addEventListener('keydown', function (e) {
        e.stopPropagation();
        if (e.key === 'Enter') go();
      });
      win.body.querySelectorAll('[data-go]').forEach(function (b) {
        b.onclick = function () {
          var target = b.getAttribute('data-go');
          if (APPS[target]) openApp(target);
          else { d.url = target; render(); }
        };
      });
    }
    render();
  };

  function renderTerminal(win, shell) {
    var d = win.data;
    if (!d.session) {
      d.session = { cwd: HOME, history: [], vars: {} };
      d.histIdx = -1;
    }
    win.refresh = function () { /* keep scrollback */ };
    win.body.innerHTML =
      '<div class="cos-term cos-term-' + shell + '">' +
        '<div class="cos-term-out"></div>' +
        '<div class="cos-term-line"><span class="cos-term-prompt"></span>' +
        '<input class="cos-term-input" autocomplete="off" spellcheck="false"></div>' +
      '</div>';
    var out = win.body.querySelector('.cos-term-out');
    var promptEl = win.body.querySelector('.cos-term-prompt');
    var input = win.body.querySelector('.cos-term-input');
    function prompt() {
      return shell === 'ps' ? 'PS ' + d.session.cwd + '> ' : d.session.cwd + '>';
    }
    function refreshPrompt() { promptEl.textContent = prompt(); }
    function print(text) {
      if (!text) return;
      var div = el('div', 'cos-term-text');
      div.textContent = text;
      out.appendChild(div);
      out.scrollTop = out.scrollHeight;
    }
    function printLines(text, done) {
      var lines = String(text).split(/\r?\n/);
      var i = 0;
      input.disabled = true;
      (function next() {
        if (i >= lines.length) { input.disabled = false; input.focus(); if (done) done(); return; }
        print(lines[i++]);
        setTimeout(next, 55);
      })();
    }
    var banner = shell === 'ps'
      ? 'CyberOS PowerShell\r\nCopyright (C) Cyber World. All rights reserved.\r\n\r\n' +
        'Try: ipconfig, ping 192.168.1.1, Get-ChildItem, help\r\n'
      : 'CyberOS Command Prompt [Version 1.0.2026]\r\n(c) Cyber World. All rights reserved.\r\n\r\n' +
        'Try: ipconfig, ping 192.168.1.1, dir, help\r\n';
    print(banner);
    refreshPrompt();
    win.body.querySelector('.cos-term').addEventListener('click', function () { input.focus(); });
    input.addEventListener('keydown', function (e) {
      e.stopPropagation();
      if (e.key === 'Enter') {
        var line = input.value;
        print(prompt() + line);
        input.value = '';
        d.histIdx = -1;
        var result = runCommand(ui.pc, shell, line, d.session);
        refreshPrompt();
        updateTaskbarNetwork();
        if (result.clear) out.innerHTML = '';
        var finish = function () {
          if (result.action) handleShellAction(result.action);
          if (result.exit) closeWindow(shell === 'ps' ? 'powershell' : 'cmd');
        };
        if (result.output && /^\s*(ping|tracert|test-connection)/i.test(line)) {
          printLines(result.output, finish);
        } else {
          print(result.output);
          finish();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        var h = d.session.history;
        if (h.length) {
          d.histIdx = d.histIdx < 0 ? h.length - 1 : Math.max(0, d.histIdx - 1);
          input.value = h[d.histIdx];
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        var h2 = d.session.history;
        if (d.histIdx >= 0) {
          d.histIdx++;
          input.value = d.histIdx < h2.length ? h2[d.histIdx] : '';
          if (d.histIdx >= h2.length) d.histIdx = -1;
        }
      } else if (e.key === 'Tab') {
        e.preventDefault();
        var cands = completeCommand(shell, input.value, d.session.cwd, ui.pc);
        if (cands.length === 1) input.value = cands[0];
        else if (cands.length > 1) {
          print(prompt() + input.value);
          print(cands.join('    '));
          var common = cands[0];
          cands.forEach(function (c) {
            while (c.indexOf(common) !== 0) common = common.slice(0, -1);
          });
          if (common.length > input.value.length) input.value = common;
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
        print(prompt() + input.value + '^C');
        input.value = '';
        d.histIdx = -1;
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        out.innerHTML = '';
      }
    });
    setTimeout(function () { input.focus(); }, 40);
  }
  RENDER.powershell = function (win) { renderTerminal(win, 'ps'); };
  RENDER.cmd = function (win) { renderTerminal(win, 'cmd'); };
  function handleShellAction(action) {
    if (!action) return;
    if (action.type === 'openNotepad') openApp('notepad', { path: action.path });
    else if (action.type === 'openApp') openApp(action.app);
    else if (action.type === 'shutdown') closeDesktop();
    else if (action.type === 'restart') reboot();
  }

  /* ---- desktop shell ---- */
  function buildRoot() {
    if (ui.root) return;
    ui.root = el('div', 'cos-root');
    ui.root.id = 'cyberos-root';
    ui.root.style.display = 'none';
    ui.desktopEl = el('div', 'cos-desktop cos-wp-0');
    ui.windowsEl = el('div', 'cos-windows');
    ui.taskbarEl = el('div', 'cos-taskbar');
    ui.startEl = el('div', 'cos-start cos-hidden');
    ui.ctxMenuEl = el('div', 'cos-context cos-hidden');
    ui.desktopEl.appendChild(ui.windowsEl);
    /* Monitor frame: the desktop opens inside a PC screen (bezel + stand),
       with the hall visible around it — never full-screen. */
    ui.monitorEl = el('div', 'cos-monitor');
    ui.screenEl = el('div', 'cos-screen');
    ui.screenEl.appendChild(ui.desktopEl);
    ui.screenEl.appendChild(ui.startEl);
    ui.screenEl.appendChild(ui.ctxMenuEl);
    ui.screenEl.appendChild(ui.taskbarEl);
    ui.monitorEl.appendChild(ui.screenEl);
    ui.monitorEl.appendChild(el('div', 'cos-bezel-bar',
      '<span class="cos-bezel-brand">Cyber World</span>' +
      '<span class="cos-power-led" title="Power"></span>'));
    ui.root.appendChild(ui.monitorEl);
    ui.root.appendChild(el('div', 'cos-monitor-stand',
      '<div class="cos-stand-neck"></div><div class="cos-stand-base"></div>'));
    ui.root.appendChild(el('div', 'cos-monitor-hint', 'Press Esc to step back'));
    document.body.appendChild(ui.root);
    ui.desktopEl.addEventListener('mousedown', function (e) {
      if (e.target === ui.desktopEl || e.target === ui.windowsEl ||
          e.target.classList.contains('cos-icons')) {
        hideStart(); hideContextMenu(); selectIcon(null);
      }
    });
    ui.desktopEl.addEventListener('contextmenu', function (e) {
      if (e.target.closest('.cos-window')) return;
      e.preventDefault();
      showContextMenu(e.clientX, e.clientY);
    });
    ui.root.addEventListener('contextmenu', function (e) {
      if (!e.target.closest('input, textarea')) e.preventDefault();
    });
  }
  function selectIcon(appId) {
    ui.selectedIcon = appId;
    ui.desktopEl.querySelectorAll('.cos-desk-icon').forEach(function (b) {
      b.classList.toggle('cos-desk-selected', b.getAttribute('data-app') === appId);
    });
  }
  function buildDesktopIcons() {
    var old = ui.desktopEl.querySelector('.cos-icons');
    if (old) old.remove();
    var wrap = el('div', 'cos-icons');
    var recycleCount = ui.pc ? getFs(ui.pc).recycle.length : 0;
    DESKTOP_ICONS.forEach(function (appId) {
      var b = el('button', 'cos-desk-icon',
        icon(APPS[appId].icon, 42) +
        (appId === 'recycle' && recycleCount
          ? '<span class="cos-desk-badge">' + recycleCount + '</span>' : '') +
        '<span class="cos-desk-label">' + esc(APPS[appId].title) + '</span>');
      b.setAttribute('data-app', appId);
      b.addEventListener('click', function (e) { e.stopPropagation(); selectIcon(appId); });
      b.addEventListener('dblclick', function (e) { e.stopPropagation(); openApp(appId); });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') openApp(appId);
        e.stopPropagation();
      });
      wrap.appendChild(b);
    });
    ui.desktopEl.insertBefore(wrap, ui.windowsEl);
  }
  function updateTaskbarNetwork() {
    if (!ui.taskbarEl || !ui.pc) return;
    var net = ui.taskbarEl.querySelector('.cos-tray-network');
    if (!net) return;
    var connected = isConnected(ui.pc);
    net.innerHTML = icon('network', 18);
    net.title = connected
      ? 'Ethernet0 — Connected (' + getSettings(ui.pc).ip + ')'
      : 'Ethernet0 — No cable connected';
    net.classList.toggle('cos-tray-off', !connected);
  }
  function buildTaskbar() {
    ui.taskbarEl.innerHTML =
      '<button class="cos-start-btn" title="Start">' + logoMark(24) + '</button>' +
      '<div class="cos-task-search">' + icon('search', 16) +
        '<input class="cos-task-search-input" placeholder="Search"></div>' +
      '<div class="cos-task-pinned">' + PINNED.map(function (appId) {
        return '<button class="cos-task-pin" data-app="' + appId + '" title="' +
          esc(APPS[appId].title) + '">' + icon(APPS[appId].icon, 24) + '</button>';
      }).join('') + '</div>' +
      '<div class="cos-task-apps"></div>' +
      '<div class="cos-tray">' +
        '<span class="cos-tray-network"></span>' +
        '<span class="cos-tray-icon" title="Volume">🔊</span>' +
        '<span class="cos-tray-icon" title="Battery 86%">🔋</span>' +
        '<span class="cos-clock"></span>' +
      '</div>';
    ui.taskbarEl.querySelector('.cos-start-btn').onclick = function (e) {
      e.stopPropagation();
      toggleStart();
    };
    ui.taskbarEl.querySelectorAll('.cos-task-pin').forEach(function (b) {
      b.onclick = function () { openApp(b.getAttribute('data-app')); };
    });
    var search = ui.taskbarEl.querySelector('.cos-task-search-input');
    search.addEventListener('keydown', function (e) {
      e.stopPropagation();
      if (e.key === 'Enter') {
        var q = search.value.toLowerCase();
        var hit = Object.keys(APPS).filter(function (k) {
          return APPS[k].title.toLowerCase().indexOf(q) >= 0;
        })[0];
        if (hit) { openApp(hit); search.value = ''; }
        else toast('No app found for "' + search.value + '".');
      }
    });
    ui.taskbarEl.querySelector('.cos-tray-network').onclick = function () {
      openApp('settings', { section: 'Network & Internet' });
    };
    updateClock();
    updateTaskbarNetwork();
  }
  function updateClock() {
    if (!ui.taskbarEl) return;
    var clock = ui.taskbarEl.querySelector('.cos-clock');
    if (!clock) return;
    var d = new Date();
    clock.innerHTML = esc(fmtTime(d).replace(/:\d\d /, ' ')) + '<br>' +
      esc(('0' + (d.getMonth() + 1)).slice(-2) + '/' + ('0' + d.getDate()).slice(-2) + '/' + d.getFullYear());
  }
  function toggleStart() {
    if (ui.startEl.classList.contains('cos-hidden')) showStart();
    else hideStart();
  }
  function hideStart() { if (ui.startEl) ui.startEl.classList.add('cos-hidden'); }
  function showStart(filter) {
    hideContextMenu();
    var q = (filter || '').toLowerCase();
    var apps = Object.keys(APPS).filter(function (k) {
      return !q || APPS[k].title.toLowerCase().indexOf(q) >= 0;
    });
    ui.startEl.innerHTML =
      '<input class="cos-start-search" placeholder="Search for apps, settings, and documents" value="' + esc(filter || '') + '">' +
      '<div class="cos-start-heading">Pinned</div>' +
      '<div class="cos-start-grid">' + apps.map(function (k) {
        return '<button class="cos-start-app" data-app="' + k + '">' + icon(APPS[k].icon, 34) +
          '<span>' + esc(APPS[k].title) + '</span></button>';
      }).join('') + (apps.length ? '' : '<p class="cos-empty">No results.</p>') + '</div>' +
      '<div class="cos-start-footer">' +
        '<div class="cos-start-user"><div class="cos-avatar">S</div><span>Student</span>' +
        '<span class="cos-sub">' + esc(ui.id ? ui.id.name : '') + '</span></div>' +
        '<div class="cos-power">' +
          '<button class="cos-btn" data-power="restart">Restart</button>' +
          '<button class="cos-btn" data-power="signout">Sign out</button>' +
          '<button class="cos-btn cos-btn-primary" data-power="shutdown">⏻ Shut down</button>' +
        '</div></div>';
    ui.startEl.classList.remove('cos-hidden');
    var search = ui.startEl.querySelector('.cos-start-search');
    search.addEventListener('input', function () {
      var pos = search.selectionStart;
      showStart(search.value);
      var s2 = ui.startEl.querySelector('.cos-start-search');
      s2.focus(); s2.setSelectionRange(pos, pos);
    });
    search.addEventListener('keydown', function (e) { e.stopPropagation(); });
    ui.startEl.querySelectorAll('[data-app]').forEach(function (b) {
      b.onclick = function () { openApp(b.getAttribute('data-app')); };
    });
    ui.startEl.querySelectorAll('[data-power]').forEach(function (b) {
      b.onclick = function () {
        var act = b.getAttribute('data-power');
        hideStart();
        if (act === 'restart') reboot();
        else closeDesktop();
      };
    });
    if (!filter) setTimeout(function () { search.focus(); }, 30);
  }
  function hideContextMenu() { if (ui.ctxMenuEl) ui.ctxMenuEl.classList.add('cos-hidden'); }
  function showContextMenu(x, y) {
    hideStart();
    var items = [
      ['Refresh', function () { buildDesktopIcons(); updateTaskbarNetwork(); }],
      ['New Folder', function () {
        showDialog({ title: 'New folder',
          fields: [{ key: 'name', label: 'Name', value: 'New folder' }],
          buttons: ['Create', 'Cancel'] }).then(function (r) {
          if (r.button !== 'Create') return;
          var res = fsMkdir(ui.pc, r.values.name, HOME + '\\Desktop');
          if (!res.ok) toast(res.error);
          else state.explorerCreated.push({ type: 'folder', name: r.values.name, path: res.path });
          if (ui.windows.explorer) ui.windows.explorer.refresh();
        });
      }],
      ['New Text Document', function () {
        showDialog({ title: 'New text document',
          fields: [{ key: 'name', label: 'Name', value: 'New Text Document.txt' }],
          buttons: ['Create', 'Cancel'] }).then(function (r) {
          if (r.button !== 'Create') return;
          var name = /\.[a-z0-9]+$/i.test(r.values.name) ? r.values.name : r.values.name + '.txt';
          var res = fsCreateFile(ui.pc, name, '', HOME + '\\Desktop');
          if (!res.ok) toast(res.error);
          else state.explorerCreated.push({ type: 'file', name: name, path: res.path });
          if (ui.windows.explorer) ui.windows.explorer.refresh();
        });
      }],
      ['Open PowerShell here', function () { openApp('powershell'); }],
      ['Personalize', function () { openApp('settings', { section: 'Personalization' }); }],
      ['Display settings', function () { openApp('settings', { section: 'System' }); }]
    ];
    ui.ctxMenuEl.innerHTML = items.map(function (it, i) {
      return '<button class="cos-context-item" data-i="' + i + '">' + esc(it[0]) + '</button>';
    }).join('');
    var rect = ui.screenEl ? ui.screenEl.getBoundingClientRect() : null;
    var relX = rect ? x - rect.left : x;
    var relY = rect ? y - rect.top : y;
    var areaW2 = rect ? rect.width : window.innerWidth;
    var areaH2 = rect ? rect.height : window.innerHeight;
    ui.ctxMenuEl.style.left = Math.max(4, Math.min(relX, areaW2 - 240)) + 'px';
    ui.ctxMenuEl.style.top = Math.max(4, Math.min(relY, areaH2 - 320)) + 'px';
    ui.ctxMenuEl.classList.remove('cos-hidden');
    ui.ctxMenuEl.querySelectorAll('[data-i]').forEach(function (b) {
      b.onclick = function () {
        hideContextMenu();
        items[parseInt(b.getAttribute('data-i'), 10)][1]();
      };
    });
  }
  function closeAllWindows() {
    Object.keys(ui.windows).slice().forEach(closeWindow);
  }
  function showBoot(done) {
    var boot = el('div', 'cos-boot',
      logoMark(92) + '<div class="cos-boot-name">CyberOS</div>' +
      '<div class="cos-spinner"></div>' +
      '<div class="cos-boot-user"><div class="cos-avatar cos-avatar-lg">S</div>' +
      '<div>Student</div><div class="cos-sub">' + esc(ui.id.name) + '</div></div>' +
      '<button class="cos-btn cos-btn-primary cos-signin">Sign in</button>');
    (ui.screenEl || ui.root).appendChild(boot);
    var finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      boot.classList.add('cos-boot-done');
      setTimeout(function () { boot.remove(); }, 260);
      if (done) done();
    }
    boot.querySelector('.cos-signin').onclick = finish;
    setTimeout(finish, 950);
  }
  function animateFov(to, ms, done) {
    var c = cw();
    var camera = c && c.camera;
    if (!camera || typeof camera.fov !== 'number') { if (done) done(); return; }
    var from = camera.fov;
    var start = (typeof performance !== 'undefined' ? performance.now() : Date.now());
    ui.zooming = true;
    function frame(now) {
      var t = Math.min(1, (now - start) / ms);
      var ease = 1 - Math.pow(1 - t, 3);
      camera.fov = from + (to - from) * ease;
      if (camera.updateProjectionMatrix) camera.updateProjectionMatrix();
      if (t < 1) requestAnimationFrame(frame);
      else { ui.zooming = false; if (done) done(); }
    }
    requestAnimationFrame(frame);
  }
  function setPause(on) {
    var c = cw();
    if (c && typeof c.setExternalPause === 'function') {
      try { c.setExternalPause(on); } catch (e) {}
    }
  }
  function openFor(obj) {
    if (!obj || typeof document === 'undefined') return false;
    buildRoot();
    var samePc = ui.pc === obj;
    if (!samePc) closeAllWindows();
    ui.pc = obj;
    ui.id = identityFor(obj);
    getSettings(obj); getFs(obj);
    state.open = true;
    state.currentObj = obj;
    state.currentName = ui.id.name;
    applyTheme();
    buildDesktopIcons();
    buildTaskbar();
    /* re-attach task buttons for windows kept from a previous open */
    Object.keys(ui.windows).forEach(function (k) {
      var win = ui.windows[k];
      var tb = el('button', 'cos-task-btn', icon(APPS[k].icon, 22) + '<span>' + esc(APPS[k].title) + '</span>');
      tb.onclick = function () {
        if (win.el.style.display === 'none') { win.el.style.display = ''; focusWindow(win); }
        else focusWindow(win);
      };
      ui.taskbarEl.querySelector('.cos-task-apps').appendChild(tb);
      win.taskBtn = tb;
    });
    hideStart(); hideContextMenu();
    if (document.exitPointerLock) { try { document.exitPointerLock(); } catch (e) {} }
    ui.root.style.display = '';
    ui.root.classList.remove('cos-root-closing');
    /* force reflow so the scale-in transition runs */
    void ui.root.offsetWidth;
    ui.root.classList.add('cos-root-open');
    animateFov(42, 500, function () { setPause(true); });
    if (!samePc || !Object.keys(ui.windows).length) {
      showBoot(function () { updateTaskbarNetwork(); });
    }
    if (ui.clockTimer) clearInterval(ui.clockTimer);
    ui.clockTimer = setInterval(function () { updateClock(); updateTaskbarNetwork(); }, 1000);
    return true;
  }
  function closeDesktop() {
    if (!state.open) return;
    state.open = false;
    hideStart(); hideContextMenu(); closeModal();
    if (ui.clockTimer) { clearInterval(ui.clockTimer); ui.clockTimer = null; }
    if (ui.root) {
      ui.root.classList.remove('cos-root-open');
      ui.root.classList.add('cos-root-closing');
    }
    var c = cw();
    var baseFov = (c && c.BASE_FOV) || 68;
    animateFov(baseFov, 420, function () {
      if (ui.root) ui.root.style.display = 'none';
      setPause(false);
    });
    /* safety: never leave the hall paused */
    setTimeout(function () {
      if (!state.open) {
        if (ui.root) ui.root.style.display = 'none';
        setPause(false);
      }
    }, 700);
  }
  function reboot() {
    if (!ui.pc) return;
    closeAllWindows();
    hideStart(); hideContextMenu();
    buildDesktopIcons(); buildTaskbar();
    showBoot(function () { updateTaskbarNetwork(); });
  }

  /* ---- hall integration: click a PC to open its desktop ---- */
  function playerPos() {
    var c = cw();
    if (!c || !c.player) return null;
    return c.player.pos || c.player.position || c.player;
  }
  function distTo(obj) {
    var p = playerPos();
    if (!p || !obj || !obj.position) return 0;
    var dx = (p.x || 0) - (obj.position.x || 0);
    var dy = (p.y || 0) - (obj.position.y || 0);
    var dz = (p.z || 0) - (obj.position.z || 0);
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }
  function nearestPc(fromObj) {
    var best = null, bestDist = Infinity;
    placed().forEach(function (o) {
      if (['pc_pt', 'laptop_pt', 'wired_end_device'].indexOf(devId(o)) < 0) return;
      var d = fromObj && fromObj.position && o.position
        ? Math.hypot(o.position.x - fromObj.position.x, o.position.z - fromObj.position.z)
        : 0;
      if (d < bestDist) { bestDist = d; best = o; }
    });
    return best;
  }
  function onHallClick(e) {
    if (window.__cwAcademyMode) return; /* academy rooms and labs handle clicks */
    if (state.open || ui.zooming) return;
    var c = cw();
    if (!c || typeof c.lookedAtPlaced !== 'function') return;
    if (c.ghost || c.libraryOpen) return;
    if (c.connectMode && typeof c.exitConnect === 'function') {
      /* Clicking a PC while holding a wire puts the wire down and opens it. */
      var aimed = null;
      try { aimed = c.lookedAtPlaced(); } catch (err) { aimed = null; }
      if (!aimed || !isEnd(aimed)) return;
      c.exitConnect();
    }
    if (e.target && e.target.tagName && e.target.tagName !== 'CANVAS') return;
    var obj = null;
    try { obj = c.lookedAtPlaced(); } catch (err) { return; }
    if (!obj) return;
    var id = devId(obj);
    if (id === 'monitor') {
      if (distTo(obj) > 6.5) return;
      var pc = nearestPc(obj);
      e.preventDefault(); e.stopPropagation();
      if (pc) openFor(pc);
      else toast('This monitor is not connected to a PC yet. Place a PC near it first.');
      return;
    }
    if (!isEnd(obj)) return;
    if (distTo(obj) > 6.5) return;
    e.preventDefault(); e.stopPropagation();
    openFor(obj);
  }
  function onKeyDown(e) {
    if (!state.open) return;
    if (e.key === 'Escape') {
      e.preventDefault(); e.stopPropagation();
      if (ui.modalEl) { closeModal(); return; }
      if (ui.startEl && !ui.startEl.classList.contains('cos-hidden')) { hideStart(); return; }
      if (ui.ctxMenuEl && !ui.ctxMenuEl.classList.contains('cos-hidden')) { hideContextMenu(); return; }
      closeDesktop();
    }
  }
  if (typeof document !== 'undefined' && typeof window !== 'undefined') {
    window.addEventListener('click', onHallClick, true);
    window.addEventListener('keydown', onKeyDown, true);
    /* assign identities to newly placed devices */
    setInterval(function () {
      placed().forEach(function (o) {
        if (isEnd(o) || isSwitch(o) || isRouter(o)) identityFor(o);
      });
    }, 500);
  }

  var api = {
    openFor: openFor, open: openFor, close: closeDesktop,
    identityFor: identityFor, pinIdentity: pinIdentity, allIdentities: allIdentities,
    neighbours: neighbours, isConnected: isConnected, reachable: reachable,
    pathTo: pathTo, resolveTarget: resolveTarget, gatewayObj: gatewayObj,
    runCommand: runCommand, completeCommand: completeCommand,
    commandNames: commandNames, commands: COMMANDS,
    fs: fsApi, getSettings: getSettings, updateSettings: updateSettings,
    getLabState: getLabState, setLabState: setLabState,
    openApp: openApp, state: state, version: VERSION,
    isEnd: isEnd, isSwitch: isSwitch, isRouter: isRouter,
    _resetForTests: function () {
      identityList.length = 0;
      prefixCounters = {}; nextHost = 10; nextInfra = 2; macSeq = 0;
      settingsCache = {}; fsCache = {}; procState = {};
      state.commandsRun.length = 0; state.openedApps.length = 0;
      state.explorerCreated.length = 0; state.settingsViewed.length = 0;
      state.open = false; state.currentObj = null; state.currentName = null;
    }
  };
  if (typeof window !== 'undefined') window.CyberOS = api;
  if (typeof globalThis !== 'undefined') globalThis.CyberOS = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
