import type * as ThreeNS from 'three';

interface PlumSpec {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: number;
  leaf: boolean;
  delay: number;
  vx: number;
  vy: number;
  vz: number;
  gravity: number;
}

const PLUM_SPECS: PlumSpec[] = [
  // Нижний слой в ящике (выглядывают между рейками и вылетают второй волной)
  { pos: [-0.82, 0.14, -0.35], rot: [0.3, 0.5, 0.2], scale: 0.96, leaf: false, delay: 0.16, vx: -4.2, vy: 3.1, vz: 1.6, gravity: 4.8 },
  { pos: [0.02, 0.12, -0.4], rot: [-0.2, 1.1, -0.3], scale: 1.0, leaf: false, delay: 0.2, vx: -0.6, vy: 3.8, vz: 2.1, gravity: 5.2 },
  { pos: [0.84, 0.16, -0.32], rot: [0.25, -0.7, 0.35], scale: 0.95, leaf: false, delay: 0.18, vx: 3.2, vy: 3.2, vz: 1.5, gravity: 5.0 },
  { pos: [-0.78, 0.18, 0.36], rot: [-0.3, 0.8, -0.25], scale: 0.98, leaf: false, delay: 0.14, vx: -5.1, vy: 2.6, vz: 2.4, gravity: 4.6 },
  { pos: [0.05, 0.16, 0.38], rot: [0.15, -0.4, 0.2], scale: 1.02, leaf: false, delay: 0.22, vx: -1.8, vy: 3.4, vz: 2.6, gravity: 5.1 },
  { pos: [0.82, 0.18, 0.34], rot: [0.2, 1.4, -0.15], scale: 0.94, leaf: false, delay: 0.15, vx: 2.8, vy: 2.9, vz: 2.2, gravity: 4.7 },
  // Верхняя горка спелых слив — щедро выглядывают за края ящика и веером разлетаются при скролле
  { pos: [-0.98, 0.72, 0.08], rot: [0.35, 0.6, -0.42], scale: 1.04, leaf: true, delay: 0.0, vx: -6.4, vy: 3.4, vz: 2.6, gravity: 5.0 },
  { pos: [-0.52, 0.82, -0.05], rot: [0.25, 0.4, -0.24], scale: 1.1, leaf: true, delay: 0.01, vx: -4.8, vy: 4.2, vz: 3.1, gravity: 5.4 },
  { pos: [0.16, 0.86, -0.1], rot: [-0.18, 0.9, 0.14], scale: 1.14, leaf: true, delay: 0.02, vx: -2.4, vy: 4.7, vz: 3.4, gravity: 5.8 },
  { pos: [0.92, 0.74, 0.06], rot: [0.3, -0.8, 0.38], scale: 1.05, leaf: true, delay: 0.03, vx: 3.6, vy: 3.7, vz: 2.5, gravity: 5.1 },
  { pos: [-0.18, 1.08, 0.22], rot: [0.12, -0.3, -0.12], scale: 1.16, leaf: true, delay: 0.01, vx: -3.6, vy: 5.0, vz: 3.6, gravity: 6.0 },
  { pos: [0.54, 0.98, 0.2], rot: [-0.24, 1.3, 0.24], scale: 1.08, leaf: true, delay: 0.04, vx: 1.6, vy: 4.4, vz: 3.2, gravity: 5.6 },
  { pos: [0.1, 0.7, 0.46], rot: [0.4, -0.6, -0.08], scale: 1.04, leaf: true, delay: 0.07, vx: -1.4, vy: 3.9, vz: 3.8, gravity: 5.5 },
  { pos: [-0.46, 0.72, -0.44], rot: [-0.3, 1.7, -0.22], scale: 0.98, leaf: false, delay: 0.09, vx: -5.4, vy: 4.0, vz: 1.2, gravity: 5.3 },
  { pos: [0.58, 0.72, -0.42], rot: [0.18, -1.2, 0.26], scale: 1.0, leaf: true, delay: 0.1, vx: 2.4, vy: 3.6, vz: 1.6, gravity: 5.0 },
];

function supportsWebGL(): boolean {
  try {
    const test = document.createElement('canvas');
    const gl = test.getContext('webgl2') || test.getContext('webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

/* ==========================================================================
   Режим 1: Аппаратный 3D WebGL (Three.js)
   ========================================================================== */
async function mountWebGLScene(anchor: HTMLElement, prefersReducedMotion: boolean): Promise<void> {
  const THREE = await import('three');

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const canvas = renderer.domElement;
  canvas.className = 'plum-webgl-overlay';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0.25, 11);

  scene.add(new THREE.HemisphereLight(0xf5f0ff, 0x7c4a1d, 1.35));
  const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.35);
  keyLight.position.set(-4.5, 7.5, 8);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xe9d5ff, 1.9);
  rimLight.position.set(5.5, 4.5, -4);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight(0xd8b4fe, 1.1, 20);
  fillLight.position.set(3, -1, 6);
  scene.add(fillLight);

  const stageRoot = new THREE.Group();
  scene.add(stageRoot);

  const crate = createWebGLCrate(THREE);
  stageRoot.add(crate);

  const plumGeom = createWebGLPlumGeometry(THREE);
  const stemGeom = createWebGLStemGeometry(THREE);
  const leafGeom = createWebGLLeafGeometry(THREE);

  const plumMaterials = [0, 1, 2].map(
    (seed) =>
      new THREE.MeshPhysicalMaterial({
        map: createWebGLPlumTexture(THREE, seed),
        roughness: 0.34,
        metalness: 0.04,
        clearcoat: 0.56,
        clearcoatRoughness: 0.26,
        sheen: 0.48,
        sheenColor: new THREE.Color('#d8b4fe'),
        sheenRoughness: 0.55,
      }),
  );

  const stemMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.85 });
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x34a853,
    roughness: 0.42,
    side: THREE.DoubleSide,
  });

  const plums = PLUM_SPECS.map((s, idx) => {
    const group = new THREE.Group();
    group.add(new THREE.Mesh(plumGeom, plumMaterials[idx % plumMaterials.length]));
    group.add(new THREE.Mesh(stemGeom, stemMat));
    if (s.leaf) {
      const leaf = new THREE.Mesh(leafGeom, leafMat);
      leaf.position.set(0.02, 0.56, 0.01);
      leaf.rotation.set(0.55, idx % 2 === 0 ? 0.4 : -2.2, -0.65);
      group.add(leaf);
    }
    group.position.set(...s.pos);
    group.rotation.set(...s.rot);
    group.scale.setScalar(s.scale);
    stageRoot.add(group);
    return {
      group,
      restPos: new THREE.Vector3(...s.pos),
      restRot: new THREE.Euler(...s.rot),
      spec: s,
      spinX: (idx % 2 === 0 ? 1 : -1) * (3.2 + (idx % 4) * 0.7),
      spinY: (idx % 3 === 0 ? -1 : 1) * (2.6 + (idx % 3) * 0.8),
      spinZ: (idx % 2 === 0 ? -1 : 1) * (2.4 + (idx % 5) * 0.5),
      popBoost: 0.7 + (idx % 5) * 0.18,
    };
  });

  let targetScroll = 0;
  let currentScroll = 0;
  let pointerX = 0;
  let pointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;
  let clickImpulse = 0;
  const hintEl = anchor.querySelector<HTMLElement>('.hb-crate-hint');

  const updateTargetScroll = () => {
    const maxScroll = Math.max(460, Math.min(760, window.innerHeight * 0.85));
    targetScroll = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    if (hintEl) hintEl.style.opacity = targetScroll > 0.08 ? '0' : '1';
  };
  window.addEventListener('scroll', updateTargetScroll, { passive: true });
  updateTargetScroll();
  currentScroll = targetScroll;

  window.addEventListener(
    'pointermove',
    (e) => {
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    },
    { passive: true },
  );
  anchor.addEventListener('click', () => {
    clickImpulse = 1;
  });
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  let rafId = 0;
  const clock = new THREE.Clock();

  const animate = () => {
    rafId = window.requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    currentScroll += (targetScroll - currentScroll) * Math.min(1, dt * 8.5);
    smoothPointerX += (pointerX - smoothPointerX) * Math.min(1, dt * 5);
    smoothPointerY += (pointerY - smoothPointerY) * Math.min(1, dt * 5);
    clickImpulse = Math.max(0, clickImpulse - dt * 2.8);

    const rect = anchor.getBoundingClientRect();
    if (rect.bottom < -window.innerHeight * 0.9 && currentScroll > 0.98) {
      canvas.style.opacity = '0';
      return;
    }

    const fadeOut = currentScroll > 0.88 ? Math.max(0, 1 - (currentScroll - 0.88) / 0.12) : 1;
    canvas.style.opacity = String(fadeOut);

    const visibleHeight = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    const visibleWidth = visibleHeight * camera.aspect;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const ndcX = (cx / window.innerWidth) * 2 - 1;
    const ndcY = -((cy / window.innerHeight) * 2 - 1);

    stageRoot.position.set((ndcX * visibleWidth) / 2, (ndcY * visibleHeight) / 2 + 0.14, 0);
    const scale = Math.min(
      ((rect.width / window.innerWidth) * visibleWidth) / 4.25,
      ((rect.height / window.innerHeight) * visibleHeight) / 3.65,
    );
    stageRoot.scale.setScalar(Math.max(0.42, Math.min(1.16, scale)));

    const scrollEffective = prefersReducedMotion ? 0 : currentScroll;
    const idleFloat = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.6) * 0.04;
    crate.position.y = idleFloat - clickImpulse * 0.12;
    crate.rotation.set(
      0.24 + scrollEffective * 0.38 + smoothPointerY * 0.12 - clickImpulse * 0.16,
      -0.36 + smoothPointerX * 0.24 + scrollEffective * 0.22,
      -0.04 - smoothPointerX * 0.05,
    );

    for (let i = 0; i < plums.length; i += 1) {
      const p = plums[i];
      const rawT = (scrollEffective - p.spec.delay) / 0.72;
      const t = Math.min(1, Math.max(0, rawT));
      const easeT = t * (2 - t);

      const popY = Math.sin(clickImpulse * Math.PI) * 0.55 * p.popBoost;
      const idleY =
        prefersReducedMotion || t > 0.02 ? 0 : Math.sin(elapsed * 2.1 + i * 0.7) * 0.022;

      p.group.position.set(
        p.restPos.x + p.spec.vx * easeT,
        p.restPos.y + p.spec.vy * easeT - 0.5 * p.spec.gravity * easeT * easeT + popY + idleY,
        p.restPos.z + p.spec.vz * easeT,
      );
      p.group.rotation.set(
        p.restRot.x + p.spinX * easeT + clickImpulse * 0.6,
        p.restRot.y + p.spinY * easeT,
        p.restRot.z + p.spinZ * easeT,
      );
      const endShrink = t > 0.82 ? 1 - ((t - 0.82) / 0.18) * 0.45 : 1;
      p.group.scale.setScalar(p.spec.scale * (1 + easeT * 0.16) * endShrink);
    }

    renderer.render(scene, camera);
  };

  animate();

  window.addEventListener(
    'pagehide',
    () => {
      window.cancelAnimationFrame(rafId);
      renderer.dispose();
    },
    { once: true },
  );
}

function createWebGLWoodTexture(THREE: typeof ThreeNS): ThreeNS.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#dba46a');
    grad.addColorStop(0.5, '#cc9053');
    grad.addColorStop(1, '#b87b3f');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 65; i += 1) {
      const y = (i / 65) * 256 + Math.sin(i * 1.9) * 3;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(92, 52, 18, 0.16)' : 'rgba(255, 232, 198, 0.12)';
      ctx.lineWidth = 1 + (i % 3);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(170, y + Math.sin(i) * 5, 340, y - Math.cos(i) * 5, 512, y);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWebGLPlumTexture(THREE: typeof ThreeNS, seed: number): ThreeNS.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const palettes = [
      ['#7c2aa6', '#581582', '#31084d'],
      ['#8b2db8', '#60188c', '#360b54'],
      ['#6e2396', '#4a126e', '#290742'],
    ];
    const [top, mid, bot] = palettes[seed % palettes.length];
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, top);
    grad.addColorStop(0.55, mid);
    grad.addColorStop(1, bot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 36; i += 1) {
      const x = (i * 73 + seed * 41) % 256;
      const y = (i * 59 + seed * 29) % 256;
      const r = 16 + (i % 22);
      const bloom = ctx.createRadialGradient(x, y, 1, x, y, r);
      bloom.addColorStop(0, 'rgba(216, 180, 254, 0.16)');
      bloom.addColorStop(1, 'rgba(216, 180, 254, 0)');
      ctx.fillStyle = bloom;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWebGLPlumGeometry(THREE: typeof ThreeNS): ThreeNS.BufferGeometry {
  const geom = new THREE.SphereGeometry(0.46, 36, 28);
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const ny = y / 0.46;
    const widthProfile =
      1 + 0.08 * Math.sin((ny + 0.25) * Math.PI * 0.65) - (ny < 0 ? 0.08 * ny * ny : 0);
    x *= widthProfile;
    z *= widthProfile;
    y *= 1.16;
    const angle = Math.atan2(x, z);
    const cleftStrength = Math.exp(-(angle * angle) / 0.16) * Math.max(0, 1 - ny * ny * 0.88);
    if (Math.hypot(x, z) > 0.001) {
      const shrink = 1 - 0.16 * cleftStrength;
      x *= shrink;
      z *= shrink;
    }
    if (ny > 0.78) {
      const topFactor = (ny - 0.78) / 0.22;
      y -= 0.075 * topFactor * topFactor;
    }
    pos.setXYZ(i, x, y, z);
  }
  geom.computeVertexNormals();
  return geom;
}

function createWebGLLeafGeometry(THREE: typeof ThreeNS): ThreeNS.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.11, 0.09, 0.16, 0.26, 0.02, 0.42);
  shape.bezierCurveTo(-0.14, 0.27, -0.11, 0.09, 0, 0);
  const geom = new THREE.ShapeGeometry(shape, 12);
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, -y * y * 0.55 + Math.abs(x) * 0.18);
  }
  geom.computeVertexNormals();
  return geom;
}

function createWebGLStemGeometry(THREE: typeof ThreeNS): ThreeNS.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.45, 0),
    new THREE.Vector3(0.02, 0.62, 0.01),
    new THREE.Vector3(0.08, 0.74, 0.03),
  ]);
  return new THREE.TubeGeometry(curve, 10, 0.026, 8, false);
}

function createWebGLCrate(THREE: typeof ThreeNS): ThreeNS.Group {
  const crate = new THREE.Group();
  const woodTex = createWebGLWoodTexture(THREE);
  const plankMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.76, metalness: 0.02 });
  const postMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    color: new THREE.Color('#c2874c'),
    roughness: 0.82,
  });

  const W = 2.7;
  const H = 1.52;
  const D = 2.0;
  const thick = 0.09;

  for (let i = 0; i < 4; i += 1) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(W - 0.1, 0.08, 0.41), plankMat);
    slat.position.set(0, -H / 2 + 0.04, -D / 2 + 0.28 + i * ((D - 0.56) / 3));
    crate.add(slat);
  }

  const postGeom = new THREE.BoxGeometry(0.18, H, 0.18);
  for (const [cx, cz] of [
    [-W / 2 + 0.12, -D / 2 + 0.12],
    [W / 2 - 0.12, -D / 2 + 0.12],
    [-W / 2 + 0.12, D / 2 - 0.12],
    [W / 2 - 0.12, D / 2 - 0.12],
  ]) {
    const post = new THREE.Mesh(postGeom, postMat);
    post.position.set(cx, 0, cz);
    crate.add(post);
  }

  const frontGeom = new THREE.BoxGeometry(W, 0.36, thick);
  const sideGeom = new THREE.BoxGeometry(thick, 0.36, D - 0.06);
  for (const y of [-0.46, 0.02, 0.5]) {
    const f = new THREE.Mesh(frontGeom, plankMat);
    f.position.set(0, y, D / 2 - thick / 2);
    crate.add(f);
    const b = new THREE.Mesh(frontGeom, plankMat);
    b.position.set(0, y, -D / 2 + thick / 2);
    crate.add(b);
    const l = new THREE.Mesh(sideGeom, plankMat);
    l.position.set(-W / 2 + thick / 2, y, 0);
    crate.add(l);
    const r = new THREE.Mesh(sideGeom, plankMat);
    r.position.set(W / 2 - thick / 2, y, 0);
    crate.add(r);
  }
  return crate;
}

/* ==========================================================================
   Режим 2: Высококачественный 3D-проекционный Canvas 2D fallback
   (работает на 100% устройств даже без WebGL — та же физика и 3D-проекция!)
   ========================================================================== */
function mountCanvas2DFallback(anchor: HTMLElement, prefersReducedMotion: boolean): void {
  const canvas = document.createElement('canvas');
  canvas.className = 'plum-webgl-overlay';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
  };
  resize();
  window.addEventListener('resize', resize);

  let targetScroll = 0;
  let currentScroll = 0;
  let clickImpulse = 0;
  const hintEl = anchor.querySelector<HTMLElement>('.hb-crate-hint');

  const updateScroll = () => {
    const maxScroll = Math.max(460, Math.min(760, window.innerHeight * 0.85));
    targetScroll = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    if (hintEl) hintEl.style.opacity = targetScroll > 0.08 ? '0' : '1';
  };
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();
  currentScroll = targetScroll;

  anchor.addEventListener('click', () => {
    clickImpulse = 1;
  });

  type Vec3 = [number, number, number];
  const rotPoint = (p: Vec3, rx: number, ry: number): Vec3 => {
    const [x, y, z] = p;
    const cy = Math.cos(ry);
    const sy = Math.sin(ry);
    const x1 = x * cy + z * sy;
    const z1 = -x * sy + z * cy;
    const cx = Math.cos(rx);
    const sx = Math.sin(rx);
    const y2 = y * cx - z1 * sx;
    const z2 = y * sx + z1 * cx;
    return [x1, y2, z2];
  };

  const drawPlum2D = (
    sx: number,
    sy: number,
    radius: number,
    tilt: number,
    withLeaf: boolean,
    shadeVariant: number,
  ) => {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(tilt);

    // Мягкая тень под сливой (через масштабированный arc для 100% совместимости)
    ctx.save();
    ctx.translate(radius * 0.08, radius * 0.16);
    ctx.scale(0.92, 1.06);
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(24, 10, 44, 0.2)';
    ctx.fill();
    ctx.restore();

    // Объёмное тело сливы — плавный 36-точечный контур с характерной формой сливы
    const bodyGrad = ctx.createRadialGradient(
      -radius * 0.34,
      -radius * 0.36,
      radius * 0.1,
      0,
      0,
      radius * 1.25,
    );
    if (shadeVariant === 0) {
      bodyGrad.addColorStop(0, '#d8b4fe');
      bodyGrad.addColorStop(0.28, '#9333ea');
      bodyGrad.addColorStop(0.72, '#581c87');
      bodyGrad.addColorStop(1, '#260a47');
    } else if (shadeVariant === 1) {
      bodyGrad.addColorStop(0, '#e9d5ff');
      bodyGrad.addColorStop(0.28, '#a21caf');
      bodyGrad.addColorStop(0.72, '#6b21a8');
      bodyGrad.addColorStop(1, '#2e1065');
    } else {
      bodyGrad.addColorStop(0, '#c084fc');
      bodyGrad.addColorStop(0.32, '#7e22ce');
      bodyGrad.addColorStop(0.75, '#4c1d95');
      bodyGrad.addColorStop(1, '#1e0536');
    }

    ctx.beginPath();
    const steps = 36;
    for (let i = 0; i <= steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);
      // Сужение книзу и лёгкая верхняя ямка
      const taper = sinA > 0 ? 1 - 0.1 * sinA * sinA : 1 + 0.04 * sinA * sinA;
      const topIndent = sinA < -0.7 ? (1 - (-sinA - 0.7) * 0.25) : 1;
      const px = cosA * radius * 0.94 * taper;
      const py = sinA * radius * 1.12 * topIndent;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(34, 8, 66, 0.32)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Продольная сливовая бороздка
    ctx.beginPath();
    for (let k = 0; k <= 12; k += 1) {
      const t = k / 12;
      const py = -radius * 0.94 + t * radius * 1.92;
      const px = -Math.sin(t * Math.PI) * radius * 0.16 + radius * 0.05;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = 'rgba(28, 7, 56, 0.42)';
    ctx.lineWidth = Math.max(1.6, radius * 0.075);
    ctx.lineCap = 'round';
    ctx.stroke();

    // Глянцевый блик спелой кожуры
    ctx.save();
    ctx.translate(-radius * 0.34, -radius * 0.34);
    ctx.rotate(-0.35);
    ctx.scale(0.45, 1);
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.34, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.fill();
    ctx.restore();

    // Черенок
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.92);
    ctx.lineTo(radius * 0.06, -radius * 1.2);
    ctx.lineTo(radius * 0.2, -radius * 1.4);
    ctx.strokeStyle = '#6b3e1e';
    ctx.lineWidth = Math.max(2.2, radius * 0.1);
    ctx.lineCap = 'round';
    ctx.stroke();

    // Зелёный листик (гладкий полигон)
    if (withLeaf) {
      const leafGrad = ctx.createLinearGradient(0, -radius * 1.2, radius * 0.9, -radius * 1.5);
      leafGrad.addColorStop(0, '#4ade80');
      leafGrad.addColorStop(1, '#15803d');
      ctx.beginPath();
      const leafPts: Array<[number, number]> = [
        [0.08, -1.14],
        [0.24, -1.38],
        [0.5, -1.48],
        [0.78, -1.4],
        [0.96, -1.18],
        [0.74, -1.04],
        [0.44, -1.0],
        [0.2, -1.05],
      ];
      leafPts.forEach(([lx, ly], idx) => {
        if (idx === 0) ctx.moveTo(lx * radius, ly * radius);
        else ctx.lineTo(lx * radius, ly * radius);
      });
      ctx.closePath();
      ctx.fillStyle = leafGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(20, 83, 45, 0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.restore();
  };

  let lastTime = performance.now();
  let rafId = 0;

  const renderFrame = (now: number) => {
    rafId = window.requestAnimationFrame(renderFrame);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    currentScroll += (targetScroll - currentScroll) * Math.min(1, dt * 8.5);
    clickImpulse = Math.max(0, clickImpulse - dt * 2.8);

    const rect = anchor.getBoundingClientRect();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    if (rect.bottom < -window.innerHeight * 0.9 && currentScroll > 0.98) return;

    const fadeOut = currentScroll > 0.88 ? Math.max(0, 1 - (currentScroll - 0.88) / 0.12) : 1;
    ctx.globalAlpha = fadeOut;

    const scrollP = prefersReducedMotion ? 0 : currentScroll;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2 - 14;
    const unit = Math.min(rect.width / 4.25, rect.height / 3.7);

    const rx = 0.28 + scrollP * 0.28;
    const ry = -0.34 + scrollP * 0.18;
    const camZ = 10.5;

    const project = (pt: Vec3) => {
      const [x, y, z] = rotPoint(pt, rx, ry);
      const persp = camZ / (camZ - z);
      return {
        x: cx + x * unit * persp,
        y: cy - y * unit * persp,
        z,
        persp,
      };
    };

    const drawQuad = (pts: Vec3[], fill: string, stroke: string) => {
      const p = pts.map(project);
      ctx.beginPath();
      ctx.moveTo(p[0].x, p[0].y);
      for (let i = 1; i < p.length; i += 1) ctx.lineTo(p[i].x, p[i].y);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    // Контактная тень под ящиком (масштабированный arc)
    const shadowCenter = project([0, -0.82, 0]);
    ctx.save();
    ctx.translate(shadowCenter.x, shadowCenter.y);
    ctx.scale(1.75, 0.55);
    const shGrad = ctx.createRadialGradient(0, 0, unit * 0.1, 0, 0, unit);
    shGrad.addColorStop(0, 'rgba(30, 16, 52, 0.28)');
    shGrad.addColorStop(1, 'rgba(30, 16, 52, 0)');
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.arc(0, 0, unit, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const W = 1.32;
    const D = 0.96;
    const slatsY: Array<[number, number]> = [
      [-0.64, -0.28],
      [-0.18, 0.18],
      [0.28, 0.64],
    ];

    // Задняя стенка и дно ящика (рисуем до слив)
    drawQuad(
      [[-W, -0.68, -D], [W, -0.68, -D], [W, -0.68, D], [-W, -0.68, D]],
      '#a66c36',
      'rgba(78,44,15,0.35)',
    );
    for (const [y0, y1] of slatsY) {
      drawQuad(
        [[-W, y0, -D], [W, y0, -D], [W, y1, -D], [-W, y1, -D]],
        '#b87c42',
        'rgba(78,44,15,0.32)',
      );
      // Левая внутренняя стенка
      drawQuad(
        [[-W, y0, -D], [-W, y0, D], [-W, y1, D], [-W, y1, -D]],
        '#c28549',
        'rgba(78,44,15,0.3)',
      );
    }

    // Вычисляем 3D-позиции слив и разделяем: внутри ящика vs вылетевшие
    const items = PLUM_SPECS.map((s, idx) => {
      const rawT = (scrollP - s.delay) / 0.72;
      const t = Math.min(1, Math.max(0, rawT));
      const easeT = t * (2 - t);
      const popY = Math.sin(clickImpulse * Math.PI) * 0.52 * (0.7 + (idx % 5) * 0.18);

      const wx = s.pos[0] + s.vx * easeT;
      const wy = s.pos[1] + s.vy * easeT - 0.5 * s.gravity * easeT * easeT + popY;
      const wz = s.pos[2] + s.vz * easeT;
      const proj = project([wx, wy, wz]);
      const endShrink = t > 0.82 ? 1 - ((t - 0.82) / 0.18) * 0.45 : 1;
      const radius = 0.44 * s.scale * unit * proj.persp * (1 + easeT * 0.14) * endShrink;
      const tilt = s.rot[2] + (idx % 2 === 0 ? 1 : -1) * easeT * 2.4;

      return { proj, radius, tilt, leaf: s.leaf, variant: idx % 3, inFront: t > 0.06 || wy > 0.65 };
    });

    const insidePlums = items.filter((it) => !it.inFront).sort((a, b) => a.proj.z - b.proj.z);
    const flyingPlums = items.filter((it) => it.inFront).sort((a, b) => a.proj.z - b.proj.z);

    for (const it of insidePlums) {
      drawPlum2D(it.proj.x, it.proj.y, it.radius, it.tilt, it.leaf, it.variant);
    }

    // Передняя и правая стенка ящика (перекрывают нижний слой слив!)
    for (const [y0, y1] of slatsY) {
      drawQuad(
        [[W, y0, -D], [W, y0, D], [W, y1, D], [W, y1, -D]],
        '#c98d52',
        'rgba(86,50,18,0.38)',
      );
      drawQuad(
        [[-W, y0, D], [W, y0, D], [W, y1, D], [-W, y1, D]],
        '#dca369',
        'rgba(92,52,18,0.38)',
      );
    }

    // Угловые передние стойки ящика
    for (const xPos of [-W, W - 0.16]) {
      drawQuad(
        [[xPos, -0.7, D + 0.02], [xPos + 0.16, -0.7, D + 0.02], [xPos + 0.16, 0.68, D + 0.02], [xPos, 0.68, D + 0.02]],
        '#c4864b',
        'rgba(82,46,16,0.42)',
      );
    }

    // Вылетевшие и верхние сливы — рисуем поверх передней стенки ящика!
    for (const it of flyingPlums) {
      drawPlum2D(it.proj.x, it.proj.y, it.radius, it.tilt, it.leaf, it.variant);
    }
  };

  renderFrame(performance.now());
  window.addEventListener('pagehide', () => window.cancelAnimationFrame(rafId), { once: true });
}

export function initPlumCrateScene(): void {
  const anchor = document.getElementById('plum-stage-anchor');
  if (!anchor) return;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (supportsWebGL()) {
    void mountWebGLScene(anchor, prefersReducedMotion).catch(() => {
      mountCanvas2DFallback(anchor, prefersReducedMotion);
    });
  } else {
    mountCanvas2DFallback(anchor, prefersReducedMotion);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPlumCrateScene, { once: true });
} else {
  initPlumCrateScene();
}
