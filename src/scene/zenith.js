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
  if (t < 0.5) {
    const k = t / 0.5;
    return 0.034 + 0.141 * (1 - Math.pow(1 - k, 2.0));
  }
  if (t < 0.84) return 0.175 + 0.009 * Math.sin(Math.PI * (t - 0.5) / 0.68);
  const k = (t - 0.84) / 0.16;
  return 0.1835 * Math.pow(Math.max(0, 1 - Math.pow(k, 2.6)), 0.42);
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

// Kompozit yüzey: hafif lekeli pürüzlülük (mükemmel CG parlaklığını kırar)
function grainTexture(size = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const img = g.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const v = 150 + (Math.random() - 0.5) * 26;
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v;
    img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.18, 'rgba(255,255,255,0.75)');
  r.addColorStop(0.45, 'rgba(255,255,255,0.18)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

// Dönen pervanenin bulanık izi: uçlara doğru yoğunlaşan halka
function propDiscTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(128, 128, 18, 128, 128, 128);
  r.addColorStop(0, 'rgba(20,22,26,0)');
  r.addColorStop(0.35, 'rgba(20,22,26,0.10)');
  r.addColorStop(0.82, 'rgba(20,22,26,0.22)');
  r.addColorStop(0.93, 'rgba(240,189,28,0.1)');
  r.addColorStop(1, 'rgba(20,22,26,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// NACA 2412 benzeri profil (x: 0 hücum kenarı → 1 firar kenarı)
const camber = (x) => (x < 0.4 ? (0.02 / 0.16) * (0.8 * x - x * x) : (0.02 / 0.36) * (0.2 + 0.8 * x - x * x));
const thick = (x, t = 0.12) => 5 * t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4);

/*
 * Konik kanat: hücum kenarı düz, firar kenarı dışa doğru daralır, uç yuvarlanır.
 * Malzeme grupları: 0 üst yüzey, 1 alt yüzey + kök kapağı.
 * UV'ler metre/kare biriminde (dama deseni her yerde aynı boyda kalır).
 */
function wingGeometry({ side, xLE, root, tip, half, taperAt, segS, segC, sq = 0.1, t = 0.12 }) {
  const pos = [], uv = [], idx = [];
  const stations = [];
  for (let j = 0; j <= segS; j++) stations.push((j / segS) * (half - 0.05));
  for (let j = 1; j <= 5; j++) stations.push(half - 0.05 + (j / 5) * 0.05);
  const chordAt = (z) => (z <= taperAt ? root : root + (tip - root) * ((z - taperAt) / (half - taperAt)));
  const tf = (z) => (z <= half - 0.05 ? 1 : Math.sqrt(Math.max(0, 1 - ((z - (half - 0.05)) / 0.05) ** 2)));
  const xs = [];
  for (let i = 0; i <= segC; i++) xs.push((1 - Math.cos((Math.PI * i) / segC)) / 2);
  const C = segC + 1;
  const surface = (sgn) => {
    const start = pos.length / 3;
    for (const z of stations) {
      const f = tf(z), c = chordAt(z) * (0.8 + 0.2 * f);
      const lead = xLE - (chordAt(z) - c) * 0.5;
      for (const x of xs) {
        pos.push(lead - x * c, (camber(x) + sgn * thick(x, t) * f) * c, side * z);
        uv.push(z / (2 * sq), (x * c) / (2 * sq));
      }
    }
    const flip = (sgn < 0) !== (side < 0);
    for (let j = 0; j < stations.length - 1; j++) {
      for (let i = 0; i < segC; i++) {
        const a = start + j * C + i, b = a + 1, c = a + C, d = c + 1;
        if (flip) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
      }
    }
    return start;
  };
  const geo = new THREE.BufferGeometry();
  surface(1);
  const topCount = (stations.length - 1) * segC * 6;
  surface(-1);
  // Kök kapağı (açılınca görünür)
  const capStart = pos.length / 3;
  for (const sgn of [1, -1]) for (const x of xs) {
    pos.push(xLE - x * root, (camber(x) + sgn * thick(x, t)) * root, 0);
    uv.push(0, 0);
  }
  for (let i = 0; i < segC; i++) {
    const a = capStart + i, b = a + 1, c = capStart + C + i, d = c + 1;
    if (side > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.addGroup(0, topCount, 0);
  geo.addGroup(topCount, idx.length - topCount, 1);
  geo.computeVertexNormals();
  return geo;
}

// Üstten bakışta yüzey şekli → kalınlıklı, kenarları yuvarlatılmış levha
function roundedSlab(shape, depth, bevel) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 12 });
  g.translate(0, 0, -depth / 2);
  return g;
}

export function createZenith({ lite = false } = {}) {
  const seg = lite ? 28 : 56;
  const steps = lite ? 14 : 28;

  const grain = grainTexture();
  const M = {
    body: new THREE.MeshPhysicalMaterial({ color: 0xdcded9, roughness: 0.58, metalness: 0, clearcoat: 0.12, clearcoatRoughness: 0.7, roughnessMap: grain }),
    inner: new THREE.MeshStandardMaterial({ color: 0x16222e, roughness: 0.85, side: THREE.BackSide }),
    gray: new THREE.MeshStandardMaterial({ color: 0xa3abb1, roughness: 0.5 }),
    carbon: new THREE.MeshStandardMaterial({ color: 0x1b1f24, roughness: 0.45, metalness: 0.3 }),
    black: new THREE.MeshStandardMaterial({ color: 0x15181c, roughness: 0.45 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x1a1b1d, roughness: 0.9 }),
    olive: new THREE.MeshPhysicalMaterial({ color: 0x5f665b, roughness: 0.62, clearcoat: 0.1, roughnessMap: grain }),
    seam: new THREE.MeshStandardMaterial({ color: 0x8d918f, roughness: 0.7 }),
    yellow: new THREE.MeshPhysicalMaterial({ color: 0xf0bd1c, roughness: 0.38, clearcoat: 0.4 }),
    signal: new THREE.MeshStandardMaterial({ color: 0xe34b14, roughness: 0.4, emissive: 0xe34b14, emissiveIntensity: 0.35 }),
    pcb: new THREE.MeshStandardMaterial({ color: 0x1f5a3c, roughness: 0.55 }),
    alu: new THREE.MeshStandardMaterial({ color: 0xb9c2c9, roughness: 0.3, metalness: 0.8 }),
    battery: new THREE.MeshStandardMaterial({ color: 0x23408f, roughness: 0.5 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x0b1a2a, roughness: 0.05, metalness: 0.1, clearcoat: 1 }),
    dome: new THREE.MeshPhysicalMaterial({ color: 0x0d1014, roughness: 0.12, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 }),
    wireA: new THREE.MeshStandardMaterial({ color: 0xe34b14, emissive: 0xe34b14, emissiveIntensity: 0.9, roughness: 0.5 }),
    wireB: new THREE.MeshStandardMaterial({ color: 0x3f7fd6, emissive: 0x3f7fd6, emissiveIntensity: 0.7, roughness: 0.5 }),
    disc: new THREE.MeshBasicMaterial({ map: propDiscTexture(), transparent: true, side: THREE.DoubleSide, depthWrite: false }),
  };
  M.halo = new THREE.MeshBasicMaterial({ color: 0xff7a3d, transparent: true, opacity: 0.0 });
  M.carbonDS = M.carbon.clone();
  M.carbonDS.side = THREE.DoubleSide;
  // Dama deseni UV'leri kare biriminde: doku tekrarı 1
  const checker = checkerTexture();
  checker.magFilter = THREE.LinearFilter;
  checker.anisotropy = 4;
  const checkerStab = checker.clone(); checkerStab.repeat.set(1 / 0.12, 1 / 0.12); checkerStab.needsUpdate = true;
  M.checkWing = new THREE.MeshPhysicalMaterial({ map: checker, roughness: 0.5, clearcoat: 0.15, roughnessMap: grain });
  M.checkStab = new THREE.MeshPhysicalMaterial({ map: checkerStab, roughness: 0.5, clearcoat: 0.15 });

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

  // Dikey kuyruk: hücum kenarı geriye açılı, üstü düz, dümen ayrı yüzey
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0); finShape.lineTo(0.34, 0); finShape.lineTo(0.2, 0.37); finShape.lineTo(0.035, 0.38);
  finShape.quadraticCurveTo(0.0, 0.38, 0.0, 0.34); finShape.closePath();
  const fin = new THREE.Mesh(roundedSlab(finShape, 0.012, 0.006), M.body);
  fin.position.set(X0 + 0.015, 0.02, 0);
  tail.add(fin);
  exterior.push(fin);
  const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.33, 0.026), M.seam);
  hinge.position.set(X0 + 0.085, 0.215, 0);
  hinge.rotation.z = 0.03;
  tail.add(hinge);
  exterior.push(hinge);
  const decalTex = decalTexture('İTÜ GAMMA');
  for (const side of [1, -1]) {
    const decal = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.05), new THREE.MeshBasicMaterial({ map: decalTex, transparent: true, depthWrite: false }));
    decal.position.set(X0 + 0.2, 0.12, 0.0135 * side);
    if (side < 0) decal.rotation.y = Math.PI;
    tail.add(decal);
    exterior.push(decal);
  }
  // Yatay stabilize (üstten bakış şekli, üstü dama desenli)
  const stabShape = new THREE.Shape();
  stabShape.moveTo(0.0, -0.47); stabShape.lineTo(0.2, -0.47); stabShape.lineTo(0.27, -0.03);
  stabShape.lineTo(0.27, 0.03); stabShape.lineTo(0.2, 0.47); stabShape.lineTo(0.0, 0.47); stabShape.closePath();
  const stab = new THREE.Mesh(roundedSlab(stabShape, 0.008, 0.005), [M.checkStab, M.body]);
  stab.rotation.x = Math.PI / 2;
  stab.position.set(X0 + 0.0, 0.035, 0);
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
  gimbal.add(new THREE.Mesh(new THREE.SphereGeometry(0.075, lite ? 20 : 36, lite ? 14 : 24), M.dome));
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.018, lite ? 20 : 36), M.black);
  collar.position.y = 0.05; gimbal.add(collar);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.04, 20), M.glass);
  lens.rotation.z = -Math.PI / 2; lens.position.set(0.07, -0.01, 0);
  gimbal.add(lens);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.004, 8, 24), M.signal);
  ring.rotation.y = Math.PI / 2; ring.position.set(0.091, -0.01, 0);
  gimbal.add(ring);
  gimbal.position.set(0.86, -0.2, 0);
  comp('vision', gimbal, { pos: [0.7, -0.22, 0] }, 0.15);

  /* --- Kanatlar (Mekanik) --- */
  const ROOT = 0.46, TIP = 0.3, HALF = 1.82, WX = 0.32, WY = 0.178;
  const XLE = WX + ROOT / 2;
  const spar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, HALF * 2.02, 12), M.carbon);
  spar.rotation.x = Math.PI / 2;
  spar.position.set(XLE - ROOT * 0.3, WY + 0.022, 0);
  comp('mechanics', spar, { pos: [0, 0.32, 0] }, 0.05);
  anchors.mechanics.position.y = 1.25;

  // Pervane kanadı: ince, uca doğru daralan, burulmuş
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.012, 0.02);
  bladeShape.quadraticCurveTo(-0.022, 0.09, -0.012, 0.19);
  bladeShape.quadraticCurveTo(0, 0.205, 0.01, 0.19);
  bladeShape.quadraticCurveTo(0.018, 0.09, 0.012, 0.02);
  bladeShape.closePath();
  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 1, curveSegments: 10 });
  bladeGeo.rotateY(Math.PI / 2);
  const spinnerGeo = new THREE.LatheGeometry(
    Array.from({ length: 9 }, (_, i) => { const k = i / 8; return new THREE.Vector2(0.034 * Math.sqrt(1 - k * k) + 0.0005, k * 0.075); }), 24);
  spinnerGeo.rotateZ(-Math.PI / 2);

  const makeWing = (side) => {
    const w = new THREE.Group();
    const topMat = side > 0 ? M.checkWing : M.olive;
    const geo = wingGeometry({ side, xLE: XLE, root: ROOT, tip: TIP, half: HALF, taperAt: 0.95, segS: lite ? 14 : 28, segC: lite ? 12 : 22 });
    const skin = new THREE.Mesh(geo, [topMat, M.body]);
    w.add(skin);
    // Kanatçık menteşe çizgisi (dış bölüm)
    const ail = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.004, 0.7), M.seam);
    ail.position.set(XLE - 0.27, 0.028, side * 1.3);
    ail.rotation.y = side * 0.11;
    w.add(ail);
    // Motor gondolu + pervane (gövdeye yakın, hücum kenarının önünde)
    const nac = new THREE.Group();
    const podGeo = new THREE.LatheGeometry(
      Array.from({ length: 13 }, (_, i) => { const k = i / 12; return new THREE.Vector2(Math.max(0.001, 0.04 * Math.sin(Math.PI * Math.min(1, k * 1.25 + 0.12)) + 0.008 * (1 - k)), -0.2 + k * 0.32); }), 24);
    podGeo.rotateZ(-Math.PI / 2);
    nac.add(new THREE.Mesh(podGeo, M.body));
    const spinner = new THREE.Mesh(spinnerGeo, M.yellow);
    spinner.position.x = 0.13; nac.add(spinner);
    const prop = new THREE.Group();
    for (const s2 of [0, Math.PI]) {
      const holder = new THREE.Group();
      holder.rotation.x = s2;
      const b2 = new THREE.Mesh(bladeGeo, M.black);
      b2.rotation.y = 0.32;
      holder.add(b2);
      prop.add(holder);
    }
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.205, 40), M.disc);
    disc.rotation.y = Math.PI / 2; prop.add(disc);
    prop.position.x = 0.14; nac.add(prop);
    nac.position.set(XLE - 0.06, 0.0, side * 0.5);
    w.add(nac);
    w.userData.prop = prop;
    w.position.set(0, WY, 0);
    w.rotation.x = -side * 0.025; // hafif dihedral
    return w;
  };
  const wingR = makeWing(1);
  const wingL = makeWing(-1);
  addPart(wingR, { pos: [0.1, -0.62, 0.95], rot: [-0.1, 0, 0] }, 0.08);
  addPart(wingL, { pos: [0, 0.5, -0.9], rot: [0.08, 0, 0] }, 0.08);
  const props = [wingR.userData.prop, wingL.userData.prop];

  // Seyir ışıkları: sol kırmızı, sağ yeşil, kuyrukta beyaz flaş
  const glowTex = glowTexture();
  const lights = [];
  const navLight = (parent, pos, color, size) => {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 8), new THREE.MeshBasicMaterial({ color }));
    bulb.position.set(...pos);
    parent.add(bulb);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    sprite.scale.setScalar(size);
    sprite.position.copy(bulb.position);
    parent.add(sprite);
    lights.push({ sprite, bulb, size });
    return sprite;
  };
  navLight(wingR, [XLE - 0.12, 0.012, HALF - 0.005], 0x3dff8a, 0.22);
  navLight(wingL, [XLE - 0.12, 0.012, -(HALF - 0.005)], 0xff3b30, 0.22);
  const strobe = navLight(tail, [X0 + 0.06, 0.41, 0], 0xffffff, 0.3);

  // Pitot tüpü (sol kanat altı)
  const pitot = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.2, 8), M.alu);
  pitot.rotation.z = Math.PI / 2;
  pitot.position.set(XLE + 0.04, -0.012, -1.05);
  wingL.add(pitot);

  // GPS çıkıntısı ve telemetri antenleri (gövde üstü/altı)
  const hump = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.body);
  hump.scale.set(0.07, 0.025, 0.05);
  hump.position.set(-0.28, radius(0.39) - 0.004, 0);
  tail.add(hump);
  exterior.push(hump);
  for (const [x, z] of [[-0.42, 0.0], [-0.55, 0.0]]) {
    const whip = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.004, 0.13, 6), M.black);
    whip.position.set(x, -radius((x - X0) / L) - 0.06, z);
    whip.rotation.z = -0.35;
    tail.add(whip);
    exterior.push(whip);
  }

  // Kanat-gövde birleşim kaportası
  const pylon = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), M.body);
  pylon.scale.set(ROOT * 0.62, 0.05, 0.13);
  pylon.position.set(WX - 0.02, WY - 0.012, 0);
  addPart(pylon, { pos: [0, 0.5, 0] }, 0.02);
  exterior.push(pylon);

  // Sabit iniş takımı: iki ana teker + burun tekeri
  const gear = new THREE.Group();
  const wheelGeo = new THREE.CylinderGeometry(0.052, 0.052, 0.026, 24);
  wheelGeo.rotateX(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.03, 12);
  hubGeo.rotateX(Math.PI / 2);
  for (const z of [0.2, -0.2]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.26, 0.008), M.carbon);
    leg.position.set(0.18, -0.25, z * 0.55);
    leg.rotation.x = Math.sign(z) * -0.62;
    gear.add(leg);
    const wheel = new THREE.Mesh(wheelGeo, M.rubber);
    wheel.position.set(0.18, -0.355, z * 1.05);
    gear.add(wheel);
    const hub = new THREE.Mesh(hubGeo, M.yellow);
    hub.position.copy(wheel.position);
    gear.add(hub);
  }
  const nLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.17, 8), M.alu);
  nLeg.position.set(0.98, -0.245, 0);
  gear.add(nLeg);
  const nWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.02, 20).rotateX(Math.PI / 2), M.rubber);
  nWheel.position.set(0.98, -0.33, 0);
  gear.add(nWheel);
  addPart(gear, { pos: [0, -0.45, 0] }, 0.1);
  exterior.push(gear);

  // Gölgeler: dış yüzeyler gölge atar ve alır
  root.traverse((o) => {
    if (!o.isMesh) return;
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    if (m.isMeshBasicMaterial || m === M.wireA || m === M.wireB) return;
    o.castShadow = true;
    o.receiveShadow = true;
  });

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

  let clockT = 0;
  function spin(dt, speed = 1) {
    clockT += dt;
    for (const p of props) p.rotation.x += dt * 38 * speed;
    // Flaş: 1,2 sn'de bir çift çakma
    const ph = clockT % 1.2;
    const on = ph < 0.06 || (ph > 0.16 && ph < 0.22);
    strobe.material.opacity = on ? 1 : 0;
    // Seyir ışıkları hafif nefes alır
    for (const l of lights) if (l.sprite !== strobe) l.sprite.scale.setScalar(l.size * (0.92 + 0.08 * Math.sin(clockT * 2.4)));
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
