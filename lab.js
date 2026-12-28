/* Cyber World — hands-on lab player. */
(function () {
  'use strict';
  var A = window.CWAcademy, S = window.CWNetSim, LABS = window.ACADEMY_LABS;
  var host = document.getElementById('labHost');
  var id = new URLSearchParams(location.search).get('lab');
  var lab = LABS.filter(function (l) { return l.id === id; })[0];
  var mistakes, hintsUsed, finished;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function btn(text, cls, fn) { var b = el('button', cls, text); b.type = 'button'; if (fn) b.onclick = fn; return b; }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function say(node, ok, text) { node.className = 'ac-feedback ' + (ok ? 'ok' : 'no'); node.textContent = text; }

  if (!lab) { host.innerHTML = '<div class="ac-card">Lab not found. <a href="part-a.html">Back to the Academy</a></div>'; return; }
  document.title = lab.title + ' | Cyber World';
  document.getElementById('modLink').href = 'module.html?m=' + A.code(lab.mod).toLowerCase();
  document.getElementById('modLink').textContent = 'Module ' + A.code(lab.mod);
  if (!A.summary(localStorage, window.PARTA_MODULES, LABS).modules[lab.mod - 1].unlocked) {
    host.innerHTML = '<div class="ac-card"><h2>This lab is locked</h2><p>' + A.lockText(lab.mod) + '</p><a class="ac-btn primary" href="part-a.html">Back to the Academy</a></div>';
    return;
  }

  function start() {
    mistakes = 0; hintsUsed = 0; finished = false;
    host.innerHTML = '';
    var head = el('div', 'ac-card');
    head.appendChild(el('div', 'ac-muted', 'Module ' + A.code(lab.mod) + ' • Hands-on lab • up to ' + lab.xp + ' XP'));
    head.appendChild(el('h1', '', lab.title));
    head.appendChild(el('p', '', lab.brief));
    host.appendChild(head);
    var body = el('div', 'ac-card');
    host.appendChild(body);
    PLAY[lab.type](body);
  }

  function finish() {
    if (finished) return;
    finished = true;
    var bad = mistakes + hintsUsed;
    var stars = bad === 0 ? 3 : bad <= 2 ? 2 : bad <= 4 ? 1 : 0;
    var box = el('div', 'ac-card');
    box.setAttribute('role', 'status');
    if (stars) {
      var before = A.saveLab(lab.id, stars);
      var gained = Math.max(0, A.labXp(lab, stars) - A.labXp(lab, before));
      box.appendChild(el('div', 'ac-stars', '★★★'.slice(0, stars) + '☆☆☆'.slice(stars)));
      box.appendChild(el('h2', '', 'Lab passed'));
      box.appendChild(el('p', '', (gained ? '+' + gained + ' XP earned. ' : 'No new XP: your best result is already saved. ') +
        (stars < 3 ? 'Replay with no mistakes and no hints for 3 stars.' : 'Perfect run.')));
    } else {
      box.appendChild(el('h2', '', 'Not passed yet'));
      box.appendChild(el('p', '', 'Mistakes and hints: ' + bad + '. You need 4 or fewer. Read the feedback, then try again.'));
    }
    var row = el('div', 'ac-row');
    row.appendChild(btn('Play again', 'ac-btn', start));
    var others = LABS.filter(function (l) { return l.mod === lab.mod; });
    var next = others[others.indexOf(lab) + 1];
    var a = el('a', 'ac-btn primary', next ? 'Next lab: ' + next.title : 'Back to the Academy');
    a.href = next ? 'open-world.html?lab=' + next.id : 'part-a.html';
    row.appendChild(a);
    box.appendChild(row);
    host.appendChild(box);
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /* one question at a time, used by several lab types */
  function rounds(body, list) {
    var i = 0;
    function show() {
      body.innerHTML = '';
      var q = list[i];
      body.appendChild(el('div', 'ac-muted', 'Round ' + (i + 1) + ' of ' + list.length));
      body.appendChild(el('h3', '', q.q));
      if (q.extra) body.appendChild(q.extra);
      var box = el('div', 'ac-col'), fb = el('div', 'ac-feedback');
      fb.setAttribute('aria-live', 'polite');
      var opts = shuffle(q.options.map(function (o, k) { return { t: o, ok: k === q.answer }; }));
      var missed = false;
      opts.forEach(function (o) {
        var b = btn(o.t, 'ac-chip', function () {
          if (!o.ok) { b.classList.add('no'); b.disabled = true; if (!missed) mistakes++; missed = true; say(fb, false, 'Not that one. Think again.'); return; }
          b.classList.add('ok');
          Array.prototype.forEach.call(box.children, function (c) { c.disabled = true; });
          say(fb, true, q.why);
          var last = i === list.length - 1;
          var n = btn(last ? 'Finish' : 'Next', 'ac-btn primary', function () { n.remove(); if (last) finish(); else { i++; show(); } });
          body.appendChild(n);
          n.focus();
        });
        box.appendChild(b);
      });
      body.appendChild(box);
      body.appendChild(fb);
    }
    show();
  }

  var PLAY = {
    pick: function (body) {
      var fb = el('div', 'ac-feedback'), list = el('div', 'ac-col');
      var rows = shuffle(lab.items).map(function (it) {
        var b = btn(it[0], 'ac-chip', function () { b.classList.toggle('sel'); b.classList.remove('no'); b.setAttribute('aria-pressed', b.classList.contains('sel')); });
        b.setAttribute('aria-pressed', 'false');
        list.appendChild(b);
        return { b: b, bad: it[1], why: it[2] };
      });
      var check = btn('Check my selection', 'ac-btn primary', function () {
        var wrong = rows.filter(function (r) { return r.b.classList.contains('sel') !== r.bad; });
        if (wrong.length) {
          /* one mistake per failed check, plus one for every three wrong lines */
          mistakes += Math.ceil(wrong.length / 3);
          var missed = wrong.filter(function (r) { return r.bad; }).length;
          wrong.forEach(function (r) { if (!r.bad) r.b.classList.add('no'); });
          say(fb, false, 'Not yet: ' + missed + ' missed, ' + (wrong.length - missed) + ' wrongly selected (shown in red).');
          return;
        }
        rows.forEach(function (r) {
          r.b.className = 'ac-chip ' + (r.bad ? 'no' : 'ok');
          r.b.disabled = true;
          r.b.appendChild(el('div', 'ac-muted', r.why));
        });
        check.disabled = true;
        say(fb, true, 'All correct. Read the reasons above.');
        finish();
      });
      body.appendChild(list);
      body.appendChild(el('p')).appendChild(check);
      body.appendChild(fb);
    },

    scenario: function (body) {
      rounds(body, shuffle(lab.rounds).map(function (r) { return { q: r[0], options: r[1], answer: r[2], why: r[3] }; }));
    },

    sort: function (body) {
      var queue = shuffle(lab.items), done = 0, fb = el('div', 'ac-feedback');
      var q = el('h3'), count = el('div', 'ac-muted'), chips = el('div', 'ac-chips');
      function show() { count.textContent = 'Item ' + (done + 1) + ' of ' + lab.items.length; q.textContent = queue[0][0]; }
      lab.buckets.forEach(function (bk) {
        chips.appendChild(btn(bk, 'ac-chip', function () {
          if (finished) return;
          if (queue[0][1] !== bk) { mistakes++; say(fb, false, 'Not ' + bk + '. Think about the area it covers.'); return; }
          say(fb, true, 'Correct: ' + queue[0][0] + ' is ' + bk + '.');
          queue.shift(); done++;
          if (queue.length) show(); else finish();
        }));
      });
      body.appendChild(count); body.appendChild(q); body.appendChild(chips); body.appendChild(fb);
      show();
    },

    match: function (body) {
      var cols = el('div', 'ac-two'), left = el('div', 'ac-col'), right = el('div', 'ac-col'), fb = el('div', 'ac-feedback');
      var sel = null, solved = 0;
      shuffle(lab.pairs).forEach(function (p) {
        var b = btn(p[0], 'ac-chip', function () {
          if (sel) sel.node.classList.remove('sel');
          sel = { node: b, want: p[1] }; b.classList.add('sel');
        });
        left.appendChild(b);
      });
      shuffle(lab.pairs).forEach(function (p) {
        var b = btn(p[1], 'ac-chip', function () {
          if (!sel) { say(fb, false, 'First pick an item on the left.'); return; }
          if (sel.want !== p[1]) { mistakes++; say(fb, false, 'That pair is wrong.'); return; }
          sel.node.className = b.className = 'ac-chip ok';
          sel.node.disabled = b.disabled = true; sel = null; solved++;
          say(fb, true, 'Matched.');
          if (solved === lab.pairs.length) finish();
        });
        right.appendChild(b);
      });
      cols.appendChild(left); cols.appendChild(right); body.appendChild(cols); body.appendChild(fb);
    },

    order: function (body) {
      var pos = 0, placed = el('ol'), pool = el('div', 'ac-chips'), fb = el('div', 'ac-feedback');
      shuffle(lab.items).forEach(function (t) {
        var b = btn(t, 'ac-chip', function () {
          if (lab.items[pos] !== t) { mistakes++; say(fb, false, '"' + t + '" is not position ' + (pos + 1) + '.'); return; }
          pos++; placed.appendChild(el('li', '', t)); b.remove();
          say(fb, true, 'Correct.');
          if (pos === lab.items.length) finish();
        });
        pool.appendChild(b);
      });
      body.appendChild(placed); body.appendChild(pool); body.appendChild(fb);
    },

    switching: function (body) {
      var macs = ['AA:AA', 'BB:BB', 'CC:CC', 'DD:DD'];
      var list = [];
      for (var r = 0; r < lab.count; r++) {
        var kind = r % 4; /* known, unknown, broadcast, same port */
        var known = shuffle([1, 2, 3, 4]);
        var src = known[0], dst = known[1];
        var table = macs.map(function (m, k) { return [m, k + 1]; });
        if (kind === 1) table.splice(dst - 1, 1);
        if (kind === 3) table[dst - 1] = [macs[dst - 1], src];
        var tbl = el('div', 'ac-scroll');
        tbl.innerHTML = '<table class="ac-table"><tr><th>MAC address</th><th>Port</th></tr>' +
          table.map(function (row) { return '<tr><td>' + row[0] + '</td><td>fa0/' + row[1] + '</td></tr>'; }).join('') + '</table>';
        var target = kind === 2 ? 'FF:FF (broadcast)' : macs[dst - 1];
        var others = [1, 2, 3, 4].filter(function (p) { return p !== src; });
        var opts = ['Forward out of fa0/' + dst + ' only', 'Flood out of all ports except fa0/' + src, 'Drop (filter) the frame', 'Send it back out of fa0/' + src];
        list.push({
          q: 'Frame enters fa0/' + src + ' • source ' + macs[src - 1] + ' • destination ' + target,
          extra: tbl, options: opts, answer: kind === 0 ? 0 : kind === 3 ? 2 : 1,
          why: kind === 0 ? 'Known unicast: forward only to the learned port.'
            : kind === 1 ? 'Unknown unicast: flood to ports ' + others.join(', ') + '.'
              : kind === 2 ? 'Broadcasts are always flooded.'
                : 'Destination is on the same port it came from, so the switch filters it.'
        });
      }
      rounds(body, shuffle(list));
    },

    subnet: function (body) {
      var list = [];
      function mask(bits) { return (0xffffffff << (32 - bits)) >>> 0; }
      function ask(q, right, wrong, why) {
        var opts = [right];
        wrong.forEach(function (w) { if (opts.length < 4 && opts.indexOf(w) < 0) opts.push(w); });
        list.push({ q: q, options: opts.map(String), answer: 0, why: why });
      }
      for (var r = 0; r < lab.count; r++) {
        var bits = 25 + rnd(6), size = Math.pow(2, 32 - bits), m = mask(bits);
        var ip = S.ipNum('192.168.' + rnd(200) + '.' + (1 + rnd(254)));
        var net = (ip & m) >>> 0, bc = net + size - 1;
        var label = S.numIp(ip) + '/' + bits;
        var why = 'Block size is ' + size + '. Network ' + S.numIp(net) + ', broadcast ' + S.numIp(bc) + '.';
        var kind = r % 4;
        if (kind === 0) ask('Network address of ' + label + '?', S.numIp(net), [S.numIp(net + size), S.numIp(net + 1), S.numIp(net - size), S.numIp(bc), S.numIp(ip)], why);
        else if (kind === 1) ask('Broadcast address of ' + label + '?', S.numIp(bc), [S.numIp(bc - 1), S.numIp(net + size), S.numIp(net), S.numIp(bc + size)], why);
        else if (kind === 2) ask('Usable hosts in a /' + bits + ' network?', size - 2, [size, size - 1, size * 2 - 2, size / 2 - 2], size + ' addresses minus network and broadcast.');
        else {
          var need = [5, 12, 25, 50, 100, 200][rnd(6)], p = 30;
          while (Math.pow(2, 32 - p) - 2 < need) p--;
          ask('Smallest subnet that fits ' + need + ' hosts?', '/' + p, ['/' + (p + 1), '/' + (p - 1), '/' + (p - 2), '/' + (p + 2)],
            '/' + p + ' gives ' + (Math.pow(2, 32 - p) - 2) + ' usable addresses.');
        }
      }
      rounds(body, list);
    },

    lpm: function (body) {
      var list = [];
      for (var r = 0; r < lab.count; r++) {
        var x = 1 + rnd(200), h = 1 + rnd(60);
        var routes = [['0.0.0.0/0', 'ISP router'], ['10.0.0.0/8', 'Router A'], ['10.' + x + '.0.0/16', 'Router B'], ['10.' + x + '.5.0/24', 'Router C']];
        var kind = r % 4;
        var dst = [('172.20.' + h + '.9'), ('10.' + (x + 1) + '.5.' + h), ('10.' + x + '.9.' + h), ('10.' + x + '.5.' + h)][kind];
        var tbl = el('div', 'ac-scroll');
        tbl.innerHTML = '<table class="ac-table"><tr><th>Destination</th><th>Next hop</th></tr>' +
          routes.map(function (t) { return '<tr><td>' + t[0] + '</td><td>' + t[1] + '</td></tr>'; }).join('') + '</table>';
        list.push({
          q: 'A packet is going to ' + dst + '. Which next hop is used?', extra: tbl,
          options: routes.map(function (t) { return t[1]; }), answer: kind,
          why: routes[kind][0] + ' is the longest prefix that matches ' + dst + '.'
        });
      }
      rounds(body, shuffle(list));
    },

    wifi: function (body) {
      var ch = [0, 0, 0, 0, 0, 0], grid = el('div', 'ac-aps'), fb = el('div', 'ac-feedback');
      var cycle = [0, 1, 6, 11];
      ch.forEach(function (_, i) {
        var b = btn('AP' + (i + 1) + ': not set', 'ac-chip', function () {
          ch[i] = cycle[(cycle.indexOf(ch[i]) + 1) % 4];
          b.textContent = 'AP' + (i + 1) + ': ' + (ch[i] ? 'ch ' + ch[i] : 'not set');
          Array.prototype.forEach.call(grid.children, function (c) { c.classList.remove('no'); });
        });
        grid.appendChild(b);
      });
      body.appendChild(el('p', 'ac-muted', 'Floor plan, 2 rows by 3 columns. Tap an AP to change its channel.'));
      body.appendChild(grid);
      var check = btn('Check plan', 'ac-btn primary', function () {
        if (ch.indexOf(0) >= 0) { say(fb, false, 'Set a channel on every AP first.'); return; }
        var clash = [];
        [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [1, 4], [2, 5]].forEach(function (p) { if (ch[p[0]] === ch[p[1]]) clash.push(p); });
        if (!clash.length) { say(fb, true, 'No neighbouring APs share a channel.'); check.disabled = true; finish(); return; }
        mistakes++;
        clash.forEach(function (p) { p.forEach(function (k) { grid.children[k].classList.add('no'); }); });
        say(fb, false, clash.length + ' neighbouring pair(s) are on the same channel.');
      });
      body.appendChild(el('p')).appendChild(check);
      body.appendChild(fb);
    },

    cli: function (body) {
      var net = S.create(lab.net), sessions = {}, logs = {}, cur = lab.consoles[0], hintNo = 0;
      var topo = el('ul', 'ac-topo');
      lab.net.links.forEach(function (l) { topo.appendChild(el('li', '', l[0] + ' ' + l[1] + ' ⇄ ' + l[2] + ' ' + l[3])); });
      var tabs = el('div', 'ac-chips'), term = el('div', 'ac-term'), form = el('form'), input = el('input', 'ac-input');
      var label = el('div', 'ac-muted'), goals = el('ul', 'ac-goals'), fb = el('div', 'ac-feedback');
      term.setAttribute('aria-live', 'polite');
      input.autocomplete = 'off'; input.spellcheck = false; input.setAttribute('autocapitalize', 'off');
      input.setAttribute('aria-label', 'Command');
      input.placeholder = 'Type a command (help lists them) and press Enter';
      lab.consoles.forEach(function (d) {
        sessions[d] = S.newSession(net, d);
        logs[d] = 'Console of ' + d + '. Type help.\n';
        tabs.appendChild(btn(d, 'ac-chip', function () { cur = d; paint(); input.focus(); }));
      });
      function paint() {
        Array.prototype.forEach.call(tabs.children, function (b) { b.classList.toggle('sel', b.textContent === cur); });
        label.textContent = 'Prompt: ' + S.prompt(net, sessions[cur]);
        term.textContent = logs[cur];
        term.scrollTop = term.scrollHeight;
      }
      function paintGoals() {
        var all = true;
        goals.innerHTML = '';
        lab.goals.forEach(function (g) {
          var ok = S.goalMet(net, g);
          all = all && ok;
          goals.appendChild(el('li', ok ? 'ok' : '', (ok ? '✓ ' : '○ ') + g.text));
        });
        return all;
      }
      form.onsubmit = function (e) {
        e.preventDefault();
        var line = input.value;
        if (!line.trim()) return;
        var p = S.prompt(net, sessions[cur]);
        var out = S.run(net, sessions[cur], line);
        logs[cur] += p + ' ' + line + '\n' + (out ? out + '\n' : '');
        input.value = '';
        paint();
        if (paintGoals() && !finished) { say(fb, true, 'All goals met.'); finish(); }
      };
      var hint = btn('Show a hint (lowers stars)', 'ac-btn', function () {
        if (hintNo >= lab.hints.length) return;
        say(fb, true, lab.hints[hintNo++]);
        if (!finished) hintsUsed++;
        if (hintNo >= lab.hints.length) hint.disabled = true;
      });
      form.appendChild(input);
      body.appendChild(el('h3', '', 'Cabling'));
      body.appendChild(topo);
      body.appendChild(el('h3', '', 'Goals'));
      body.appendChild(goals);
      body.appendChild(tabs); body.appendChild(label); body.appendChild(term); body.appendChild(form);
      body.appendChild(el('p')).appendChild(hint);
      body.appendChild(fb);
      paint(); paintGoals();
    }
  };

  start();
})();
