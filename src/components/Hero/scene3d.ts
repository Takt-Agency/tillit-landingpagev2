// Three.js layer: the floating 3D clock, check tile and bell tile around the phone.
// Each object is anchored on an HTML box ([data-anchor]) so it follows the responsive
// layout; the canvas is transparent and sits above the phone, below the mascot.
// Same objects as the waiting list page (waiting list/js/scene3d.js).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const VIOLET = 0x8b63e8;
const VIOLET_DEEP = 0x5b35d5;

type AnchorName = 'clock' | 'check' | 'bell' | 'heart' | 'coin' | 'bubble';

export type SceneItem = {
  name: AnchorName;
  el: HTMLElement;
  root: THREE.Group;
  obj: THREE.Group;
  glow: THREE.Sprite;
  base: THREE.Euler;
  phase: number;
  /** 0 → 1, animated by the caller (GSAP) or set by showAll() */
  reveal: number;
  px: { x: number; y: number; size: number };
};

export type Scene3D = {
  items: SceneItem[];
  /** pointer in -1…1 (0 = centre) */
  setPointer(x: number, y: number): void;
  showAll(): void;
  render(): void;
  dispose(): void;
};

function glossy(color: number, extra: THREE.MeshPhysicalMaterialParameters = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.28,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    ...extra,
  });
}

function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,255,255,0.9)');
  grd.addColorStop(0.35, 'rgba(230,210,255,0.35)');
  grd.addColorStop(1, 'rgba(230,210,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// --- Objects (built at a unit size: about 2 world units wide) ---------------
function buildClock() {
  const g = new THREE.Group();
  const purple = glossy(VIOLET);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.17, 32, 96), purple);
  rim.position.z = 0.12;
  const back = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.34, 72), glossy(0x7a52d9));
  back.rotation.x = Math.PI / 2;
  back.position.z = -0.08;
  const face = new THREE.Mesh(
    new THREE.CylinderGeometry(0.8, 0.8, 0.06, 72),
    new THREE.MeshPhysicalMaterial({ color: 0xf6f1ff, roughness: 0.45, clearcoat: 0.4 }),
  );
  face.rotation.x = Math.PI / 2;
  face.position.z = 0.1;
  const handMat = glossy(VIOLET_DEEP);
  const hand = (len: number, rad: number, angle: number) => {
    const geo = new THREE.CapsuleGeometry(rad, len, 6, 12);
    geo.translate(0, len / 2, 0);
    const m = new THREE.Mesh(geo, handMat);
    m.rotation.z = angle;
    m.position.z = 0.18;
    return m;
  };
  const minute = hand(0.46, 0.055, 0); // pointing at 12
  const hour = hand(0.3, 0.065, -Math.PI * 0.62); // towards 4
  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 16), handMat);
  pin.position.z = 0.2;
  g.add(back, face, rim, minute, hour, pin);
  g.rotation.set(-0.12, 0.42, 0.06);
  g.userData.minute = minute;
  return g;
}

function tile() {
  return new THREE.Mesh(
    new RoundedBoxGeometry(1.8, 1.8, 0.55, 6, 0.38),
    new THREE.MeshPhysicalMaterial({
      color: 0xfbf9ff,
      roughness: 0.32,
      clearcoat: 0.7,
      clearcoatRoughness: 0.2,
    }),
  );
}

function buildCheck() {
  const g = new THREE.Group();
  g.add(tile());
  const green = glossy(0x22b864, { emissive: 0x0b5a2c, emissiveIntensity: 0.25 });
  const pts = [
    new THREE.Vector3(-0.46, 0.02, 0),
    new THREE.Vector3(-0.12, -0.32, 0),
    new THREE.Vector3(0.5, 0.36, 0),
  ];
  const path = new THREE.CurvePath<THREE.Vector3>();
  path.add(new THREE.LineCurve3(pts[0], pts[1]));
  path.add(new THREE.LineCurve3(pts[1], pts[2]));
  const tube = new THREE.Mesh(new THREE.TubeGeometry(path, 48, 0.12, 16, false), green);
  const caps = pts.map((p) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 14), green);
    s.position.copy(p);
    return s;
  });
  const mark = new THREE.Group();
  mark.add(tube, ...caps);
  mark.position.z = 0.33;
  g.add(mark);
  g.rotation.set(0.18, -0.38, 0.16);
  return g;
}

function buildBell() {
  const g = new THREE.Group();
  g.add(tile());
  const purple = glossy(0x7446e0, { roughness: 0.32, clearcoat: 0.8 });
  // Lathe profile goes bottom → top: with the reverse order the faces point
  // inwards, get culled, and the bell looks hollow and cut in two.
  const profile = [
    [0, -0.35], [0.45, -0.35], [0.44, -0.3], [0.38, -0.24], [0.31, -0.1],
    [0.28, 0.1], [0.25, 0.3], [0.19, 0.43], [0.1, 0.49], [0, 0.5],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const bell = new THREE.Mesh(new THREE.LatheGeometry(profile, 48), purple);
  bell.position.set(-0.04, 0.02, 0.42);
  bell.rotation.x = 0.25;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), purple);
  knob.position.set(-0.04, 0.55, 0.42);
  const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), purple);
  clapper.position.set(-0.04, -0.44, 0.5);
  const dot = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 32, 20),
    glossy(0xef4444, { emissive: 0x7a0f0f, emissiveIntensity: 0.3 }),
  );
  dot.position.set(0.7, 0.7, 0.36);
  const swing = new THREE.Group();
  swing.add(bell, knob, clapper);
  g.add(swing, dot);
  g.rotation.set(0.12, 0.34, -0.12);
  g.userData.swing = swing;
  return g;
}

// --- "Pourquoi TilliT ?" objects: heart, coin, speech bubble --------------------
/** Heart outline (classic parametric curve), about 2 units wide, centred on the origin. */
function heartShape(scale = 1) {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i < 96; i++) {
    const t = (i / 96) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    pts.push(new THREE.Vector2((x / 16) * scale, ((y + 2.5) / 16) * scale));
  }
  return new THREE.Shape(pts);
}

function heartGeometry(scale: number, depth: number, bevel: number) {
  const geo = new THREE.ExtrudeGeometry(heartShape(scale), {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.8,
    bevelSegments: 6,
    curveSegments: 48,
  });
  geo.center();
  return geo;
}

function buildHeart() {
  const g = new THREE.Group();
  const heart = new THREE.Mesh(
    heartGeometry(0.92, 0.34, 0.2),
    // deeper than the brand coral: the lights and the tone mapping wash it out to peach otherwise
    glossy(0xe23a22, { roughness: 0.3, clearcoatRoughness: 0.2, emissive: 0x8a1505, emissiveIntensity: 0.3 }),
  );
  g.add(heart);
  g.rotation.set(0.1, -0.36, 0.14);
  g.userData.beat = heart;
  return g;
}

function buildCoin() {
  const g = new THREE.Group();
  const gold = new THREE.MeshPhysicalMaterial({
    color: 0xffc24d,
    metalness: 0.55,
    roughness: 0.26,
    clearcoat: 0.8,
    clearcoatRoughness: 0.15,
  });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.26, 72), gold);
  body.rotation.x = Math.PI / 2;
  const rimGeo = new THREE.TorusGeometry(0.84, 0.07, 16, 72);
  const relief = new THREE.MeshPhysicalMaterial({ color: 0xffd77a, metalness: 0.5, roughness: 0.3, clearcoat: 1 });
  const heartGeo = heartGeometry(0.4, 0.04, 0.04);
  for (const side of [1, -1]) {
    const rim = new THREE.Mesh(rimGeo, relief);
    rim.position.z = 0.13 * side;
    const heart = new THREE.Mesh(heartGeo, relief);
    heart.position.z = 0.15 * side;
    if (side < 0) heart.rotation.y = Math.PI;
    g.add(rim, heart);
  }
  g.add(body);
  g.rotation.set(-0.16, 0.5, -0.1);
  return g;
}

function buildBubble() {
  const g = new THREE.Group();
  const white = new THREE.MeshPhysicalMaterial({
    color: 0xfbf9ff,
    roughness: 0.32,
    clearcoat: 0.7,
    clearcoatRoughness: 0.2,
  });
  const box = new THREE.Mesh(new RoundedBoxGeometry(2, 1.42, 0.5, 6, 0.36), white);
  const tailShape = new THREE.Shape();
  tailShape.moveTo(-0.62, -0.5);
  tailShape.lineTo(-0.86, -1.02);
  tailShape.lineTo(-0.2, -0.6);
  const tailGeo = new THREE.ExtrudeGeometry(tailShape, {
    depth: 0.22, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 4,
  });
  tailGeo.translate(0, 0, -0.11);
  const tail = new THREE.Mesh(tailGeo, white);
  const violet = glossy(VIOLET);
  const dots = [-0.5, 0, 0.5].map((x) => {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16), violet);
    d.position.set(x, 0, 0.3);
    return d;
  });
  g.add(box, tail, ...dots);
  g.rotation.set(0.14, -0.4, 0.08);
  g.userData.dots = dots;
  return g;
}

const BUILDERS: Record<AnchorName, () => THREE.Group> = {
  clock: buildClock,
  check: buildCheck,
  bell: buildBell,
  heart: buildHeart,
  coin: buildCoin,
  bubble: buildBubble,
};

// --- Scene -------------------------------------------------------------------
export function createScene(
  container: HTMLElement,
  // glow: soft halo behind each object; turn it off on light backgrounds (it is additive,
  // so invisible there) and when the objects sit close to the edge of the canvas
  { reducedMotion = false, canvasClass = '', glow: withGlow = true } = {},
): Scene3D | null {
  const anchors = [...container.querySelectorAll<HTMLElement>('[data-anchor]')].filter(
    (el) => (el.dataset.anchor ?? '') in BUILDERS,
  );
  if (!anchors.length) return null;

  const canvas = document.createElement('canvas');
  canvas.className = canvasClass;
  canvas.setAttribute('aria-hidden', 'true');

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'low-power',
    });
  } catch {
    return null; // no WebGL: the SVG fallbacks stay visible
  }
  container.appendChild(canvas);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envTarget.texture;
  pmrem.dispose();

  scene.add(new THREE.HemisphereLight(0xffffff, 0x5b35d5, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(-4, 6, 8);
  const rim = new THREE.DirectionalLight(0xffb3d1, 0.9);
  rim.position.set(6, -2, 3);
  scene.add(key, rim);

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  camera.position.set(0, 0, 22);

  const glowTex = glowTexture();
  const items: SceneItem[] = anchors.map((el, i) => {
    const name = el.dataset.anchor as AnchorName;
    const root = new THREE.Group();
    const obj = BUILDERS[name]();
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xe6d6ff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    glow.position.z = -0.8;
    glow.scale.setScalar(3.4);
    glow.visible = withGlow;
    root.add(glow, obj);
    root.scale.setScalar(0.0001);
    scene.add(root);
    return {
      name, el, root, obj, glow,
      base: obj.rotation.clone(),
      phase: i * 1.7,
      reveal: 0,
      px: { x: 0, y: 0, size: 1 },
    };
  });

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let running = false, visible = true, needsRender = true, disposed = false;
  let last = 0, t = 0, raf = 0;

  // layout: map each anchor box (CSS px) to world units on the z = 0 plane
  function layout() {
    // layout boxes (offset*), not the painted ones: anchors may be mid-animation
    const W = Math.max(1, container.clientWidth);
    const H = Math.max(1, container.clientHeight);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    const visibleH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const unit = visibleH / H;
    for (const it of items) {
      const a = it.el;
      it.px.x = (a.offsetLeft + a.offsetWidth / 2 - W / 2) * unit;
      it.px.y = -(a.offsetTop + a.offsetHeight / 2 - H / 2) * unit;
      it.px.size = (a.offsetWidth * unit) / 2; // objects are ~2 units wide
    }
    requestRender();
  }

  function frame(now: number) {
    if (!running || disposed) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    t += reducedMotion ? 0 : dt;
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 4);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 4);

    for (const it of items) {
      const p = it.reveal;
      const s = it.px.size * (p <= 0 ? 0.0001 : p);
      it.root.scale.setScalar(Math.max(0.0001, s));
      const bob = Math.sin(t * 1.1 + it.phase) * 0.12;
      it.root.position.set(it.px.x + pointer.x * 0.18, it.px.y + bob + pointer.y * 0.12, 0);
      it.obj.rotation.set(
        it.base.x + pointer.y * 0.22 + Math.sin(t * 0.7 + it.phase) * 0.06,
        it.base.y + pointer.x * 0.35 + Math.sin(t * 0.5 + it.phase) * 0.18,
        it.base.z + Math.sin(t * 0.9 + it.phase) * 0.04,
      );
      it.glow.material.opacity =
        0.32 * Math.min(1, p) * (0.85 + Math.sin(t * 1.6 + it.phase) * 0.15);
      if (it.name === 'clock') it.obj.userData.minute.rotation.z = -t * 0.22;
      if (it.name === 'bell') it.obj.userData.swing.rotation.z = Math.sin(t * 2.4) * 0.08 * p;
      if (it.name === 'heart') {
        // heartbeat: two quick pulses, then a rest
        const beat = Math.max(0, Math.sin(t * 2.6)) ** 10 + 0.6 * Math.max(0, Math.sin(t * 2.6 - 0.9)) ** 10;
        it.obj.userData.beat.scale.setScalar(1 + beat * 0.08);
      }
      if (it.name === 'bubble') {
        // the three dots of someone typing
        (it.obj.userData.dots as THREE.Mesh[]).forEach((d, k) => {
          d.position.y = Math.max(0, Math.sin(t * 4.2 - k * 0.8)) * 0.14;
        });
      }
    }
    renderer.render(scene, camera);
    needsRender = false;

    const idle = reducedMotion && !items.some((i) => i.reveal > 0 && i.reveal < 1);
    if (idle && !needsRender) {
      running = false;
      return;
    }
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (running || disposed || !visible || document.hidden) return;
    running = true;
    last = 0;
    raf = requestAnimationFrame(frame);
  }
  function requestRender() {
    needsRender = true;
    start();
  }

  const ro = new ResizeObserver(layout);
  ro.observe(container);
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) start();
    else running = false;
  });
  io.observe(container);
  const onVisibility = () => {
    if (document.hidden) running = false;
    else start();
  };
  document.addEventListener('visibilitychange', onVisibility);

  layout();

  return {
    items,
    setPointer(x, y) {
      if (reducedMotion) return;
      pointer.tx = x;
      pointer.ty = y;
      start();
    },
    showAll() {
      for (const it of items) it.reveal = 1;
      requestRender();
    },
    render: requestRender,
    dispose() {
      if (disposed) return;
      disposed = true;
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        mesh.geometry?.dispose();
        const mat = mesh.material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else mat?.dispose();
      });
      glowTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
