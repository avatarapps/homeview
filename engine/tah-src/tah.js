import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { USDZExporter } from 'three/examples/jsm/exporters/USDZExporter.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

const loader = new GLTFLoader();
const gltfCache = new Map();
const texCache = new Map();
const texLoader = new THREE.TextureLoader();
const listeners = new Set();
const ping = () => listeners.forEach(f => f());
let pendingTex = 0;

function loadTex(url, srgb, aniso) {
  const k = url + (srgb ? ':s' : ':l');
  if (texCache.has(k)) return texCache.get(k);
  pendingTex++;
  const done = () => { pendingTex = Math.max(0, pendingTex - 1); ping(); };
  const t = texLoader.load(url, done, undefined, done);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.flipY = false;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = aniso || 8;
  texCache.set(k, t);
  return t;
}
function loadGLB(url) {
  if (!gltfCache.has(url)) gltfCache.set(url, new Promise((res, rej) => loader.load(url, g => res(g), undefined, (e) => { gltfCache.delete(url); rej(e); })));
  return gltfCache.get(url);
}

// seeded random so every view gets the same tree line
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

function treeLine(dusk) {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 256;
  const g = c.getContext('2d'); const r = rng(7);
  const base = dusk ? ['#0d1414', '#111a19', '#0a1010'] : ['#2c3d27', '#36482e', '#24331f', '#41502f'];
  const ground = 150;
  g.fillStyle = base[0]; g.fillRect(0, ground, c.width, c.height - ground);
  for (let i = 0; i < 520; i++) {
    const x = r() * c.width, h = 40 + r() * 95, w = 10 + r() * 22;
    g.fillStyle = base[(r() * base.length) | 0];
    if (r() < 0.55) { // spruce
      g.beginPath(); g.moveTo(x, ground - h); g.lineTo(x - w, ground + 4); g.lineTo(x + w, ground + 4); g.closePath(); g.fill();
    } else { // birch / round crown
      g.beginPath(); g.ellipse(x, ground - h * 0.55, w * 1.3, h * 0.5, 0, 0, Math.PI * 2); g.fill();
      g.fillRect(x - w * 0.7, ground - h * 0.55, w * 1.4, h * 0.55 + 4);
    }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping;
  return t;
}

function gradTex(stops) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 256;
  const g = c.getContext('2d'); const lg = g.createLinearGradient(0, 0, 0, 256);
  stops.forEach(([p, col]) => lg.addColorStop(p, col)); g.fillStyle = lg; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const DUSK_SKY = [[0, '#1b2440'], [0.3, '#34406a'], [0.46, '#7a6f8e'], [0.5, '#c99272'], [0.52, '#2a2a2a'], [1, '#0c0f0e']];
function makeEnv(renderer, sunDir, o) {
  const scene = new THREE.Scene();
  if (o.dusk) {
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(900, 48, 32), new THREE.MeshBasicMaterial({ map: gradTex(DUSK_SKY), side: THREE.BackSide })));
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(420, 420, 60, 96, 1, true),
      new THREE.MeshBasicMaterial({ map: treeLine(true), transparent: true, side: THREE.BackSide, depthWrite: false, alphaTest: 0.01 }));
    ring.material.map.repeat.set(3, 1); ring.position.y = 10; scene.add(ring);
    const pm = new THREE.PMREMGenerator(renderer); const rt = pm.fromScene(scene, 0.015); pm.dispose(); return rt.texture;
  }
  const sky = new Sky();
  sky.scale.setScalar(1000);
  const u = sky.material.uniforms;
  u.turbidity.value = o.turbidity;
  u.rayleigh.value = o.rayleigh;
  u.mieCoefficient.value = o.dusk ? 0.003 : 0.004;
  u.mieDirectionalG.value = 0.82;
  u.sunPosition.value.copy(sunDir);
  scene.add(sky);
  const g = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: o.dusk ? 0x101512 : 0x55573f, side: THREE.BackSide }));
  scene.add(g);
  // a tree line on the horizon: windows and metal reflect a forest edge, not a void
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(420, 420, 60, 96, 1, true),
    new THREE.MeshBasicMaterial({ map: treeLine(o.dusk), transparent: true, side: THREE.BackSide, depthWrite: false }));
  ring.material.map.repeat.set(3, 1);
  ring.material.alphaTest = 0.01;
  ring.position.y = 10;
  // transparent above the tree tops
  const tex = ring.material.map; tex.needsUpdate = true;
  scene.add(ring);
  const pm = new THREE.PMREMGenerator(renderer);
  const rt = pm.fromScene(scene, 0.015);
  pm.dispose();
  return rt.texture;
}

// soft contact shadow in the shape of the real footprint (an L-shaped house gets an L, not its bounding box)
function contactShadow() {
  return new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.36, depthWrite: false }));
}
function footprintMask(meshes, foot) {
  const m = 0.9, x0 = foot.min.x - m, z0 = foot.min.z - m, w = foot.max.x - foot.min.x + 2 * m, d = foot.max.z - foot.min.z + 2 * m;
  const N = 256, px = N / Math.max(w, d), W = Math.max(8, Math.round(w * px)), H = Math.max(8, Math.round(d * px));
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = 2; g.lineJoin = 'round';
  const v = new THREE.Vector3();
  // walls are vertical, so from above they are lines: draw their edges, fill decks, then everything the
  // outside cannot reach (flood fill from the border) is under the house
  for (const o of meshes) {
    const pos = o.geometry.attributes.position, idx = o.geometry.index, n = idx ? idx.count : pos.count;
    const P = (i) => { v.fromBufferAttribute(pos, idx ? idx.getX(i) : i).applyMatrix4(o.matrixWorld); return [(v.x - x0) * px, (v.z - z0) * px]; };
    g.beginPath();
    for (let i = 0; i + 2 < n; i += 3) { const a = P(i), b = P(i + 1), e = P(i + 2); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(e[0], e[1]); g.closePath(); }
    if (o.material.name === 'deck') g.fill(); else g.stroke();
  }
  const img = g.getImageData(0, 0, W, H), out = new Uint8Array(W * H), st = [];
  const open = (i) => img.data[i * 4 + 3] < 40;
  for (let x = 0; x < W; x++) { st.push(x, (H - 1) * W + x); }
  for (let y = 0; y < H; y++) { st.push(y * W, y * W + W - 1); }
  while (st.length) { const i = st.pop(); if (out[i] || !open(i)) continue; out[i] = 1; const x = i % W, y = (i / W) | 0;
    if (x > 0) st.push(i - 1); if (x < W - 1) st.push(i + 1); if (y > 0) st.push(i - W); if (y < H - 1) st.push(i + W); }
  const a = new Float32Array(W * H), t = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) a[i] = out[i] ? 0 : 255;
  // box blur (3 passes ~ gaussian), radius ~0.35 m: works the same in every browser
  const r = Math.max(1, Math.round(0.35 * px));
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < H; y++) { let acc = 0; for (let x = -r; x <= r; x++) acc += a[y * W + Math.min(W - 1, Math.max(0, x))];
      for (let x = 0; x < W; x++) { t[y * W + x] = acc / (2 * r + 1); acc += a[y * W + Math.min(W - 1, x + r + 1)] - a[y * W + Math.max(0, x - r)]; } }
    for (let x = 0; x < W; x++) { let acc = 0; for (let y = -r; y <= r; y++) acc += t[Math.min(H - 1, Math.max(0, y)) * W + x];
      for (let y = 0; y < H; y++) { a[y * W + x] = acc / (2 * r + 1); acc += t[Math.min(H - 1, y + r + 1) * W + x] - t[Math.max(0, y - r) * W + x]; } }
  }
  for (let i = 0; i < W * H; i++) { const k = a[i] | 0; img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = k; img.data[i * 4 + 3] = 255; }
  g.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  return { tex, cx: x0 + w / 2, cz: z0 + d / 2, w, d };
}

const NOISE = `
float thH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float thN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(thH(i), thH(i + vec2(1, 0)), f.x), mix(thH(i + vec2(0, 1)), thH(i + vec2(1, 1)), f.x), f.y); }
`;
// world-space weathering: slow tonal variation, darker splash zone near the ground
function weather(m, amount, splash) {
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vThW;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvThW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vThW;' + NOISE)
      .replace('#include <map_fragment>', `#include <map_fragment>
        float thv = thN(vThW.xz * 0.45 + vThW.y * 0.3) * 0.6 + thN(vThW.xz * 2.1 + vThW.y * 1.7) * 0.4;
        diffuseColor.rgb *= 1.0 - ${amount.toFixed(3)} + ${(2 * amount).toFixed(3)} * thv;
        diffuseColor.rgb *= mix(${(1 - splash).toFixed(3)}, 1.0, smoothstep(0.25, 1.1, vThW.y));`);
  };
  m.customProgramCacheKey = () => 'th-w-' + amount + '-' + splash;
}
// glass: see through when looking straight in, mirror the sky at grazing angles
function fresnelGlass(m, lo, hi) {
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
      float thF = pow(1.0 - clamp(dot(normalize(normal), normalize(-vViewPosition)), 0.0, 1.0), 3.0);
      gl_FragColor.a = mix(${lo.toFixed(3)}, ${hi.toFixed(3)}, thF);`);
  };
  m.customProgramCacheKey = () => 'th-g-' + lo + '-' + hi;
}

function toPhysical(o, extra) {
  const m = o.material;
  if (m.isMeshPhysicalMaterial) return m;
  const pm = new THREE.MeshPhysicalMaterial();
  THREE.MeshStandardMaterial.prototype.copy.call(pm, m);
  pm.defines = { STANDARD: '', PHYSICAL: '' };
  Object.assign(pm, extra);
  o.material = pm; return pm;
}

// metal roofs keep the Try a House look (painted steel dark, silver light); other roofs use the caller's values
const METAL_ROOFS = new Set(['seam', 'metaltile']);

class HouseView {
  constructor(canvas, opts) {
    this.canvas = canvas;
    this.o = Object.assign({ mode: 'hero', textures: {}, quality: 'high' }, opts || {});
    this.ar = this.o.mode === 'ar';
    this.dusk = this.o.mood === 'dusk';
    const mobile = Math.min(window.innerWidth, window.innerHeight) < 700;
    this.hq = this.o.quality === 'high' && !mobile;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.hq ? 2 : 1.75));
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = this.o.exp ?? (this.dusk ? 0.9 : this.ar ? 0.7 : 0.66);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.VSMShadowMap;   // variance shadows: a wide, even penumbra like an overcast day, not a hard cut-out
    r.setClearColor(0x000000, 0);
    this.scene = new THREE.Scene();
    // sun (or the last of the evening sky)
    const sunAz = THREE.MathUtils.degToRad(this.dusk ? 150 : this.ar ? (this.o.sunAz ?? -55) : (this.o.sunAz ?? -40));
    const sunEl = THREE.MathUtils.degToRad(this.dusk ? -4 : this.ar ? 40 : (this.o.sunEl ?? 50));
    this.sunDir = new THREE.Vector3(Math.sin(sunAz) * Math.cos(sunEl), Math.sin(sunEl), Math.cos(sunAz) * Math.cos(sunEl));
    this.scene.environment = makeEnv(r, this.sunDir, this.dusk ? { turbidity: 2, rayleigh: 3.2, dusk: true } : { turbidity: this.ar ? 6 : 3.5, rayleigh: 1.6 });
    this.scene.environmentIntensity = this.dusk ? 2.2 : this.ar ? 0.7 : (this.o.envI ?? 0.42);
    const lightDir = this.dusk ? new THREE.Vector3(-0.5, 0.55, 0.65).normalize() : this.sunDir;
    this.lightDir = lightDir;
    const sun = this.sun = new THREE.DirectionalLight(this.dusk ? 0x9fb0d6 : 0xfff0dc, this.dusk ? 0.7 : this.ar ? 2.6 : (this.o.sunI ?? 5.2));
    sun.castShadow = !this.dusk;
    sun.shadow.mapSize.set(1024, 1024);   // with VSM a coarser map + blur gives the soft edge
    sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02; sun.shadow.radius = 12; sun.shadow.blurSamples = 16;
    const sc = sun.shadow.camera; sc.left = -18; sc.right = 18; sc.top = 18; sc.bottom = -18; sc.near = 1; sc.far = 120;   // refitted to the house in setHouse
    this.scene.add(sun); this.scene.add(sun.target);
    if (this.dusk) this.scene.add(new THREE.HemisphereLight(0x6a7cb4, 0x1c1a16, 1.6));
    // ground: shadow catcher + footprint contact shadow
    const ground = this.ground = new THREE.Mesh(new THREE.CircleGeometry(60, 64), new THREE.ShadowMaterial({ opacity: this.dusk ? 0.25 : this.ar ? 0.36 : 0.22, color: 0x1a1a14 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = 0.002; ground.receiveShadow = true;
    if (this.dusk) {
      // evening lawn that fades into the sky; catches the warm light from the windows
      const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
      const rg = g.createRadialGradient(128, 128, 20, 128, 128, 128); rg.addColorStop(0, '#fff'); rg.addColorStop(0.55, '#bbb'); rg.addColorStop(1, '#000');
      g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
      ground.material = new THREE.MeshStandardMaterial({ color: 0x232a22, roughness: 1, metalness: 0, transparent: true, alphaMap: new THREE.CanvasTexture(c), depthWrite: false });
      ground.scale.setScalar(0.62);
    }
    this.scene.add(ground);
    if (this.o.noGround) ground.visible = false;
    this.contact = contactShadow(); this.contact.rotation.x = -Math.PI / 2; this.contact.renderOrder = -1;
    if (this.dusk) this.contact.material.opacity = 0.4;
    if (this.o.noGround) this.contact.visible = false;
    this.scene.add(this.contact);
    // camera
    this.camera = new THREE.PerspectiveCamera(this.ar ? 46 : (this.o.fov ?? 26), 1, 0.3, 500);
    if (!this.ar) {
      const c = this.controls = new OrbitControls(this.camera, canvas);
      c.enableDamping = true; c.dampingFactor = 0.08; c.enablePan = false; c.rotateSpeed = 0.55; c.zoomSpeed = 0.7;
      c.enableZoom = this.o.zoomable !== false;
      c.minPolarAngle = THREE.MathUtils.degToRad(42); c.maxPolarAngle = THREE.MathUtils.degToRad(86);
      c.minDistance = 14; c.maxDistance = 85;
      c.addEventListener('change', () => this.dirty());
      c.addEventListener('start', () => { this.userMoved = true; this.o.onTouch && this.o.onTouch(); });
    }
    if (!this.ar && this.o.post !== false) {
      this.composer = new EffectComposer(r);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      if (this.hq && !this.dusk) {
        const g = this.gtao = new GTAOPass(this.scene, this.camera, 2, 2);
        g.updateGtaoMaterial({ radius: 0.9, distanceExponent: 1.6, thickness: 1.2, scale: 1.0, samples: 16 });
        g.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
        g.blendIntensity = 0.9;
        this.composer.addPass(g);
      }
      if (this.dusk) { this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.55, 0.6, 0.82); this.composer.addPass(this.bloom); }
      this.composer.addPass(new OutputPass());
      if (this.hq) this.composer.addPass(new SMAAPass(2, 2));
    }
    if (this.dusk) {
      this.scene.background = gradTex(this.o.duskBg || [[0, '#141c30'], [0.55, '#2c3554'], [0.82, '#5a5268'], [1, '#7a6458']]);
    }
    if (this.o.lines) { this.scene.overrideMaterial = new THREE.MeshNormalMaterial({ flatShading: true }); ground.visible = false; this.contact.visible = false; }
    this.group = new THREE.Group(); this.scene.add(this.group);
    this.lamps = [];
    this.cfg = {}; this.needs = true; this.house = null;
    this.onTex = () => this.dirty(); listeners.add(this.onTex);
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.o.onLost && this.o.onLost(); });
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(canvas.parentElement || canvas);
    this.resize();
    const loop = () => {
      this.raf = requestAnimationFrame(loop);
      const moving = this.controls ? this.controls.update() : false;
      if (this.needs || moving) {
        this.needs = false; this.render();
        // tell the page once the house is really on screen, textures included
        if (this.awaitFirst && this.house && (pendingTex === 0 || performance.now() - this.awaitFirst > 6000)) {
          this.awaitFirst = 0;
          const cb = this.o.onFrame; if (cb) requestAnimationFrame(() => cb());
        }
      }
      if (this.awaitFirst && this.house && pendingTex === 0) this.needs = true;
    };
    loop();
  }
  dirty() { this.needs = true; }
  resize() {
    const el = this.canvas.parentElement || this.canvas;
    const w = Math.max(1, el.clientWidth), h = Math.max(1, el.clientHeight);
    this.renderer.setSize(w, h, false);
    this.canvas.style.width = '100%'; this.canvas.style.height = '100%';
    this.camera.aspect = w / h;
    if (this.ar) this.applyArView(w, h);
    this.camera.updateProjectionMatrix();
    if (this.composer) { const pr = this.renderer.getPixelRatio(); this.composer.setPixelRatio(pr); this.composer.setSize(w, h); }
    this.w = w; this.h = h; this.dirty();
    if (!this.ar && this.box && !this.userMoved) this.resetCam();
  }
  applyArView(w, h) {
    const hy = this.o.horizonY ?? 0.47;
    const offY = (hy - 0.5) * h;
    this.camera.setViewOffset(w, h, 0, -offY, w, h);
  }
  render() {
    if (this.composer) this.composer.render(); else this.renderer.render(this.scene, this.camera);
  }
  // spec.keepCam: same house, another variant (window bars, size) – the camera stays where the viewer left it
  async setHouse(spec) {
    const keep = !!(spec.keepCam && this.house);
    this.spec = spec;
    const token = (this.tok = (this.tok || 0) + 1);
    const g = await loadGLB(spec.src);
    if (token !== this.tok) return;
    this.group.clear();
    this.lamps.forEach(l => this.scene.remove(l)); this.lamps = [];
    const root = g.scene.clone(true);
    const foot = new THREE.Box3(), footMeshes = [];
    root.updateMatrixWorld(true);
    root.traverse(o => {
      if (o.isMesh) {
        if (!o.geometry.attributes.normal) {
          let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
          g.computeVertexNormals();
          o.geometry = g;
        }
        o.material = o.material.clone();
        o.material.shadowSide = THREE.DoubleSide;
        const n = o.material.name;
        o.castShadow = !['glass', 'curtain', 'veil', 'sheer', 'glow', 'earth'].includes(n);
        if (n === 'glass') o.renderOrder = 3; else if (n === 'veil' || n === 'sheer') o.renderOrder = 2;
        o.receiveShadow = n !== 'earth';
        if (n === 'earth') { const m = o.material; m.map = null; m.normalMap = null; m.roughness = 1; m.metalness = 0; m.envMapIntensity = 0.4; m.needsUpdate = true; }
        if (n === 'paving') { o.visible = false; o.userData.drop = 1; }
        if (n === 'plinth' || n === 'wall') { o.geometry.computeBoundingBox(); foot.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); }
        if (['plinth', 'wall', 'garage', 'deck', 'door'].includes(n)) footMeshes.push(o);
      }
    });
    const drop = []; root.traverse(o => { if (o.userData.drop) drop.push(o); }); drop.forEach(o => o.parent.remove(o));
    // hillside ground ('earth') stays out of the camera fit and footprint
    const box = new THREE.Box3();
    root.updateMatrixWorld(true);
    root.traverse(o => { if (o.isMesh && o.material.name !== 'earth') box.expandByObject(o); });
    if (box.isEmpty()) box.setFromObject(root);
    this.box = box;
    if (foot.isEmpty()) foot.copy(box);
    const fc = foot.getCenter(new THREE.Vector3()), fs = foot.getSize(new THREE.Vector3());
    const fm = footprintMask(footMeshes, foot);
    if (this.contact.material.alphaMap) this.contact.material.alphaMap.dispose();
    this.contact.material.alphaMap = fm.tex; this.contact.material.needsUpdate = true;
    let holder = root;
    if (this.ar) {
      const c = box.getCenter(new THREE.Vector3());
      root.position.set(-c.x, 0, -c.z);
      holder = new THREE.Group(); holder.add(root);
      holder.rotation.y = THREE.MathUtils.degToRad(spec.arYaw ?? -32);
      holder.position.set(spec.arX ?? -9, 0, -(spec.arD ?? 52));
      this.group.add(holder);
      this.camera.position.set(0, 1.6, 0); this.camera.lookAt(0, 1.6, -10);
      this.sun.position.copy(this.lightDir).multiplyScalar(60).add(holder.position); this.sun.target.position.copy(holder.position);
      this.ground.position.set(holder.position.x, 0.002, holder.position.z);
      // contact shadow follows the house
      this.contact.position.set(fm.cx - c.x, 0.004, fm.cz - c.z);
      this.contact.scale.set(fm.w, fm.d, 1);
      holder.add(this.contact);
    } else {
      this.group.add(root);
      const c = box.getCenter(new THREE.Vector3());
      this.center = c;
      this.sun.position.copy(this.lightDir).multiplyScalar(60).add(c); this.sun.target.position.copy(c);
      this.ground.position.set(c.x, 0.002, c.z);
      this.contact.position.set(fm.cx, 0.004, fm.cz);
      this.contact.scale.set(fm.w, fm.d, 1);
      if (this.contact.parent !== this.scene) this.scene.add(this.contact);
      if (!keep) { this.userMoved = false; this.resetCam(true); }
    }
    if (this.dusk) {
      // warm light from inside: lights a little of the deck and eaves through the windows
      const n = fs.x > fs.z ? [[-0.28, 0], [0.28, 0]] : [[0, -0.28], [0, 0.28]];
      n.forEach(([ax, az]) => {
        const l = new THREE.PointLight(0xffa458, 14, 0, 1.6);
        l.position.set(fc.x + ax * fs.x, 1.7, fc.z + az * fs.z);
        root.add(l); this.lamps.push(l);
      });
    }
    // shadow map only has to cover the house itself (its shadow on the ground maps to the same texels): tight fit = sharper map
    { const R = box.getBoundingSphere(new THREE.Sphere()).radius + 0.6, sc = this.sun.shadow.camera;
      sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.near = Math.max(1, 60 - R - 2); sc.far = 60 + R + 40; }
    this.sun.shadow.camera.updateProjectionMatrix();
    this.house = root;
    this.awaitFirst = performance.now();
    this.applyConfig(this.cfg);
    this.o.onLoad && this.o.onLoad();
  }
  resetCam(jump) {
    if (this.ar || !this.spec || !this.box) return;
    const s = this.spec, c = this.center || new THREE.Vector3();
    const size = this.box.getSize(new THREE.Vector3());
    const r = 0.5 * Math.hypot(size.x, size.z);
    const vf = THREE.MathUtils.degToRad(this.camera.fov);
    const hf = 2 * Math.atan(Math.tan(vf / 2) * this.camera.aspect);
    // fit the footprint both ways: keep ~8% side margin, and never closer than the wide-screen framing
    const az = THREE.MathUtils.degToRad(s.az ?? -32), pol = THREE.MathUtils.degToRad(this.o.polar ?? 76);
    const t = new THREE.Vector3(c.x, size.y * (this.o.targetY ?? 0.34), c.z);
    // tall or deep houses: every corner of the box must also fit (margins 10% up/down, 6% sideways)
    const dir = new THREE.Vector3(Math.sin(pol) * Math.sin(az), Math.cos(pol), Math.sin(pol) * Math.cos(az));
    const right = new THREE.Vector3(0, 1, 0).cross(dir).normalize(), up = dir.clone().cross(right).normalize();
    const tv = Math.tan(vf / 2) * 0.84, th = Math.tan(hf / 2) * 0.94;
    let fit = 0; const b = this.box, p = new THREE.Vector3();
    for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) {
      p.set(x, y, z).sub(t);
      const toward = p.dot(dir);   // how far the corner sits toward the camera
      fit = Math.max(fit, toward + Math.abs(p.dot(up)) / tv, toward + Math.abs(p.dot(right)) / th);
    }
    const d = Math.max(1.08 * r / Math.tan(hf / 2), 0.8 * r / Math.tan(vf * 1.15 / 2), fit) * (this.o.zoom || 1);
    this.controls.target.copy(t);
    this.controls.minDistance = d * 0.45; this.controls.maxDistance = d * 1.8;
    this.camera.position.set(t.x + d * Math.sin(pol) * Math.sin(az), t.y + d * Math.cos(pol), t.z + d * Math.sin(pol) * Math.cos(az));
    this.camera.lookAt(t);
    this.controls.update();
    this.dirty();
  }
  // cfg: facade, facadeMat, roof, roofMat, roofRough, roofMetal; optional frame, fascia, door, deck, garage colours
  // (frame..deck fall back to the house spec, garage to the facade)
  applyConfig(cfg) {
    this.cfg = Object.assign({}, this.cfg, cfg);
    if (!this.house) return;
    const T = this.o.textures, k = this.cfg, s = this.spec || {}, dusk = this.dusk;
    const an = this.renderer.capabilities.getMaxAnisotropy();
    const roofMat = k.roofMat || 'seam', metalRoof = METAL_ROOFS.has(roofMat);
    this.house.traverse(o => {
      if (!o.isMesh) return;
      let m = o.material; const n = m.name;
      if (n === 'roof') {
        m = toPhysical(o, {});
        m.clearcoat = metalRoof ? (this.ar ? 0.12 : 0.55) : 0; m.clearcoatRoughness = this.ar ? 0.4 : 0.22;
      }
      if (n === 'fascia' || n === 'frame') m = toPhysical(o, { clearcoat: 0.35, clearcoatRoughness: 0.3 });
      const set = (base, rough, metal, col, normalScale) => {
        if (T[base]) { m.map = loadTex(T[base], true, an); }
        m.normalMap = T[base + '_n'] ? loadTex(T[base + '_n'], false, an) : null;
        if (m.normalMap) m.normalScale = new THREE.Vector2(normalScale || 1, normalScale || 1);
        if (col) m.color = new THREE.Color(col);
        m.roughness = rough; m.metalness = metal; m.needsUpdate = true;
      };
      switch (n) {
        case 'wall': set(k.facadeMat || 'boards_v', 0.78, 0, k.facade || '#CC9A5E', 1.3); m.envMapIntensity = 0.85; if (!m.userData.w) { weather(m, 0.07, 0.16); m.userData.w = 1; } break;
        case 'garage': m.color = new THREE.Color(k.garage || k.facade || '#CC9A5E'); m.needsUpdate = true; break;   // the door keeps its own panel texture
        case 'roof': {
          const col = k.roof || '#1C1D1F';
          if (metalRoof) {
            const rc = new THREE.Color(col), lum = 0.2126 * rc.r + 0.7152 * rc.g + 0.0722 * rc.b;
            const metal = lum > 0.25 ? 0.6 : 0.12, rough = lum > 0.25 ? 0.32 : (this.ar ? 0.55 : 0.4);
            set(roofMat, rough, metal, col, roofMat === 'metaltile' ? 1 : 1.4);
            m.envMapIntensity = this.ar ? 0.55 : 1.3;
          } else {
            set(roofMat, k.roofRough ?? 0.85, k.roofMetal ?? 0, col, 1.2);
            m.envMapIntensity = 0.8;
          }
        } if (!m.userData.w) { weather(m, 0.05, 0); m.userData.w = 1; } break;
        case 'soffit': set('soffit', 0.8, 0, null, 0.8); break;
        case 'deck': set('deck', 0.82, 0, k.deck || s.deck || '#C79F76', 1.3); if (!m.userData.w) { weather(m, 0.09, 0); m.userData.w = 1; } break;
        case 'frame': m.color = new THREE.Color(k.frame || s.frame || '#1C1D1F'); m.roughness = 0.38; m.metalness = 0.3; m.envMapIntensity = 1.6; break;
        // window bars (Try a House pipeline, own material 'muntin'): the frame colour, shown only when chosen
        case 'muntin': m.color = new THREE.Color(k.frame || s.frame || '#1C1D1F'); m.roughness = 0.38; m.metalness = 0.3; m.envMapIntensity = 1.6; o.visible = !!k.muntins; m.needsUpdate = true; break;
        case 'fascia': m.color = new THREE.Color(k.fascia || s.fascia || '#2A2D31'); m.roughness = 0.38; m.metalness = 0.45; m.envMapIntensity = 1.8; break;
        case 'door': m.color = new THREE.Color(k.door || s.door || '#1C1D1F'); m.roughness = 0.5; break;
        case 'plinth': if (T.plaster) m.map = loadTex(T.plaster, true, an); m.color = new THREE.Color('#8C8A84'); m.roughness = 0.95; m.metalness = 0; if (!m.userData.w) { weather(m, 0.12, 0.25); m.userData.w = 1; } break;
        case 'room': m.emissiveIntensity = dusk ? 3.4 : 1.25; break;
        case 'interior_side': m.emissiveIntensity = dusk ? 3 : 1; break;
        case 'glow': m.emissiveIntensity = dusk ? 9 : 1; break;
        case 'veil': m.emissiveIntensity = 3.2; o.visible = dusk; break;
        case 'sheer': m.emissiveIntensity = 3.2; o.visible = dusk; break;
        case 'glass': {
          if (!m.isMeshPhysicalMaterial) {
            const g = new THREE.MeshPhysicalMaterial({ name: 'glass', color: dusk ? 0x1a1510 : 0x0e1418, metalness: 0, roughness: 0.0, transparent: true, opacity: 1, envMapIntensity: dusk ? 1.6 : 2.6, ior: 1.52, specularIntensity: 1, depthWrite: false });
            fresnelGlass(g, dusk ? 0.08 : 0.3, dusk ? 0.6 : 0.85);
            o.material = g;
          }
          break;
        }
        case 'curtain': if (T.curtain) m.map = loadTex(T.curtain, true, an); m.roughness = 0.95; break;
      }
    });
    this.dirty();
    if (this.o.onSnap) { clearTimeout(this.st); this.st = setTimeout(() => this.snapNow(), 900); }
  }
  // the configured house as a binary glTF (for AR): house only, no ground or shadows; glass gets a plain see-through material
  async exportGLB() {
    if (!this.house) throw new Error('no house');
    for (let i = 0; i < 50 && pendingTex > 0; i++) await new Promise(r => setTimeout(r, 100));   // textures in place first
    const root = this.house.clone(true);
    root.position.set(0, 0, 0); root.rotation.set(0, 0, 0); root.updateMatrixWorld(true);
    const glass = new THREE.MeshStandardMaterial({ name: 'glass', color: 0x1a2328, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.45 });
    const lamps = [];
    root.traverse(o => {
      if (o.isLight) lamps.push(o);
      if (o.isMesh && o.material && o.material.name === 'glass') o.material = glass;
    });
    lamps.forEach(l => l.parent && l.parent.remove(l));
    return new GLTFExporter().parseAsync(root, { binary: true, onlyVisible: true, maxTextureSize: 1024 });
  }
  // the configured house as USDZ for iPhone AR Quick Look; front face pushed `away` metres from the anchor
  async exportUSDZ(away = 0) {
    if (!this.house) throw new Error('no house');
    for (let i = 0; i < 50 && pendingTex > 0; i++) await new Promise(r => setTimeout(r, 100));
    const root = this.house.clone(true);
    root.position.set(0, 0, 0); root.rotation.set(0, 0, 0); root.updateMatrixWorld(true);
    const glass = new THREE.MeshStandardMaterial({ name: 'glass', color: 0x1a2328, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.45 });
    const drop = [];
    root.traverse(o => {
      if (o.isLight || (o.isMesh && !(o.material && o.material.isMeshStandardMaterial))) drop.push(o);
      if (o.isMesh && o.material && o.material.name === 'glass') o.material = glass;
    });
    drop.forEach(o => o.parent && o.parent.remove(o));
    const b = new THREE.Box3();
    root.traverse(o => { if (o.isMesh && o.material.name !== 'earth') b.expandByObject(o); });
    const scene = new THREE.Scene(), holder = new THREE.Group();
    holder.add(root); scene.add(holder);
    root.position.set(-(b.min.x + b.max.x) / 2, -b.min.y, -away - b.max.z);
    scene.updateMatrixWorld(true);
    return new USDZExporter().parseAsync(scene, { quickLookCompatible: true, maxTextureSize: 1024, ar: { anchoring: { type: 'plane' }, planeAnchoring: { alignment: 'horizontal' } } });
  }
  snapNow() {
    try { this.render(); const u = this.canvas.toDataURL('image/png'); if (u && u.length > 3000 && this.o.onSnap) this.o.onSnap(u); } catch (e) {}
  }
  snapshot() { this.render(); return this.canvas.toDataURL('image/png'); }
  setZoom(z) { this.o.zoom = z; this.resetCam(); }
  reset() { this.userMoved = false; this.resetCam(); }
  dispose() { listeners.delete(this.onTex); cancelAnimationFrame(this.raf); this.ro.disconnect(); this.controls && this.controls.dispose(); this.renderer.dispose(); try { this.renderer.forceContextLoss(); } catch (e) {} }
}

window.TAHouse = { create: (canvas, opts) => new HouseView(canvas, opts), version: '3f' };
