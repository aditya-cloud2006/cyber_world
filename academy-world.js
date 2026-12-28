/* Rooms and labs inside the Open World: the same Blender hall, hands and
   walking controls, with devices taken from the asset library.
   open-world.html?room=a2   or   open-world.html?lab=a6-vlan */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search);
  var roomId = q.get('room'), labId = q.get('lab');
  if (!roomId && !labId) return;
  var V = '?v=20261228b';

  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src + V; s.onload = res; s.onerror = function () { rej(new Error('Could not load ' + src)); };
      document.body.appendChild(s);
    });
  }
  function until(test) {
    return new Promise(function (res) { (function check() { if (test()) res(); else setTimeout(check, 100); })(); });
  }

  var css = document.createElement('link');
  css.rel = 'stylesheet'; css.href = 'academy.css' + V;
  document.head.appendChild(css);

  var panel = document.createElement('aside');
  panel.id = 'awPanel';
  panel.className = 'ac-page';
  var toggle = document.createElement('button');
  toggle.type = 'button'; toggle.id = 'awToggle'; toggle.className = 'ac-btn primary';
  var bar = '<div class="ac-row"><a class="ac-btn" href="part-a.html">← Academy</a><a class="ac-btn" id="modLink" href="part-a.html">Module</a></div>';
  panel.innerHTML = bar + (labId ? '<div id="labHost"><p>Loading lab...</p></div>'
    : '<div id="roomRoot"><div class="ac-card"><div class="ac-muted" id="roomKicker"></div><h1 id="roomName">Loading...</h1>' +
    '<p>Walk to the desks and click a device to inspect it (+5 XP each). Then pass the Find It challenge (+50 XP).</p>' +
    '<div class="ac-row"><strong id="roomCount"></strong><button type="button" class="ac-btn primary" id="challengeBtn" disabled>Start Find It challenge</button></div></div>' +
    '<div class="ac-card" id="info" aria-live="polite"><h3>Pick a device</h3><p class="ac-muted">Click it in the hall, or use the list below.</p></div>' +
    '<div class="ac-chips" id="itemList"></div></div>');
  document.body.appendChild(panel);
  document.body.appendChild(toggle);

  var cwApi = null;
  function setOpen(open) {
    document.body.classList.toggle('aw-open', open);
    toggle.textContent = open ? 'Hide panel (walk)' : (labId ? 'Show lab panel' : 'Show room panel');
    if (open && document.pointerLockElement) document.exitPointerLock();
    frame();
  }
  /* shift the view so the desks stay visible beside or above the panel */
  function frame() {
    if (!cwApi) return;
    var w = innerWidth, h = innerHeight, cam = cwApi.camera;
    var open = document.body.classList.contains('aw-open');
    if (!open) cam.clearViewOffset();
    else if (w > 760) cam.setViewOffset(w, h, Math.min(400, w * 0.4) / 2, 0, w, h);
    else cam.setViewOffset(w, h, 0, h * 0.29, w, h);
    cam.updateProjectionMatrix();
  }
  toggle.onclick = function () { setOpen(!document.body.classList.contains('aw-open')); toggle.blur(); };
  addEventListener('resize', frame);

  /* typing in the panel must not move the player or trigger hall shortcuts */
  ['keydown', 'keyup'].forEach(function (type) {
    panel.addEventListener(type, function (e) { e.stopPropagation(); });
  });
  /* free-build shortcuts are off, so the prepared room cannot be taken apart */
  var BLOCK = ['KeyE', 'KeyB', 'Tab', 'KeyC', 'KeyV', 'KeyL', 'KeyR', 'KeyQ', 'Delete', 'Backspace'];
  addEventListener('keydown', function (e) {
    if (!panel.contains(e.target) && BLOCK.indexOf(e.code) >= 0) e.stopImmediatePropagation();
  }, true);

  var TYPE_MODEL = { pc: 'pc_pt', switch: 'switch_2960_24tt', router: 'router_2911', server: 'server_pt' };
  var things = []; /* {obj, name, label} */

  function label(THREE, text) {
    var cv = document.createElement('canvas');
    cv.width = 512; cv.height = 96;
    var c = cv.getContext('2d');
    c.fillStyle = 'rgba(15,27,45,.88)';
    c.fillRect(0, 8, 512, 80);
    c.fillStyle = '#fff'; c.font = '700 42px system-ui, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(text, 256, 50, 492);
    var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthTest: false, transparent: true }));
    s.scale.set(0.66, 0.124, 1);
    return s;
  }

  async function place(model, x, z) {
    var desk = cwApi.surfaceHeightAt(x, z, null).y;
    var obj = await cwApi.placeDeviceAt(model, x, z, 0, desk);
    return obj;
  }

  async function build(list) {
    var THREE = cwApi.THREE;
    /* one desk under every device, shared when two devices sit close */
    var placed = [];
    for (var k = 0; k < list.length; k++) {
      var t0 = list[k];
      if (placed.some(function (p) { return p.z === t0.z && Math.abs(p.x - t0.x) < 0.75; })) continue;
      var dx = t0.desk === undefined ? t0.x : t0.desk;
      if (placed.some(function (p) { return p.z === t0.z && p.x === dx; })) continue;
      placed.push({ x: dx, z: t0.z });
      await cwApi.placeDeviceAt('desk', dx, t0.z, 0, 0);
    }
    cwApi.scene.updateMatrixWorld(true);
    await Promise.all(list.map(async function (t) {
      var obj = await place(t.model, t.x, t.z);
      var box = new THREE.Box3().setFromObject(obj);
      var height = box.max.y - box.min.y;
      /* tall equipment such as racks and towers stands on the floor behind */
      if (height > 0.9) {
        obj.position.set(t.x, 0, t.z - 1.3);
        obj.updateMatrixWorld(true);
        box = new THREE.Box3().setFromObject(obj);
      }
      var tag = label(THREE, t.name);
      tag.position.set(obj.position.x, box.max.y + 0.14 + t.lift, obj.position.z);
      tag.visible = t.show;
      cwApi.scene.add(tag);
      things[t.index] = { obj: obj, name: t.name, label: tag };
    }));
  }

  /* Devices for a module room, spread two per desk. */
  function roomList(room, show) {
    /* two rows of two desks, two devices on each desk */
    var slots = [-1.25, -0.45, 0.45, 1.25];
    return room.items.map(function (it, i) {
      var x = slots[i % 4], back = i >= 4;
      return { index: i, model: it[0], name: it[1], x: x, desk: x < 0 ? -0.85 : 0.85, z: back ? 0.8 : 2.6, lift: (i % 2) * 0.14, show: show(i), back: back };
    });
  }

  /* Devices for a CLI lab: hosts on the front desks, network gear behind. */
  function labList(lab) {
    var names = Object.keys(lab.net.devices);
    var front = names.filter(function (n) { return lab.net.devices[n].type === 'pc'; });
    var back = names.filter(function (n) { return front.indexOf(n) < 0; });
    /* only three PCs fit across the front desk row; the others join the back row */
    back = back.concat(front.splice(3));
    function spread(arr, z, isBack) {
      return arr.map(function (n, i) {
        var x = (i - (arr.length - 1) / 2) * (arr.length > 3 ? 1.4 : arr.length > 2 ? 1.65 : 1.9);
        return { index: names.indexOf(n), model: TYPE_MODEL[lab.net.devices[n].type], name: n, x: x, z: z, lift: 0, show: true, back: isBack };
      });
    }
    return spread(front, 2.55, false).concat(spread(back, 0.7, true));
  }

  function cables(lab) {
    var THREE = cwApi.THREE, byName = {};
    things.forEach(function (t) { byName[t.name] = t.obj; });
    return lab.net.links.map(function (l, i) {
      var a = byName[l[0]].position.clone(), b = byName[l[2]].position.clone();
      a.y += 0.06; b.y += 0.06;
      var mid = a.clone().lerp(b, 0.5);
      mid.y = Math.max(a.y, b.y) + 0.22 + i * 0.03;
      var geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, mid, b]), 40, 0.012, 8);
      var mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.5 }));
      cwApi.scene.add(mesh);
      return mesh;
    });
  }

  function hitAt(e) {
    var THREE = cwApi.THREE, p = new THREE.Vector2(0, 0);
    if (!document.pointerLockElement) p.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    var ray = new THREE.Raycaster();
    ray.setFromCamera(p, cwApi.camera);
    var best = null;
    things.forEach(function (t, i) {
      var h = ray.intersectObject(t.obj, true)[0] || (t.label.visible && ray.intersectObject(t.label)[0]);
      if (h && (!best || h.distance < best.d)) best = { i: i, d: h.distance };
    });
    /* forgiving second pass: gaps in a model (monitor/tower, antennas) still count */
    if (!best) things.forEach(function (t, i) {
      var at = ray.ray.intersectBox(new THREE.Box3().setFromObject(t.obj).expandByScalar(0.04), new THREE.Vector3());
      var d = at && at.distanceTo(ray.ray.origin);
      if (at && (!best || d < best.d)) best = { i: i, d: d };
    });
    return best ? best.i : -1;
  }

  function onClicks(pick) {
    var down = [0, 0];
    addEventListener('pointerdown', function (e) { down = [e.clientX, e.clientY]; }, true);
    addEventListener('click', function (e) {
      if (!e.target || e.target.id !== 'scene') return;
      if (!document.pointerLockElement && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return;
      var i = hitAt(e);
      if (i < 0) return;
      e.stopImmediatePropagation();
      if (document.pointerLockElement) document.exitPointerLock();
      setOpen(true);
      pick(i);
    }, true);
  }

  function stand(z) {
    cwApi.player.pos.set(0, 0, z);
    cwApi.player.yaw = 0;
    cwApi.player.pitch = 0.62;
  }

  async function start() {
    var files = ['parta-data-a1a2.js', 'parta-data-a3a4.js', 'parta-data-a5a6.js', 'parta-data-a7a8.js', 'parta-data-a9a10.js',
      'partb-data-1.js', 'partb-data-2.js', 'academy-core.js', 'netsim.js', 'labs-data.js', 'rooms-data.js', 'partb-world.js'];
    for (var i = 0; i < files.length; i++) await loadScript(files[i]);
    setOpen(true);
    await loadScript(labId ? 'lab.js' : 'room-ui.js');
    /* locked or unknown rooms and labs only show their message */
    var lab = labId && window.ACADEMY_LABS.filter(function (l) { return l.id === labId; })[0];
    if (labId ? !(lab && panel.querySelector('#labHost h1')) : !window.CWRoom) return;

    await until(function () { return window.__cw && window.__cwHallReady; });
    cwApi = window.__cw;
    frame();
    var ui = window.CWRoom;

    if (lab && lab.type === 'cli') {
      await build(labList(lab));
      var wires = cables(lab);
      stand(7);
      onClicks(function (i) {
        var tab = Array.prototype.filter.call(panel.querySelectorAll('#labHost .ac-chips button'), function (b) { return b.textContent === things[i].name; })[0];
        if (tab) { tab.click(); tab.scrollIntoView({ block: 'nearest' }); panel.querySelector('.ac-input').focus(); }
        else cwApi.showToast(things[i].name + ' has no console in this lab.');
      });
      setInterval(function () {
        var passed = !!panel.querySelector('.ac-stars') && panel.textContent.indexOf('Lab passed') >= 0;
        wires.forEach(function (w) { w.material.color.set(passed ? 0x16a34a : 0x2563eb); });
      }, 500);
    } else {
      var room = window.ACADEMY_ROOMS[lab ? window.CWAcademy.code(lab.mod).toLowerCase() : ui.id];
      await build(roomList(room, function (i) { return lab ? true : ui.seen(i); }));
      stand(5.9);
      if (ui) {
        ui.highlight = function () {};
        ui.mark = function (i) { things[i].label.visible = true; };
        ui.hideLabels = function (hide) { things.forEach(function (t, i) { t.label.visible = !hide && ui.seen(i); }); };
        onClicks(ui.pick);
      } else {
        onClicks(function (i) { cwApi.showToast(things[i].name); });
      }
    }
    window.__cwAcademyThings = things;
    window.__cwAcademyReady = things.length;
    cwApi.showToast('Click a device to use it. Hide the panel to walk around.');
  }

  start().catch(function (e) {
    console.error(e);
    if (window.__cw) window.__cw.showToast('Some devices could not load. You can still use the panel.');
  });
})();
