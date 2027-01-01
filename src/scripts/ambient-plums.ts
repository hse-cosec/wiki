interface AmbientPlum {
  x: number;
  y: number;
  radius: number;
  depth: number; // 0.35 (far) .. 1.0 (near)
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  bobAmp: number;
  bobSpeed: number;
  bobPhase: number;
  shade: number;
  withLeaf: boolean;
  leafFlip: number;
}

const PLUM_PALETTES_DARK: Array<[string, string, string, string]> = [
  ['#d8b4fe', '#9333ea', '#581c87', '#260a47'], // royal purple
  ['#f0abfc', '#a21caf', '#6b21a8', '#2e1065'], // berry magenta
  ['#c4b5fd', '#6d28d9', '#43147a', '#1e0536'], // deep indigo
  ['#fda4af', '#be185d', '#701a75', '#2e0836'], // wine ruby
];

const PLUM_PALETTES_LIGHT: Array<[string, string, string, string]> = [
  ['#e9d5ff', '#a855f7', '#6b21a8', '#3b0764'],
  ['#f5d0fe', '#c026d3', '#86198f', '#4a044e'],
  ['#ddd6fe', '#7c3aed', '#5b21b6', '#2e1065'],
  ['#fbcfe8', '#db2777', '#9d174d', '#500724'],
];

function createAmbientPlums(width: number, height: number): AmbientPlum[] {
  const count = width < 720 ? 8 : 13;
  const plums: AmbientPlum[] = [];

  for (let i = 0; i < count; i += 1) {
    // Distribute depths across far / mid / near layers
    const layer = i % 3;
    const depth = layer === 0 ? 0.38 + (i % 4) * 0.04 : layer === 1 ? 0.62 + (i % 3) * 0.05 : 0.86 + (i % 2) * 0.1;
    const radius = (15 + depth * 22) * (0.9 + ((i * 37) % 20) / 100);
    const speedBase = 16 + depth * 26;

    plums.push({
      x: ((i + 0.35) / count) * (width + radius * 4) - radius * 2,
      y: (((i * 0.6180339) % 1) * (height + radius * 2)) - radius,
      radius,
      depth,
      vx: speedBase * (0.85 + ((i * 19) % 30) / 100),
      vy: -speedBase * (0.14 + ((i * 23) % 22) / 100),
      angle: ((i * 1.37) % (Math.PI * 2)) - Math.PI,
      spin: (i % 2 === 0 ? 1 : -1) * (0.18 + depth * 0.32),
      bobAmp: 10 + depth * 18,
      bobSpeed: 0.45 + (i % 4) * 0.14,
      bobPhase: i * 1.7,
      shade: i % 4,
      withLeaf: i % 3 !== 0,
      leafFlip: i % 2 === 0 ? 1 : -1,
    });
  }

  // Draw far plums first so closer ones pass cleanly in front
  plums.sort((a, b) => a.depth - b.depth);
  return plums;
}

function drawAmbientPlum(
  ctx: CanvasRenderingContext2D,
  plum: AmbientPlum,
  x: number,
  y: number,
  isDark: boolean,
): void {
  const r = plum.radius;
  const palettes = isDark ? PLUM_PALETTES_DARK : PLUM_PALETTES_LIGHT;
  const [c0, c1, c2, c3] = palettes[plum.shade % palettes.length];

  // Subtle atmospheric opacity scaled by depth so cards/text stay effortlessly readable
  const baseAlpha = isDark ? 0.14 + plum.depth * 0.28 : 0.12 + plum.depth * 0.22;

  ctx.save();
  ctx.globalAlpha = baseAlpha;
  ctx.translate(x, y);
  ctx.rotate(plum.angle);

  // Soft ambient glow behind plum
  const glow = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.55);
  glow.addColorStop(0, isDark ? 'rgba(192, 132, 252, 0.22)' : 'rgba(147, 51, 234, 0.12)');
  glow.addColorStop(1, 'rgba(147, 51, 234, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.55, 0, Math.PI * 2);
  ctx.fill();

  // Plum body silhouette (matches plum-crate.ts profile)
  const bodyGrad = ctx.createRadialGradient(-r * 0.34, -r * 0.36, r * 0.1, 0, 0, r * 1.24);
  bodyGrad.addColorStop(0, c0);
  bodyGrad.addColorStop(0.3, c1);
  bodyGrad.addColorStop(0.74, c2);
  bodyGrad.addColorStop(1, c3);

  ctx.beginPath();
  const steps = 28;
  for (let i = 0; i <= steps; i += 1) {
    const a = (i / steps) * Math.PI * 2;
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);
    const taper = sinA > 0 ? 1 - 0.1 * sinA * sinA : 1 + 0.04 * sinA * sinA;
    const topIndent = sinA < -0.7 ? 1 - (-sinA - 0.7) * 0.25 : 1;
    const px = cosA * r * 0.94 * taper;
    const py = sinA * r * 1.12 * topIndent;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Characteristic plum cleft crease
  ctx.beginPath();
  for (let k = 0; k <= 10; k += 1) {
    const t = k / 10;
    const py = -r * 0.92 + t * r * 1.88;
    const px = -Math.sin(t * Math.PI) * r * 0.15 + r * 0.05;
    if (k === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.strokeStyle = 'rgba(28, 7, 56, 0.35)';
  ctx.lineWidth = Math.max(1.2, r * 0.07);
  ctx.lineCap = 'round';
  ctx.stroke();

  // Soft specular highlight
  ctx.save();
  ctx.translate(-r * 0.32, -r * 0.32);
  ctx.rotate(-0.35);
  ctx.scale(0.42, 1);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.fill();
  ctx.restore();

  // Stem
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.92);
  ctx.lineTo(r * 0.06, -r * 1.18);
  ctx.lineTo(r * 0.18, -r * 1.36);
  ctx.strokeStyle = '#6b3e1e';
  ctx.lineWidth = Math.max(1.6, r * 0.09);
  ctx.lineCap = 'round';
  ctx.stroke();

  // Optional leaf
  if (plum.withLeaf) {
    ctx.save();
    ctx.scale(plum.leafFlip, 1);
    const leafGrad = ctx.createLinearGradient(0, -r * 1.2, r * 0.85, -r * 1.45);
    leafGrad.addColorStop(0, '#4ade80');
    leafGrad.addColorStop(1, '#15803d');
    ctx.beginPath();
    ctx.moveTo(0.08 * r, -1.14 * r);
    ctx.quadraticCurveTo(0.48 * r, -1.52 * r, 0.92 * r, -1.18 * r);
    ctx.quadraticCurveTo(0.46 * r, -0.96 * r, 0.08 * r, -1.14 * r);
    ctx.closePath();
    ctx.fillStyle = leafGrad;
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

export function initAmbientPlums(): void {
  const canvas = document.getElementById('plum-ambient-bg');
  if (!(canvas instanceof HTMLCanvasElement)) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let plums = createAmbientPlums(width, height);

  const resize = () => {
    const prevW = width;
    const prevH = height;
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    if (Math.abs(width - prevW) > 220 || Math.abs(height - prevH) > 220) {
      plums = createAmbientPlums(width, height);
    }
  };
  resize();
  window.addEventListener('resize', resize);

  let rafId = 0;
  let lastTime = performance.now();
  let elapsed = 0;

  const render = (now: number) => {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    if (!prefersReducedMotion) {
      elapsed += dt;
    }

    const isDark = document.documentElement.dataset.theme === 'dark';
    const scrollY = window.scrollY;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < plums.length; i += 1) {
      const p = plums[i];
      const margin = p.radius * 2.4;

      if (!prefersReducedMotion) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.angle += p.spin * dt;

        if (p.x > width + margin) {
          p.x = -margin;
          p.y = Math.random() * (height + margin) - margin * 0.3;
        }
        if (p.y < -margin) {
          p.y = height + margin;
        } else if (p.y > height + margin) {
          p.y = -margin;
        }
      }

      const bobY = Math.sin(elapsed * p.bobSpeed + p.bobPhase) * p.bobAmp;
      const parallaxY = -((scrollY * (0.08 + p.depth * 0.14)) % (height + margin * 2));
      let drawY = p.y + bobY + parallaxY;

      // Wrap parallaxed Y cleanly inside visible band
      const span = height + margin * 2;
      while (drawY < -margin) drawY += span;
      while (drawY > height + margin) drawY -= span;

      drawAmbientPlum(ctx, p, p.x, drawY, isDark);
    }

    if (!prefersReducedMotion && !document.hidden) {
      rafId = window.requestAnimationFrame(render);
    }
  };

  const start = () => {
    window.cancelAnimationFrame(rafId);
    lastTime = performance.now();
    rafId = window.requestAnimationFrame(render);
  };

  const onVisibility = () => {
    if (document.hidden) {
      window.cancelAnimationFrame(rafId);
    } else if (!prefersReducedMotion) {
      start();
    }
  };
  document.addEventListener('visibilitychange', onVisibility);

  // Re-render once on theme change when reduced-motion is enabled
  const themeObserver = new MutationObserver(() => {
    if (prefersReducedMotion) render(performance.now());
  });
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  if (prefersReducedMotion) {
    render(performance.now());
  } else {
    start();
  }

  window.addEventListener(
    'pagehide',
    () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
      themeObserver.disconnect();
    },
    { once: true },
  );
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAmbientPlums, { once: true });
} else {
  initAmbientPlums();
}
