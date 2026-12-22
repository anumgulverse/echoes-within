import { useEffect, useRef } from 'react';
import { SpeakerId } from '../types';

interface SoundWaveCanvasProps {
  isPlaying: boolean;
  activeSpeaker: SpeakerId | null;
  analyser: AnalyserNode | null;
  mode: 'idle' | 'gemini-studio' | 'browser-prototype';
}

export function SoundWaveCanvas({ isPlaying, activeSpeaker, analyser, mode }: SoundWaveCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animId = 0;
    let phase = 0;
    const freqData = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;

    const render = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(200, Math.floor(rect.width));
      const height = Math.max(80, Math.floor(rect.height));

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Compute real audio energy if Gemini studio audio analyser is active
      let audioEnergy = 0;
      if (isPlaying && analyser && freqData && mode === 'gemini-studio') {
        analyser.getByteFrequencyData(freqData);
        let sum = 0;
        const sampleLen = Math.min(freqData.length, 48);
        for (let i = 0; i < sampleLen; i++) {
          sum += freqData[i];
        }
        audioEnergy = sum / (sampleLen * 255);
      } else if (isPlaying) {
        audioEnergy = 0.28 + 0.14 * Math.sin(phase * 1.9);
      } else {
        audioEnergy = 0.06;
      }

      if (!prefersReducedMotion) {
        phase += isPlaying ? 0.045 : 0.012;
      }

      const centerY = height / 2;

      // Subtle horizontal horizon rule
      ctx.beginPath();
      ctx.moveTo(0, centerY);
      ctx.lineTo(width, centerY);
      ctx.strokeStyle = 'rgba(245, 240, 230, 0.07)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Three layered harmonic waves tailored to the active speaker timbre
      const waveConfigs = [
        {
          freq: activeSpeaker === 'tariq' ? 0.011 : 0.015,
          speed: 1.0,
          ampScale: 1.0,
          color:
            activeSpeaker === 'nadia'
              ? 'rgba(201, 164, 92, 0.85)'
              : activeSpeaker === 'tariq'
              ? 'rgba(223, 190, 124, 0.8)'
              : 'rgba(201, 164, 92, 0.48)',
          lineWidth: 1.8,
        },
        {
          freq: 0.022,
          speed: -0.7,
          ampScale: 0.62,
          color: 'rgba(245, 240, 230, 0.26)',
          lineWidth: 1.15,
        },
        {
          freq: 0.0085,
          speed: 0.48,
          ampScale: 0.45,
          color: 'rgba(201, 164, 92, 0.22)',
          lineWidth: 1,
        },
      ];

      for (const cfg of waveConfigs) {
        ctx.beginPath();
        const maxAmp = (height * 0.34) * (0.25 + audioEnergy * 1.65) * cfg.ampScale;

        for (let x = 0; x <= width; x += 3) {
          const norm = x / width;
          const envelope = Math.sin(norm * Math.PI); // Smooth tapered ends
          const shapedEnvelope = Math.pow(envelope, 1.45);

          let mod = 0;
          if (isPlaying && analyser && freqData && mode === 'gemini-studio') {
            const binIndex = Math.min(freqData.length - 1, Math.floor(norm * 36));
            mod = (freqData[binIndex] / 255) * 0.55;
          }

          const y =
            centerY +
            Math.sin(x * cfg.freq + phase * cfg.speed) *
              (maxAmp * (0.65 + mod)) *
              shapedEnvelope +
            Math.sin(x * cfg.freq * 2.1 - phase * 0.5) * (maxAmp * 0.24) * shapedEnvelope;

          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.strokeStyle = cfg.color;
        ctx.lineWidth = cfg.lineWidth;
        ctx.stroke();
      }

      if (!prefersReducedMotion) {
        animId = window.requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      if (animId) window.cancelAnimationFrame(animId);
    };
  }, [isPlaying, activeSpeaker, analyser, mode]);

  return (
    <div className="relative h-28 w-full overflow-hidden sm:h-32">
      <canvas
        ref={canvasRef}
        aria-label={isPlaying ? 'Animated sound wave visualizing active dialogue' : 'Idle harmonic sound wave'}
        className="h-full w-full"
      />
    </div>
  );
}
