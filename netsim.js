/* Cyber World — tiny network simulator for the hands-on labs.
   Switches, routers, PCs and a server with real reachability: a ping only
   works when VLANs, addresses, gateways and routes are actually correct. */
(function (root) {
  'use strict';

  function ipNum(ip) {
    var p = String(ip).split('.');
    if (p.length !== 4) return null;
    var n = 0;
    for (var i = 0; i < 4; i++) {
      if (!/^\d{1,3}$/.test(p[i]) || +p[i] > 255) return null;
      n = n * 256 + (+p[i]);
    }
    return n;
  }
  function numIp(n) { return [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.'); }
  function maskBits(mask) {
    var n = ipNum(mask);
    if (n === null) return null;
    var s = n.toString(2);
    while (s.length < 32) s = '0' + s;
    return /^1*0*$/.test(s) ? s.indexOf('0') < 0 ? 32 : s.indexOf('0') : null;
  }
  function inNet(ip, net, mask) {
    var a = ipNum(ip), b = ipNum(net), m = ipNum(mask);
    if (a === null || b === null || m === null) return false;
    return ((a & m) >>> 0) === ((b & m) >>> 0);
  }

  function ifName(raw) {
    var s = String(raw || '').toLowerCase().replace(/\s+/g, '');
    var m = s.match(/^(fastethernet|fa|f|gigabitethernet|gig|gi|g)(\d+\/\d+)(\.\d+)?$/);
    if (!m) return null;
    return (m[1].charAt(0) === 'f' ? 'fa' : 'g') + m[2] + (m[3] || '');
  }

  /* spec: { devices:{NAME:{type, ...}}, links:[[devA,ifA,devB,ifB]] } */
  function create(spec) {
    var net = JSON.parse(JSON.stringify(spec));
    Object.keys(net.devices).forEach(function (name) {
      var d = net.devices[name];
      d.name = name;
      if (d.type === 'switch') {
        d.vlans = d.vlans || {}; d.vlans[1] = 'default';
        d.ifaces = d.ifaces || {};
      }
      if (d.type === 'router') { d.ifaces = d.ifaces || {}; d.routes = d.routes || []; }
      d.saved = false;
    });
    return net;
  }

  function swPort(sw, ifc) {
    if (!sw.ifaces[ifc]) sw.ifaces[ifc] = { mode: 'access', vlan: 1, shut: false };
    return sw.ifaces[ifc];
  }
  function peers(net, dev, ifc) {
    var out = [];
    net.links.forEach(function (l) {
      if (l[0] === dev && l[1] === ifc) out.push([l[2], l[3]]);
      if (l[2] === dev && l[3] === ifc) out.push([l[0], l[1]]);
    });
    return out;
  }

  /* All layer-3 endpoints in the same broadcast domain as this endpoint. */
  function broadcastDomain(net, dev, ifc) {
    var d = net.devices[dev];
    var phys = ifc.split('.')[0];
    var tag = null;
    if (ifc !== phys) {
      var sub = d.ifaces[ifc], parent = d.ifaces[phys];
      if (!sub || !sub.vlan || !parent || parent.shut) return [];
      tag = sub.vlan;
    } else if (d.type === 'router' && (!d.ifaces[ifc] || d.ifaces[ifc].shut)) return [];

    var found = [], seen = {};
    var queue = peers(net, dev, phys).map(function (p) { return { dev: p[0], ifc: p[1], tag: tag }; });
    while (queue.length) {
      var hop = queue.shift(), t = net.devices[hop.dev];
      var key = hop.dev + '|' + hop.ifc + '|' + hop.tag;
      if (seen[key]) continue;
      seen[key] = true;
      if (t.type === 'switch') {
        var inPort = swPort(t, hop.ifc);
        if (inPort.shut) continue;
        var vlan;
        if (inPort.mode === 'trunk') vlan = hop.tag || 1;
        else { if (hop.tag) continue; vlan = inPort.vlan; }
        if (!t.vlans[vlan]) continue;
        net.links.forEach(function (l) {
          [[l[0], l[1], l[2], l[3]], [l[2], l[3], l[0], l[1]]].forEach(function (side) {
            if (side[0] !== hop.dev || side[1] === hop.ifc) return;
            var out = swPort(t, side[1]);
            if (out.shut) return;
            if (out.mode === 'trunk') queue.push({ dev: side[2], ifc: side[3], tag: vlan === 1 ? null : vlan });
            else if (out.vlan === vlan) queue.push({ dev: side[2], ifc: side[3], tag: null });
          });
        });
      } else if (t.type === 'router') {
        var base = t.ifaces[hop.ifc];
        if (!base || base.shut) continue;
        if (!hop.tag) { if (base.ip) found.push({ dev: hop.dev, ifc: hop.ifc, ip: base.ip }); }
        else {
          Object.keys(t.ifaces).forEach(function (n) {
            var s = t.ifaces[n];
            if (n.indexOf(hop.ifc + '.') === 0 && s.vlan === hop.tag && s.ip) found.push({ dev: hop.dev, ifc: n, ip: s.ip });
          });
        }
      } else if (!hop.tag && t.ip) {
        found.push({ dev: hop.dev, ifc: hop.ifc, ip: t.ip });
      }
    }
    return found;
  }

  function hostIf(net, name) {
    for (var i = 0; i < net.links.length; i++) {
      var l = net.links[i];
      if (l[0] === name) return l[1];
      if (l[2] === name) return l[3];
    }
    return null;
  }
  function ownsIp(net, name, ip) {
    var d = net.devices[name];
    if (d.type === 'router') {
      return Object.keys(d.ifaces).some(function (n) {
        var f = d.ifaces[n], parent = d.ifaces[n.split('.')[0]];
        return f.ip === ip && !f.shut && parent && !parent.shut;
      });
    }
    return d.ip === ip;
  }

  function routerRoute(d, dst) {
    var best = null;
    Object.keys(d.ifaces).forEach(function (n) {
      var f = d.ifaces[n], parent = d.ifaces[n.split('.')[0]];
      if (!f.ip || f.shut || !parent || parent.shut) return;
      if (inNet(dst, f.ip, f.mask) && (!best || maskBits(f.mask) > best.bits)) best = { bits: maskBits(f.mask), ifc: n, next: dst };
    });
    if (best) return best;
    d.routes.forEach(function (r) {
      if (!inNet(dst, r.net, r.mask) || (best && maskBits(r.mask) <= best.bits)) return;
      Object.keys(d.ifaces).forEach(function (n) {
        var f = d.ifaces[n];
        if (f.ip && !f.shut && inNet(r.via, f.ip, f.mask)) best = { bits: maskBits(r.mask), ifc: n, next: r.via };
      });
    });
    return best;
  }

  /* ---- access lists (checked on the request; replies are stateful) ---- */
  function aclMatch(side, ip) {
    if (side.any) return true;
    var w = (~ipNum(side.wild)) >>> 0;
    return ((ipNum(ip) & w) >>> 0) === ((ipNum(side.ip) & w) >>> 0);
  }
  function aclPermits(d, id, pkt) {
    var rules = (d.acls || {})[id];
    if (!rules || !rules.length) return true;
    for (var i = 0; i < rules.length; i++) {
      var x = rules[i];
      if (x.proto !== 'ip' && x.proto !== pkt.proto) continue;
      if (!aclMatch(x.src, pkt.src) || !aclMatch(x.dst, pkt.dst)) continue;
      if (x.port !== null && x.port !== pkt.port) continue;
      return x.action === 'permit';
    }
    return false; /* implicit deny */
  }
  function parseAcl(words) {
    var action = words[0], proto = words[1], i = 2;
    if ((action !== 'permit' && action !== 'deny') || ['ip', 'tcp', 'udp', 'icmp'].indexOf(proto) < 0) return null;
    function side() {
      var w = words[i++];
      if (w === 'any') return { any: true };
      if (w === 'host') { var h = words[i++]; return ipNum(h) === null ? null : { ip: h, wild: '0.0.0.0' }; }
      var m = words[i++];
      return ipNum(w) === null || ipNum(m) === null ? null : { ip: w, wild: m };
    }
    var src = side(), dst = src && side(), port = null;
    if (!src || !dst) return null;
    if (words[i] === 'eq') {
      port = +words[i + 1]; i += 2;
      if (!(port > 0 && port < 65536) || (proto !== 'tcp' && proto !== 'udp')) return null;
    }
    return i === words.length ? { action: action, proto: proto, src: src, dst: dst, port: port, text: words.join(' ') } : null;
  }

  /* One-way delivery from a device to an IP address. */
  function send(net, from, dst, pkt) {
    var cur = from;
    for (var hops = 0; hops < 8; hops++) {
      if (ownsIp(net, cur, dst)) return { ok: true, dev: cur };
      var d = net.devices[cur], ifc, next;
      if (d.type === 'router') {
        var r = routerRoute(d, dst);
        if (!r) return { ok: false, why: cur + ' has no route to ' + dst };
        ifc = r.ifc; next = r.next;
        var out = d.ifaces[ifc].aclOut;
        if (pkt && cur !== from && out && !aclPermits(d, out, pkt)) return { ok: false, why: 'Blocked by access list ' + out + ' on ' + cur };
      } else {
        if (!d.ip || maskBits(d.mask) === null) return { ok: false, why: cur + ' has no valid IP address' };
        ifc = hostIf(net, cur);
        if (inNet(dst, d.ip, d.mask)) next = dst;
        else { if (!d.gw || !inNet(d.gw, d.ip, d.mask)) return { ok: false, why: cur + ' has no usable default gateway' }; next = d.gw; }
      }
      var hit = broadcastDomain(net, cur, ifc).filter(function (e) { return e.ip === next; })[0];
      if (!hit) return { ok: false, why: cur + ' cannot reach ' + next + ' on the local network' };
      var inAcl = pkt && net.devices[hit.dev].type === 'router' && net.devices[hit.dev].ifaces[hit.ifc].aclIn;
      if (inAcl && !aclPermits(net.devices[hit.dev], inAcl, pkt)) return { ok: false, why: 'Blocked by access list ' + inAcl + ' on ' + hit.dev };
      cur = hit.dev;
    }
    return { ok: false, why: 'Too many hops' };
  }

  /* Echo request and echo reply. dstName may be a device name or an IP. */
  function ping(net, from, target, proto, port) {
    var t = net.devices[target];
    var dst = t ? t.ip : target;
    if (ipNum(dst) === null) return { ok: false, why: 'Unknown address' };
    var first = net.devices[from];
    var go = send(net, from, dst, { proto: proto || 'icmp', port: port || null, src: first.ip, dst: dst });
    if (!go.ok) return go;
    var src = net.devices[from];
    var srcIp = src.ip;
    if (src.type === 'router') {
      var r = routerRoute(src, dst);
      srcIp = r ? src.ifaces[r.ifc].ip : null;
    }
    if (go.dev === from) return { ok: true };
    var back = send(net, go.dev, srcIp);
    return back.ok ? { ok: true } : { ok: false, why: 'Reply lost: ' + back.why };
  }

  /* DNS lookup from a PC using its configured DNS server. */
  function resolve(net, from, name) {
    var pc = net.devices[from];
    if (!pc.dns) return { ok: false, why: 'No DNS server configured' };
    var serverName = Object.keys(net.devices).filter(function (n) {
      var d = net.devices[n];
      return d.type === 'server' && d.ip === pc.dns;
    })[0];
    if (!serverName || !ping(net, from, pc.dns).ok) return { ok: false, why: 'DNS server ' + pc.dns + ' did not answer' };
    var ip = (net.devices[serverName].records || {})[String(name).toLowerCase()];
    return ip ? { ok: true, ip: ip } : { ok: false, why: 'Name does not exist: ' + name };
  }

  /* DHCP works only inside the same broadcast domain as the server. */
  function renew(net, name) {
    var pc = net.devices[name];
    var ifc = hostIf(net, name);
    var saved = pc.ip;
    var server = null;
    Object.keys(net.devices).forEach(function (n) {
      var d = net.devices[n];
      if (d.type !== 'server' || !d.dhcp || !d.dhcp.on) return;
      var reach = broadcastDomain(net, name, ifc).some(function (e) { return e.dev === n; });
      if (reach) server = d;
    });
    pc.dhcpClient = true;
    if (!server) {
      pc.ip = '169.254.10.' + (20 + name.length); pc.mask = '255.255.0.0'; pc.gw = ''; pc.dns = '';
      return { ok: false, why: 'No DHCP server answered. APIPA address ' + pc.ip + ' assigned.' };
    }
    pc.ip = saved && inNet(saved, server.dhcp.start, server.mask) ? saved : server.dhcp.start;
    pc.mask = server.mask; pc.gw = server.dhcp.gateway; pc.dns = server.dhcp.dns;
    return { ok: true };
  }

  /* ---------------- command line ---------------- */
  var HELP = {
    switch: 'enable | configure terminal | vlan 10 | name STAFF | interface fa0/1\nswitchport mode access|trunk | switchport access vlan 10 | shutdown | no shutdown\nswitchport port-security [maximum 1] | spanning-tree bpduguard enable | ip dhcp snooping [trust]\nshow vlan brief | show interfaces status | show running-config\ncopy running-config startup-config | exit | end',
    router: 'enable | configure terminal | interface g0/0 | ip address 10.0.0.1 255.255.255.0\nno shutdown | shutdown | interface g0/0.10 | encapsulation dot1q 10\nip route <network> <mask> <next-hop> | no ip route <network> <mask> <next-hop>\nshow ip interface brief | show ip route | ping <ip> | copy running-config startup-config\naccess-list 100 permit|deny ip|tcp|udp|icmp <src> <dst> [eq port] | ip access-group 100 in|out | show access-lists\nenable secret | username <n> secret <s> | ip domain-name | crypto key generate rsa modulus 2048\nservice password-encryption | banner motd #text# | line vty 0 4 | transport input ssh | login local | logging host <ip>',
    pc: 'ipconfig | ipconfig /renew | ping <ip or name> | nslookup <name>\nip set <ip> <mask> <gateway> | dns set <ip>',
    server: 'show config | dns add <name> <ip> | dhcp set gateway <ip> | dhcp set dns <ip>\ndhcp start | dhcp stop'
  };

  function newSession(net, dev) { return { dev: dev, mode: net.devices[dev].type === 'switch' || net.devices[dev].type === 'router' ? 'user' : 'host', ctx: null }; }
  function prompt(net, s) {
    var n = s.dev;
    if (s.mode === 'host') return net.devices[n].type === 'server' ? n + '$' : 'C:\\' + n + '>';
    return n + ({ user: '>', priv: '#', config: '(config)#', iface: '(config-if)#', vlan: '(config-vlan)#', line: '(config-line)#' }[s.mode]);
  }

  /* Expand IOS style abbreviations such as "conf t" or "sh vl br". */
  var PATTERNS = [
    'enable', 'disable', 'configure terminal', 'exit', 'end', 'shutdown', 'no shutdown',
    'vlan *', 'no vlan *', 'name *', 'interface *', 'switchport mode access', 'switchport mode trunk',
    'switchport access vlan *', 'encapsulation dot1q *', 'ip address * *', 'no ip address', 'ip route * * *', 'no ip route * * *',
    'show vlan brief', 'show interfaces status', 'show running-config', 'show ip interface brief', 'show ip route',
    'copy running-config startup-config', 'write memory', 'ping *'
  ];
  function expand(line) {
    var words = line.trim().split(/\s+/);
    if (words.length > 1 && /^(int|inter|interface)$/i.test(words[0])) words = [words[0], words.slice(1).join('')];
    var hits = [];
    PATTERNS.forEach(function (p) {
      var parts = p.split(' ');
      if (parts.length !== words.length) return;
      var args = [], exact = 0;
      for (var i = 0; i < parts.length; i++) {
        var w = words[i].toLowerCase();
        if (parts[i] === '*') args.push(words[i]);
        else if (parts[i].indexOf(w) === 0) { if (parts[i] === w) exact++; }
        else return;
      }
      hits.push({ cmd: p, args: args, exact: exact });
    });
    hits.sort(function (a, b) { return b.exact - a.exact; });
    return hits[0] || null;
  }

  function pad(s, n) { s = String(s); while (s.length < n) s += ' '; return s; }

  function pingText(net, from, target) {
    var ip = target, pre = '';
    if (ipNum(target) === null && !net.devices[target]) {
      var r = resolve(net, from, target);
      if (!r.ok) return 'Ping request could not find host ' + target + '. (' + r.why + ')';
      ip = r.ip; pre = 'Pinging ' + target + ' [' + ip + ']\n';
    }
    var res = ping(net, from, ip);
    return pre + (res.ok
      ? 'Reply from ' + (net.devices[ip] ? net.devices[ip].ip : ip) + ': time<1ms\nSent = 4, Received = 4, Lost = 0 (0% loss)'
      : 'Request timed out.\nSent = 4, Received = 0, Lost = 4 (100% loss)\nHint from the lab: ' + res.why + '.');
  }

  function run(net, s, line) {
    var d = net.devices[s.dev];
    var raw = String(line || '').trim();
    if (!raw) return '';
    if (raw === '?' || raw.toLowerCase() === 'help') return HELP[d.type];
    if (d.type === 'pc') return runPc(net, d, raw);
    if (d.type === 'server') return runServer(d, raw);
    var sec = security(net, s, d, raw);
    if (sec !== null) return sec;
    var m = expand(raw);
    if (!m) return "% Invalid input. Type help to see the commands.";
    var c = m.cmd, a = m.args;
    var bad = function () { return '% Command not available here. Check the prompt: you may be in the wrong mode.'; };

    if (c === 'enable') { if (s.mode === 'user') { s.mode = 'priv'; return ''; } return ''; }
    if (s.mode === 'user') return c === 'exit' ? '' : '% Type "enable" first.';
    if (c === 'disable') { s.mode = 'user'; return ''; }
    if (c === 'configure terminal') { if (s.mode !== 'priv') return bad(); s.mode = 'config'; return 'Enter configuration commands, one per line.'; }
    if (c === 'end') { s.mode = 'priv'; s.ctx = null; return ''; }
    if (c === 'exit') {
      s.mode = s.mode === 'iface' || s.mode === 'vlan' ? 'config' : s.mode === 'config' ? 'priv' : 'user';
      s.ctx = null; return '';
    }
    if (c === 'copy running-config startup-config' || c === 'write memory') {
      if (s.mode !== 'priv') return bad();
      d.saved = true; return 'Building configuration...\n[OK]';
    }
    if (c.indexOf('show') === 0) return s.mode === 'priv' ? show(d, c) : '% Run show commands at the # prompt (type end).';
    if (c === 'ping *') {
      if (d.type !== 'router' || s.mode !== 'priv') return bad();
      return pingText(net, s.dev, a[0]);
    }
    if (s.mode === 'priv') return bad();

    var changed = function () { d.saved = false; return ''; };
    if (c === 'vlan *' || c === 'no vlan *') {
      if (d.type !== 'switch') return bad();
      var v = +a[0];
      if (!(v >= 2 && v <= 4094)) return '% VLAN number must be 2 to 4094.';
      if (c === 'no vlan *') { delete d.vlans[v]; return changed(); }
      d.vlans[v] = d.vlans[v] || 'VLAN' + ('000' + v).slice(-4);
      s.mode = 'vlan'; s.ctx = v; return changed();
    }
    if (c === 'name *') { if (s.mode !== 'vlan') return bad(); d.vlans[s.ctx] = a[0]; return changed(); }
    if (c === 'interface *') {
      var n = ifName(a[0]);
      if (!n) return '% Unknown interface. Example: fa0/1 or g0/0';
      if (n.indexOf('.') >= 0) {
        if (d.type !== 'router') return '% Sub-interfaces are created on a router.';
        if (!d.ifaces[n.split('.')[0]]) return '% The parent interface does not exist.';
        d.ifaces[n] = d.ifaces[n] || { shut: false };
      } else if (d.type === 'router' && !d.ifaces[n]) return '% This router has: ' + Object.keys(d.ifaces).join(', ');
      else if (d.type === 'switch') swPort(d, n);
      s.mode = 'iface'; s.ctx = n; return '';
    }
    if (c === 'ip route * * *' || c === 'no ip route * * *') {
      if (d.type !== 'router') return bad();
      if (ipNum(a[0]) === null || maskBits(a[1]) === null || ipNum(a[2]) === null) return '% Use: ip route <network> <mask> <next-hop>';
      d.routes = d.routes.filter(function (r) { return !(r.net === a[0] && r.mask === a[1] && r.via === a[2]); });
      if (c.indexOf('no ') !== 0) d.routes.push({ net: a[0], mask: a[1], via: a[2] });
      return changed();
    }
    if (s.mode !== 'iface') return bad();
    var f = d.ifaces[s.ctx];
    if (c === 'shutdown') { f.shut = true; return changed(); }
    if (c === 'no shutdown') { f.shut = false; changed(); return '%LINK-3-UPDOWN: Interface ' + s.ctx + ', changed state to up'; }
    if (c.indexOf('switchport') === 0) {
      if (d.type !== 'switch') return bad();
      if (c === 'switchport mode access') f.mode = 'access';
      else if (c === 'switchport mode trunk') f.mode = 'trunk';
      else {
        var vn = +a[0], note = '';
        if (!(vn >= 1 && vn <= 4094)) return '% Bad VLAN number.';
        if (!d.vlans[vn]) { d.vlans[vn] = 'VLAN' + ('000' + vn).slice(-4); note = '% Access VLAN does not exist. Creating vlan ' + vn; }
        f.vlan = vn; changed(); return note;
      }
      return changed();
    }
    if (d.type !== 'router') return bad();
    if (c === 'encapsulation dot1q *') {
      if (s.ctx.indexOf('.') < 0) return '% Only on a sub-interface such as g0/0.10';
      f.vlan = +a[0]; return changed();
    }
    if (c === 'no ip address') { delete f.ip; delete f.mask; return changed(); }
    if (c === 'ip address * *') {
      if (ipNum(a[0]) === null || maskBits(a[1]) === null) return '% Bad address or mask.';
      if (s.ctx.indexOf('.') >= 0 && !f.vlan) return '% Set "encapsulation dot1q <vlan>" first.';
      f.ip = a[0]; f.mask = a[1]; return changed();
    }
    return bad();
  }

  /* Security commands. Returns null when the line is not one of them. */
  function security(net, s, d, raw) {
    var line = raw.replace(/\s+/g, ' '), low = line.toLowerCase(), m;
    var no = low.indexOf('no ') === 0;
    var body = no ? low.slice(3) : low;
    d.cfg = d.cfg || [];
    function setLine(key, text) {
      d.cfg = d.cfg.filter(function (l) { return l !== key && l.indexOf(key + ' ') !== 0; });
      if (!no) d.cfg.push(text);
      d.saved = false;
      return '';
    }
    var cfgOnly = function () { return '% Use this command in configuration mode (configure terminal).'; };
    var inConfig = s.mode === 'config' || s.mode === 'line' || s.mode === 'iface';

    if (s.mode === 'line') {
      if (low === 'exit') { s.mode = 'config'; return ''; }
      if (low === 'end') { s.mode = 'priv'; return ''; }
      if (body === 'transport input ssh') return setLine('vty transport input', 'vty transport input ssh');
      if (/^transport input/.test(body)) return setLine('vty transport input', 'vty ' + body);
      if (body === 'login local') return setLine('vty login local', 'vty login local');
    }
    if (low === 'show access-lists') {
      if (s.mode !== 'priv') return '% Run show commands at the # prompt (type end).';
      return Object.keys(d.acls || {}).map(function (id) {
        return 'access-list ' + id + '\n' + d.acls[id].map(function (x) { return '  ' + x.text; }).join('\n');
      }).join('\n') || '(no access lists)';
    }
    if (d.type === 'router' && (m = body.match(/^access-list (\d+)(?: (.+))?$/))) {
      if (!inConfig) return cfgOnly();
      d.acls = d.acls || {};
      if (no) { delete d.acls[m[1]]; d.saved = false; return ''; }
      var rule = m[2] && parseAcl(m[2].split(' '));
      if (!rule) return '% Use: access-list 100 permit|deny ip|tcp|udp|icmp <source> <destination> [eq port]   (source: any | host x | network wildcard)';
      (d.acls[m[1]] = d.acls[m[1]] || []).push(rule);
      s.mode = 'config'; d.saved = false; return '';
    }
    if (d.type === 'router' && (m = body.match(/^ip access-group (\d+) (in|out)$/))) {
      if (s.mode !== 'iface') return '% Use this under an interface.';
      var key = m[2] === 'in' ? 'aclIn' : 'aclOut';
      if (no) delete d.ifaces[s.ctx][key]; else d.ifaces[s.ctx][key] = m[1];
      d.saved = false; return '';
    }
    var onPort = null;
    if (d.type === 'switch') {
      if (body === 'switchport port-security') onPort = ['portsec', true];
      else if (body === 'switchport port-security maximum 1') onPort = ['max1', true];
      else if (body === 'spanning-tree bpduguard enable') onPort = ['bpduguard', true];
      else if (body === 'ip dhcp snooping trust') onPort = ['trust', true];
    }
    if (onPort) {
      if (s.mode !== 'iface') return '% Use this under an interface.';
      var f = d.ifaces[s.ctx];
      if (!no && onPort[0] === 'portsec' && f.mode !== 'access') return '% Command rejected: set "switchport mode access" first.';
      f[onPort[0]] = !no; d.saved = false; return '';
    }
    var global = [
      [/^service password-encryption$/, 'service password-encryption'], [/^enable secret( \S+)?$/, 'enable secret'],
      [/^ip domain-name( \S+)?$/, 'ip domain-name'], [/^username (\S+)( secret \S+)?$/, 'username'],
      [/^crypto key generate rsa( modulus \d+)?$/, 'crypto key rsa'], [/^banner motd( .+)?$/, 'banner motd'],
      [/^logging host( \S+)?$/, 'logging host'], [/^ntp server( \S+)?$/, 'ntp server'], [/^ip dhcp snooping$/, 'ip dhcp snooping']
    ];
    for (var i = 0; i < global.length; i++) {
      if (!(m = body.match(global[i][0]))) continue;
      if (!inConfig) return cfgOnly();
      var k = global[i][1];
      if (no) return setLine(k, '');
      if (k === 'enable secret' && !m[1]) return '% Give a secret: enable secret <value>';
      if (k === 'ip domain-name' && !m[1]) return '% Give a name.';
      if (k === 'username') {
        if (!m[2]) return '% Use: username <name> secret <value>';
        return setLine('username ' + m[1], 'username ' + m[1]);
      }
      if (k === 'crypto key rsa') {
        if (!d.cfg.some(function (l) { return l.indexOf('ip domain-name ') === 0; })) return '% Please define a domain-name first.';
        if (!/ (2048|3072|4096)$/.test(body)) return '% Use at least 2048 bits: crypto key generate rsa modulus 2048';
        setLine(k, k); return 'Generating 2048 bit RSA keys... [OK]';
      }
      var val = m[1] ? line.slice(line.length - m[1].length).trim() : '';
      setLine(k, k === 'enable secret' ? 'enable secret 5 (hidden)' : k + (val ? ' ' + val : ''));
      return '';
    }
    if (/^line vty( 0( 4| 15)?)?$/.test(low)) {
      if (!inConfig) return cfgOnly();
      s.mode = 'line'; return '';
    }
    return null;
  }

  function show(d, c) {
    if (c === 'show vlan brief' && d.type === 'switch') {
      return 'VLAN  Name          Ports\n' + Object.keys(d.vlans).map(function (v) {
        var ports = Object.keys(d.ifaces).filter(function (p) { return d.ifaces[p].mode === 'access' && d.ifaces[p].vlan === +v; });
        return pad(v, 6) + pad(d.vlans[v], 14) + ports.join(', ');
      }).join('\n');
    }
    if (c === 'show interfaces status' && d.type === 'switch') {
      return 'Port    Status    Mode    VLAN\n' + Object.keys(d.ifaces).sort().map(function (p) {
        var f = d.ifaces[p];
        return pad(p, 8) + pad(f.shut ? 'disabled' : 'connected', 10) + pad(f.mode, 8) + (f.mode === 'trunk' ? 'all' : f.vlan);
      }).join('\n');
    }
    if (c === 'show ip interface brief' && d.type === 'router') {
      return 'Interface  IP-Address       Status\n' + Object.keys(d.ifaces).sort().map(function (n) {
        var f = d.ifaces[n];
        return pad(n, 11) + pad(f.ip || 'unassigned', 17) + (f.shut ? 'administratively down' : 'up');
      }).join('\n');
    }
    if (c === 'show ip route' && d.type === 'router') {
      var rows = [];
      Object.keys(d.ifaces).forEach(function (n) {
        var f = d.ifaces[n];
        if (f.ip && !f.shut) rows.push('C  ' + numIp((ipNum(f.ip) & ipNum(f.mask)) >>> 0) + '/' + maskBits(f.mask) + ' is directly connected, ' + n);
      });
      d.routes.forEach(function (r) { rows.push('S  ' + r.net + '/' + maskBits(r.mask) + ' [1/0] via ' + r.via); });
      return rows.join('\n') || '(routing table is empty)';
    }
    if (c === 'show running-config') {
      var out = ['hostname ' + d.name];
      if (d.type === 'switch') Object.keys(d.vlans).forEach(function (v) { if (+v > 1) out.push('vlan ' + v, ' name ' + d.vlans[v]); });
      Object.keys(d.ifaces).sort().forEach(function (n) {
        var f = d.ifaces[n];
        out.push('interface ' + n);
        if (d.type === 'switch') out.push(f.mode === 'trunk' ? ' switchport mode trunk' : ' switchport access vlan ' + f.vlan);
        else { if (f.vlan) out.push(' encapsulation dot1q ' + f.vlan); if (f.ip) out.push(' ip address ' + f.ip + ' ' + f.mask); }
        if (f.shut) out.push(' shutdown');
      });
      (d.cfg || []).forEach(function (l) { out.push(l); });
      Object.keys(d.acls || {}).forEach(function (id) { d.acls[id].forEach(function (x) { out.push('access-list ' + id + ' ' + x.text); }); });
      Object.keys(d.ifaces).forEach(function (n) {
        var f = d.ifaces[n];
        ['aclIn', 'aclOut', 'portsec', 'max1', 'bpduguard', 'trust'].forEach(function (k) { if (f[k]) out.push('! ' + n + ' ' + k + (f[k] === true ? '' : ' ' + f[k])); });
      });
      (d.routes || []).forEach(function (r) { out.push('ip route ' + r.net + ' ' + r.mask + ' ' + r.via); });
      return out.join('\n');
    }
    return '% Not available on this device.';
  }

  function runPc(net, d, raw) {
    var w = raw.split(/\s+/), c = w[0].toLowerCase(), a1 = (w[1] || '').toLowerCase();
    if (c === 'ipconfig') {
      var res = a1 === '/renew' ? renew(net, d.name) : null;
      return (res && !res.ok ? res.why + '\n' : '') +
        'IPv4 Address . . . : ' + (d.ip || '(none)') + '\nSubnet Mask  . . . : ' + (d.mask || '(none)') +
        '\nDefault Gateway  . : ' + (d.gw || '(none)') + '\nDNS Server . . . . : ' + (d.dns || '(none)');
    }
    if (c === 'ping' && w[1]) return pingText(net, d.name, w[1]);
    if (c === 'nslookup' && w[1]) {
      var r = resolve(net, d.name, w[1]);
      return r.ok ? 'Server: ' + d.dns + '\nName: ' + w[1] + '\nAddress: ' + r.ip : '*** ' + r.why;
    }
    if (c === 'ip' && a1 === 'set') {
      if (ipNum(w[2]) === null || maskBits(w[3]) === null || ipNum(w[4]) === null) return 'Use: ip set <ip> <mask> <gateway>';
      d.ip = w[2]; d.mask = w[3]; d.gw = w[4]; d.dhcpClient = false; return 'Address saved.';
    }
    if (c === 'dns' && a1 === 'set') {
      if (ipNum(w[2]) === null) return 'Use: dns set <ip>';
      d.dns = w[2]; return 'DNS server saved.';
    }
    return "'" + w[0] + "' is not recognised. Type help.";
  }

  function runServer(d, raw) {
    var w = raw.split(/\s+/), c = w[0].toLowerCase(), a1 = (w[1] || '').toLowerCase();
    d.records = d.records || {};
    if (c === 'show') {
      var p = d.dhcp || {};
      return 'Server IP: ' + d.ip + ' / ' + d.mask + '\nDNS records:\n' +
        (Object.keys(d.records).map(function (k) { return '  ' + k + ' A ' + d.records[k]; }).join('\n') || '  (none)') +
        '\nDHCP service: ' + (p.on ? 'running' : 'STOPPED') + '\n  first address: ' + p.start + '\n  gateway: ' + p.gateway + '\n  dns: ' + p.dns;
    }
    if (c === 'dns' && a1 === 'add' && w[2] && ipNum(w[3]) !== null) { d.records[w[2].toLowerCase()] = w[3]; return 'Record saved.'; }
    if (c === 'dhcp' && a1 === 'start') { d.dhcp.on = true; return 'DHCP service started.'; }
    if (c === 'dhcp' && a1 === 'stop') { d.dhcp.on = false; return 'DHCP service stopped.'; }
    if (c === 'dhcp' && a1 === 'set' && ipNum(w[3]) !== null) {
      var key = (w[2] || '').toLowerCase();
      if (key === 'gateway' || key === 'dns') { d.dhcp[key] = w[3]; return 'DHCP option saved. Clients must renew to receive it.'; }
    }
    return 'Unknown command. Type help.';
  }

  /* Lab goals are behavioural: any correct solution passes. */
  function goalMet(net, g) {
    var d;
    if (g.ping) return ping(net, g.ping[0], g.ping[1]).ok;
    if (g.noping) return !ping(net, g.noping[0], g.noping[1]).ok;
    if (g.allow) return ping(net, g.allow[0], g.allow[1], g.allow[2], g.allow[3]).ok;
    if (g.deny) return !ping(net, g.deny[0], g.deny[1], g.deny[2], g.deny[3]).ok;
    if (g.cfg) return (net.devices[g.cfg[0]].cfg || []).some(function (l) { return l === g.cfg[1] || l.indexOf(g.cfg[1] + ' ') === 0; });
    if (g.shut) return !!net.devices[g.shut[0]].ifaces[g.shut[1]].shut;
    if (g.port) return !!net.devices[g.port[0]].ifaces[g.port[1]][g.port[2]];
    if (g.untrusted) return g.untrusted[1].every(function (p) { return !net.devices[g.untrusted[0]].ifaces[p].trust; }) && (net.devices[g.untrusted[0]].cfg || []).indexOf('ip dhcp snooping') >= 0;
    if (g.saved) return !!net.devices[g.saved].saved;
    if (g.vlan) return String(net.devices[g.vlan[0]].vlans[g.vlan[1]] || '').toUpperCase() === g.vlan[2];
    if (g.ports) return Object.keys(g.ports[1]).every(function (p) {
      var f = net.devices[g.ports[0]].ifaces[p];
      return f.mode === 'access' && f.vlan === g.ports[1][p];
    });
    if (g.ip) return net.devices[g.ip[0]].ip === g.ip[1];
    if (g.lease) { d = net.devices[g.lease]; return !!d.dhcpClient && String(d.ip).indexOf('169.') !== 0; }
    if (g.dnsIs) return net.devices[g.dnsIs[0]].dns === g.dnsIs[1];
    if (g.name) { var r = resolve(net, g.name[0], g.name[1]); return r.ok && r.ip === g.name[2]; }
    return false;
  }

  var api = { goalMet: goalMet, create: create, newSession: newSession, prompt: prompt, run: run, ping: ping, resolve: resolve, renew: renew, ipNum: ipNum, numIp: numIp, maskBits: maskBits, inNet: inNet };
  root.CWNetSim = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
