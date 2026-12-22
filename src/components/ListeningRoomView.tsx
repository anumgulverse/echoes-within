import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Download,
  PenLine,
  Trash2,
  AudioLines,
  Radio,
  ArrowRight,
  AlertCircle,
  Loader2,
  Sparkles,
} from 'lucide-react';
import {
  AmbientSoundType,
  AudioMode,
  CustomSpeakerNames,
  EchoResponse,
  InterpretationTone,
  LanguageCode,
  SpeakerId,
} from '../types';
import { LANGUAGE_LIST, LANGUAGES_BY_CODE, UI_STRINGS } from '../data/languages';
import { getWriterById } from '../data/archive';
import { ambientSound } from '../utils/ambientSound';
import { AmbientSoundBar } from './AmbientSoundBar';
import { SoundWaveCanvas } from './SoundWaveCanvas';

const NADIA_IMG = '/src/assets/images/speaker_nadia_emblem_1797756852859.jpg';
const TARIQ_IMG = '/src/assets/images/speaker_tariq_emblem_1797756852577.jpg';

interface ListeningRoomViewProps {
  uiLanguage: LanguageCode;
  echo: EchoResponse;
  speakerNames: CustomSpeakerNames;
  ambientType: AmbientSoundType;
  ambienceVolume: number;
  onChangeAmbientType: (t: AmbientSoundType) => void;
  onChangeAmbienceVolume: (v: number) => void;
  onOpenVisualPoem: () => void;
  onSwitchResponseLanguage: (code: LanguageCode) => void;
  onSwitchTone: (tone: InterpretationTone) => void;
  onContinueDialogue: (followUpText: string) => void;
  onInspectWriter: (writerId: string) => void;
  onEditWriting: () => void;
  onEraseSession: () => void;
  errorMessage?: string | null;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function ListeningRoomView({
  uiLanguage,
  echo,
  speakerNames,
  ambientType,
  ambienceVolume,
  onChangeAmbientType,
  onChangeAmbienceVolume,
  onOpenVisualPoem,
  onSwitchResponseLanguage,
  onSwitchTone,
  onContinueDialogue,
  onInspectWriter,
  onEditWriting,
  onEraseSession,
  errorMessage,
}: ListeningRoomViewProps) {
  const uiStrings = UI_STRINGS[uiLanguage];
  const uiMeta = LANGUAGES_BY_CODE[uiLanguage];
  const respMeta = LANGUAGES_BY_CODE[echo.responseLanguage];

  const reflectiveDisplayName =
    echo.speakerNames?.reflective?.trim() ||
    speakerNames.reflective.trim() ||
    respMeta.speakerNames.nadia;
  const companionDisplayName =
    echo.speakerNames?.companion?.trim() ||
    speakerNames.companion.trim() ||
    respMeta.speakerNames.tariq;

  // Group dialogue turns into fast 2-turn audio chapters so playback starts in ~2-3s
  const chapters = useMemo(() => {
    const out: { startTurn: number; turns: typeof echo.dialogue }[] = [];
    for (let i = 0; i < echo.dialogue.length; i += 2) {
      out.push({ startTurn: i, turns: echo.dialogue.slice(i, i + 2) });
    }
    return out;
  }, [echo.dialogue]);

  const [audioMode, setAudioMode] = useState<AudioMode>('idle');
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [activeTurnIdx, setActiveTurnIdx] = useState(0);
  const [volume, setVolume] = useState(0.88);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const [ttsLoading, setTtsLoading] = useState(false);
  const [ttsError, setTtsError] = useState<string | null>(null);
  const [chapterUrls, setChapterUrls] = useState<Record<number, string>>({});
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);

  const [nadiaImgErr, setNadiaImgErr] = useState(false);
  const [tariqImgErr, setTariqImgErr] = useState(false);
  const [followUpText, setFollowUpText] = useState('');

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceConnectedRef = useRef<boolean>(false);
  const mountedEchoRef = useRef<string>(echo.id);
  const chapterUrlsRef = useRef<Record<number, string>>({});
  const inFlightChaptersRef = useRef<Set<number>>(new Set());
  const autoPlayNextRef = useRef<boolean>(false);

  const activeSpeaker: SpeakerId | null = isPlaying
    ? echo.dialogue[activeTurnIdx]?.speaker ?? null
    : null;

  const currentChapter = chapters[activeChapterIdx] || chapters[0];
  const currentChapterUrl = chapterUrls[activeChapterIdx] || null;

  const chapterTurnWeights = useMemo(() => {
    if (!currentChapter) return [];
    const lens = currentChapter.turns.map((t) => Math.max(20, t.text.length));
    const total = lens.reduce((a, b) => a + b, 0) || 1;
    let running = 0;
    return lens.map((len, i) => {
      const start = running / total;
      running += len;
      return { turnIndex: currentChapter.startTurn + i, start, end: running / total };
    });
  }, [currentChapter]);

  const stopAllAudio = useCallback(() => {
    if (audioElRef.current) {
      audioElRef.current.pause();
    }
    setIsPlaying(false);
  }, []);

  const ensureAudioAnalyser = useCallback(() => {
    const el = audioElRef.current;
    if (!el || sourceConnectedRef.current) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const node = ctx.createAnalyser();
      node.fftSize = 256;
      node.smoothingTimeConstant = 0.82;
      const source = ctx.createMediaElementSource(el);
      source.connect(node);
      node.connect(ctx.destination);
      audioCtxRef.current = ctx;
      sourceConnectedRef.current = true;
      setAnalyser(node);
    } catch {
      // Keep audio working without analyser
    }
  }, []);

  // Synthesize a single 2-turn chapter fast and cache its blob URL
  const fetchChapterAudio = useCallback(
    async (chIdx: number, targetEchoId: string): Promise<string | null> => {
      if (chapterUrlsRef.current[chIdx]) return chapterUrlsRef.current[chIdx];
      if (inFlightChaptersRef.current.has(chIdx)) return null;
      const chapter = chapters[chIdx];
      if (!chapter) return null;

      inFlightChaptersRef.current.add(chIdx);
      try {
        const res = await fetch('/api/speak', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            dialogue: chapter.turns,
            language: echo.responseLanguage,
          }),
        });
        const data = await res.json();
        if (mountedEchoRef.current !== targetEchoId) return null;
        if (!res.ok || !data.audioBase64) {
          if (chIdx === 0) {
            setTtsError(data.error || 'Studio Voice is unavailable right now. Please retry.');
          }
          return null;
        }

        const byteChars = atob(data.audioBase64);
        const byteArray = new Uint8Array(byteChars.length);
        for (let i = 0; i < byteChars.length; i++) byteArray[i] = byteChars.charCodeAt(i);
        const blob = new Blob([byteArray], { type: data.mimeType || 'audio/wav' });
        const url = URL.createObjectURL(blob);

        chapterUrlsRef.current = { ...chapterUrlsRef.current, [chIdx]: url };
        setChapterUrls((prev) => ({ ...prev, [chIdx]: url }));
        return url;
      } catch {
        if (chIdx === 0 && mountedEchoRef.current === targetEchoId) {
          setTtsError('Could not reach Studio Voice right now. Please retry.');
        }
        return null;
      } finally {
        inFlightChaptersRef.current.delete(chIdx);
      }
    },
    [chapters, echo.responseLanguage]
  );

  // Reset and start streaming chapters progressively whenever a new echo arrives
  useEffect(() => {
    const targetId = echo.id;
    mountedEchoRef.current = targetId;
    stopAllAudio();

    Object.values(chapterUrlsRef.current).forEach((u) => URL.revokeObjectURL(u));
    chapterUrlsRef.current = {};
    inFlightChaptersRef.current.clear();
    setChapterUrls({});
    setActiveChapterIdx(0);
    setActiveTurnIdx(0);
    setCurrentTime(0);
    setDuration(0);
    setTtsError(null);
    setAudioMode('idle');
    setTtsLoading(true);
    autoPlayNextRef.current = true;

    let cancelled = false;
    (async () => {
      const firstUrl = await fetchChapterAudio(0, targetId);
      if (cancelled || mountedEchoRef.current !== targetId) return;
      setTtsLoading(false);
      if (firstUrl) {
        setAudioMode('gemini-studio');
        if (ambientType !== 'off') ambientSound.setSound(ambientType, ambienceVolume);
      }
      // Pre-fetch remaining chapters smoothly in the background so transitions are seamless
      for (let i = 1; i < chapters.length; i++) {
        if (cancelled || mountedEchoRef.current !== targetId) break;
        await fetchChapterAudio(i, targetId);
      }
    })();

    return () => {
      cancelled = true;
      if (audioElRef.current) audioElRef.current.pause();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [echo.id]);

  // Auto-play newly loaded active chapter when advancing or on first load
  useEffect(() => {
    const el = audioElRef.current;
    if (!el || !currentChapterUrl) return;
    el.volume = isMuted ? 0 : volume;
    el.playbackRate = playbackRate;
    if (autoPlayNextRef.current) {
      autoPlayNextRef.current = false;
      ensureAudioAnalyser();
      if (audioCtxRef.current?.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  }, [currentChapterUrl, ensureAudioAnalyser, isMuted, playbackRate, volume]);

  useEffect(() => {
    if (audioElRef.current) {
      audioElRef.current.volume = isMuted ? 0 : volume;
      audioElRef.current.playbackRate = playbackRate;
    }
  }, [volume, isMuted, playbackRate]);

  const handleChapterEnded = async () => {
    const nextIdx = activeChapterIdx + 1;
    if (nextIdx >= chapters.length) {
      setIsPlaying(false);
      return;
    }
    setActiveChapterIdx(nextIdx);
    setActiveTurnIdx(chapters[nextIdx].startTurn);
    setCurrentTime(0);
    setDuration(0);
    autoPlayNextRef.current = true;

    if (!chapterUrlsRef.current[nextIdx]) {
      setTtsLoading(true);
      await fetchChapterAudio(nextIdx, echo.id);
      setTtsLoading(false);
    }
  };

  const handleTogglePlayPause = async () => {
    if (ttsLoading) return;
    if (!currentChapterUrl) {
      setTtsError(null);
      setTtsLoading(true);
      autoPlayNextRef.current = true;
      const url = await fetchChapterAudio(activeChapterIdx, echo.id);
      setTtsLoading(false);
      if (url) {
        setAudioMode('gemini-studio');
        if (ambientType !== 'off') ambientSound.setSound(ambientType, ambienceVolume);
      }
      return;
    }
    const el = audioElRef.current;
    if (!el) return;
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      ensureAudioAnalyser();
      if (audioCtxRef.current?.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
      if (ambientType !== 'off') ambientSound.setSound(ambientType, ambienceVolume);
      el.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
  };

  const handleRestart = () => {
    setActiveChapterIdx(0);
    setActiveTurnIdx(0);
    setCurrentTime(0);
    autoPlayNextRef.current = true;
    const el = audioElRef.current;
    if (activeChapterIdx === 0 && el && currentChapterUrl) {
      el.currentTime = 0;
      el.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      autoPlayNextRef.current = false;
    }
  };

  const handleTurnClick = async (turnIdx: number) => {
    const chIdx = Math.floor(turnIdx / 2);
    setActiveTurnIdx(turnIdx);
    setActiveChapterIdx(chIdx);
    setCurrentTime(0);
    autoPlayNextRef.current = true;
    if (!chapterUrlsRef.current[chIdx]) {
      setTtsLoading(true);
      await fetchChapterAudio(chIdx, echo.id);
      setTtsLoading(false);
    } else if (chIdx === activeChapterIdx && audioElRef.current) {
      audioElRef.current.currentTime = 0;
      audioElRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
      autoPlayNextRef.current = false;
    }
  };

  const handleDownloadTranscript = () => {
    const lines = [
      'ECHOES WITHIN: Digital Literature Transcript',
      'Created by Anum Gul',
      `Title: ${echo.title}`,
      echo.subtitle ? `Subtitle: ${echo.subtitle}` : '',
      `Language: ${respMeta.englishName} (${respMeta.nativeName})`,
      `Lens: ${echo.tone}`,
      '',
      ...echo.dialogue.map((t) => `${t.speakerName}: ${t.text}\n`),
      `Closing reflection: ${echo.closingPrompt}`,
    ].filter(Boolean);

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `echoes-within-${echo.responseLanguage}-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleFollowUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (followUpText.trim().length < 3) return;
    stopAllAudio();
    onContinueDialogue(followUpText.trim());
    setFollowUpText('');
  };

  const tones: InterpretationTone[] = ['reflective', 'poetic', 'philosophical'];
  const bufferedCount = Object.keys(chapterUrls).length;

  return (
    <section className="relative z-10 mx-auto max-w-5xl px-6 py-12 lg:py-16 animate-stage-enter">
      {currentChapterUrl && (
        <audio
          key={`${echo.id}-ch-${activeChapterIdx}`}
          ref={audioElRef}
          src={currentChapterUrl}
          preload="auto"
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
          onTimeUpdate={(e) => {
            const t = e.currentTarget.currentTime;
            const d = e.currentTarget.duration || 1;
            setCurrentTime(t);
            const ratio = t / d;
            const match = chapterTurnWeights.find((w) => ratio >= w.start && ratio <= w.end);
            if (match && match.turnIndex !== activeTurnIdx) {
              setActiveTurnIdx(match.turnIndex);
            }
          }}
          onEnded={handleChapterEnded}
        />
      )}

      {/* Minimal poetic header */}
      <div className={`border-b border-[#F5F0E6]/10 pb-7 ${respMeta.direction === 'rtl' ? 'text-right' : 'text-left'}`}>
        <div
          className={`flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-xs text-[#9D9688] ${
            respMeta.direction === 'rtl' ? 'justify-end' : 'justify-start'
          }`}
        >
          <span>{respMeta.englishName}</span>
          <span aria-hidden="true">·</span>
          <span className="capitalize">{echo.tone}</span>
          <span aria-hidden="true">·</span>
          <span>
            Part {activeChapterIdx + 1} / {chapters.length}
          </span>
        </div>

        <h2
          dir={respMeta.direction}
          className={`mt-3 text-[#F5F0E6] ${
            echo.responseLanguage === 'en'
              ? 'font-display text-4xl font-medium tracking-tight sm:text-5xl'
              : `${respMeta.displayFontClass} text-3xl sm:text-5xl`
          }`}
        >
          {echo.title}
        </h2>

        {echo.subtitle && (
          <p
            dir={respMeta.direction}
            className={`mt-2 max-w-2xl text-[#C8C0B0] ${
              echo.responseLanguage === 'en'
                ? 'font-display text-xl italic'
                : `${respMeta.fontClass} text-lg`
            }`}
          >
            {echo.subtitle}
          </p>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 border border-[#D9826C]/45 bg-[#2A1816]/70 px-4 py-3 text-left font-sans text-xs text-[#F4D0C7]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D9826C]" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Listening Room Animated Stage */}
      <div className="dreamy-surface animate-card-glow mt-8 border border-[#C9A45C]/30 p-6 sm:p-10">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
          {/* Nadia */}
          <div className="flex items-center gap-5">
            <div className="relative h-20 w-20 shrink-0 sm:h-24 sm:w-24">
              {activeSpeaker === 'nadia' && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-2 rounded-full border border-[#C9A45C]/70 animate-speaker-halo"
                />
              )}
              <div
                className={`h-full w-full overflow-hidden rounded-full border-2 transition-all duration-500 ${
                  activeSpeaker === 'nadia'
                    ? 'border-[#C9A45C] scale-105 shadow-[0_0_24px_rgba(201,164,92,0.45)]'
                    : 'border-[#F5F0E6]/15 opacity-75'
                }`}
              >
                {!nadiaImgErr ? (
                  <img
                    src={NADIA_IMG}
                    alt={`${reflectiveDisplayName}, Reflective Voice`}
                    referrerPolicy="no-referrer"
                    onError={() => setNadiaImgErr(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#152036] font-display text-2xl text-[#DFBE7C]">
                    {reflectiveDisplayName.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
            </div>
            <div>
              <h3
                dir={respMeta.direction}
                className={`transition-colors ${
                  echo.responseLanguage === 'en' ? 'font-display text-2xl font-medium' : `${respMeta.displayFontClass} text-2xl`
                } ${activeSpeaker === 'nadia' ? 'text-[#DFBE7C]' : 'text-[#F5F0E6]'}`}
              >
                {reflectiveDisplayName}
              </h3>
              <p className="mt-0.5 font-sans text-xs text-[#9D9688]">
                {uiStrings.listening.speakerRoles.nadia}
              </p>
            </div>
          </div>

          {/* Tariq */}
          <div className="flex items-center gap-5 sm:flex-row-reverse sm:text-right">
            <div className="relative h-20 w-20 shrink-0 sm:h-24 sm:w-24">
              {activeSpeaker === 'tariq' && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-2 rounded-full border border-[#C9A45C]/70 animate-speaker-halo"
                />
              )}
              <div
                className={`h-full w-full overflow-hidden rounded-full border-2 transition-all duration-500 ${
                  activeSpeaker === 'tariq'
                    ? 'border-[#C9A45C] scale-105 shadow-[0_0_24px_rgba(201,164,92,0.45)]'
                    : 'border-[#F5F0E6]/15 opacity-75'
                }`}
              >
                {!tariqImgErr ? (
                  <img
                    src={TARIQ_IMG}
                    alt={`${companionDisplayName}, Literary Companion`}
                    referrerPolicy="no-referrer"
                    onError={() => setTariqImgErr(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#152036] font-display text-2xl text-[#DFBE7C]">
                    {companionDisplayName.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
            </div>
            <div>
              <h3
                dir={respMeta.direction}
                className={`transition-colors ${
                  echo.responseLanguage === 'en' ? 'font-display text-2xl font-medium' : `${respMeta.displayFontClass} text-2xl`
                } ${activeSpeaker === 'tariq' ? 'text-[#DFBE7C]' : 'text-[#F5F0E6]'}`}
              >
                {companionDisplayName}
              </h3>
              <p className="mt-0.5 font-sans text-xs text-[#9D9688]">
                {uiStrings.listening.speakerRoles.tariq}
              </p>
            </div>
          </div>
        </div>

        {/* Harmonic Sound Wave */}
        <div className="mt-8 border-y border-[#F5F0E6]/10 py-3">
          <SoundWaveCanvas
            isPlaying={isPlaying}
            activeSpeaker={activeSpeaker}
            analyser={analyser}
            mode={audioMode}
          />
        </div>

        {/* Chapter Scrubber */}
        {duration > 0 && (
          <div className="mt-4 flex items-center gap-3">
            <span className="w-10 font-sans text-xs tabular-nums text-[#C8C0B0]">
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={duration}
              step={0.1}
              value={Math.min(currentTime, duration)}
              onChange={(e) => {
                if (audioElRef.current) {
                  audioElRef.current.currentTime = Number(e.target.value);
                  setCurrentTime(Number(e.target.value));
                }
              }}
              aria-label="Audio playback position"
              className="echo-slider flex-1"
            />
            <span className="w-10 text-right font-sans text-xs tabular-nums text-[#9D9688]">
              {formatTime(duration)}
            </span>
          </div>
        )}

        {/* Controls */}
        <div className="mt-6 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleTogglePlayPause}
              disabled={ttsLoading}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 bg-[#C9A45C] px-6 py-2.5 font-sans text-sm font-medium text-[#0B1220] transition-colors hover:bg-[#DFBE7C] disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {ttsLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isPlaying ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4" />
              )}
              <span>
                {ttsLoading
                  ? 'Starting Studio Voice...'
                  : isPlaying
                  ? uiStrings.listening.pauseBtn
                  : uiStrings.listening.playBtn}
              </span>
            </button>

            <button
              type="button"
              onClick={handleRestart}
              disabled={ttsLoading}
              aria-label={uiStrings.listening.restartBtn}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 border border-[#F5F0E6]/20 px-4 py-2.5 font-sans text-xs text-[#C8C0B0] transition-colors hover:border-[#C9A45C]/60 hover:text-[#F5F0E6] disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{uiStrings.listening.restartBtn}</span>
            </button>

            {ttsError && (
              <button
                type="button"
                onClick={handleTogglePlayPause}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 border border-[#C9A45C]/50 bg-[#C9A45C]/10 px-4 py-2.5 font-sans text-xs text-[#DFBE7C]"
              >
                <AudioLines className="h-3.5 w-3.5" />
                <span>Retry Voice</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() =>
                setPlaybackRate((prev) =>
                  prev === 1 ? 0.9 : prev === 0.9 ? 0.85 : prev === 0.85 ? 1.1 : 1
                )
              }
              aria-label="Toggle playback speed"
              className="cursor-pointer border border-[#F5F0E6]/15 px-2.5 py-1.5 font-sans text-xs tabular-nums text-[#C8C0B0] transition-colors hover:border-[#C9A45C]/50 hover:text-[#F5F0E6]"
            >
              {playbackRate.toFixed(2).replace(/\.00$/, '')}x
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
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
                aria-label="Audio volume"
                className="echo-slider w-20"
              />
            </div>
          </div>
        </div>

        {/* Status & Visual Poem link */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F5F0E6]/10 pt-4 font-sans text-xs text-[#9D9688]">
          <div className="flex items-center gap-2">
            <Radio className="h-3.5 w-3.5 text-[#C9A45C]" />
            <span>
              Studio Voice · {bufferedCount} / {chapters.length} parts ready
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenVisualPoem}
            className="inline-flex cursor-pointer items-center gap-1.5 font-sans text-xs text-[#DFBE7C] transition-colors hover:text-[#FFF1D0]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Open as Visual Poem</span>
          </button>
        </div>

        <div className="mt-4">
          <AmbientSoundBar
            soundType={ambientType}
            ambienceVolume={ambienceVolume}
            onChangeSound={onChangeAmbientType}
            onChangeVolume={onChangeAmbienceVolume}
            compact
          />
        </div>

        {/* Live currently spoken line banner */}
        {isPlaying && echo.dialogue[activeTurnIdx] && (
          <div
            dir={respMeta.direction}
            className={`mt-4 border border-[#C9A45C]/30 bg-[#142036]/75 px-4 py-3 ${
              respMeta.direction === 'rtl' ? 'text-right' : 'text-left'
            }`}
          >
            <p className="font-sans text-[11px] text-[#DFBE7C]">
              {echo.dialogue[activeTurnIdx].speaker === 'nadia'
                ? reflectiveDisplayName
                : companionDisplayName}
            </p>
            <p
              className={`mt-1 text-sm text-[#F5F0E6] ${
                echo.responseLanguage === 'en' ? 'font-prose leading-relaxed' : `${respMeta.fontClass} text-base`
              }`}
            >
              {echo.dialogue[activeTurnIdx].text}
            </p>
          </div>
        )}

        {ttsError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 border border-[#D9826C]/40 bg-[#2A1816]/65 px-4 py-3 font-sans text-xs text-[#F4D0C7]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D9826C]" />
            <span>{ttsError}</span>
          </div>
        )}
      </div>

      {/* Compact Synchronized Transcript */}
      <div className="mt-12">
        <div
          className={`flex flex-wrap items-center justify-between gap-4 border-b border-[#F5F0E6]/10 pb-3 ${
            respMeta.direction === 'rtl' ? 'flex-row-reverse' : ''
          }`}
        >
          <h3 className="font-display text-2xl font-medium text-[#F5F0E6]">
            {uiStrings.listening.transcriptHeading}
          </h3>
          <button
            type="button"
            onClick={handleDownloadTranscript}
            className="inline-flex cursor-pointer items-center gap-2 font-sans text-xs text-[#C8C0B0] transition-colors hover:text-[#DFBE7C]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{uiStrings.listening.downloadBtn}</span>
          </button>
        </div>

        <div className="mt-1 divide-y divide-[#F5F0E6]/10">
          {echo.dialogue.map((turn, idx) => {
            const isCurrent = idx === activeTurnIdx;
            const speakerLabel =
              turn.speaker === 'nadia' ? reflectiveDisplayName : companionDisplayName;
            return (
              <div
                key={turn.id}
                role="button"
                tabIndex={0}
                onClick={() => handleTurnClick(idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleTurnClick(idx);
                  }
                }}
                dir={respMeta.direction}
                className={`group cursor-pointer px-4 py-3.5 transition-colors duration-200 ${
                  isCurrent ? 'bg-[#141F33]/75' : 'hover:bg-[#111A2B]/45'
                } ${respMeta.direction === 'rtl' ? 'text-right' : 'text-left'}`}
              >
                <div className="flex items-baseline gap-2.5">
                  <span
                    className={`text-xs font-medium ${
                      echo.responseLanguage === 'en' ? 'font-sans tracking-wide' : `${respMeta.fontClass} text-sm`
                    } ${turn.speaker === 'nadia' ? 'text-[#DFBE7C]' : 'text-[#C8C0B0]'}`}
                  >
                    {speakerLabel}
                  </span>
                  <span className="font-sans text-[10px] tabular-nums text-[#9D9688]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>

                <p
                  className={`mt-1 max-w-3xl text-[#F5F0E6] ${
                    echo.responseLanguage === 'en'
                      ? 'font-prose text-xs sm:text-sm leading-[1.75]'
                      : `${respMeta.fontClass} text-base`
                  } ${isCurrent ? 'opacity-100' : 'opacity-80 group-hover:opacity-100'}`}
                >
                  {turn.text}
                </p>
              </div>
            );
          })}
        </div>

        {echo.closingPrompt && (
          <div
            dir={respMeta.direction}
            className={`mt-8 border-y border-[#C9A45C]/30 py-6 ${
              respMeta.direction === 'rtl' ? 'text-right' : 'text-center'
            }`}
          >
            <p
              className={`mx-auto max-w-2xl text-[#DFBE7C] ${
                echo.responseLanguage === 'en'
                  ? 'font-display text-xl italic leading-relaxed'
                  : `${respMeta.displayFontClass} text-xl`
              }`}
            >
              {echo.closingPrompt}
            </p>
          </div>
        )}
      </div>

      {/* Further Exploration */}
      <div className="mt-14 border-t border-[#F5F0E6]/10 pt-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <div>
            <p className="mb-3 font-sans text-xs text-[#9D9688]">
              {uiStrings.listening.switchLangLabel}
            </p>
            <div className="flex flex-wrap gap-2">
              {LANGUAGE_LIST.map((lang) => {
                const active = lang.code === echo.responseLanguage;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => {
                      stopAllAudio();
                      onSwitchResponseLanguage(lang.code);
                    }}
                    dir={lang.direction}
                    className={`min-h-[38px] cursor-pointer border px-4 py-1 text-sm transition-colors whitespace-nowrap shrink-0 ${
                      lang.code === 'en' ? 'font-sans' : `${lang.fontClass} leading-relaxed`
                    } ${
                      active
                        ? 'border-[#C9A45C] bg-[#C9A45C]/15 text-[#DFBE7C]'
                        : 'border-[#F5F0E6]/15 text-[#C8C0B0] hover:border-[#C9A45C]/60 hover:text-[#F5F0E6]'
                    }`}
                  >
                    {lang.nativeName}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-3 font-sans text-xs text-[#9D9688]">
              {uiStrings.listening.anotherLensLabel}
            </p>
            <div className="flex flex-wrap gap-2">
              {tones.map((t) => {
                const active = t === echo.tone;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      stopAllAudio();
                      onSwitchTone(t);
                    }}
                    className={`min-h-[38px] cursor-pointer border px-4 py-1 text-sm transition-colors whitespace-nowrap shrink-0 ${
                      uiLanguage === 'en' ? 'font-sans' : `${uiMeta.fontClass} leading-relaxed`
                    } ${
                      active
                        ? 'border-[#C9A45C] bg-[#C9A45C]/15 text-[#DFBE7C]'
                        : 'border-[#F5F0E6]/15 text-[#C8C0B0] hover:border-[#C9A45C]/60 hover:text-[#F5F0E6]'
                    }`}
                  >
                    {uiStrings.writeStage.tones[t].label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Related Writers */}
        {echo.literaryConnections.length > 0 && (
          <div className="mt-10 grid grid-cols-1 gap-px border border-[#F5F0E6]/10 bg-[#F5F0E6]/10 md:grid-cols-2">
            {echo.literaryConnections.map((conn, i) => {
              const writer = getWriterById(conn.writerId);
              return (
                <button
                  key={`${conn.writerId}-${i}`}
                  type="button"
                  onClick={() => onInspectWriter(conn.writerId)}
                  className="flex cursor-pointer flex-col justify-between bg-[#0D1524] p-5 text-left transition-colors hover:bg-[#131E32]"
                >
                  <div>
                    <h4 className="font-display text-xl font-medium text-[#F5F0E6]">
                      {writer?.name || conn.writerName}
                    </h4>
                    <p className="mt-0.5 font-prose text-xs italic text-[#DFBE7C]">
                      {conn.workTitle}
                    </p>
                    <p className="mt-2 font-prose text-xs leading-relaxed text-[#C8C0B0]">
                      {conn.connectionNote}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Continue Conversation */}
        <form onSubmit={handleFollowUpSubmit} className="dreamy-surface mt-10 border border-[#F5F0E6]/10 p-5">
          <label
            htmlFor="follow-up-reflection"
            className="block font-display text-xl italic text-[#DFBE7C]"
          >
            {uiStrings.listening.continueLabel}
          </label>
          <textarea
            id="follow-up-reflection"
            rows={2}
            value={followUpText}
            onChange={(e) => setFollowUpText(e.target.value)}
            placeholder={uiStrings.listening.continuePlaceholder}
            dir={uiMeta.direction}
            className="mt-2 w-full resize-none border-b border-[#F5F0E6]/20 bg-transparent pb-2 font-prose text-sm text-[#F5F0E6] placeholder-[#9D9688]/65 focus:border-[#C9A45C] focus:outline-none"
          />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  stopAllAudio();
                  onEditWriting();
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 font-sans text-xs text-[#C8C0B0] transition-colors hover:text-[#F5F0E6]"
              >
                <PenLine className="h-3.5 w-3.5" />
                <span>{uiStrings.listening.editWritingBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  stopAllAudio();
                  onEraseSession();
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 font-sans text-xs text-[#C8C0B0] transition-colors hover:text-[#D9826C]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{uiStrings.listening.eraseAllBtn}</span>
              </button>
            </div>

            <button
              type="submit"
              disabled={followUpText.trim().length < 3}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 bg-[#C9A45C] px-6 py-2 font-sans text-xs font-medium text-[#0B1220] transition-colors hover:bg-[#DFBE7C] disabled:opacity-45"
            >
              <span>{uiStrings.listening.continueBtn}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
