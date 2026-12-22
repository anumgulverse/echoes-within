import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  r: number;
  alpha: number;
  twinkleSpeed: number;
  phase: number;
  tint: 'ivory' | 'gold' | 'blue';
  sparkle: boolean;
}

interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  speed: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  length: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

export function AmbientBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;
    let lastRippleTime = 0;
    let lastShootingStarTime = 0;

    const stars: Star[] = [];
    const fireflies: Firefly[] = [];
    const ripples: Ripple[] = [];
    const shootingStars: ShootingStar[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      stars.length = 0;
      const starCount = Math.min(200, Math.max(95, Math.floor((width * height) / 8600)));
      for (let i = 0; i < starCount; i++) {
        const rand = Math.random();
        const isBright = rand > 0.87;
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: isBright ? Math.random() * 1.45 + 1.15 : Math.random() * 1.05 + 0.35,
          alpha: isBright ? Math.random() * 0.35 + 0.58 : Math.random() * 0.45 + 0.22,
          twinkleSpeed: Math.random() * 0.002 + 0.0005,
          phase: Math.random() * Math.PI * 2,
          tint: rand > 0.64 ? 'gold' : rand > 0.3 ? 'ivory' : 'blue',
          sparkle: isBright && Math.random() > 0.38,
        });
      }

      fireflies.length = 0;
      for (let i = 0; i < 24; i++) {
        fireflies.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.28,
          vy: -0.14 - Math.random() * 0.22,
          r: 1.4 + Math.random() * 1.8,
          phase: Math.random() * Math.PI * 2,
          speed: 0.0012 + Math.random() * 0.0016,
        });
      }
    };

    const drawFrame = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      // Soft expanding water ripples
      if (!prefersReducedMotion && time - lastRippleTime > 3600 && ripples.length < 4) {
        lastRippleTime = time;
        ripples.push({
          x: width * (0.14 + Math.random() * 0.72),
          y: height * (0.18 + Math.random() * 0.64),
          radius: 10,
          maxRadius: Math.min(width, height) * (0.26 + Math.random() * 0.14),
          alpha: 0.11,
        });
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.radius += 0.34;
        const fade = Math.max(0, 1 - rp.radius / rp.maxRadius) * rp.alpha;
        if (fade <= 0.002) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(201, 164, 92, ${fade})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Faint constellation threads linking nearby bright stars
      const brightStars = stars.filter((s) => s.r > 1.2);
      ctx.lineWidth = 0.6;
      for (let i = 0; i < brightStars.length; i++) {
        for (let j = i + 1; j < brightStars.length; j++) {
          const dx = brightStars[i].x - brightStars[j].x;
          const dy = brightStars[i].y - brightStars[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < 155) {
            const lineAlpha = (1 - dist / 155) * 0.12;
            ctx.beginPath();
            ctx.moveTo(brightStars[i].x, brightStars[i].y);
            ctx.lineTo(brightStars[j].x, brightStars[j].y);
            ctx.strokeStyle = `rgba(223, 190, 124, ${lineAlpha})`;
            ctx.stroke();
          }
        }
      }

      // Dreamy twinkling starfield
      for (const s of stars) {
        const twinkle = prefersReducedMotion
          ? 0.85
          : 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(time * s.twinkleSpeed + s.phase));
        const a = Math.min(1, s.alpha * twinkle);

        const color =
          s.tint === 'gold'
            ? `rgba(235, 206, 146, ${a})`
            : s.tint === 'blue'
            ? `rgba(206, 220, 248, ${a})`
            : `rgba(245, 240, 230, ${a})`;

        if (s.r > 1.2) {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * 3.2, 0, Math.PI * 2);
          ctx.fillStyle =
            s.tint === 'gold'
              ? `rgba(223, 190, 124, ${a * 0.18})`
              : `rgba(230, 232, 248, ${a * 0.13})`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        if (s.sparkle && twinkle > 0.58) {
          const arm = s.r * (2.6 + twinkle * 2.4);
          ctx.strokeStyle = `rgba(245, 235, 208, ${a * 0.65})`;
          ctx.lineWidth = 0.75;
          ctx.beginPath();
          ctx.moveTo(s.x - arm, s.y);
          ctx.lineTo(s.x + arm, s.y);
          ctx.moveTo(s.x, s.y - arm);
          ctx.lineTo(s.x, s.y + arm);
          ctx.stroke();
        }
      }

      // Drifting golden firefly motes rising softly
      if (!prefersReducedMotion) {
        for (const f of fireflies) {
          f.x += f.vx + Math.sin(time * 0.0007 + f.phase) * 0.18;
          f.y += f.vy;
          if (f.y < -20) {
            f.y = height + 20;
            f.x = Math.random() * width;
          }
          if (f.x < -20) f.x = width + 20;
          if (f.x > width + 20) f.x = -20;

          const glow = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(time * f.speed + f.phase));
          const rad = f.r * 5.2;
          const grad = ctx.createRadialGradient(f.x, f.y, 0.5, f.x, f.y, rad);
          grad.addColorStop(0, `rgba(255, 232, 168, ${glow * 0.52})`);
          grad.addColorStop(1, 'rgba(201, 164, 92, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Lively shooting stars across the night sky
      if (
        !prefersReducedMotion &&
        time - lastShootingStarTime > 1500 &&
        shootingStars.length < 4
      ) {
        lastShootingStarTime = time + Math.random() * 800;
        const count = Math.random() > 0.7 ? 2 : 1;
        for (let c = 0; c < count; c++) {
          const fromRight = Math.random() > 0.8;
          shootingStars.push({
            x: fromRight
              ? width * (0.65 + Math.random() * 0.3)
              : width * (0.04 + Math.random() * 0.72),
            y: height * (0.02 + Math.random() * 0.42),
            vx: (fromRight ? -1 : 1) * (5.2 + Math.random() * 3.8),
            vy: 1.6 + Math.random() * 2.1,
            life: 0,
            maxLife: 48 + Math.floor(Math.random() * 28),
            length: 115 + Math.random() * 95,
          });
        }
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const st = shootingStars[i];
        st.x += st.vx;
        st.y += st.vy;
        st.life += 1;
        const p = st.life / st.maxLife;
        const opacity = p < 0.2 ? p * 5 : Math.max(0, 1 - (p - 0.2) / 0.8);

        const norm = Math.hypot(st.vx, st.vy);
        const tx = st.x - (st.vx / norm) * st.length;
        const ty = st.y - (st.vy / norm) * st.length;

        const grad = ctx.createLinearGradient(tx, ty, st.x, st.y);
        grad.addColorStop(0, 'rgba(245, 240, 230, 0)');
        grad.addColorStop(0.65, `rgba(223, 190, 124, ${opacity * 0.45})`);
        grad.addColorStop(1, `rgba(255, 242, 206, ${opacity * 0.92})`);

        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(st.x, st.y);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(st.x, st.y, 1.9, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 248, 224, ${opacity * 0.95})`;
        ctx.fill();

        if (st.life >= st.maxLife) {
          shootingStars.splice(i, 1);
        }
      }

      if (!prefersReducedMotion) {
        animId = window.requestAnimationFrame(drawFrame);
      }
    };

    resize();
    drawFrame(0);
    window.addEventListener('resize', resize);

    return () => {
      window.removeEventListener('resize', resize);
      if (animId) window.cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div
        className="animate-aurora-a absolute -left-24 -top-24 h-[560px] w-[560px] rounded-full blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(201, 164, 92, 0.2) 0%, rgba(56, 78, 128, 0.16) 50%, transparent 78%)',
        }}
      />
      <div
        className="animate-aurora-b absolute -bottom-28 -right-24 h-[600px] w-[600px] rounded-full blur-[130px]"
        style={{
          background:
            'radial-gradient(circle, rgba(94, 110, 165, 0.26) 0%, rgba(164, 128, 86, 0.12) 52%, transparent 80%)',
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
