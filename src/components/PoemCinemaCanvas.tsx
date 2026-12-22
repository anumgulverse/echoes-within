import { useEffect, useRef } from 'react';

interface PoemCinemaCanvasProps {
  writerId: string;
  isPlaying: boolean;
}

export function PoemCinemaCanvas({ writerId, isPlaying }: PoemCinemaCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playingRef = useRef(isPlaying);

  useEffect(() => {
    playingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = 800;
    let height = 400;
    let t = 0;

    // Seeded ambient particles shared smoothly by each scene
    const particles = Array.from({ length: 48 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41) % 100) / 100,
      size: 1 + (i % 4) * 0.65,
      speed: 0.15 + ((i * 19) % 10) * 0.045,
      phase: i * 0.72,
    }));

    const raindrops = Array.from({ length: 65 }, (_, i) => ({
      x: ((i * 37) % 100) / 100,
      y: ((i * 53) % 100) / 100,
      len: 16 + (i % 5) * 9,
      speed: 0.008 + (i % 7) * 0.0022,
    }));

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth || 800;
      height = parent.clientHeight || 400;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawBackground = (c1: string, c2: string, c3: string) => {
      const g = ctx.createRadialGradient(
        width * 0.5,
        height * 0.36,
        24,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.75
      );
      g.addColorStop(0, c1);
      g.addColorStop(0.55, c2);
      g.addColorStop(1, c3);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    };

    const drawIqbal = () => {
      drawBackground('#243352', '#111B30', '#060A13');

      // Deep layered stars beyond stars
      for (const p of particles) {
        const twinkle = 0.35 + 0.65 * Math.sin(t * (1.2 + p.speed) + p.phase);
        const sx = p.x * width;
        const sy = p.y * height * 0.72;
        ctx.beginPath();
        ctx.arc(sx, sy, p.size * 0.9, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245, 226, 178, ${twinkle * 0.75})`;
        ctx.fill();
      }

      // Cosmic expanding orbit arcs
      for (let i = 1; i <= 3; i++) {
        ctx.beginPath();
        ctx.arc(width * 0.5, height * 0.92, height * (0.34 * i) + Math.sin(t * 0.5 + i) * 6, Math.PI * 1.15, Math.PI * 1.85);
        ctx.strokeStyle = `rgba(201, 164, 92, ${0.22 - i * 0.05})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Glowing candle flame silhouette at center-low horizon
      const cx = width * 0.5;
      const cy = height * 0.56;
      const flicker = Math.sin(t * 5.2) * 2.5 + Math.cos(t * 8.4) * 1.2;

      const halo = ctx.createRadialGradient(cx, cy - 10, 4, cx, cy - 10, 145 + flicker * 3);
      halo.addColorStop(0, 'rgba(255, 224, 150, 0.42)');
      halo.addColorStop(0.35, 'rgba(201, 164, 92, 0.16)');
      halo.addColorStop(1, 'rgba(201, 164, 92, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, width, height);

      // Flame teardrop
      ctx.beginPath();
      ctx.moveTo(cx, cy + 16);
      ctx.quadraticCurveTo(cx - 14, cy - 2, cx + flicker * 0.6, cy - 28 - flicker * 0.5);
      ctx.quadraticCurveTo(cx + 14, cy - 2, cx, cy + 16);
      ctx.fillStyle = 'rgba(255, 232, 174, 0.92)';
      ctx.fill();

      // Soaring distant bird arcs drifting right
      for (let b = 0; b < 3; b++) {
        const bx = ((t * (18 + b * 5) + b * 240) % (width + 160)) - 80;
        const by = height * (0.2 + b * 0.07) + Math.sin(t * 1.4 + b) * 8;
        const wing = Math.sin(t * 3.8 + b * 1.5) * 6;
        ctx.beginPath();
        ctx.moveTo(bx - 12, by + wing);
        ctx.quadraticCurveTo(bx - 4, by - 6, bx, by);
        ctx.quadraticCurveTo(bx + 4, by - 6, bx + 12, by + wing);
        ctx.strokeStyle = 'rgba(245, 235, 210, 0.55)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    };

    const drawFaiz = () => {
      drawBackground('#252038', '#111626', '#070A12');

      // Soft silver moonlight glow
      const mx = width * 0.72;
      const my = height * 0.25;
      const moonHalo = ctx.createRadialGradient(mx, my, 12, mx, my, 180);
      moonHalo.addColorStop(0, 'rgba(245, 236, 214, 0.34)');
      moonHalo.addColorStop(0.4, 'rgba(182, 198, 232, 0.12)');
      moonHalo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = moonHalo;
      ctx.fillRect(0, 0, width, height);
      ctx.beginPath();
      ctx.arc(mx, my, 24, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(245, 238, 222, 0.85)';
      ctx.fill();

      // Gentle wind breeze ribbons
      for (let r = 0; r < 4; r++) {
        ctx.beginPath();
        for (let x = 0; x <= width; x += 16) {
          const y = height * (0.34 + r * 0.12) + Math.sin(x * 0.008 + t * (0.7 + r * 0.12) + r) * 18;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(223, 190, 124, ${0.12 + (r % 2) * 0.06})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Drifting rose-gold petals
      for (let i = 0; i < 24; i++) {
        const p = particles[i];
        const px = ((p.x * width + t * (22 + p.speed * 20)) % (width + 40)) - 20;
        const py = ((p.y * height + t * 14 + Math.sin(t + p.phase) * 16) % (height + 40)) - 20;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(t * 0.6 + p.phase);
        ctx.beginPath();
        ctx.ellipse(0, 0, 5 + p.size, 2.6 + p.size * 0.4, 0, 0, Math.PI * 2);
        ctx.fillStyle = i % 3 === 0 ? 'rgba(217, 130, 108, 0.46)' : 'rgba(223, 190, 124, 0.36)';
        ctx.fill();
        ctx.restore();
      }
    };

    const drawParveen = () => {
      drawBackground('#1C2940', '#0E1728', '#070B14');

      // Warm distant amber window glow behind rain
      const glow = ctx.createRadialGradient(width * 0.3, height * 0.35, 10, width * 0.3, height * 0.35, 220);
      glow.addColorStop(0, 'rgba(223, 190, 124, 0.24)');
      glow.addColorStop(0.5, 'rgba(201, 164, 92, 0.06)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Gentle falling rain streaks
      for (const rd of raindrops) {
        const rx = ((rd.x + (t * rd.speed * 0.25)) % 1) * width;
        const ry = ((rd.y + t * rd.speed * 4.2) % 1) * height;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 4, ry + rd.len);
        ctx.strokeStyle = 'rgba(214, 228, 250, 0.24)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Soft condensation ripples at bottom pane
      for (let i = 0; i < 4; i++) {
        const prog = (t * 0.28 + i * 0.25) % 1;
        const rx = width * (0.2 + i * 0.21);
        const ry = height * 0.78;
        ctx.beginPath();
        ctx.ellipse(rx, ry, prog * 95, prog * 18, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(223, 190, 124, ${(1 - prog) * 0.26})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    };

    const drawBulleh = () => {
      drawBackground('#262238', '#121526', '#060911');
      const cx = width * 0.5;
      const cy = height * 0.44;

      // Swirling golden Sufi concentric rings
      for (let i = 0; i < 7; i++) {
        const prog = (t * 0.14 + i / 7) % 1;
        const r = prog * Math.min(width, height) * 0.62;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(223, 190, 124, ${(1 - prog) * 0.34})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }

      // Revolving golden light dots around heart center
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2 + t * 0.35;
        const rad = 52 + (i % 3) * 34 + Math.sin(t * 1.1 + i) * 10;
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad * 0.72;
        ctx.beginPath();
        ctx.arc(px, py, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(245, 224, 174, 0.68)';
        ctx.fill();
      }

      // Warm central point
      const core = ctx.createRadialGradient(cx, cy, 2, cx, cy, 90);
      core.addColorStop(0, 'rgba(245, 222, 166, 0.38)');
      core.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = core;
      ctx.fillRect(0, 0, width, height);
    };

    const drawKhushal = () => {
      drawBackground('#242A40', '#12192B', '#070B14');

      // Drifting golden dawn tint behind peaks
      const glow = ctx.createRadialGradient(width * 0.5, height * 0.52, 20, width * 0.5, height * 0.52, width * 0.55);
      glow.addColorStop(0, 'rgba(201, 164, 92, 0.2)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Sweeping mountain wind lines
      for (let r = 0; r < 5; r++) {
        ctx.beginPath();
        for (let x = 0; x <= width; x += 20) {
          const y = height * (0.2 + r * 0.08) + Math.sin(x * 0.009 + t * (0.9 + r * 0.1)) * 12;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(220, 226, 242, ${0.08 + r * 0.02})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Three layered mountain ridges gently breathing in perspective
      const ridges = [
        { base: 0.62, amp: 58, freq: 0.0055, color: 'rgba(26, 38, 62, 0.85)', drift: 0.05 },
        { base: 0.72, amp: 46, freq: 0.0075, color: 'rgba(18, 28, 46, 0.92)', drift: 0.09 },
        { base: 0.84, amp: 32, freq: 0.0095, color: 'rgba(10, 16, 28, 0.96)', drift: 0.14 },
      ];
      for (const rd of ridges) {
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width; x += 14) {
          const peak =
            Math.abs(Math.sin(x * rd.freq + t * rd.drift)) * rd.amp +
            Math.sin(x * rd.freq * 2.1) * (rd.amp * 0.35);
          ctx.lineTo(x, height * rd.base - peak);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fillStyle = rd.color;
        ctx.fill();
      }
    };

    const drawRahman = () => {
      drawBackground('#1E2A44', '#0F182B', '#060A13');

      // Calm drifting valley lanterns ascending gracefully
      for (let i = 0; i < 12; i++) {
        const p = particles[i];
        const lx = p.x * width + Math.sin(t * 0.55 + p.phase) * 20;
        const ly = height - (((t * (12 + p.speed * 18) + p.y * height) % (height + 80)) - 20);
        const rad = 14 + p.size * 5;
        const g = ctx.createRadialGradient(lx, ly, 1, lx, ly, rad * 2.2);
        g.addColorStop(0, 'rgba(255, 224, 152, 0.58)');
        g.addColorStop(0.45, 'rgba(201, 164, 92, 0.16)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(lx, ly, rad * 2.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.roundRect(lx - 4, ly - 5, 8, 10, 2);
        ctx.fillStyle = 'rgba(245, 226, 178, 0.85)';
        ctx.fill();
      }

      // Gentle valley river shimmer at bottom
      ctx.beginPath();
      for (let x = 0; x <= width; x += 16) {
        const y = height * 0.82 + Math.sin(x * 0.014 + t * 0.9) * 5;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(223, 190, 124, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    };

    const drawRumi = () => {
      drawBackground('#2B2435', '#131626', '#070912');

      // Swaying reed silhouettes (Nay)
      for (let i = 0; i < 14; i++) {
        const baseX = (i / 13) * width;
        const h = height * (0.28 + (i % 4) * 0.1);
        const sway = Math.sin(t * 0.85 + i * 0.65) * 18;
        ctx.beginPath();
        ctx.moveTo(baseX, height);
        ctx.quadraticCurveTo(baseX + sway * 0.5, height - h * 0.55, baseX + sway, height - h);
        ctx.strokeStyle = `rgba(201, 164, 92, ${0.14 + (i % 3) * 0.06})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // Spiraling golden dust motes
      const cx = width * 0.5;
      const cy = height * 0.42;
      for (const p of particles) {
        const ang = p.phase + t * (0.22 + p.speed * 0.35);
        const r = 35 + p.x * Math.min(width, height) * 0.42;
        const px = cx + Math.cos(ang) * r;
        const py = cy + Math.sin(ang) * r * 0.55;
        const a = 0.28 + 0.55 * Math.sin(t * 1.4 + p.phase);
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(235, 206, 146, ${a})`;
        ctx.fill();
      }
    };

    const drawWoolf = () => {
      drawBackground('#1A2945', '#0D172B', '#060A14');

      // Distant lighthouse silhouette on the right
      const lx = width * 0.78;
      const ly = height * 0.52;

      // Sweeping golden lighthouse beam
      const sweepAngle = Math.sin(t * 0.42) * 0.28 + Math.PI;
      const beamLen = width * 0.85;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(sweepAngle);
      const beam = ctx.createLinearGradient(0, 0, beamLen, 0);
      beam.addColorStop(0, 'rgba(245, 224, 170, 0.38)');
      beam.addColorStop(0.6, 'rgba(201, 164, 92, 0.08)');
      beam.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(beamLen, -88);
      ctx.lineTo(beamLen, 88);
      ctx.lineTo(0, 6);
      ctx.closePath();
      ctx.fillStyle = beam;
      ctx.fill();
      ctx.restore();

      // Tower & beacon
      ctx.fillStyle = 'rgba(12, 18, 30, 0.9)';
      ctx.beginPath();
      ctx.moveTo(lx - 10, height * 0.72);
      ctx.lineTo(lx - 5, ly);
      ctx.lineTo(lx + 5, ly);
      ctx.lineTo(lx + 10, height * 0.72);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.arc(lx, ly, 5 + Math.sin(t * 2) * 1.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 240, 196, 0.95)';
      ctx.fill();

      // Shimmering ocean ripples
      for (let w = 0; w < 6; w++) {
        ctx.beginPath();
        for (let x = 0; x <= width; x += 14) {
          const y = height * (0.72 + w * 0.045) + Math.sin(x * 0.014 + t * (0.8 + w * 0.14) + w) * (4 + w * 0.8);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(223, 190, 124, ${0.22 - w * 0.025})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    };

    const drawCamus = () => {
      drawBackground('#2E3046', '#141B2D', '#070C17');

      // Warm Mediterranean sun orb above quiet sea horizon
      const sx = width * 0.5;
      const sy = height * 0.42 + Math.sin(t * 0.45) * 6;
      const sunHalo = ctx.createRadialGradient(sx, sy, 14, sx, sy, 175);
      sunHalo.addColorStop(0, 'rgba(248, 212, 148, 0.48)');
      sunHalo.addColorStop(0.4, 'rgba(217, 152, 108, 0.18)');
      sunHalo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sunHalo;
      ctx.fillRect(0, 0, width, height);

      ctx.beginPath();
      ctx.arc(sx, sy, 36, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(245, 224, 176, 0.84)';
      ctx.fill();

      // Rhythmic horizon waves catching amber reflections
      for (let w = 0; w < 8; w++) {
        ctx.beginPath();
        for (let x = 0; x <= width; x += 12) {
          const y = height * (0.58 + w * 0.05) + Math.sin(x * 0.012 + t * (0.7 + w * 0.08) + w) * 5;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(235, 196, 134, ${0.28 - w * 0.025})`;
        ctx.lineWidth = 1.3;
        ctx.stroke();
      }
    };

    const drawKafka = () => {
      drawBackground('#1D2233', '#0D1220', '#060810');

      const dx = width * 0.5;
      const dy = height * 0.36;
      const openWidth = 46 + Math.sin(t * 0.5) * 14;

      // Soft warm shaft of light pouring from a tall threshold doorway
      const shaft = ctx.createLinearGradient(dx, dy - 70, dx, height);
      shaft.addColorStop(0, 'rgba(235, 206, 146, 0.32)');
      shaft.addColorStop(0.55, 'rgba(201, 164, 92, 0.14)');
      shaft.addColorStop(1, 'rgba(201, 164, 92, 0)');
      ctx.beginPath();
      ctx.moveTo(dx - openWidth * 0.5, dy - 70);
      ctx.lineTo(dx + openWidth * 0.5, dy - 70);
      ctx.lineTo(dx + openWidth * 2.5, height);
      ctx.lineTo(dx - openWidth * 2.5, height);
      ctx.closePath();
      ctx.fillStyle = shaft;
      ctx.fill();

      // Doorframe outline
      ctx.strokeStyle = 'rgba(223, 190, 124, 0.52)';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(dx - 52, dy - 70, 104, 150);

      // Slowly suspended dust motes inside the shaft
      for (const p of particles.slice(0, 26)) {
        const px = dx + (p.x - 0.5) * openWidth * 2.6 + Math.sin(t * 0.6 + p.phase) * 8;
        const py = dy - 40 + ((p.y * 220 + t * 8) % 240);
        const a = 0.25 + 0.5 * Math.sin(t * 1.1 + p.phase);
        ctx.beginPath();
        ctx.arc(px, py, p.size * 0.85, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245, 232, 198, ${a})`;
        ctx.fill();
      }
    };

    const renderScene = () => {
      ctx.clearRect(0, 0, width, height);
      switch (writerId) {
        case 'allama-iqbal':
          drawIqbal();
          break;
        case 'faiz-ahmed-faiz':
          drawFaiz();
          break;
        case 'parveen-shakir':
          drawParveen();
          break;
        case 'bulleh-shah':
          drawBulleh();
          break;
        case 'khushal-khan-khattak':
          drawKhushal();
          break;
        case 'rahman-baba':
          drawRahman();
          break;
        case 'rumi':
          drawRumi();
          break;
        case 'virginia-woolf':
          drawWoolf();
          break;
        case 'albert-camus':
          drawCamus();
          break;
        case 'franz-kafka':
          drawKafka();
          break;
        default:
          drawRumi();
      }
    };

    const loop = () => {
      // Gently breathe faster when audio plays, slower when idle
      t += playingRef.current ? 0.022 : 0.009;
      renderScene();
      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    resize();
    renderScene();
    if (!prefersReduced) {
      rafId = window.requestAnimationFrame(loop);
    }
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [writerId]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="h-full w-full block"
    />
  );
}
