/*
 * Zenith — kodla çizilmiş sabit kanat İHA modeli.
 * Eksenler: burun +X, yukarı +Y, kanat açıklığı Z.
 * explode(e) gövdeyi parçalarına ayırır (0 = kapalı, 1 = tamamen açık).
 */
import * as THREE from 'three';

const L = 2.6;            // gövde boyu
const X0 = -L / 2;        // kuyruk ucu
const xAt = (t) => X0 + L * t;

// Gövde yarıçapı (t: 0 kuyruk → 1 burun)
function radius(t) {
  if (t < 0.55) {
    const k = t / 0.55;
    return 0.03 + 0.145 * (1 - Math.pow(1 - k, 2.2));
  }
  if (t < 0.84) return 0.175 + 0.008 * ((t - 0.55) / 0.29);
  const k = (t - 0.84) / 0.16;
  return 0.183 * Math.pow(Math.max(0, 1 - k * k), 0.62);
}

function profile(t0, t1, steps, scale = 1) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = t0 + (t1 - t0) * (i / steps);
    pts.push(new THREE.Vector2(Math.max(0.0001, radius(t) * scale), xAt(t)));
  }
  return pts;
}

// Lathe Y ekseni etrafında döner; Y'yi +X'e çeviriyoruz.
function lathe(t0, t1, steps, seg, phiStart = 0, phiLen = Math.PI * 2, scale = 1) {
  const g = new THREE.LatheGeometry(profile(t0, t1, steps, scale), seg, phiStart, phiLen);
  g.rotateZ(-Math.PI / 2);
  return g;
}

function checkerTexture(a = '#1f3c9e', b = '#f4f6f8') {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = b; g.fillRect(0, 0, 64, 64);
  g.fillStyle = a; g.fillRect(0, 0, 32, 32); g.fillRect(32, 32, 32, 32);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  return tex;
}

function decalTexture(text) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 512, 128);
  g.fillStyle = '#e34b14';
  g.font = '800 82px Archivo, Arial, sans-serif';
  g.textBaseline = 'middle';
  g.fillText(text, 8, 68);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createZenith({ lite = false } = {}) {
  const seg = lite ? 28 : 56;
  const steps = lite ? 14 : 28;

  const M = {
    body: new THREE.MeshPhysicalMaterial({ color: 0xf1f1ec, roughness: 0.36, metalness: 0.02, clearcoat: 0.5, clearcoatRoughness: 0.35 }),
    inner: new THREE.MeshStandardMaterial({ color: 0x16222e, roughness: 0.85, side: THREE.BackSide }),
    gray: new THREE.MeshStandardMaterial({ color: 0xa3abb1, roughness: 0.5 }),
    carbon: new THREE.MeshStandardMaterial({ color: 0x1b1f24, roughness: 0.45, metalness: 0.3 }),
    black: new THREE.MeshStandardMaterial({ color: 0x111418, roughness: 0.35 }),
    yellow: new THREE.MeshStandardMaterial({ color: 0xf2c230, roughness: 0.4 }),
    signal: new THREE.MeshStandardMaterial({ color: 0xe34b14, roughness: 0.4, emissive: 0xe34b14, emissiveIntensity: 0.35 }),
    pcb: new THREE.MeshStandardMaterial({ color: 0x1f5a3c, roughness: 0.55 }),
    alu: new THREE.MeshStandardMaterial({ color: 0xb9c2c9, roughness: 0.3, metalness: 0.8 }),
    battery: new THREE.MeshStandardMaterial({ color: 0x23408f, roughness: 0.5 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x0b1a2a, roughness: 0.05, metalness: 0.1, clearcoat: 1 }),
    wireA: new THREE.MeshStandardMaterial({ color: 0xe34b14, emissive: 0xe34b14, emissiveIntensity: 0.9, roughness: 0.5 }),
    wireB: new THREE.MeshStandardMaterial({ color: 0x3f7fd6, emissive: 0x3f7fd6, emissiveIntensity: 0.7, roughness: 0.5 }),
    disc: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false }),
  };
  M.halo = new THREE.MeshBasicMaterial({ color: 0xff7a3d, transparent: true, opacity: 0.0 });
  M.carbonDS = M.carbon.clone();
  M.carbonDS.side = THREE.DoubleSide;
  const checker = checkerTexture();
  const checkerWing = checker.clone(); checkerWing.repeat.set(4.2, 17.5); checkerWing.needsUpdate = true;
  const checkerStab = checker.clone(); checkerStab.repeat.set(2.2, 9); checkerStab.needsUpdate = true;
  M.checkWing = new THREE.MeshStandardMaterial({ map: checkerWing, roughness: 0.45 });
  M.checkStab = new THREE.MeshStandardMaterial({ map: checkerStab, roughness: 0.45 });

  const exterior = [];
  const root = new THREE.Group();
  root.name = 'zenith';
  const parts = [];   // { obj, base:{pos,rot}, off:{pos,rot}, delay }
  const addPart = (obj, off, delay = 0) => {
    parts.push({
      obj,
      basePos: obj.position.clone(),
      baseRot: obj.rotation.clone(),
      offPos: new THREE.Vector3(...(off.pos || [0, 0, 0])),
      offRot: new THREE.Vector3(...(off.rot || [0, 0, 0])),
      delay,
    });
    root.add(obj);
    return obj;
  };
  const shell = (t0, t1, phiStart, phiLen, st) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(lathe(t0, t1, st, seg, phiStart, phiLen), M.body));
    g.add(new THREE.Mesh(lathe(t0, t1, st, seg, phiStart, phiLen, 0.955), M.inner));
    return g;
  };

  /* --- Gövde --- */
  const T_MID0 = 0.45, T_MID1 = 0.82;
  const tail = new THREE.Group();
  tail.add(shell(0, T_MID0, 0, Math.PI * 2, steps));
  const midLow = shell(T_MID0, T_MID1, 0, Math.PI, Math.ceil(steps * 0.6));
  const hatch = shell(T_MID0, T_MID1, Math.PI, Math.PI, Math.ceil(steps * 0.6));
  const nose = shell(T_MID1, 1, 0, Math.PI * 2, Math.ceil(steps * 0.5));
  root.add(midLow);

  // Dikey kuyruk + yatay stabilize
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0); finShape.lineTo(0.36, 0); finShape.lineTo(0.16, 0.36); finShape.lineTo(0.03, 0.36); finShape.closePath();
  const fin = new THREE.Mesh(new THREE.ExtrudeGeometry(finShape, { depth: 0.018, bevelEnabled: false }), M.body);
  fin.position.set(X0 + 0.02, 0.03, -0.009);
  tail.add(fin);
  exterior.push(fin);
  const finTip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.02), M.signal);
  finTip.position.set(X0 + 0.12, 0.38, 0);
  tail.add(finTip);
  exterior.push(finTip);
  const decalTex = decalTexture('İTÜ GAMMA');
  for (const side of [1, -1]) {
    const decal = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.065), new THREE.MeshBasicMaterial({ map: decalTex, transparent: true, depthWrite: false }));
    decal.position.set(X0 + 0.2, 0.14, 0.0105 * side);
    if (side < 0) decal.rotation.y = Math.PI;
    tail.add(decal);
    exterior.push(decal);
  }
  const stab = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.018, 0.92),
    [M.body, M.body, M.checkStab, M.checkStab, M.body, M.body]);
  stab.position.set(X0 + 0.15, 0.04, 0);
  tail.add(stab);
  exterior.push(stab);
  for (const z of [0.05, -0.05]) {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.16, 6), M.black);
    ant.position.set(X0 + 0.55, -0.15, z);
    ant.rotation.z = 0.25;
    tail.add(ant);
    exterior.push(ant);
  }
  addPart(tail, { pos: [-0.62, 0.05, 0], rot: [0, 0, 0.06] }, 0.05);
  addPart(hatch, { pos: [-0.2, 0.72, 0.15], rot: [0.25, 0, -0.08] }, 0);
  addPart(nose, { pos: [0.55, 0.02, 0], rot: [0, 0, -0.05] }, 0.1);

  /* --- İç yapı: bölmeler (Mekanik) --- */
  const ribs = new THREE.Group();
  for (const t of [0.2, 0.32, 0.47, 0.57, 0.67, 0.77, 0.86]) {
    const r = radius(t) * 0.95;
    const rib = new THREE.Mesh(new THREE.RingGeometry(r * 0.72, r, lite ? 24 : 40), M.carbonDS);
    rib.rotation.y = Math.PI / 2;
    rib.position.x = xAt(t);
    ribs.add(rib);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(r * 0.72, 0.0035, 6, lite ? 32 : 64), M.halo);
    halo.rotation.y = Math.PI / 2;
    halo.position.x = xAt(t) + 0.004;
    ribs.add(halo);
  }
  root.add(ribs);

  // Kablo demetleri (iç uçuşta ışıyan hatlar)
  const cable = (pts, mat, r) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, r, 6), mat);
  const cables = new THREE.Group();
  cables.add(cable([[xAt(0.12), -0.05, 0.04], [xAt(0.4), -0.1, 0.08], [xAt(0.65), -0.125, 0.1], [xAt(0.9), -0.1, 0.03]].map((p) => new THREE.Vector3(...p)), M.wireA, 0.005));
  cables.add(cable([[xAt(0.12), -0.05, -0.04], [xAt(0.4), -0.1, -0.08], [xAt(0.65), -0.125, -0.1], [xAt(0.9), -0.1, -0.04]].map((p) => new THREE.Vector3(...p)), M.wireB, 0.0045));
  root.add(cables);

  /* --- Elektronik (Aviyonik + Yazılım) --- */
  const anchors = {};
  const comp = (name, obj, off, delay) => {
    addPart(obj, off, delay);
    const a = new THREE.Object3D();
    obj.add(a);
    anchors[name] = a;
    return obj;
  };

  const battery = new THREE.Group();
  const cell = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.085, 0.15), M.battery);
  battery.add(cell);
  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.09, 0.155), M.black);
  strap.position.x = 0.08; battery.add(strap);
  battery.position.set(0.52, -0.105, 0);
  addPart(battery, { pos: [0.12, 0.2, 0] }, 0.25);

  const fc = new THREE.Group();
  fc.add(new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.045, 0.09), M.black));
  const fcTop = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.008, 0.07), M.signal);
  fcTop.position.y = 0.026; fc.add(fcTop);
  fc.position.set(0.2, -0.1, 0.0);
  comp('avionics', fc, { pos: [0.32, 0.5, 0.05] }, 0.3);

  const gps = new THREE.Group();
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.12, 8), M.carbon);
  mast.position.y = -0.06; gps.add(mast);
  const puck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.022, 24), M.gray);
  gps.add(puck);
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.03, 3), M.signal);
  arrow.rotation.z = -Math.PI / 2; arrow.position.set(0.01, 0.013, 0); gps.add(arrow);
  gps.position.set(0.38, 0.06, 0);
  addPart(gps, { pos: [0.12, 0.48, -0.3] }, 0.35);

  const computer = new THREE.Group();
  computer.add(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.016, 0.14), M.pcb));
  for (let i = 0; i < 7; i++) {
    const finH = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.035, 0.1), M.alu);
    finH.position.set(-0.06 + i * 0.02, 0.026, 0);
    computer.add(finH);
  }
  computer.position.set(-0.02, -0.11, 0);
  comp('software', computer, { pos: [-0.42, 0.42, 0] }, 0.2);

  const gimbal = new THREE.Group();
  gimbal.add(new THREE.Mesh(new THREE.SphereGeometry(0.075, lite ? 16 : 28, lite ? 12 : 20), M.black));
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.04, 20), M.glass);
  lens.rotation.z = -Math.PI / 2; lens.position.set(0.07, -0.01, 0);
  gimbal.add(lens);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.004, 8, 24), M.signal);
  ring.rotation.y = Math.PI / 2; ring.position.set(0.091, -0.01, 0);
  gimbal.add(ring);
  gimbal.position.set(0.86, -0.2, 0);
  comp('vision', gimbal, { pos: [0.7, -0.22, 0] }, 0.15);

  /* --- Kanatlar (Mekanik) --- */
  const CH = 0.44, SPAN = 1.78, WX = 0.3, WY = 0.195;
  const spar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, SPAN * 2.05, 12), M.carbon);
  spar.rotation.x = Math.PI / 2;
  spar.position.set(WX + 0.04, WY, 0);
  comp('mechanics', spar, { pos: [0, 0.32, 0] }, 0.05);
  anchors.mechanics.position.y = 1.25;

  const makeWing = (side) => {
    const w = new THREE.Group();
    const top = side > 0 ? M.checkWing : M.gray;
    const box = new THREE.Mesh(new THREE.BoxGeometry(CH, 0.034, SPAN), [M.body, M.body, top, M.body, M.body, M.body]);
    box.position.z = side * (SPAN / 2 + 0.04);
    w.add(box);
    const le = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, SPAN, 12), M.body);
    le.rotation.x = Math.PI / 2;
    le.position.set(CH / 2, 0, side * (SPAN / 2 + 0.04));
    w.add(le);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(CH * 0.9, 0.06, 0.012), M.signal);
    tip.position.set(0, 0.01, side * (SPAN + 0.045));
    w.add(tip);
    // Motor gondolu + pervane
    const nac = new THREE.Group();
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.034, 0.24, 18), M.body);
    pod.rotation.z = Math.PI / 2; nac.add(pod);
    const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.08, 18), M.yellow);
    spinner.rotation.z = -Math.PI / 2; spinner.position.x = 0.16; nac.add(spinner);
    const prop = new THREE.Group();
    for (const s of [1, -1]) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.2, 0.03), M.black);
      blade.position.y = s * 0.1; blade.rotation.y = 0.35 * s;
      prop.add(blade);
    }
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.2, 32), M.disc);
    disc.rotation.y = Math.PI / 2; prop.add(disc);
    prop.position.x = 0.135; nac.add(prop);
    nac.position.set(CH / 2 + 0.02, -0.03, side * 0.62);
    w.add(nac);
    w.userData.prop = prop;
    w.position.set(WX, WY, 0);
    return w;
  };
  const wingR = makeWing(1);
  const wingL = makeWing(-1);
  addPart(wingR, { pos: [0.1, -0.62, 0.95], rot: [-0.1, 0, 0] }, 0.08);
  addPart(wingL, { pos: [0, 0.5, -0.9], rot: [0.08, 0, 0] }, 0.08);
  const props = [wingR.userData.prop, wingL.userData.prop];

  // Gövde-kanat bağlantı kaporta (pylon)
  const pylon = new THREE.Mesh(new THREE.BoxGeometry(CH * 0.8, 0.05, 0.16), M.body);
  pylon.position.set(WX, WY - 0.03, 0);
  addPart(pylon, { pos: [0, 0.5, 0] }, 0.02);
  exterior.push(pylon);

  // Taşıma ölçeği: ilk açılışta biraz küçük
  root.scale.setScalar(1);

  const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  let lastE = -1;
  function explode(e) {
    if (Math.abs(e - lastE) < 1e-4) return;
    lastE = e;
    for (const p of parts) {
      const k = ease((e - p.delay * 0.6) / (1 - p.delay * 0.6));
      p.obj.position.copy(p.basePos).addScaledVector(p.offPos, k);
      p.obj.rotation.set(p.baseRot.x + p.offRot.x * k, p.baseRot.y + p.offRot.y * k, p.baseRot.z + p.offRot.z * k);
    }
  }
  explode(0);

  function spin(dt, speed = 1) {
    for (const p of props) p.rotation.x += dt * 38 * speed;
  }

  function setGlow(v) {
    M.wireA.emissiveIntensity = 0.5 + v * 0.9;
    M.wireB.emissiveIntensity = 0.4 + v * 0.8;
    M.halo.opacity = v * 0.9;
  }

  let insideNow = false;
  function setInside(v) {
    const inside = v > 0.4;
    if (inside === insideNow) return;
    insideNow = inside;
    for (const o of exterior) o.visible = !inside;
  }

  return { root, explode, spin, anchors, setGlow, setInside, length: L };
}
