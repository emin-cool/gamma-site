/*
 * Uçuş sahnesi: tek bir Zenith, kaydırma konumuna bağlı anahtar karelerle uçar.
 * Anahtar kareler bölüm konumlarından hesaplanır; Lenis kaydırmayı yumuşattığı
 * için durum doğrudan kaydırmadan türetilir (ileri-geri kaydırmada sapma olmaz).
 */
import * as THREE from 'three';
import { createZenith } from './zenith.js';

const KEYS = ['p', 'r', 'c', 't'];
const SCALARS = ['e', 'i', 'o', 'fl', 's', 'mx'];

// at: bölüm seçicisi, f: yapışkan (sticky) kaydırma aralığının oranı, v: ek ekran yüksekliği
const FLIGHT = [
  { at: '#hero', f: 0, v: 0, ax: 1, p: [2.05, 0.18, -1.3], r: [0.3, -0.5, 0.04], c: [0, 1.5, 7], t: [0, 0.25, 0], e: 0, i: 0, o: 1, fl: 0, s: 1 },
  { at: '#about', f: 0, v: -0.2, ax: 1, p: [1.9, 0.05, -0.4], r: [0.5, 0.35, 0.0], c: [0, 1.4, 7], t: [0, 0.2, 0], e: 0, i: 0, o: 1, fl: 0, s: 1 },
  { at: '#about', f: 0, v: 0.7, ax: 1, p: [1.9, 0.0, -0.3], r: [0.2, -0.3, 0.02], c: [0.6, 2.4, 7.0], t: [0.9, 0.0, 0], e: 0, i: 0, o: 1, fl: 0, s: 1 },
  { at: '#arge', f: 0.05, v: 0, p: [2.0, 0.05, -0.2], r: [0.05, -0.18, 0], c: [1.2, 2.3, 7.4], t: [0.7, -0.15, 0], e: 0, i: 0, o: 1, fl: 0, s: 0.8 },
  { at: '#arge', f: 0.38, v: 0, p: [2.0, 0.05, -0.2], r: [0, -0.15, 0], c: [1.3, 2.6, 7.2], t: [0.75, 0.0, 0], e: 1, i: 0, o: 1, fl: 0, s: 0.8 },
  { at: '#arge', f: 0.82, v: 0, p: [2.0, 0.05, -0.2], r: [0, -0.32, 0], c: [2.1, 2.5, 7.0], t: [0.75, 0.0, 0], e: 1, i: 0, o: 1, fl: 0, s: 0.8 },
  // Vizyon: uçak toparlanır, kameranın yanından yatışla süzülür ve sola tırmanır
  { at: '#vision', f: 0, v: -0.35, p: [1.7, 0.25, -0.6], r: [0.2, -0.5, 0.02], c: [0.4, 1.0, 7], t: [0.5, 0.3, 0], e: 0, i: 0, o: 1, fl: 0, s: 0.95 },
  { at: '#vision', f: 0.45, v: 0, p: [0.45, 1.55, 0.7], r: [0.7, 0.45, 0.06], c: [0, 0.6, 6.8], t: [0, 0.75, 0], e: 0, i: 0, o: 1, fl: 0, s: 1,
    m: { p: [0.2, 1.35, 0.6] } },
  { at: '#vision', f: 1, v: 0, p: [-3.2, 1.9, -2.2], r: [0.55, 1.05, 0.12], c: [0, 0.6, 7], t: [0, 0.5, 0], e: 0, i: 0, o: 1, fl: 0, s: 1,
    m: { p: [-3.4, 2.4, -2.2], mx: 1 } },
  { at: '#achievements', f: 0, v: 0, p: [-3.8, -1.3, -3.2], r: [0.25, 0.2, 0.42], c: [0, 0.3, 8], t: [0, 0.3, 0], e: 0, i: 0, o: 1, fl: 0, s: 1, m: { p: [-3.2, 2.1, -3], mx: 1 } },
  { at: '#achievements', f: 0.08, v: 0, p: [-3.4, -1.05, -3.2], r: [0.25, 0.2, 0.4], c: [0, 0.3, 8], t: [0, 0.3, 0], e: 0, i: 0, o: 1, fl: 0, s: 1, m: { p: [-2.6, 2.15, -3.1], mx: 1 } },
  { at: '#achievements', f: 1, v: 0, p: [3.9, 2.7, -5.5], r: [-0.15, 0.3, 0.3], c: [0, 0.3, 8], t: [0, 0.3, 0], e: 0, i: 0, o: 1, fl: 0, s: 1, m: { p: [3.4, 3.0, -4.6], mx: 1 } },
  { at: '#projects', f: 0, v: -0.1, p: [6, 3.2, -12], r: [-0.2, 0.35, 0.25], c: [0, 0.3, 8], t: [0, 0.3, 0], e: 0, i: 0, o: 0, fl: 0, s: 1, m: { mx: 1 } },
];

// Mobil akış: bölümler sabitlenmediği için kareler doğrudan ekrandaki yazılara bağlanır.
// v: -s → o öğenin üst kenarı ekranın s oranındayken (0 üst, 1 alt) bu poz tamamlanır.
const C = { c: [0, 1.4, 7], t: [0, 0.2, 0] };
const CA = { c: [1.3, 2.6, 7.2], t: [0.75, 0.0, 0] };
const MOBILE_FLIGHT = [
  { at: '#hero', f: 0, v: 0, p: [1.55, 0.3, -1.3], r: [0.3, -0.5, 0.04], ...C, e: 0, i: 0, o: 1, fl: 0, s: 1, mx: 0.12 },
  { at: '#about h2', f: 0, v: -0.75, p: [1.45, 0.25, -0.4], r: [0.45, 0.3, 0.0], ...C, e: 0, i: 0, o: 1, fl: 0, s: 1, mx: 0.12 },
  { at: '#about .facts', f: 0, v: -0.55, p: [1.5, 0.15, -0.3], r: [0.2, -0.35, 0.02], c: [0.6, 2.4, 7.0], t: [0.9, 0.0, 0], e: 0, i: 0, o: 1, fl: 0, s: 1, mx: 0.12 },
  { at: '#arge h2', f: 0, v: -0.85, p: [2.0, 0.05, -0.2], r: [0.05, -0.18, 0], c: [1.2, 2.3, 7.4], t: [0.7, -0.15, 0], e: 0, i: 0, o: 1, fl: 0, s: 0.8, mx: 0.12 },
  { at: '#arge h3', f: 0, v: -0.7, p: [2.0, 0.05, -0.2], r: [0, -0.15, 0], ...CA, e: 1, i: 0, o: 1, fl: 0, s: 0.8, mx: 0.12 },
  { at: '#arge .systems li:last-child', f: 0, v: -0.45, p: [2.0, 0.05, -0.2], r: [0, -0.4, 0], c: [2.1, 2.5, 7.0], t: [0.75, 0.0, 0], e: 1, i: 0, o: 1, fl: 0, s: 0.8, mx: 0.12 },
  { at: '#vision .statement:first-child h3', f: 0, v: -0.95, p: [1.7, 0.45, -0.6], r: [0.2, -0.5, 0.02], c: [0.4, 1.0, 7], t: [0.5, 0.3, 0], e: 0, i: 0, o: 1, fl: 0, s: 0.95, mx: 0.12 },
  { at: '#vision .statement:first-child p', f: 0, v: -0.45, p: [0.2, 1.35, 0.6], r: [0.7, 0.45, 0.06], c: [0, 0.6, 6.8], t: [0, 0.75, 0], e: 0, i: 0, o: 1, fl: 0, s: 1, mx: 0.12 },
  { at: '#vision .statement:last-child p', f: 0, v: -0.4, p: [-3.4, 2.4, -2.2], r: [0.55, 1.05, 0.12], c: [0, 0.6, 7], t: [0, 0.5, 0], e: 0, i: 0, o: 1, fl: 0, s: 1, mx: 1 },
  { at: '#ach-title', f: 0, v: -0.9, p: [-2.0, 2.1, -3], r: [0.25, 0.2, 0.42], c: [0, 0.3, 8], t: [0, 0.3, 0], e: 0, i: 0, o: 1, fl: 0, s: 1, mx: 1 },
  { at: '#ach-title', f: 0, v: -0.45, p: [-0.7, 2.2, -3.1], r: [0.25, 0.2, 0.4], c: [0, 0.3, 8], t: [0, 0.3, 0], e: 0, i: 0, o: 1, fl: 0, s: 1, mx: 1 },
  { at: '.waypoint--top', f: 0, v: -0.45, p: [3.4, 3.0, -4.6], r: [-0.15, 0.3, 0.3], c: [0, 0.3, 8], t: [0, 0.3, 0], e: 0, i: 0, o: 1, fl: 0, s: 1, mx: 1 },
  { at: '#projects', f: 0, v: -0.6, p: [6, 3.2, -12], r: [-0.2, 0.35, 0.25], c: [0, 0.3, 8], t: [0, 0.3, 0], e: 0, i: 0, o: 0, fl: 0, s: 1, mx: 1 },
];

const smooth = (x) => x * x * (3 - 2 * x);
const lerp = (a, b, t) => a + (b - a) * t;

export function createStage({ canvas, lite = false, onFrame }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lite, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, lite ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  // Gökyüzü ortamı: üstte lacivert, ufukta turuncu; beyaz gövdede premium yansıma verir
  const envScene = new THREE.Scene();
  const envGeo = new THREE.SphereGeometry(10, 48, 24);
  const envCol = [];
  const cTop = new THREE.Color(0x3a5576), cHor = new THREE.Color(0xd8c4b4), cLow = new THREE.Color(0x30333a);
  const pa = envGeo.attributes.position;
  for (let n = 0; n < pa.count; n++) {
    const y = pa.getY(n) / 10;
    const c = y > 0 ? cHor.clone().lerp(cTop, Math.pow(y, 0.5)) : cHor.clone().lerp(cLow, Math.pow(-y, 0.6));
    envCol.push(c.r * 1.25, c.g * 1.25, c.b * 1.25);
  }
  envGeo.setAttribute('color', new THREE.Float32BufferAttribute(envCol, 3));
  envScene.add(new THREE.Mesh(envGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const sun = new THREE.Mesh(new THREE.SphereGeometry(1.2, 16, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffe2c8).multiplyScalar(4) }));
  sun.position.set(-8, 1.5, 5);
  envScene.add(sun);
  scene.environment = pmrem.fromScene(envScene, 0.02).texture;
  scene.environmentIntensity = 0.5;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 200);

  const hemi = new THREE.HemisphereLight(0xa9bdd6, 0x3b2619, 1.15);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffdcc4, 2.6);
  key.position.set(-5, 2.5, 4);
  const KEY_OFF = key.position.clone();
  key.castShadow = true;
  key.shadow.mapSize.set(lite ? 1024 : 2048, lite ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 0.5, far: 20 });
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.015;
  key.shadow.radius = 3;
  scene.add(key);
  scene.add(key.target);
  const rim = new THREE.DirectionalLight(0x86a8ff, 1.6);
  rim.position.set(4, 3, -6);
  scene.add(rim);
  const cabin = new THREE.PointLight(0xb9cff5, 0, 1.8, 1.8);
  camera.add(cabin);
  scene.add(camera);

  const zenith = createZenith({ lite });
  const plane = new THREE.Group();
  plane.add(zenith.root);
  scene.add(plane);

  // Yıldızlar (irtifa arttıkça belirir)
  const starGeo = new THREE.BufferGeometry();
  const starCount = lite ? 500 : 1100;
  const sp = new Float32Array(starCount * 3);
  for (let n = 0; n < starCount; n++) {
    const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, rr = 70;
    const s = Math.sqrt(1 - u * u);
    sp[n * 3] = rr * s * Math.cos(th);
    sp[n * 3 + 1] = Math.abs(rr * u) * 0.9 + 4;
    sp[n * 3 + 2] = rr * s * Math.sin(th) - 20;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xdfe8f5, size: 0.16, sizeAttenuation: true, transparent: true, opacity: 0, depthWrite: false });
  scene.add(new THREE.Points(starGeo, starMat));

  // Hava parçacıkları (ileri hareket hissi)
  const airCount = lite ? 120 : 260;
  const ap = new Float32Array(airCount * 3);
  for (let n = 0; n < airCount; n++) {
    ap[n * 3] = (Math.random() - 0.5) * 24;
    ap[n * 3 + 1] = (Math.random() - 0.5) * 9;
    ap[n * 3 + 2] = -8 + Math.random() * 12;
  }
  const airGeo = new THREE.BufferGeometry();
  airGeo.setAttribute('position', new THREE.BufferAttribute(ap, 3));
  const airMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.035, transparent: true, opacity: 0.35, depthWrite: false });
  const air = new THREE.Points(airGeo, airMat);
  scene.add(air);

  /* --- Anahtar kare konumları --- */
  let keys = [];
  let mobile = false;
  function layout() {
    const vh = window.innerHeight;
    mobile = window.innerWidth / vh < 0.95 || window.innerWidth < 720;
    const feed = mobile && document.documentElement.classList.contains('feed-mode');
    const list = feed ? MOBILE_FLIGHT : ((import.meta.env.DEV && window.__flight?.FLIGHT) || FLIGHT);
    keys = list.map((k) => {
      const el = document.querySelector(k.at);
      if (!el) return null;
      const top = el.getBoundingClientRect().top + window.scrollY;
      const span = Math.max(0, el.offsetHeight - vh);
      const base = { mx: mobile ? 0.12 : 1, ...k, ...(mobile && !feed && k.m ? k.m : {}) };
      // ax: uçağın yatay konumu ekran genişliğine göre ölçeklenir; geniş ekranda sağa açılır,
      // dar ekranda sağdaki irtifa rotasına binmez
      if (k.ax && !mobile) {
        const w = window.innerWidth;
        const f = Math.min(1.3, Math.max(0.85, (w / vh / 1.6) * Math.min(1, w / 1600) ** 0.6));
        base.p = [k.p[0] * f, k.p[1], k.p[2]];
      }
      return { ...base, y: top + k.f * span + k.v * vh };
    }).filter(Boolean).sort((a, b) => a.y - b.y);
  }

  const state = { p: [0, 0, 0], r: [0, 0, 0], c: [0, 0, 7], t: [0, 0, 0], e: 0, i: 0, o: 1, fl: 0, s: 1, mx: 1 };
  function sample(y) {
    if (!keys.length) return state;
    let a = keys[0], b = keys[0];
    if (y <= keys[0].y) a = b = keys[0];
    else if (y >= keys[keys.length - 1].y) a = b = keys[keys.length - 1];
    else {
      for (let n = 0; n < keys.length - 1; n++) {
        if (y >= keys[n].y && y < keys[n + 1].y) { a = keys[n]; b = keys[n + 1]; break; }
      }
    }
    const t = a === b ? 0 : smooth((y - a.y) / (b.y - a.y));
    for (const k of KEYS) for (let j = 0; j < 3; j++) state[k][j] = lerp(a[k][j], b[k][j], t);
    for (const k of SCALARS) state[k] = lerp(a[k], b[k], t);
    return state;
  }

  // Mobilde uçak ekranın üst yarısında, ortada; metin alt yarıda kalır.
  const tmpC = new THREE.Vector3(), tmpT = new THREE.Vector3();
  function applyCamera(s) {
    tmpC.set(...s.c); tmpT.set(...s.t);
    if (mobile) {
      const m = 1 - s.i;
      const aspect = window.innerWidth / window.innerHeight;
      const back = lerp(1, 1.95 - Math.min(aspect, 1) * 0.7, m);
      tmpC.sub(tmpT).multiplyScalar(back).add(tmpT);
      const lift = 1.2 * m;
      // Uçağı yatayda ortala
      const dx = (tmpT.x - s.p[0] * s.mx) * m * (1 - (s.mx - 0.12) / 0.88);
      tmpC.x -= dx; tmpT.x -= dx;
      tmpC.y -= lift; tmpT.y -= lift;
    }
    camera.position.copy(tmpC);
    camera.lookAt(tmpT);
  }

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    layout();
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = mobile ? 38 : 32;
    camera.updateProjectionMatrix();
  }

  const clock = new THREE.Clock();
  const v3 = new THREE.Vector3();
  let running = true;
  function frame() {
    if (!running) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const time = clock.elapsedTime;
    const s = sample(window.scrollY);

    const idle = (1 - s.e) * (1 - s.i);
    plane.position.set(s.p[0] * s.mx, s.p[1] + Math.sin(time * 1.1) * 0.05 * idle, s.p[2]);
    plane.rotation.set(s.r[0] + Math.sin(time * 0.7) * 0.03 * idle, s.r[1], s.r[2] + Math.sin(time * 0.9) * 0.015 * idle);
    plane.scale.setScalar(mobile ? Math.max(s.s, 0.92) * 0.92 : s.s);
    zenith.explode(s.e);
    zenith.spin(dt, 1 - s.e * 0.85);
    zenith.setGlow(s.i);
    zenith.setInside(s.i);
    applyCamera(s);
    key.target.position.copy(plane.position);
    key.position.copy(plane.position).add(KEY_OFF);
    const fov = mobile ? lerp(38, 74, s.i) : 32;
    if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }

    cabin.intensity = s.i * 1.6;
    hemi.intensity = 0.82 * (1 - s.i * 0.8);
    key.intensity = 3.1 * (1 - s.i * 0.9);
    starMat.opacity = Math.min(1, Math.max(0, (window.scrollY / document.documentElement.scrollHeight - 0.35) * 3.2)) * (1 - s.i);
    airMat.opacity = 0.3 * (1 - s.i) * (1 - s.e * 0.7);
    const pos = airGeo.attributes.position.array;
    for (let n = 0; n < airCount; n++) {
      pos[n * 3] -= dt * 2.2;
      if (pos[n * 3] < -12) pos[n * 3] += 24;
    }
    airGeo.attributes.position.needsUpdate = true;

    canvas.style.opacity = s.o.toFixed(3);
    if (s.o > 0.002) renderer.render(scene, camera);

    // Etiketler için ekran koordinatları
    const anchors = {};
    for (const [name, obj] of Object.entries(zenith.anchors)) {
      obj.getWorldPosition(v3);
      v3.project(camera);
      anchors[name] = { x: (v3.x * 0.5 + 0.5) * window.innerWidth, y: (-v3.y * 0.5 + 0.5) * window.innerHeight, front: v3.z < 1 };
    }
    plane.getWorldPosition(v3); v3.project(camera);
    const center = { x: (v3.x * 0.5 + 0.5) * window.innerWidth, y: (-v3.y * 0.5 + 0.5) * window.innerHeight };
    onFrame?.(s, { anchors, center, mobile });
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', resize);
  // Görseller yüklenince bölüm yükseklikleri değişebilir.
  window.addEventListener('load', layout);
  new ResizeObserver(() => layout()).observe(document.body);
  resize();
  requestAnimationFrame(frame);
  if (import.meta.env.DEV) window.__flight = { FLIGHT, layout, zenith };

  return {
    stop() { running = false; },
  };
}
