/* 3D view of a module room, built from the asset library. */
const ui = window.CWRoom;
const stage = document.getElementById('stage');
const note = document.getElementById('note');

async function start() {
  const THREE = await import('three');
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  const { DRACOLoader } = await import('three/addons/loaders/DRACOLoader.js');
  const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  stage.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xdbeafe);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const sun = new THREE.DirectionalLight(0xffffff, 1.2);
  sun.position.set(2, 5, 3);
  scene.add(sun);

  const box = (w, h, d, color, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color, roughness: 0.85 }));
    m.position.set(x, y, z);
    scene.add(m);
    return m;
  };
  const n = ui.room.items.length, perRow = 4, rows = Math.ceil(n / perRow);
  box(7, 0.1, 5, 0xb8c2d6, 0, -0.05, 0);
  box(7, 2.6, 0.1, 0xeef2ff, 0, 1.3, -2.5);
  box(0.1, 2.6, 5, 0xe2e8f0, -3.5, 1.3, 0);

  const camera = new THREE.PerspectiveCamera(48, 1, 0.05, 50);
  camera.position.set(0, 2.7, 4.1);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.8, -0.2);
  controls.enablePan = false;
  controls.minDistance = 1.2; controls.maxDistance = 6;
  controls.maxPolarAngle = 1.45; controls.minAzimuthAngle = -0.9; controls.maxAzimuthAngle = 0.9;

  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 1 ? 70 : 48;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  const slots = ui.room.items.map((it, i) => {
    const row = Math.floor(i / perRow), inRow = Math.min(perRow, n - row * perRow);
    const x = ((i % perRow) - (inRow - 1) / 2) * 1.5;
    const z = rows > 1 ? -1.2 + row * 1.6 : -0.3;
    const h = 0.45 + (rows - 1 - row) * 0.3;
    box(1.05, h, 0.8, 0x64748b, x, h / 2, z);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.018, 8, 48), new THREE.MeshBasicMaterial({ color: ui.seen(i) ? 0x10b981 : 0xffffff }));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(x, h + 0.015, z);
    scene.add(ring);
    const holder = new THREE.Group();
    holder.position.set(x, h, z);
    holder.userData.index = i;
    scene.add(holder);
    return { holder, ring };
  });

  let selected = -1;
  ui.highlight = (i) => { selected = i; };
  ui.mark = (i) => { slots[i].ring.material.color.set(0x10b981); };

  const draco = new DRACOLoader().setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
  const loader = new GLTFLoader().setDRACOLoader(draco);
  let loaded = 0, failed = 0;
  await Promise.all(ui.room.items.map(async (it, i) => {
    let model;
    try {
      const res = await fetch('assets/devices/' + it[0] + '.glb.b64');
      if (!res.ok) throw new Error(res.status);
      const bin = atob((await res.text()).replace(/\s+/g, ''));
      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      model = (await loader.parseAsync(bytes.buffer, '')).scene;
    } catch (e) {
      console.warn('Model failed', it[0], e);
      failed++;
      model = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.3), new THREE.MeshStandardMaterial({ color: 0x6366f1 }));
    }
    /* scale each model to a museum size, then sit it on its pedestal */
    const size = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
    model.scale.multiplyScalar(0.78 / Math.max(size.x, size.y, size.z));
    const b = new THREE.Box3().setFromObject(model), c = b.getCenter(new THREE.Vector3());
    model.position.set(-c.x, -b.min.y, -c.z);
    slots[i].holder.add(model);
    note.textContent = 'Loading models... ' + (++loaded) + ' / ' + n;
  }));
  note.textContent = failed ? failed + ' model(s) could not load and show as blue boxes.' : 'Tap a model to inspect it.';

  const ray = new THREE.Raycaster(), p = new THREE.Vector2();
  let down = null;
  renderer.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return;
    const r = renderer.domElement.getBoundingClientRect();
    p.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(p, camera);
    const hit = ray.intersectObjects(slots.map((s) => s.holder), true)[0];
    if (!hit) return;
    let o = hit.object;
    while (o && o.userData.index === undefined) o = o.parent;
    if (o) ui.pick(o.userData.index);
  });

  renderer.setAnimationLoop(() => {
    slots.forEach((s, i) => { if (i === selected) s.holder.rotation.y += 0.012; });
    controls.update();
    renderer.render(scene, camera);
  });
  window.__cwRoomReady = { loaded, failed };
}

if (ui) {
  start().catch((e) => {
    console.error(e);
    note.textContent = '3D could not start on this device or connection. You can still learn: use the item buttons below.';
  });
}
