/* Prayoglok site: shared header/footer, demo account, pricing pages and motion.
   There is no server yet. "Accounts" are a profile kept in this browser only:
   no password is collected and no money is taken. */
(function () {
  'use strict';
  var PG = window.PG, body = document.body;
  var page = body.getAttribute('data-page') || '';
  var q = new URLSearchParams(location.search);
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function drop(k) { try { localStorage.removeItem(k); } catch (e) {} }
  var user = read('prayoglok_profile');
  function money(n) { return PG.currency + n.toLocaleString('en-IN'); }
  function domain(id) { return PG.domains.filter(function (d) { return d.id === id; })[0]; }
  var paid = PG.domains.filter(function (d) { return d.price; });
  /* only same-site pages may be used as a return address */
  function safeNext(v) { return v && /^[a-z0-9-]+\.html(\?[\w=&,%-]*)?$/i.test(v) ? v : 'account.html'; }

  /* ---------- header and footer ---------- */
  function link(href, text, cls) {
    var here = location.pathname.split('/').pop() || 'index.html';
    return '<a class="' + (cls || 'pg-link') + '" href="' + href + '"' + (href === here ? ' aria-current="page"' : '') + '>' + text + '</a>';
  }
  var account = user ? link('account.html', 'My account') : link('login.html', 'Log in');
  var full = body.classList.contains('pg-body') || page === 'home';
  if (full) {
    var nav = document.createElement('nav');
    nav.className = 'pg-nav';
    nav.setAttribute('aria-label', 'Site');
    nav.innerHTML = link('index.html', '■ Prayoglok', 'pg-brand') + (page === 'home' ? link('#curriculum', 'Networking') + link('#how', 'How it works') + link('#domains', 'Domains') + link('#pricing', 'Pricing') + link('#faq', 'FAQ') : link('domains.html', 'Domains') + link('pricing.html', 'Pricing')) + account +
      link(user ? 'domains.html' : 'signup.html', user ? 'Start learning' : 'Sign up free', 'pg-cta') +
      '<button type="button" class="pg-burger" aria-label="Menu" aria-expanded="false">☰</button>';
    body.insertBefore(nav, body.firstChild);
    nav.querySelector('.pg-burger').addEventListener('click', function () {
      this.setAttribute('aria-expanded', String(nav.classList.toggle('open')));
    });
    var foot = document.createElement('footer');
    foot.className = 'pg-foot';
    foot.innerHTML = '<div><b>Prayoglok — Learn in real worlds</b><a href="domains.html">Domains</a><a href="pricing.html">Pricing</a><a href="privacy.html">Privacy policy</a><a href="terms.html">Terms</a><a href="refund.html">Refunds</a><a href="contact.html">Contact</a></div>';
    body.appendChild(foot);
    /* tapping a link closes the phone menu */
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) nav.classList.remove('open'); });
  } else {
    /* learning pages keep their own header: add pricing and account to it */
    var bar = document.querySelector('header .nav-links, header .links, .glass-nav, .ac-top .ac-wrap');
    if (bar) bar.insertAdjacentHTML('beforeend', '<a href="pricing.html">Pricing</a>' + (user ? '<a href="account.html">Account</a>' : '<a href="login.html">Log in</a>'));
    var mob = document.querySelector('.mobile-menu');
    if (mob) mob.insertAdjacentHTML('beforeend', '<a href="pricing.html">Pricing</a><a href="' + (user ? 'account.html">Account' : 'login.html">Log in') + '</a>');
    var f = document.querySelector('footer');
    if (f) f.insertAdjacentHTML('beforeend', '<p style="text-align:center;padding:10px;font-size:13px"><a href="pricing.html">Pricing</a> · <a href="privacy.html">Privacy</a> · <a href="terms.html">Terms</a> · <a href="refund.html">Refunds</a> · <a href="contact.html">Contact</a></p>');
  }

  /* ---------- shared blocks ---------- */
  var NOTE = '<p class="pg-note">Payments are not open yet. These are proposed prices, no money is taken, and every live lesson and lab is free to use today.</p>';
  function domainCard(d) {
    if (d.status === 'soon') return '<div class="pg-card soon"><span class="pg-tag">Coming soon</span><h3>' + esc(d.name) + '</h3></div>';
    return '<a class="pg-card" href="domain.html?d=' + d.id + '"><span class="pg-tag ' + d.status + '">' + (d.status === 'live' ? 'Live' : 'In progress') + '</span><h3>' + esc(d.name) + '</h3><p>' + esc(d.line) + '</p><p>View domain and price →</p></a>';
  }
  function plan(title, price, per, items, href, cta, tag) {
    return '<div class="pg-card">' + (tag ? '<span class="pg-tag next">' + tag + '</span>' : '<span class="pg-tag">Plan</span>') + '<h3>' + title + '</h3><div class="pg-price">' + price + ' <small>' + per + '</small></div><ul class="pg-list">' +
      items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul><a class="pg-btn primary" href="' + href + '">' + cta + '</a></div>';
  }
  function plansFor(d) {
    var live = d.status === 'live';
    return '<div class="pg-grid">' +
      plan('Free', money(0), '', live ? ['All live lessons and labs today', 'Progress saved on this device', 'No card needed'] : ['Read the plan for this domain', 'Get it on your list'], live ? d.url : d.url, live ? 'Start learning' : 'See the plan') +
      plan(esc(d.name) + ' Pass', money(d.price), 'one time · proposed', ['The full ' + esc(d.name) + ' domain', 'Certificates where the domain offers them', 'Future updates to this domain'], 'checkout.html?plan=' + d.id, live ? 'Choose ' + esc(d.name) : 'Join the early list', live ? 'Popular' : 'Early list') +
      plan(PG.allAccess.name, money(PG.allAccess.price), 'per ' + PG.allAccess.period + ' · proposed', ['Every live domain', 'New domains as they open', 'One account for all'], 'checkout.html?plan=all', 'Choose All Access') +
      '</div>' + NOTE;
  }

  /* ---------- pages ---------- */
  var host = document.getElementById('pgHost');
  function render() {
    if (page === 'domains') {
      host.innerHTML = '<section><p class="pg-eyebrow">Domains</p><h1>Choose your world.</h1><p class="pg-lead">Pick one domain and go deep. Each live domain has its own path and its own price.</p><div class="pg-grid">' + PG.domains.map(domainCard).join('') + '</div></section>';
    } else if (page === 'domain') {
      var d = domain(q.get('d'));
      if (!d || !d.price) { location.replace('domains.html'); return; }
      document.title = d.name + ' | Prayoglok';
      host.innerHTML = '<section><p class="pg-eyebrow">' + (d.status === 'live' ? 'Live domain' : 'In progress') + '</p><h1>' + esc(d.name) + '</h1><p class="pg-lead">' + esc(d.about) + '</p><div class="pg-row"><a class="pg-btn primary" href="' + d.url + '">' + (d.status === 'live' ? 'Start learning' : 'See the plan') + '</a><a class="pg-btn" href="#price">Pricing</a></div></section>' +
        '<section><div class="pg-grid four">' + d.stats.map(function (s) { return '<div class="pg-card"><div class="pg-num">' + s[0] + '</div><p>' + s[1] + '</p></div>'; }).join('') + '</div></section>' +
        '<section><h2>What you will learn</h2><div class="pg-grid two">' + d.learn.map(function (t) { return '<div class="pg-card"><h3>' + esc(t) + '</h3></div>'; }).join('') + '</div></section>' +
        '<section id="price"><p class="pg-eyebrow">' + esc(d.name) + ' pricing</p><h2>Price for this domain</h2>' + plansFor(d) + '</section>';
    } else if (page === 'pricing') {
      host.innerHTML = '<section><p class="pg-eyebrow">Pricing</p><h1>Pay for what you learn.</h1><p class="pg-lead">Buy a single domain, or take everything.</p><div class="pg-grid four">' +
        plan('Free', money(0), '', ['Live lessons, labs and 3D rooms today', 'Progress saved on this device'], 'domains.html', 'Start free') +
        paid.map(function (d) { return plan(esc(d.name) + ' Pass', money(d.price), 'one time · proposed', [esc(d.line), d.status === 'live' ? 'Available to study now' : 'Opens later: early list'], 'domain.html?d=' + d.id, 'View ' + esc(d.name)); }).join('') +
        plan(PG.allAccess.name, money(PG.allAccess.price), 'per ' + PG.allAccess.period + ' · proposed', ['Every domain as it opens', 'One account for all'], 'checkout.html?plan=all', 'Choose All Access', 'Best value') +
        '</div>' + NOTE + '</section><section><h2>Questions</h2>' +
        [['Can I pay today?', 'No. Payments are not open. Nothing you click here charges you.'], ['Is the current content free?', 'Yes. Live lessons, labs and rooms can be used without paying or signing up.'], ['Will prices change?', 'They may. These are proposals. The final price will be shown before any payment.'], ['Is there a school or college plan?', 'Not yet. Contact us if you want one.']].map(function (f) { return '<details><summary>' + f[0] + '</summary><p>' + f[1] + '</p></details>'; }).join('') + '</section>';
    } else if (page === 'signup' || page === 'login') {
      var next = safeNext(q.get('next'));
      if (user) { location.replace(next); return; }
      var up = page === 'signup';
      host.innerHTML = '<section><div class="pg-card pg-form"><p class="pg-eyebrow">' + (up ? 'Sign up' : 'Log in') + '</p><h2>' + (up ? 'Create your profile' : 'Welcome back') + '</h2><p>Preview mode: your profile stays in this browser only. There is no password and nothing is sent to a server.</p><form novalidate>' +
        (up ? '<label for="n">Name</label><input id="n" type="text" autocomplete="name" maxlength="60">' : '') +
        '<label for="e">Email</label><input id="e" type="email" autocomplete="email" maxlength="120">' +
        (up ? '<label class="pg-check"><input id="c" type="checkbox"><span>I accept the <a href="terms.html">Terms</a> and <a href="privacy.html">Privacy policy</a>. If I am under 18, my parent or guardian agrees.</span></label>' : '') +
        '<p class="pg-err" role="alert"></p><button class="pg-btn primary" style="width:100%">' + (up ? 'Create profile' : 'Log in') + '</button></form><p style="margin-top:14px">' +
        (up ? 'Already have one? <a href="login.html?next=' + encodeURIComponent(next) + '">Log in</a>' : 'New here? <a href="signup.html?next=' + encodeURIComponent(next) + '">Sign up</a>') + '</p></div></section>';
      host.querySelector('form').addEventListener('submit', function (ev) {
        ev.preventDefault();
        var err = host.querySelector('.pg-err'), email = host.querySelector('#e').value.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = 'Enter a valid email address.'; return; }
        var saved = read('prayoglok_saved_profile'), profile;
        if (up) {
          var name = host.querySelector('#n').value.trim();
          if (!name) { err.textContent = 'Enter your name.'; return; }
          if (!host.querySelector('#c').checked) { err.textContent = 'Please accept the terms to continue.'; return; }
          profile = { name: name, email: email };
        } else {
          if (!saved || saved.email !== email) { err.textContent = 'No profile with this email on this device. Please sign up.'; return; }
          profile = saved;
        }
        if (!write('prayoglok_saved_profile', profile) || !write('prayoglok_profile', profile)) { err.textContent = 'This browser is blocking storage, so a profile cannot be saved.'; return; }
        location.href = next;
      });
    } else if (page === 'checkout') {
      var chosen = q.get('plan') || 'networking';
      if (!user) { location.replace('signup.html?next=' + encodeURIComponent('checkout.html?plan=' + chosen)); return; }
      var all = chosen === 'all';
      host.innerHTML = '<section><p class="pg-eyebrow">Checkout preview</p><h1>Choose your domains.</h1><div class="pg-grid two"><div class="pg-card">' +
        paid.map(function (d) { return '<label class="pg-pick"><span><b>' + esc(d.name) + '</b><br><small>' + money(d.price) + ' · proposed' + (d.status === 'live' ? '' : ' · not open yet') + '</small></span><input type="checkbox" value="' + d.id + '"' + (all || chosen === d.id ? ' checked' : '') + '></label>'; }).join('') +
        '<label class="pg-pick"><span><b>' + PG.allAccess.name + '</b><br><small>' + money(PG.allAccess.price) + ' per ' + PG.allAccess.period + ' · proposed</small></span><input type="checkbox" value="all"' + (all ? ' checked' : '') + '></label></div>' +
        '<div class="pg-card"><h3>Summary</h3><div id="sum"></div><button type="button" class="pg-btn primary" id="join">Save my choice</button><p class="pg-note">No payment is taken and no card details are asked.</p><p id="done" role="status"></p></div></div></section>';
      var boxes = [].slice.call(host.querySelectorAll('input[type=checkbox]'));
      var selection = function () { return boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; }); };
      var sum = function () {
        var s = selection(), total = 0;
        var lines = s.map(function (id) { var item = id === 'all' ? PG.allAccess : domain(id); total += item.price; return '<p>' + esc(item.name) + ' — ' + money(item.price) + '</p>'; });
        host.querySelector('#sum').innerHTML = (lines.join('') || '<p>Nothing selected.</p>') + '<div class="pg-price">' + money(total) + ' <small>proposed total</small></div>';
        host.querySelector('#join').disabled = !s.length;
      };
      boxes.forEach(function (b) {
        b.addEventListener('change', function () {
          /* All Access already contains the single domains */
          if (b.checked) boxes.forEach(function (o) { if (o !== b && (b.value === 'all' || o.value === 'all')) o.checked = false; });
          sum(); host.querySelector('#done').textContent = '';
        });
      });
      if (all) boxes.forEach(function (b) { b.checked = b.value === 'all'; });
      sum();
      host.querySelector('#join').addEventListener('click', function () {
        var ok = write('prayoglok_choice', selection());
        host.querySelector('#done').innerHTML = ok ? 'Saved on this device. <a href="account.html">Go to my account</a>' : 'This browser is blocking storage.';
      });
    } else if (page === 'account') {
      if (!user) { location.replace('login.html?next=account.html'); return; }
      var choice = read('prayoglok_choice') || [];
      var lessons = read('cyberworld_parta_lessons') || {}, labs = read('cyberworld_parta_labs') || {};
      var done = Object.keys(lessons).filter(function (k) { return lessons[k] && lessons[k].done; }).length;
      host.innerHTML = '<section><p class="pg-eyebrow">My account</p><h1>Hi, ' + esc(user.name) + '.</h1><p class="pg-lead">' + esc(user.email) + ' · stored on this device only</p><div class="pg-grid">' +
        '<div class="pg-card"><div class="pg-num">' + done + '</div><p>lessons completed</p></div><div class="pg-card"><div class="pg-num">' + Object.keys(labs).length + '</div><p>labs passed</p></div>' +
        '<div class="pg-card"><h3>Saved plan choice</h3><p>' + (choice.length ? choice.map(function (id) { return esc(id === 'all' ? PG.allAccess.name : (domain(id) || { name: id }).name); }).join(', ') : 'None yet') + '</p><a class="pg-btn" href="pricing.html">See pricing</a></div></div>' +
        '<div class="pg-row"><a class="pg-btn primary" href="part-a.html">Continue learning</a><button type="button" class="pg-btn" id="out">Log out</button><button type="button" class="pg-btn" id="del">Delete my data on this device</button></div></section>';
      host.querySelector('#out').addEventListener('click', function () { drop('prayoglok_profile'); location.href = 'index.html'; });
      host.querySelector('#del').addEventListener('click', function () {
        if (!confirm('Delete your profile, plan choice and all learning progress from this browser? This cannot be undone.')) return;
        try { Object.keys(localStorage).forEach(function (k) { if (/^(prayoglok|cyberworld|cyberos|cw)/i.test(k)) localStorage.removeItem(k); }); } catch (e) {}
        location.href = 'index.html';
      });
    } else if (page === 'contact') {
      var c = document.getElementById('contactLink');
      if (PG.contactEmail) { c.href = 'mailto:' + PG.contactEmail; c.textContent = PG.contactEmail; } else c.href = PG.contactUrl;
    }
    /* domain pricing block on a domain's own page (networking.html, iot.html) */
    var own = document.querySelector('[data-domain-pricing]');
    if (own) { var od = domain(own.getAttribute('data-domain-pricing')); own.innerHTML = '<p class="pg-eyebrow">' + esc(od.name) + ' pricing</p><h2>Price for this domain</h2>' + plansFor(od); }
    var home = document.getElementById('homeDomains');
    if (home) home.innerHTML = PG.domains.map(domainCard).join('');
    var homePlans = document.getElementById('homePlans');
    if (homePlans) homePlans.innerHTML = plansFor(domain('networking'));
  }
  render();

  /* ---------- motion ---------- */
  if (!RM && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('.pg h2, .pg .pg-card, .pg details, .pg .pg-lead').forEach(function (el, i) {
      el.classList.add('pg-rv'); el.style.transitionDelay = (i % 3) * 80 + 'ms'; io.observe(el);
    });
  }
  document.addEventListener('pointermove', function (e) {
    var card = e.target.closest && e.target.closest('.pg-card');
    if (!card) return;
    var r = card.getBoundingClientRect();
    card.style.setProperty('--x', e.clientX - r.left + 'px'); card.style.setProperty('--y', e.clientY - r.top + 'px');
  }, { passive: true });
  var shards = document.querySelector('.pg-shards');
  if (shards && !RM) addEventListener('scroll', function () { shards.style.setProperty('--p', Math.min(1, scrollY / 480).toFixed(3)); }, { passive: true });
})();
