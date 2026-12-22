import { CloudRain, Wind, Music, Sparkles, VolumeX } from 'lucide-react';
import { AmbientSoundType } from '../types';

interface AmbientSoundBarProps {
  soundType: AmbientSoundType;
  ambienceVolume: number;
  onChangeSound: (type: AmbientSoundType) => void;
  onChangeVolume: (vol: number) => void;
  compact?: boolean;
}

const SOUND_OPTIONS: { id: AmbientSoundType; label: string; icon: typeof CloudRain }[] = [
  { id: 'off', label: 'Quiet', icon: VolumeX },
  { id: 'rain', label: 'Rain', icon: CloudRain },
  { id: 'breeze', label: 'Breeze', icon: Wind },
  { id: 'drone', label: 'Soft Drone', icon: Music },
  { id: 'chimes', label: 'Chimes', icon: Sparkles },
];

export function AmbientSoundBar({
  soundType,
  ambienceVolume,
  onChangeSound,
  onChangeVolume,
  compact = false,
}: AmbientSoundBarProps) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-4 border-t border-[#F5F0E6]/10 ${
        compact ? 'pt-3' : 'pt-4'
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 font-sans text-xs text-[#9D9688]">Ambience</span>
        {SOUND_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const active = soundType === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChangeSound(opt.id)}
              className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 font-sans text-xs transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'border-[#C9A45C]/70 bg-[#C9A45C]/18 text-[#DFBE7C]'
                  : 'border-[#F5F0E6]/12 bg-transparent text-[#C8C0B0] hover:border-[#F5F0E6]/30 hover:text-[#F5F0E6]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>

      {soundType !== 'off' && (
        <div className="flex items-center gap-2.5">
          <span className="font-sans text-[11px] text-[#9D9688]">Mix</span>
          <input
            type="range"
            min={0.05}
            max={1}
            step={0.05}
            value={ambienceVolume}
            onChange={(e) => onChangeVolume(Number(e.target.value))}
            aria-label="Background ambience volume"
            className="echo-slider w-20"
          />
          <span className="w-8 text-right font-sans text-[11px] tabular-nums text-[#9D9688]">
            {Math.round(ambienceVolume * 100)}%
          </span>
        </div>
      )}
    </div>
  );
}
