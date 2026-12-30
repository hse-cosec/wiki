import type * as ThreeNS from 'three';

interface PlumSpec {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: number;
  leaf: boolean;
  shade: number;
  delay: number;
  spreadStart: number;
  vx: number;
  vy: number;
  vz: number;
  gravity: number;
  outside?: boolean;
}

interface LooseLeafSpec {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: number;
  delay: number;
  vx: number;
  vy: number;
  vz: number;
  swayAmp: number;
  swayPhase: number;
}

const PLUM_SPECS: PlumSpec[] = [
  // Нижний слой строго внутри ящика (|x|+r < 1.24, |z|+r < 0.84) — поднимаются волной 3
  { pos: [-0.8, 0.02, -0.36], rot: [0.24, 0.5, 0.16], scale: 0.94, leaf: false, shade: 0, delay: 0.28, spreadStart: 0.22, vx: -6.2, vy: 5.8, vz: -0.6, gravity: 4.0 },
  { pos: [0.04, 0.0, -0.4], rot: [-0.18, 1.1, -0.22], scale: 0.98, leaf: false, shade: 2, delay: 0.34, spreadStart: 0.22, vx: -1.4, vy: 6.6, vz: -0.9, gravity: 4.2 },
  { pos: [0.82, 0.04, -0.34], rot: [0.22, -0.7, 0.24], scale: 0.92, leaf: false, shade: 1, delay: 0.31, spreadStart: 0.22, vx: 5.4, vy: 6.0, vz: -0.4, gravity: 4.1 },
  { pos: [-0.76, 0.06, 0.36], rot: [-0.22, 0.8, -0.18], scale: 0.95, leaf: false, shade: 3, delay: 0.25, spreadStart: 0.22, vx: -7.8, vy: 5.3, vz: 2.2, gravity: 3.9 },
  { pos: [0.78, 0.05, 0.34], rot: [0.18, 1.4, -0.14], scale: 0.96, leaf: false, shade: 0, delay: 0.27, spreadStart: 0.22, vx: 6.2, vy: 5.5, vz: 2.4, gravity: 4.0 },

  // Средний слой внутри периметра — разлетаются широким веером (волна 2)
  { pos: [-0.78, 0.58, -0.02], rot: [0.26, 0.6, -0.34], scale: 1.0, leaf: true, shade: 1, delay: 0.1, spreadStart: 0.12, vx: -9.4, vy: 4.6, vz: 1.6, gravity: 4.1 },
  { pos: [-0.24, 0.66, -0.34], rot: [0.14, 0.35, -0.12], scale: 1.08, leaf: true, shade: 0, delay: 0.14, spreadStart: 0.12, vx: -4.6, vy: 6.8, vz: -0.8, gravity: 4.5 },
  { pos: [0.46, 0.64, -0.26], rot: [-0.16, 0.95, 0.18], scale: 0.96, leaf: true, shade: 3, delay: 0.16, spreadStart: 0.12, vx: 4.2, vy: 6.4, vz: -0.5, gravity: 4.4 },
  { pos: [0.8, 0.56, 0.06], rot: [0.22, -0.85, 0.32], scale: 0.98, leaf: true, shade: 2, delay: 0.12, spreadStart: 0.12, vx: 7.2, vy: 4.8, vz: 1.4, gravity: 4.2 },
  { pos: [-0.42, 0.62, 0.32], rot: [0.2, -0.3, -0.16], scale: 1.04, leaf: false, shade: 2, delay: 0.18, spreadStart: 0.14, vx: -6.8, vy: 5.2, vz: 3.4, gravity: 4.3 },
  { pos: [0.24, 0.6, 0.34], rot: [-0.18, 1.3, 0.16], scale: 0.94, leaf: true, shade: 1, delay: 0.2, spreadStart: 0.14, vx: 3.4, vy: 5.0, vz: 3.8, gravity: 4.2 },

  // Верхние акцентные сливы — срываются первыми в разные стороны и по разной глубине (волна 1)
  { pos: [-0.36, 0.98, 0.02], rot: [0.14, -0.45, -0.2], scale: 1.12, leaf: true, shade: 3, delay: 0.0, spreadStart: 0.06, vx: -8.6, vy: 6.1, vz: 2.8, gravity: 4.6 },
  { pos: [0.32, 0.96, -0.06], rot: [-0.12, 1.15, 0.22], scale: 1.06, leaf: true, shade: 0, delay: 0.03, spreadStart: 0.06, vx: 6.4, vy: 6.5, vz: 1.8, gravity: 4.7 },
  { pos: [-0.02, 1.16, 0.14], rot: [0.08, 0.2, -0.06], scale: 1.15, leaf: true, shade: 1, delay: 0.02, spreadStart: 0.05, vx: -2.4, vy: 7.2, vz: 4.2, gravity: 4.8 },

  // Две свободные сливы, лежащие рядом с ящиком — разбивают силуэт и добавляют объём сцене
  { pos: [-1.96, -0.34, 0.62], rot: [0.35, 0.4, 1.18], scale: 0.92, leaf: true, shade: 1, delay: 0.04, spreadStart: 0.02, vx: -8.2, vy: 3.6, vz: 3.2, gravity: 4.2, outside: true },
  { pos: [1.92, -0.36, 0.78], rot: [-0.25, -0.6, -1.05], scale: 0.86, leaf: false, shade: 3, delay: 0.08, spreadStart: 0.02, vx: 6.6, vy: 3.4, vz: 3.4, gravity: 4.1, outside: true },
];

const LOOSE_LEAVES: LooseLeafSpec[] = [
  { pos: [-0.62, 1.12, 0.12], rot: [0.5, 0.4, -0.6], scale: 1.05, delay: 0.02, vx: -7.4, vy: 4.8, vz: 2.2, swayAmp: 0.55, swayPhase: 0.4 },
  { pos: [0.54, 1.06, 0.06], rot: [0.4, -1.8, 0.5], scale: 0.95, delay: 0.06, vx: 5.8, vy: 5.2, vz: 1.8, swayAmp: 0.5, swayPhase: 2.1 },
  { pos: [0.05, 1.32, -0.1], rot: [0.6, 1.2, -0.3], scale: 0.9, delay: 0.04, vx: -2.8, vy: 6.0, vz: 1.4, swayAmp: 0.65, swayPhase: 3.7 },
  { pos: [-1.72, -0.16, 0.72], rot: [0.8, 0.6, -0.9], scale: 0.85, delay: 0.09, vx: -6.4, vy: 3.9, vz: 2.8, swayAmp: 0.45, swayPhase: 5.0 },
  { pos: [0.95, 0.92, 0.2], rot: [0.3, -0.9, 0.7], scale: 0.88, delay: 0.13, vx: 4.8, vy: 4.4, vz: 2.6, swayAmp: 0.52, swayPhase: 1.3 },
];

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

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
  renderer.toneMappingExposure = 1.14;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const canvas = renderer.domElement;
  canvas.className = 'plum-webgl-overlay';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0.25, 11);

  scene.add(new THREE.HemisphereLight(0xf6f2ff, 0x7c4a1d, 1.4));
  const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.35);
  keyLight.position.set(-4.5, 7.5, 8);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xe9d5ff, 2.0);
  rimLight.position.set(5.5, 4.5, -4);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight(0xd8b4fe, 1.15, 22);
  fillLight.position.set(3, -1, 6);
  scene.add(fillLight);

  const stageRoot = new THREE.Group();
  scene.add(stageRoot);

  // Общий статичный контейнер для ящика, тени и слив — одна система координат, ящик не крутится
  const crateRig = new THREE.Group();
  crateRig.rotation.set(0.2, -0.3, 0);
  stageRoot.add(crateRig);

  // Мягкая контактная тень под ящиком и боковыми сливами (заземляет композицию)
  const shadowPlane = createWebGLShadowPlane(THREE);
  shadowPlane.position.set(0, -0.73, 0.08);
  crateRig.add(shadowPlane);

  const crate = createWebGLCrate(THREE);
  crateRig.add(crate);

  const plumGeom = createWebGLPlumGeometry(THREE);
  const stemGeom = createWebGLStemGeometry(THREE);
  const leafGeom = createWebGLLeafGeometry(THREE);

  const plumMaterials = [0, 1, 2, 3].map(
    (seed) =>
      new THREE.MeshPhysicalMaterial({
        map: createWebGLPlumTexture(THREE, seed),
        roughness: seed === 2 ? 0.4 : 0.32,
        metalness: 0.04,
        clearcoat: seed === 2 ? 0.45 : 0.62,
        clearcoatRoughness: 0.24,
        sheen: 0.52,
        sheenColor: new THREE.Color(seed === 3 ? '#f0abfc' : '#d8b4fe'),
        sheenRoughness: 0.52,
      }),
  );

  const stemMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.85 });
  const leafMats = [0x34a853, 0x22c55e, 0x16a34a].map(
    (color) =>
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.42,
        side: THREE.DoubleSide,
      }),
  );

  const plums = PLUM_SPECS.map((s, idx) => {
    const group = new THREE.Group();
    group.add(new THREE.Mesh(plumGeom, plumMaterials[s.shade % plumMaterials.length]));
    group.add(new THREE.Mesh(stemGeom, stemMat));
    if (s.leaf) {
      const leaf = new THREE.Mesh(leafGeom, leafMats[idx % leafMats.length]);
      leaf.position.set(0.02, 0.46, 0.01);
      leaf.rotation.set(0.5 + (idx % 3) * 0.14, idx % 2 === 0 ? 0.35 + (idx % 4) * 0.25 : -2.1 - (idx % 3) * 0.2, -0.58);
      group.add(leaf);
    }
    group.position.set(...s.pos);
    group.rotation.set(...s.rot);
    group.scale.setScalar(s.scale);
    crateRig.add(group);
    return {
      group,
      restPos: new THREE.Vector3(...s.pos),
      restRot: new THREE.Euler(...s.rot),
      spec: s,
      spinX: (idx % 2 === 0 ? 1 : -1) * (3.0 + (idx % 4) * 0.75),
      spinY: (idx % 3 === 0 ? -1 : 1) * (2.5 + (idx % 3) * 0.85),
      spinZ: (idx % 2 === 0 ? -1 : 1) * (2.2 + (idx % 5) * 0.55),
      popBoost: 0.65 + (idx % 5) * 0.2,
      popDelay: (idx % 6) * 0.045,
    };
  });

  const looseLeaves = LOOSE_LEAVES.map((l, idx) => {
    const mesh = new THREE.Mesh(leafGeom, leafMats[(idx + 1) % leafMats.length]);
    mesh.position.set(...l.pos);
    mesh.rotation.set(...l.rot);
    mesh.scale.setScalar(l.scale);
    crateRig.add(mesh);
    return { mesh, spec: l };
  });

  let targetScroll = 0;
  let currentScroll = 0;
  let clickTimer = 0;

  const updateTargetScroll = () => {
    const maxScroll = Math.max(460, Math.min(760, window.innerHeight * 0.85));
    targetScroll = Math.min(1, Math.max(0, window.scrollY / maxScroll));
  };
  window.addEventListener('scroll', updateTargetScroll, { passive: true });
  updateTargetScroll();
  currentScroll = targetScroll;

  anchor.addEventListener('click', () => {
    clickTimer = 1;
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

    currentScroll += (targetScroll - currentScroll) * Math.min(1, dt * 8.0);
    clickTimer = Math.max(0, clickTimer - dt * 2.2);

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

    stageRoot.position.set((ndcX * visibleWidth) / 2, (ndcY * visibleHeight) / 2, 0);
    const scale = Math.min(
      ((rect.width / window.innerWidth) * visibleWidth) / 4.85,
      ((rect.height / window.innerHeight) * visibleHeight) / 3.85,
    );
    stageRoot.scale.setScalar(Math.max(0.4, Math.min(1.08, scale)));

    const scrollEffective = prefersReducedMotion ? 0 : currentScroll;

    for (let i = 0; i < plums.length; i += 1) {
      const p = plums[i];
      const rawT = (scrollEffective - p.spec.delay) / 0.66;
      const t = Math.min(1, Math.max(0, rawT));
      const easeT = t * (2 - t);
      const spreadT = smoothstep(p.spec.spreadStart, 0.94, t);

      // Разнофазный подскок при клике по ящику
      const localClick = Math.min(1, Math.max(0, (clickTimer - p.popDelay) / (1 - p.popDelay)));
      const popY = Math.sin(localClick * Math.PI) * 0.52 * p.popBoost;

      p.group.position.set(
        p.restPos.x + p.spec.vx * spreadT,
        p.restPos.y + p.spec.vy * easeT - 0.5 * p.spec.gravity * easeT * easeT + popY,
        p.restPos.z + p.spec.vz * spreadT,
      );
      p.group.rotation.set(
        p.restRot.x + p.spinX * spreadT + Math.sin(localClick * Math.PI) * 0.38,
        p.restRot.y + p.spinY * spreadT,
        p.restRot.z + p.spinZ * spreadT,
      );
      const endShrink = t > 0.84 ? 1 - ((t - 0.84) / 0.16) * 0.42 : 1;
      p.group.scale.setScalar(p.spec.scale * (1 + spreadT * 0.1) * endShrink);
    }

    for (let i = 0; i < looseLeaves.length; i += 1) {
      const l = looseLeaves[i];
      const rawT = (scrollEffective - l.spec.delay) / 0.72;
      const t = Math.min(1, Math.max(0, rawT));
      const easeT = t * (2 - t);
      const sway = t > 0.01 ? Math.sin(t * 9 + l.spec.swayPhase) * l.spec.swayAmp * t : 0;
      const idleBreath = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.8 + l.spec.swayPhase) * 0.05;

      l.mesh.position.set(
        l.spec.pos[0] + l.spec.vx * easeT + sway,
        l.spec.pos[1] + l.spec.vy * easeT - 1.15 * easeT * easeT,
        l.spec.pos[2] + l.spec.vz * easeT,
      );
      l.mesh.rotation.set(
        l.spec.rot[0] + easeT * 4.2 + idleBreath,
        l.spec.rot[1] + easeT * 3.1,
        l.spec.rot[2] + Math.sin(t * 8 + l.spec.swayPhase) * 0.9,
      );
      const leafFade = t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1;
      l.mesh.scale.setScalar(l.spec.scale * (t > 0.02 ? 1.15 : 0.85) * leafFade);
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

function createWebGLShadowPlane(THREE: typeof ThreeNS): ThreeNS.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Основная тень под ящиком
    const main = ctx.createRadialGradient(256, 256, 30, 256, 256, 210);
    main.addColorStop(0, 'rgba(14, 8, 28, 0.42)');
    main.addColorStop(0.6, 'rgba(14, 8, 28, 0.18)');
    main.addColorStop(1, 'rgba(14, 8, 28, 0)');
    ctx.fillStyle = main;
    ctx.fillRect(0, 0, 512, 512);

    // Маленькие тени под двумя внешними сливами
    for (const [sx, sy, sr] of [
      [82, 316, 48],
      [428, 330, 44],
    ]) {
      const sub = ctx.createRadialGradient(sx, sy, 4, sx, sy, sr);
      sub.addColorStop(0, 'rgba(14, 8, 28, 0.34)');
      sub.addColorStop(1, 'rgba(14, 8, 28, 0)');
      ctx.fillStyle = sub;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
  });
  const geom = new THREE.PlaneGeometry(5.6, 4.2);
  const mesh = new THREE.Mesh(geom, mat);
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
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
    // 4 оттенка спелых слив: королевский фиолетовый, ягодный, глубокий индиго, тёплая винная слива
    const palettes = [
      ['#8b35c2', '#5b178a', '#2e084b'],
      ['#9f2fb8', '#681887', '#35094c'],
      ['#6628a8', '#421275', '#210742'],
      ['#b0349a', '#731668', '#380938'],
    ];
    const [top, mid, bot] = palettes[seed % palettes.length];
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, top);
    grad.addColorStop(0.55, mid);
    grad.addColorStop(1, bot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 40; i += 1) {
      const x = (i * 73 + seed * 41) % 256;
      const y = (i * 59 + seed * 29) % 256;
      const r = 14 + (i % 22);
      const bloom = ctx.createRadialGradient(x, y, 1, x, y, r);
      bloom.addColorStop(0, 'rgba(233, 213, 255, 0.17)');
      bloom.addColorStop(1, 'rgba(233, 213, 255, 0)');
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
  const geom = new THREE.SphereGeometry(0.38, 36, 28);
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const ny = y / 0.38;
    const widthProfile =
      1 + 0.06 * Math.sin((ny + 0.25) * Math.PI * 0.65) - (ny < 0 ? 0.08 * ny * ny : 0);
    x *= widthProfile;
    z *= widthProfile;
    y *= 1.14;
    const angle = Math.atan2(x, z);
    const cleftStrength = Math.exp(-(angle * angle) / 0.16) * Math.max(0, 1 - ny * ny * 0.88);
    if (Math.hypot(x, z) > 0.001) {
      const shrink = 1 - 0.16 * cleftStrength;
      x *= shrink;
      z *= shrink;
    }
    if (ny > 0.78) {
      const topFactor = (ny - 0.78) / 0.22;
      y -= 0.06 * topFactor * topFactor;
    }
    pos.setXYZ(i, x, y, z);
  }
  geom.computeVertexNormals();
  return geom;
}

function createWebGLLeafGeometry(THREE: typeof ThreeNS): ThreeNS.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.1, 0.08, 0.14, 0.23, 0.02, 0.36);
  shape.bezierCurveTo(-0.12, 0.24, -0.1, 0.08, 0, 0);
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
    new THREE.Vector3(0, 0.37, 0),
    new THREE.Vector3(0.02, 0.51, 0.01),
    new THREE.Vector3(0.07, 0.62, 0.03),
  ]);
  return new THREE.TubeGeometry(curve, 10, 0.023, 8, false);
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

  const W = 2.94;
  const H = 1.44;
  const D = 2.16;
  const thick = 0.08;

  for (let i = 0; i < 4; i += 1) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(W - 0.1, 0.08, 0.44), plankMat);
    slat.position.set(0, -H / 2 + 0.04, -D / 2 + 0.3 + i * ((D - 0.6) / 3));
    crate.add(slat);
  }

  const postGeom = new THREE.BoxGeometry(0.14, H - 0.04, 0.14);
  for (const [cx, cz] of [
    [-W / 2 + 0.11, -D / 2 + 0.11],
    [W / 2 - 0.11, -D / 2 + 0.11],
    [-W / 2 + 0.11, D / 2 - 0.11],
    [W / 2 - 0.11, D / 2 - 0.11],
  ]) {
    const post = new THREE.Mesh(postGeom, postMat);
    post.position.set(cx, 0, cz);
    crate.add(post);
  }

  const frontGeom = new THREE.BoxGeometry(W, 0.34, thick);
  const sideGeom = new THREE.BoxGeometry(thick, 0.34, D - 0.06);
  for (const y of [-0.44, 0.01, 0.46]) {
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
  let clickTimer = 0;

  const updateScroll = () => {
    const maxScroll = Math.max(460, Math.min(760, window.innerHeight * 0.85));
    targetScroll = Math.min(1, Math.max(0, window.scrollY / maxScroll));
  };
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();
  currentScroll = targetScroll;

  anchor.addEventListener('click', () => {
    clickTimer = 1;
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

    ctx.save();
    ctx.translate(radius * 0.08, radius * 0.16);
    ctx.scale(0.92, 1.06);
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(24, 10, 44, 0.2)';
    ctx.fill();
    ctx.restore();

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
      bodyGrad.addColorStop(0, '#f0abfc');
      bodyGrad.addColorStop(0.28, '#a21caf');
      bodyGrad.addColorStop(0.72, '#6b21a8');
      bodyGrad.addColorStop(1, '#2e1065');
    } else if (shadeVariant === 2) {
      bodyGrad.addColorStop(0, '#c4b5fd');
      bodyGrad.addColorStop(0.32, '#6d28d9');
      bodyGrad.addColorStop(0.75, '#43147a');
      bodyGrad.addColorStop(1, '#1e0536');
    } else {
      bodyGrad.addColorStop(0, '#f5d0fe');
      bodyGrad.addColorStop(0.3, '#be185d');
      bodyGrad.addColorStop(0.74, '#701a75');
      bodyGrad.addColorStop(1, '#2e0836');
    }

    ctx.beginPath();
    const steps = 36;
    for (let i = 0; i <= steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);
      const taper = sinA > 0 ? 1 - 0.1 * sinA * sinA : 1 + 0.04 * sinA * sinA;
      const topIndent = sinA < -0.7 ? 1 - (-sinA - 0.7) * 0.25 : 1;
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

    ctx.save();
    ctx.translate(-radius * 0.34, -radius * 0.34);
    ctx.rotate(-0.35);
    ctx.scale(0.45, 1);
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.34, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.92);
    ctx.lineTo(radius * 0.06, -radius * 1.2);
    ctx.lineTo(radius * 0.2, -radius * 1.4);
    ctx.strokeStyle = '#6b3e1e';
    ctx.lineWidth = Math.max(2.2, radius * 0.1);
    ctx.lineCap = 'round';
    ctx.stroke();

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

    currentScroll += (targetScroll - currentScroll) * Math.min(1, dt * 8.0);
    clickTimer = Math.max(0, clickTimer - dt * 2.2);

    const rect = anchor.getBoundingClientRect();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    if (rect.bottom < -window.innerHeight * 0.9 && currentScroll > 0.98) return;

    const fadeOut = currentScroll > 0.88 ? Math.max(0, 1 - (currentScroll - 0.88) / 0.12) : 1;
    ctx.globalAlpha = fadeOut;

    const scrollP = prefersReducedMotion ? 0 : currentScroll;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const unit = Math.min(rect.width / 4.85, rect.height / 3.85);

    const rx = 0.2;
    const ry = -0.3;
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

    // Контактная тень под ящиком и боковыми сливами
    const shadowCenter = project([0, -0.78, 0.05]);
    ctx.save();
    ctx.translate(shadowCenter.x, shadowCenter.y);
    ctx.scale(2.15, 0.58);
    const shGrad = ctx.createRadialGradient(0, 0, unit * 0.15, 0, 0, unit);
    shGrad.addColorStop(0, 'rgba(30, 16, 52, 0.3)');
    shGrad.addColorStop(1, 'rgba(30, 16, 52, 0)');
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.arc(0, 0, unit, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const W = 1.47;
    const D = 1.08;
    const slatsY: Array<[number, number]> = [
      [-0.61, -0.27],
      [-0.16, 0.18],
      [0.29, 0.63],
    ];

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
      drawQuad(
        [[-W, y0, -D], [-W, y0, D], [-W, y1, D], [-W, y1, -D]],
        '#c28549',
        'rgba(78,44,15,0.3)',
      );
    }

    const items = PLUM_SPECS.map((s, idx) => {
      const rawT = (scrollP - s.delay) / 0.66;
      const t = Math.min(1, Math.max(0, rawT));
      const easeT = t * (2 - t);
      const spreadT = smoothstep(s.spreadStart, 0.94, t);
      const popDelay = (idx % 6) * 0.045;
      const localClick = Math.min(1, Math.max(0, (clickTimer - popDelay) / (1 - popDelay)));
      const popY = Math.sin(localClick * Math.PI) * 0.52 * (0.65 + (idx % 5) * 0.2);

      const wx = s.pos[0] + s.vx * spreadT;
      const wy = s.pos[1] + s.vy * easeT - 0.5 * s.gravity * easeT * easeT + popY;
      const wz = s.pos[2] + s.vz * spreadT;
      const proj = project([wx, wy, wz]);
      const endShrink = t > 0.84 ? 1 - ((t - 0.84) / 0.16) * 0.42 : 1;
      const radius = 0.38 * s.scale * unit * proj.persp * (1 + spreadT * 0.1) * endShrink;
      const tilt = s.rot[2] + (idx % 2 === 0 ? 1 : -1) * spreadT * 2.4;

      return {
        proj,
        radius,
        tilt,
        leaf: s.leaf,
        variant: s.shade,
        inFront: Boolean(s.outside) || wy > 1.04,
      };
    });

    const insidePlums = items.filter((it) => !it.inFront).sort((a, b) => a.proj.z - b.proj.z);
    const flyingPlums = items.filter((it) => it.inFront).sort((a, b) => a.proj.z - b.proj.z);

    for (const it of insidePlums) {
      drawPlum2D(it.proj.x, it.proj.y, it.radius, it.tilt, it.leaf, it.variant);
    }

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

    for (const xPos of [-W, W - 0.16]) {
      drawQuad(
        [[xPos, -0.7, D + 0.02], [xPos + 0.16, -0.7, D + 0.02], [xPos + 0.16, 0.66, D + 0.02], [xPos, 0.66, D + 0.02]],
        '#c4864b',
        'rgba(82,46,16,0.42)',
      );
    }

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
