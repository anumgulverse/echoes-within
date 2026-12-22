import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Headphones,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Loader2,
  AlertCircle,
  X,
} from 'lucide-react';
import { AmbientSoundType, LanguageCode } from '../types';
import { ARCHIVE_FILTERS, CURATED_WRITERS } from '../data/archive';
import { LANGUAGES_BY_CODE } from '../data/languages';
import { ambientSound } from '../utils/ambientSound';
import { AmbientSoundBar } from './AmbientSoundBar';
import { PoemCinemaCanvas } from './PoemCinemaCanvas';

interface ArchiveViewProps {
  uiLanguage: LanguageCode;
  initialWriterId: string | null;
  ambientType: AmbientSoundType;
  ambienceVolume: number;
  onChangeAmbientType: (t: AmbientSoundType) => void;
  onChangeAmbienceVolume: (v: number) => void;
}

function splitCaptionLines(raw: string): string[] {
  const byNewline = raw
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  const lines: string[] = [];
  for (const part of byNewline) {
    if (part.length <= 95) {
      lines.push(part);
    } else {
      const sentences = part
        .split(/(?<=[.!?۔])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);
      for (const s of sentences) {
        if (s.length <= 105) {
          lines.push(s);
        } else {
          const words = s.split(/\s+/);
          let buf = '';
          for (const w of words) {
            if ((buf + ' ' + w).trim().length > 82 && buf) {
              lines.push(buf.trim());
              buf = w;
            } else {
              buf = (buf + ' ' + w).trim();
            }
          }
          if (buf.trim()) lines.push(buf.trim());
        }
      }
    }
  }
  return lines.length > 0 ? lines : [raw.trim()];
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

const LINES_PER_CHUNK = 6;

export function ArchiveView({
  uiLanguage,
  initialWriterId,
  ambientType,
  ambienceVolume,
  onChangeAmbientType,
  onChangeAmbienceVolume,
}: ArchiveViewProps) {
  const [filter, setFilter] = useState<string>('all');
  const [selectedWriterId, setSelectedWriterId] = useState<string | null>(initialWriterId);

  const [readingWorkTitle, setReadingWorkTitle] = useState<string | null>(null);
  const [readingLines, setReadingLines] = useState<string[]>([]);
  const [readingLang, setReadingLang] = useState<LanguageCode>(uiLanguage);
  const [loadingStage, setLoadingStage] = useState<'idle' | 'text' | 'voice'>('idle');
  const [readingError, setReadingError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeChunkIdx, setActiveChunkIdx] = useState(0);
  const [activeLineIdx, setActiveLineIdx] = useState(0);
  const [chunkUrls, setChunkUrls] = useState<Record<number, string>>({});
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.9);
  const [isMuted, setIsMuted] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const chunkUrlsRef = useRef<Record<number, string>>({});
  const requestIdRef = useRef(0);
  const autoPlayNextRef = useRef(false);

  useEffect(() => {
    if (initialWriterId) setSelectedWriterId(initialWriterId);
  }, [initialWriterId]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  const clearChunkUrls = () => {
    Object.values(chunkUrlsRef.current).forEach((u) => URL.revokeObjectURL(u));
    chunkUrlsRef.current = {};
    setChunkUrls({});
  };

  const stopAudio = () => {
    if (audioRef.current) audioRef.current.pause();
    setIsPlaying(false);
  };

  const closeCinema = () => {
    requestIdRef.current += 1;
    stopAudio();
    clearChunkUrls();
    setReadingWorkTitle(null);
    setReadingLines([]);
    setReadingError(null);
    setLoadingStage('idle');
    setActiveChunkIdx(0);
    setActiveLineIdx(0);
    setCurrentTime(0);
    setDuration(0);
  };

  useEffect(() => {
    closeCinema();
    return () => {
      if (audioRef.current) audioRef.current.pause();
      Object.values(chunkUrlsRef.current).forEach((u) => URL.revokeObjectURL(u));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedWriterId]);

  const filteredWriters =
    filter === 'all'
      ? CURATED_WRITERS
      : CURATED_WRITERS.filter((w) => w.tradition === filter);

  const selectedWriter = selectedWriterId
    ? CURATED_WRITERS.find((w) => w.id === selectedWriterId) ?? null
    : null;

  const activeLangMeta = LANGUAGES_BY_CODE[readingLang];

  // Divide lines into 6-line audio chunks for fast start & full 5+ minute recitation
  const chunks = useMemo(() => {
    const out: { startLine: number; lines: string[] }[] = [];
    for (let i = 0; i < readingLines.length; i += LINES_PER_CHUNK) {
      out.push({ startLine: i, lines: readingLines.slice(i, i + LINES_PER_CHUNK) });
    }
    return out;
  }, [readingLines]);

  const activeChunk = chunks[activeChunkIdx] || null;
  const activeChunkUrl = chunkUrls[activeChunkIdx] || null;

  const activeChunkLineWeights = useMemo(() => {
    if (!activeChunk) return [];
    const lens = activeChunk.lines.map((l) => Math.max(10, l.length));
    const total = lens.reduce((a, b) => a + b, 0) || 1;
    let acc = 0;
    return lens.map((len, idx) => {
      const start = acc / total;
      acc += len;
      return { lineIdx: activeChunk.startLine + idx, start, end: acc / total };
    });
  }, [activeChunk]);

  const fetchChunkVoice = async (
    text: string,
    langCode: LanguageCode,
    chIdx: number,
    reqId: number
  ): Promise<string | null> => {
    try {
      const res = await fetch('/api/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, language: langCode }),
      });
      const data = await res.json();
      if (reqId !== requestIdRef.current) return null;
      if (!res.ok || !data.audioBase64) {
        if (chIdx === 0) {
          setReadingError(data.error || 'Studio voice is unavailable right now.');
        }
        return null;
      }
      const bytes = atob(data.audioBase64);
      const arr = new Uint8Array(bytes.length);
      for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i);
      const blob = new Blob([arr], { type: data.mimeType || 'audio/wav' });
      const url = URL.createObjectURL(blob);
      chunkUrlsRef.current = { ...chunkUrlsRef.current, [chIdx]: url };
      setChunkUrls((prev) => ({ ...prev, [chIdx]: url }));
      return url;
    } catch {
      if (chIdx === 0 && reqId === requestIdRef.current) {
        setReadingError('Could not connect to Studio Voice. Please retry.');
      }
      return null;
    }
  };

  useEffect(() => {
    const el = audioRef.current;
    if (!el || !activeChunkUrl) return;
    el.volume = isMuted ? 0 : volume;
    if (autoPlayNextRef.current) {
      autoPlayNextRef.current = false;
      el.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
  }, [activeChunkUrl, isMuted, volume]);

  const handleOpenCinema = async (writerId: string, workTitle: string) => {
    const writer = CURATED_WRITERS.find((w) => w.id === writerId);
    if (!writer) return;

    stopAudio();
    clearChunkUrls();
    const reqId = ++requestIdRef.current;
    setReadingWorkTitle(workTitle);
    setReadingError(null);
    setReadingLines([]);
    setActiveChunkIdx(0);
    setActiveLineIdx(0);
    setCurrentTime(0);
    setDuration(0);

    const work = writer.works.find((w) => w.title === workTitle);
    const targetLang: LanguageCode = work?.excerptLang || uiLanguage;
    setReadingLang(targetLang);
    setLoadingStage('text');

    try {
      const res = await fetch('/api/writer-reading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          writerId: writer.id,
          workTitle,
          language: targetLang,
          openingExcerpt: work?.excerpt || undefined,
        }),
      });
      const data = await res.json();
      if (reqId !== requestIdRef.current) return;
      if (!res.ok || !data.script) {
        setReadingError(data.error || 'Could not open this work right now.');
        setLoadingStage('idle');
        return;
      }

      const lines = splitCaptionLines(data.script);
      setReadingLines(lines);

      const lineGroups: string[] = [];
      for (let i = 0; i < lines.length; i += LINES_PER_CHUNK) {
        lineGroups.push(lines.slice(i, i + LINES_PER_CHUNK).join('\n'));
      }

      setLoadingStage('voice');
      autoPlayNextRef.current = true;
      const firstUrl = await fetchChunkVoice(lineGroups[0], targetLang, 0, reqId);
      if (reqId !== requestIdRef.current) return;
      setLoadingStage('idle');
      if (firstUrl && ambientType !== 'off') {
        ambientSound.setSound(ambientType, ambienceVolume);
      }

      // Silently pre-fetch remaining chunks so the full 5+ min reading flows continuously
      for (let i = 1; i < lineGroups.length; i++) {
        if (reqId !== requestIdRef.current) break;
        await fetchChunkVoice(lineGroups[i], targetLang, i, reqId);
      }
    } catch {
      if (reqId !== requestIdRef.current) return;
      setReadingError('Could not reach the server to open this reading.');
      setLoadingStage('idle');
    }
  };

  const handleChunkEnded = () => {
    const nextIdx = activeChunkIdx + 1;
    if (nextIdx >= chunks.length) {
      setIsPlaying(false);
      return;
    }
    setActiveChunkIdx(nextIdx);
    setActiveLineIdx(chunks[nextIdx].startLine);
    setCurrentTime(0);
    setDuration(0);
    autoPlayNextRef.current = true;
  };

  const handleTogglePlay = () => {
    const el = audioRef.current;
    if (!el || !activeChunkUrl) return;
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      if (ambientType !== 'off') ambientSound.setSound(ambientType, ambienceVolume);
      el.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const handleRestart = () => {
    setActiveChunkIdx(0);
    setActiveLineIdx(0);
    setCurrentTime(0);
    autoPlayNextRef.current = true;
    if (activeChunkIdx === 0 && audioRef.current && activeChunkUrl) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
      autoPlayNextRef.current = false;
    }
  };

  if (selectedWriter) {
    const currentCaption = readingLines[activeLineIdx] || '';

    return (
      <section className="relative z-10 mx-auto max-w-4xl px-6 py-14 lg:py-20 animate-stage-enter">
        {activeChunkUrl && (
          <audio
            key={`${selectedWriter.id}-${readingWorkTitle}-c${activeChunkIdx}`}
            ref={audioRef}
            src={activeChunkUrl}
            preload="auto"
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
            onTimeUpdate={(e) => {
              const t = e.currentTarget.currentTime;
              const d = e.currentTarget.duration || 1;
              setCurrentTime(t);
              const ratio = t / d;
              const match = activeChunkLineWeights.find((w) => ratio >= w.start && ratio <= w.end);
              if (match && match.lineIdx !== activeLineIdx) {
                setActiveLineIdx(match.lineIdx);
              }
            }}
            onEnded={handleChunkEnded}
          />
        )}

        <button
          type="button"
          onClick={() => setSelectedWriterId(null)}
          className="inline-flex cursor-pointer items-center gap-2 font-sans text-xs text-[#C8C0B0] transition-colors hover:text-[#DFBE7C]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Literary Archive</span>
        </button>

        <div className="mt-8 border-b border-[#F5F0E6]/10 pb-8">
          <p className="font-sans text-xs text-[#9D9688]">
            <span>{selectedWriter.traditionLabel}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>{selectedWriter.years}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>{selectedWriter.origin}</span>
          </p>

          <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-baseline">
            <h2 className="font-display text-4xl font-medium text-[#F5F0E6] sm:text-5xl">
              {selectedWriter.name}
            </h2>
            {selectedWriter.nativeName !== selectedWriter.name && (
              <span
                className={`text-3xl text-[#DFBE7C] ${selectedWriter.nativeScriptClass}`}
                dir="rtl"
              >
                {selectedWriter.nativeName}
              </span>
            )}
          </div>

          <p className="mt-4 font-prose text-base leading-relaxed text-[#C8C0B0]">
            {selectedWriter.summary}
          </p>
        </div>

        {/* Cinematic 5+ Minute Poem Stage */}
        {readingWorkTitle && (
          <div className="mt-8 overflow-hidden border border-[#C9A45C]/35 bg-[#080D18] shadow-2xl animate-card-glow">
            <div className="relative h-[340px] w-full overflow-hidden sm:h-[420px]">
              <PoemCinemaCanvas writerId={selectedWriter.id} isPlaying={isPlaying} />

              <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-[#060A13]/85 via-[#060A13]/40 to-transparent px-5 py-4">
                <div className="flex items-center gap-2 text-[#DFBE7C]">
                  <Headphones className="h-3.5 w-3.5 shrink-0" />
                  <span className="font-display text-base tracking-wide sm:text-lg">
                    {readingWorkTitle}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={closeCinema}
                  aria-label="Close visual reading"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#F5F0E6]/20 bg-[#0B1220]/50 text-[#C8C0B0] transition-colors hover:border-[#C9A45C]/60 hover:text-[#F5F0E6]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Single-line fading caption overlay */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex min-h-[130px] flex-col items-center justify-end bg-gradient-to-t from-[#050810]/95 via-[#050810]/70 to-transparent px-6 pb-8 pt-10 text-center">
                {loadingStage !== 'idle' ? (
                  <div className="flex items-center gap-2.5 font-sans text-xs tracking-wide text-[#DFBE7C]">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>
                      {loadingStage === 'text'
                        ? 'Preparing full reading...'
                        : 'Starting Studio Voice...'}
                    </span>
                  </div>
                ) : currentCaption ? (
                  <p
                    key={`${activeLineIdx}-${currentCaption.slice(0, 12)}`}
                    dir={activeLangMeta.direction}
                    className={`max-w-2xl text-[#FFF8EA] drop-shadow-[0_2px_16px_rgba(0,0,0,0.85)] animate-stage-enter ${
                      readingLang === 'en'
                        ? 'font-display text-2xl italic leading-snug sm:text-3xl'
                        : `${activeLangMeta.fontClass} text-2xl sm:text-3xl`
                    }`}
                  >
                    {currentCaption}
                  </p>
                ) : null}

                {readingLines.length > 1 && loadingStage === 'idle' && (
                  <span className="mt-3 font-sans text-[10px] tracking-[0.18em] text-[#9D9688]">
                    {activeLineIdx + 1} / {readingLines.length}
                  </span>
                )}
              </div>
            </div>

            <div className="border-t border-[#F5F0E6]/10 bg-[#0B1220]/95 px-5 py-4">
              {duration > 0 && (
                <div className="mb-3 flex items-center gap-3">
                  <span className="w-9 font-sans text-[11px] tabular-nums text-[#C8C0B0]">
                    {formatTime(currentTime)}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={duration}
                    step={0.1}
                    value={Math.min(currentTime, duration)}
                    onChange={(e) => {
                      if (audioRef.current) {
                        audioRef.current.currentTime = Number(e.target.value);
                        setCurrentTime(Number(e.target.value));
                      }
                    }}
                    aria-label="Reading progress"
                    className="echo-slider flex-1"
                  />
                  <span className="w-9 text-right font-sans text-[11px] tabular-nums text-[#9D9688]">
                    {formatTime(duration)}
                  </span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={loadingStage !== 'idle' || !activeChunkUrl}
                    onClick={handleTogglePlay}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 bg-[#C9A45C] px-5 py-1.5 font-sans text-xs font-medium text-[#0B1220] transition-colors hover:bg-[#DFBE7C] disabled:opacity-55"
                  >
                    {loadingStage !== 'idle' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : isPlaying ? (
                      <Pause className="h-3.5 w-3.5" />
                    ) : (
                      <Play className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {loadingStage !== 'idle'
                        ? 'Loading...'
                        : isPlaying
                        ? 'Pause'
                        : 'Play Studio Voice'}
                    </span>
                  </button>

                  {activeChunkUrl && (
                    <button
                      type="button"
                      onClick={handleRestart}
                      aria-label="Restart reading"
                      className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 border border-[#F5F0E6]/18 px-3.5 py-1.5 font-sans text-xs text-[#C8C0B0] transition-colors hover:border-[#C9A45C]/60 hover:text-[#F5F0E6]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Restart</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsMuted((m) => !m)}
                    aria-label={isMuted ? 'Unmute' : 'Mute'}
                    className="cursor-pointer text-[#C8C0B0] transition-colors hover:text-[#DFBE7C]"
                  >
                    {isMuted || volume === 0 ? (
                      <VolumeX className="h-4 w-4" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={isMuted ? 0 : volume}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setVolume(v);
                      if (v > 0 && isMuted) setIsMuted(false);
                    }}
                    aria-label="Voice volume"
                    className="echo-slider w-20"
                  />
                </div>
              </div>

              <div className="mt-4 border-t border-[#F5F0E6]/8 pt-3">
                <AmbientSoundBar
                  soundType={ambientType}
                  ambienceVolume={ambienceVolume}
                  onChangeSound={onChangeAmbientType}
                  onChangeVolume={onChangeAmbienceVolume}
                  compact
                />
              </div>

              {readingError && (
                <div className="mt-3 flex items-start gap-2 border border-[#D9826C]/40 bg-[#2A1816]/65 px-3 py-2 font-sans text-xs text-[#F4D0C7]">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D9826C]" />
                  <span>{readingError}</span>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="mt-10">
          <h3 className="font-display text-2xl text-[#F5F0E6]">Works</h3>
          <div className="mt-4 divide-y divide-[#F5F0E6]/10 border-y border-[#F5F0E6]/10">
            {selectedWriter.works.map((work) => {
              const isCurrentWork = readingWorkTitle === work.title;
              return (
                <div
                  key={work.title}
                  className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="max-w-2xl">
                    <h4 className="font-display text-xl text-[#DFBE7C]">{work.title}</h4>
                    <p className="mt-1 font-sans text-xs tabular-nums text-[#9D9688]">
                      {work.form}
                      {work.year ? ` · ${work.year}` : ''}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenCinema(selectedWriter.id, work.title)}
                    className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-2 border px-4 py-1.5 font-sans text-xs transition-colors whitespace-nowrap ${
                      isCurrentWork
                        ? 'border-[#C9A45C] bg-[#C9A45C] text-[#0B1220] font-medium'
                        : 'border-[#C9A45C]/45 bg-[#C9A45C]/10 text-[#DFBE7C] hover:bg-[#C9A45C]/20'
                    }`}
                  >
                    <Headphones className="h-3.5 w-3.5" />
                    <span>{isCurrentWork ? 'Playing' : 'Listen'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative z-10 mx-auto max-w-6xl px-6 py-14 lg:py-20 animate-stage-enter">
      <div className="max-w-xl">
        <h2 className="font-display text-4xl font-medium tracking-tight text-[#F5F0E6] sm:text-5xl">
          Literary Archive
        </h2>
        <p className="mt-3 font-prose text-base text-[#C8C0B0]">
          Animated readings in Studio Voice.
        </p>
      </div>

      <div className="mt-9 flex flex-wrap items-center gap-2 border-b border-[#F5F0E6]/10 pb-5">
        {ARCHIVE_FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`min-h-[36px] cursor-pointer rounded-full border px-4 py-1 font-sans text-xs transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'border-[#C9A45C] bg-[#C9A45C]/18 text-[#DFBE7C]'
                  : 'border-[#F5F0E6]/15 text-[#C8C0B0] hover:border-[#F5F0E6]/35 hover:text-[#F5F0E6]'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-px border border-[#F5F0E6]/10 bg-[#F5F0E6]/10 md:grid-cols-2">
        {filteredWriters.map((writer, idx) => (
          <button
            key={writer.id}
            type="button"
            onClick={() => setSelectedWriterId(writer.id)}
            style={{ animationDelay: `${idx * 45}ms` }}
            className="animate-stage-enter group flex cursor-pointer flex-col justify-between bg-[#0D1524]/85 p-7 text-left backdrop-blur-sm transition-all duration-300 hover:bg-[#142036]"
          >
            <div>
              <p className="font-sans text-xs text-[#9D9688]">
                <span>{writer.traditionLabel}</span>
                <span className="mx-2" aria-hidden="true">·</span>
                <span className="tabular-nums">{writer.years}</span>
              </p>

              <div className="mt-3 flex items-baseline justify-between gap-4">
                <h3 className="font-display text-2xl font-medium text-[#F5F0E6] transition-colors group-hover:text-[#DFBE7C] sm:text-3xl">
                  {writer.name}
                </h3>
                {writer.nativeName !== writer.name && (
                  <span
                    className={`shrink-0 text-xl text-[#C9A45C] transition-transform duration-300 group-hover:-translate-x-1 ${writer.nativeScriptClass}`}
                    dir="rtl"
                  >
                    {writer.nativeName}
                  </span>
                )}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-[#F5F0E6]/10 pt-3.5">
              <span className="font-sans text-xs text-[#9D9688]">
                {writer.works.length} {writer.works.length === 1 ? 'work' : 'works'}
              </span>
              <ArrowRight className="h-4 w-4 text-[#C9A45C] transition-transform duration-200 group-hover:translate-x-1.5" />
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
