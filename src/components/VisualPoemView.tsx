import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Pause,
  AudioLines,
  Download,
  ImageDown,
  Trash2,
  Combine,
  Plus,
  Shuffle,
  Wind,
  RotateCcw,
  Loader2,
  AlertCircle,
  Sparkles,
  ImagePlus,
  X,
} from 'lucide-react';
import {
  AmbientSoundType,
  LanguageCode,
  PoemLayout,
  PoemWordNode,
} from '../types';
import { LANGUAGES_BY_CODE } from '../data/languages';
import { ambientSound } from '../utils/ambientSound';
import { AmbientSoundBar } from './AmbientSoundBar';

interface VisualPoemViewProps {
  initialWriting: string;
  uiLanguage: LanguageCode;
  responseLanguage: LanguageCode;
  ambientType: AmbientSoundType;
  ambienceVolume: number;
  onChangeAmbientType: (t: AmbientSoundType) => void;
  onChangeAmbienceVolume: (v: number) => void;
}

type PoemThemeId = 'midnight' | 'rose-dusk' | 'forest-rain' | 'parchment' | 'desert-amber' | 'seafoam';
type PoemAspectId = 'landscape' | 'square' | 'portrait';

interface PoemTheme {
  id: PoemThemeId;
  label: string;
  isLight: boolean;
  swatch: string;
  cssBackground: string;
  gradStops: [string, string, string];
  borderColor: string;
  threadStrong: string;
  threadSoft: string;
  groupColors: [string, string, string];
  groupRgb: [[number, number, number], [number, number, number], [number, number, number]];
  signatureColor: string;
  sparkleColor: string;
  spokenGlow: string;
  spokenColor: string;
}

const POEM_THEMES: PoemTheme[] = [
  {
    id: 'midnight',
    label: 'Midnight Sky',
    isLight: false,
    swatch: 'linear-gradient(135deg, #1B2A47, #070B13)',
    cssBackground: 'radial-gradient(circle at 50% 38%, #1B2A47 0%, #0E1729 55%, #070B13 100%)',
    gradStops: ['#1B2A47', '#0E1729', '#070B13'],
    borderColor: 'rgba(201, 164, 92, 0.34)',
    threadStrong: 'rgba(201, 164, 92, 0.24)',
    threadSoft: 'rgba(245, 240, 230, 0.1)',
    groupColors: ['#DFBE7C', '#F5F0E6', '#C8C0B0'],
    groupRgb: [[223, 190, 124], [245, 240, 230], [200, 192, 176]],
    signatureColor: 'rgba(200, 192, 176, 0.78)',
    sparkleColor: 'rgba(245, 230, 190, 0.45)',
    spokenGlow: 'rgba(223, 190, 124, 0.85)',
    spokenColor: '#FFF4D6',
  },
  {
    id: 'rose-dusk',
    label: 'Rose Dusk',
    isLight: false,
    swatch: 'linear-gradient(135deg, #52293F, #170E1A)',
    cssBackground: 'radial-gradient(circle at 48% 34%, #52293F 0%, #2A1628 54%, #120B16 100%)',
    gradStops: ['#52293F', '#2A1628', '#120B16'],
    borderColor: 'rgba(232, 180, 178, 0.36)',
    threadStrong: 'rgba(232, 180, 178, 0.26)',
    threadSoft: 'rgba(255, 235, 232, 0.1)',
    groupColors: ['#F2C6B8', '#FCF2EE', '#D8C0C4'],
    groupRgb: [[242, 198, 184], [252, 242, 238], [216, 192, 196]],
    signatureColor: 'rgba(232, 210, 212, 0.8)',
    sparkleColor: 'rgba(255, 214, 204, 0.42)',
    spokenGlow: 'rgba(242, 198, 184, 0.9)',
    spokenColor: '#FFF5F2',
  },
  {
    id: 'forest-rain',
    label: 'Forest Rain',
    isLight: false,
    swatch: 'linear-gradient(135deg, #1E3E38, #081211)',
    cssBackground: 'radial-gradient(circle at 50% 35%, #1E3E38 0%, #102421 55%, #07100F 100%)',
    gradStops: ['#1E3E38', '#102421', '#07100F'],
    borderColor: 'rgba(198, 212, 178, 0.32)',
    threadStrong: 'rgba(216, 196, 138, 0.22)',
    threadSoft: 'rgba(222, 236, 224, 0.1)',
    groupColors: ['#E2CF96', '#EEF5EE', '#B8CCC2'],
    groupRgb: [[226, 207, 150], [238, 245, 238], [184, 204, 194]],
    signatureColor: 'rgba(196, 214, 202, 0.78)',
    sparkleColor: 'rgba(224, 240, 218, 0.38)',
    spokenGlow: 'rgba(226, 207, 150, 0.85)',
    spokenColor: '#FFFBE8',
  },
  {
    id: 'desert-amber',
    label: 'Desert Amber',
    isLight: false,
    swatch: 'linear-gradient(135deg, #623724, #170C0B)',
    cssBackground: 'radial-gradient(circle at 52% 36%, #623724 0%, #331C16 55%, #150B0A 100%)',
    gradStops: ['#623724', '#331C16', '#150B0A'],
    borderColor: 'rgba(226, 176, 108, 0.38)',
    threadStrong: 'rgba(226, 176, 108, 0.25)',
    threadSoft: 'rgba(252, 232, 205, 0.1)',
    groupColors: ['#F0C27B', '#FBF1E1', '#D6B89D'],
    groupRgb: [[240, 194, 123], [251, 241, 225], [214, 184, 157]],
    signatureColor: 'rgba(226, 200, 174, 0.8)',
    sparkleColor: 'rgba(255, 218, 156, 0.44)',
    spokenGlow: 'rgba(240, 194, 123, 0.9)',
    spokenColor: '#FFF4DE',
  },
  {
    id: 'seafoam',
    label: 'Seafoam Mist',
    isLight: false,
    swatch: 'linear-gradient(135deg, #214554, #081319)',
    cssBackground: 'radial-gradient(circle at 48% 36%, #214554 0%, #122833 55%, #081319 100%)',
    gradStops: ['#214554', '#122833', '#081319'],
    borderColor: 'rgba(182, 218, 228, 0.32)',
    threadStrong: 'rgba(182, 218, 228, 0.24)',
    threadSoft: 'rgba(232, 245, 250, 0.1)',
    groupColors: ['#C4E4EE', '#F4FAFC', '#B2C8D1'],
    groupRgb: [[196, 228, 238], [244, 250, 252], [178, 200, 209]],
    signatureColor: 'rgba(196, 218, 226, 0.8)',
    sparkleColor: 'rgba(224, 246, 255, 0.42)',
    spokenGlow: 'rgba(196, 228, 238, 0.9)',
    spokenColor: '#FFFFFF',
  },
  {
    id: 'parchment',
    label: 'Warm Parchment',
    isLight: true,
    swatch: 'linear-gradient(135deg, #F6EFE2, #DDD0B8)',
    cssBackground: 'radial-gradient(circle at 50% 40%, #F7F1E6 0%, #EDE2CE 58%, #DCCEB4 100%)',
    gradStops: ['#F7F1E6', '#EDE2CE', '#DCCEB4'],
    borderColor: 'rgba(110, 74, 42, 0.32)',
    threadStrong: 'rgba(130, 82, 42, 0.22)',
    threadSoft: 'rgba(66, 48, 36, 0.1)',
    groupColors: ['#7D4722', '#2B1F17', '#665548'],
    groupRgb: [[125, 71, 34], [43, 31, 23], [102, 85, 72]],
    signatureColor: 'rgba(84, 64, 48, 0.78)',
    sparkleColor: 'rgba(160, 110, 56, 0.22)',
    spokenGlow: 'rgba(168, 102, 44, 0.5)',
    spokenColor: '#4A240C',
  },
];

const ASPECT_OPTIONS: { id: PoemAspectId; label: string; width: number; height: number; previewClass: string }[] = [
  { id: 'landscape', label: 'Wide', width: 1400, height: 880, previewClass: 'h-[440px] w-full sm:h-[500px]' },
  { id: 'square', label: 'Square Post', width: 1080, height: 1080, previewClass: 'mx-auto aspect-square w-full max-w-[540px]' },
  { id: 'portrait', label: 'Story / Portrait', width: 1080, height: 1350, previewClass: 'mx-auto aspect-[4/5] w-full max-w-[460px]' },
];

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'of', 'to', 'in', 'is', 'it', 'that', 'this',
  'for', 'on', 'with', 'as', 'at', 'by', 'from', 'be', 'are', 'was', 'were',
  'been', 'have', 'has', 'had', 'do', 'does', 'did', 'but', 'if', 'so', 'not',
  'my', 'your', 'our', 'their', 'we', 'i', 'me', 'you', 'they', 'he', 'she',
  'کا', 'کی', 'کے', 'کو', 'میں', 'سے', 'پر', 'نے', 'ہے', 'ہیں', 'تھا', 'تھی',
  'اور', 'بھی', 'یہ', 'وہ', 'تو', 'ہی', 'کر', 'ہو', 'دا', 'دی', 'دے', 'تے', 'نوں',
  'وچ', 'اے', 'نیں', 'سی', 'د', 'په', 'له', 'څخه', 'او', 'دی', 'ده', 'يم', 'وي',
]);

function detectDir(text: string, fallback: 'ltr' | 'rtl'): 'ltr' | 'rtl' {
  const rtl = (text.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g) || []).length;
  const lat = (text.match(/[A-Za-z]/g) || []).length;
  if (rtl === 0 && lat === 0) return fallback;
  return rtl >= lat ? 'rtl' : 'ltr';
}

function buildNodesFromText(rawText: string, fallbackDir: 'ltr' | 'rtl'): PoemWordNode[] {
  const cleaned = rawText.trim();
  if (!cleaned) return [];

  const rawTokens = cleaned
    .replace(/[.,;:!?()"“”‘’]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 0);

  const uniqueTokens: string[] = [];
  for (const tk of rawTokens) {
    if (uniqueTokens.length >= 28) break;
    if (!uniqueTokens.includes(tk) || uniqueTokens.length < 10) {
      uniqueTokens.push(tk);
    }
  }

  return uniqueTokens.map((word, idx) => {
    const lower = word.toLowerCase();
    const isResonant = !STOP_WORDS.has(lower) && word.length >= 4;
    const themeGroup = isResonant
      ? idx % 3 === 0
        ? 0
        : 1
      : 2;
    return {
      id: `node-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      text: word,
      x: 50,
      y: 50,
      size: themeGroup === 0 ? 1.38 + (idx % 2) * 0.2 : themeGroup === 1 ? 1.12 : 0.9,
      opacity: themeGroup === 0 ? 0.98 : themeGroup === 1 ? 0.86 : 0.62,
      themeGroup,
      rotation: themeGroup === 2 ? ((idx % 5) - 2) * 1.4 : ((idx % 3) - 1) * 1.1,
      driftPhase: (idx * 0.9) % (Math.PI * 2),
      direction: detectDir(word, fallbackDir),
    };
  });
}

function applyLayout(nodes: PoemWordNode[], layout: PoemLayout): PoemWordNode[] {
  const n = Math.max(1, nodes.length);
  return nodes.map((node, i) => {
    const t = n === 1 ? 0.5 : i / (n - 1);

    if (layout === 'constellation') {
      const groupCenter =
        node.themeGroup === 0
          ? { cx: 50, cy: 46 }
          : node.themeGroup === 1
          ? { cx: 34 + ((i % 2) * 32), cy: 36 + ((i % 3) * 16) }
          : { cx: 50, cy: 52 };
      const angle = i * 2.39996;
      const radiusX = node.themeGroup === 0 ? 14 + (i % 4) * 5.5 : 18 + (i % 5) * 6;
      const radiusY = node.themeGroup === 0 ? 12 + (i % 3) * 5.5 : 16 + (i % 4) * 6;
      return {
        ...node,
        x: Math.min(88, Math.max(12, groupCenter.cx + Math.cos(angle) * radiusX)),
        y: Math.min(84, Math.max(14, groupCenter.cy + Math.sin(angle) * radiusY)),
        rotation: ((i % 5) - 2) * 1.2,
      };
    }

    if (layout === 'river') {
      const x = 14 + t * 72;
      const y = 50 + Math.sin(t * Math.PI * 2.4 + (node.themeGroup * 0.9)) * 24 + ((i % 3) - 1) * 6;
      return {
        ...node,
        x: Math.min(88, Math.max(12, x)),
        y: Math.min(84, Math.max(14, y)),
        rotation: Math.cos(t * Math.PI * 2.4) * 3.5,
      };
    }

    if (layout === 'spiral') {
      const angle = i * 0.85;
      const r = 6 + (i / n) * 34;
      return {
        ...node,
        x: Math.min(88, Math.max(12, 50 + Math.cos(angle) * r * 1.05)),
        y: Math.min(84, Math.max(14, 50 + Math.sin(angle) * r * 0.85)),
        rotation: ((i % 3) - 1) * 1.6,
      };
    }

    const perRow = Math.min(5, Math.max(3, Math.ceil(Math.sqrt(n * 1.4))));
    const row = Math.floor(i / perRow);
    const col = i % perRow;
    const totalRows = Math.ceil(n / perRow);
    const rowItems = row === totalRows - 1 ? n - row * perRow : perRow;
    const isRtl = node.direction === 'rtl';
    const colFraction = rowItems === 1 ? 0.5 : col / (rowItems - 1);
    const xPos = isRtl ? 84 - colFraction * 68 : 16 + colFraction * 68;
    const yPos = totalRows === 1 ? 50 : 20 + (row / (totalRows - 1)) * 60;
    return {
      ...node,
      x: Math.min(88, Math.max(12, xPos)),
      y: Math.min(84, Math.max(14, yPos)),
      rotation: 0,
    };
  });
}

// Deterministic bokeh/star positions for exported poster consistency
const POSTER_SPARKLES = Array.from({ length: 38 }, (_, i) => ({
  x: ((i * 37.3 + 11) % 94) + 3,
  y: ((i * 53.7 + 7) % 92) + 4,
  r: 1 + (i % 4) * 0.65,
  alpha: 0.25 + ((i * 19) % 60) / 100,
}));

export function VisualPoemView({
  initialWriting,
  responseLanguage,
  ambientType,
  ambienceVolume,
  onChangeAmbientType,
  onChangeAmbienceVolume,
}: VisualPoemViewProps) {
  const defaultSample =
    responseLanguage === 'ur'
      ? 'خاموشی یاد چراغ شام دل دروازہ انتظار آواز خواب روشنی'
      : responseLanguage === 'pa'
      ? 'چیتے شام دل آواز خواب گھر راہ مٹی روشنی سُرت'
      : responseLanguage === 'ps'
      ? 'چوپتیا یاد څراغ شپه زړه خوب غږ سهار لاره هیله'
      : 'Quiet lantern memory distance stillness home window echo longing light';

  const respMeta = LANGUAGES_BY_CODE[responseLanguage];
  const [sourceDraft, setSourceDraft] = useState(initialWriting || defaultSample);
  const [layout, setLayout] = useState<PoemLayout>('constellation');
  const [driftEnabled, setDriftEnabled] = useState(true);
  const [nodes, setNodes] = useState<PoemWordNode[]>(() =>
    applyLayout(buildNodesFromText(initialWriting || defaultSample, respMeta.direction), 'constellation')
  );
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [newWordInput, setNewWordInput] = useState('');

  // Background theme, uploaded photo, and keep/post aspect format
  const [themeId, setThemeId] = useState<PoemThemeId>('midnight');
  const [aspectId, setAspectId] = useState<PoemAspectId>('landscape');
  const [customBgUrl, setCustomBgUrl] = useState<string | null>(null);
  const [photoDim, setPhotoDim] = useState<number>(42);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Audio playback state
  const [isPlaying, setIsPlaying] = useState(false);
  const [spokenIdx, setSpokenIdx] = useState<number | null>(null);
  const [ttsLoading, setTtsLoading] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [studioUrl, setStudioUrl] = useState<string | null>(null);

  const canvasBoxRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dragStateRef = useRef<{ id: string; startX: number; startY: number; origX: number; origY: number } | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const studioTextRef = useRef<string>('');

  const activeTheme = useMemo(
    () => POEM_THEMES.find((t) => t.id === themeId) || POEM_THEMES[0],
    [themeId]
  );
  const activeAspect = useMemo(
    () => ASPECT_OPTIONS.find((a) => a.id === aspectId) || ASPECT_OPTIONS[0],
    [aspectId]
  );
  const hasPhoto = Boolean(customBgUrl);
  // Over a custom photo, keep ink bright and luminous regardless of selected theme swatch
  const useLightInk = hasPhoto ? true : !activeTheme.isLight;

  useEffect(() => {
    if (initialWriting && initialWriting.trim().length > 2) {
      setSourceDraft(initialWriting);
      setNodes(applyLayout(buildNodesFromText(initialWriting, respMeta.direction), layout));
      setSelectedIds([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialWriting]);

  useEffect(() => {
    return () => {
      if (studioUrl) URL.revokeObjectURL(studioUrl);
    };
  }, [studioUrl]);

  const orderedNodes = useMemo(() => {
    return [...nodes].sort((a, b) => {
      const rowDiff = Math.round(a.y / 14) - Math.round(b.y / 14);
      if (rowDiff !== 0) return rowDiff;
      return respMeta.direction === 'rtl' ? b.x - a.x : a.x - b.x;
    });
  }, [nodes, respMeta.direction]);

  const poemPlainText = useMemo(() => orderedNodes.map((n) => n.text).join(' '), [orderedNodes]);

  const threads = useMemo(() => {
    const pairs: { x1: number; y1: number; x2: number; y2: number; strong: boolean }[] = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        if (nodes[i].themeGroup === nodes[j].themeGroup && nodes[i].themeGroup <= 1) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < 34) {
            pairs.push({
              x1: nodes[i].x,
              y1: nodes[i].y,
              x2: nodes[j].x,
              y2: nodes[j].y,
              strong: nodes[i].themeGroup === 0,
            });
          }
        }
      }
    }
    return pairs.slice(0, 22);
  }, [nodes]);

  const handleApplyLayout = (nextLayout: PoemLayout) => {
    setLayout(nextLayout);
    setNodes((prev) => applyLayout(prev, nextLayout));
  };

  const handleRebuild = () => {
    if (!sourceDraft.trim()) return;
    setNodes(applyLayout(buildNodesFromText(sourceDraft, respMeta.direction), layout));
    setSelectedIds([]);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Please choose an image file (JPG, PNG, or WebP).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('Please choose an image under 10 MB.');
      return;
    }
    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomBgUrl(reader.result);
      }
    };
    reader.onerror = () => {
      setUploadError('Could not read that image. Please try another photo.');
    };
    reader.readAsDataURL(file);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>, node: PoemWordNode) => {
    if (!canvasBoxRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      id: node.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: node.x,
      origY: node.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const ds = dragStateRef.current;
    const box = canvasBoxRef.current;
    if (!ds || !box) return;
    const rect = box.getBoundingClientRect();
    const dxPct = ((e.clientX - ds.startX) / rect.width) * 100;
    const dyPct = ((e.clientY - ds.startY) / rect.height) * 100;
    setNodes((prev) =>
      prev.map((n) =>
        n.id === ds.id
          ? {
              ...n,
              x: Math.min(92, Math.max(8, ds.origX + dxPct)),
              y: Math.min(88, Math.max(12, ds.origY + dyPct)),
            }
          : n
      )
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>, nodeId: string) => {
    const ds = dragStateRef.current;
    dragStateRef.current = null;
    if (!ds) return;
    const moved = Math.hypot(e.clientX - ds.startX, e.clientY - ds.startY);
    if (moved < 6) {
      setSelectedIds((prev) =>
        prev.includes(nodeId) ? prev.filter((id) => id !== nodeId) : [...prev.slice(-1), nodeId]
      );
    }
  };

  const handleRemoveSelected = () => {
    if (selectedIds.length === 0) return;
    setNodes((prev) => prev.filter((n) => !selectedIds.includes(n.id)));
    setSelectedIds([]);
  };

  const handleCombineSelected = () => {
    if (selectedIds.length < 2) return;
    const first = nodes.find((n) => n.id === selectedIds[0]);
    const second = nodes.find((n) => n.id === selectedIds[1]);
    if (!first || !second) return;
    const combined: PoemWordNode = {
      ...first,
      id: `combined-${Date.now()}`,
      text: `${first.text} ${second.text}`,
      x: (first.x + second.x) / 2,
      y: (first.y + second.y) / 2,
      size: Math.min(1.65, Math.max(first.size, second.size) + 0.08),
      opacity: 1,
      themeGroup: 0,
    };
    setNodes((prev) => [...prev.filter((n) => !selectedIds.includes(n.id)), combined]);
    setSelectedIds([combined.id]);
  };

  const handleToggleGlow = () => {
    if (selectedIds.length === 0) return;
    setNodes((prev) =>
      prev.map((n) =>
        selectedIds.includes(n.id)
          ? {
              ...n,
              themeGroup: (n.themeGroup + 1) % 3,
              size: n.themeGroup === 2 ? 1.4 : n.themeGroup === 0 ? 1.15 : 0.92,
              opacity: n.themeGroup === 2 ? 1 : n.themeGroup === 0 ? 0.85 : 0.62,
            }
          : n
      )
    );
  };

  const handleAddWord = (e: React.FormEvent) => {
    e.preventDefault();
    const text = newWordInput.trim();
    if (!text) return;
    const node: PoemWordNode = {
      id: `add-${Date.now()}`,
      text,
      x: 35 + Math.random() * 30,
      y: 35 + Math.random() * 30,
      size: 1.25,
      opacity: 0.96,
      themeGroup: 0,
      rotation: 0,
      driftPhase: Math.random() * Math.PI * 2,
      direction: detectDir(text, respMeta.direction),
    };
    setNodes((prev) => [...prev, node]);
    setNewWordInput('');
  };

  const stopAllSpeech = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
    setSpokenIdx(null);
  }, []);

  const handleListenStudio = async () => {
    if (!poemPlainText.trim()) return;

    if (studioUrl && studioTextRef.current === `${responseLanguage}::${poemPlainText}` && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        if (ambientType !== 'off') ambientSound.setSound(ambientType, ambienceVolume);
        audioRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      }
      return;
    }

    stopAllSpeech();
    setAudioError(null);
    setTtsLoading(true);
    try {
      const res = await fetch('/api/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: poemPlainText, language: responseLanguage }),
      });
      const data = await res.json();
      if (!res.ok || !data.audioBase64) {
        setAudioError(data.error || 'Studio voice is unavailable right now. Please try again.');
        setTtsLoading(false);
        return;
      }
      const bytes = atob(data.audioBase64);
      const arr = new Uint8Array(bytes.length);
      for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i);
      const blob = new Blob([arr], { type: data.mimeType || 'audio/wav' });
      const url = URL.createObjectURL(blob);
      studioTextRef.current = `${responseLanguage}::${poemPlainText}`;
      setStudioUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
      if (ambientType !== 'off') ambientSound.setSound(ambientType, ambienceVolume);
      window.setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.currentTime = 0;
          audioRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
        }
      }, 90);
    } catch {
      setAudioError('Could not reach the Studio Voice service. Please try again.');
    } finally {
      setTtsLoading(false);
    }
  };

  const handleSaveText = () => {
    const content = [
      'ECHOES WITHIN: Visual Poem',
      'Created by Anum Gul',
      '',
      orderedNodes.map((n) => n.text).join('\n'),
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `echoes-visual-poem-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveImage = async () => {
    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
    } catch {
      // Proceed even if font readiness promise fails
    }

    const w = activeAspect.width;
    const h = activeAspect.height;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 1. Background: uploaded photo (cover-cropped) OR selected theme gradient
    if (customBgUrl) {
      try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const el = new Image();
          el.onload = () => resolve(el);
          el.onerror = reject;
          el.src = customBgUrl;
        });
        const scale = Math.max(w / img.width, h / img.height);
        const drawW = img.width * scale;
        const drawH = img.height * scale;
        const dx = (w - drawW) / 2;
        const dy = (h - drawH) / 2;
        ctx.drawImage(img, dx, dy, drawW, drawH);

        // Soft shade overlay for crisp text legibility
        const dimAlpha = Math.max(0.05, Math.min(0.85, photoDim / 100));
        ctx.fillStyle = `rgba(9, 13, 22, ${dimAlpha})`;
        ctx.fillRect(0, 0, w, h);

        // Subtle atmospheric vignette
        const vig = ctx.createRadialGradient(w * 0.5, h * 0.45, Math.min(w, h) * 0.18, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
        vig.addColorStop(0, 'rgba(9, 13, 22, 0)');
        vig.addColorStop(1, 'rgba(6, 9, 16, 0.48)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, w, h);
      } catch {
        const fallback = ctx.createRadialGradient(w * 0.5, h * 0.38, 60, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
        fallback.addColorStop(0, activeTheme.gradStops[0]);
        fallback.addColorStop(0.55, activeTheme.gradStops[1]);
        fallback.addColorStop(1, activeTheme.gradStops[2]);
        ctx.fillStyle = fallback;
        ctx.fillRect(0, 0, w, h);
      }
    } else {
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.38, 60, w * 0.5, h * 0.5, Math.max(w, h) * 0.74);
      bg.addColorStop(0, activeTheme.gradStops[0]);
      bg.addColorStop(0.55, activeTheme.gradStops[1]);
      bg.addColorStop(1, activeTheme.gradStops[2]);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Gentle decorative star/dust motes
      for (const sp of POSTER_SPARKLES) {
        ctx.beginPath();
        ctx.arc((sp.x / 100) * w, (sp.y / 100) * h, sp.r, 0, Math.PI * 2);
        ctx.fillStyle = activeTheme.sparkleColor;
        ctx.globalAlpha = sp.alpha;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // 2. Hairline keepsake border + delicate corner marks
    const pad = Math.round(Math.min(w, h) * 0.042);
    const frameStroke = customBgUrl ? 'rgba(245, 232, 204, 0.42)' : activeTheme.borderColor;
    ctx.strokeStyle = frameStroke;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

    const cornerLen = 18;
    ctx.lineWidth = 2.4;
    const corners: [number, number, number, number][] = [
      [pad, pad, 1, 1],
      [w - pad, pad, -1, 1],
      [pad, h - pad, 1, -1],
      [w - pad, h - pad, -1, -1],
    ];
    for (const [cx, cy, sx, sy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + sy * cornerLen);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + sx * cornerLen, cy);
      ctx.stroke();
    }

    // 3. Connecting starlight threads
    const innerPadX = pad + 42;
    const innerTop = pad + 42;
    const innerBottom = pad + 92;
    const mapX = (pct: number) => (pct / 100) * (w - innerPadX * 2) + innerPadX;
    const mapY = (pct: number) => (pct / 100) * (h - innerTop - innerBottom) + innerTop;

    for (const th of threads) {
      ctx.beginPath();
      ctx.moveTo(mapX(th.x1), mapY(th.y1));
      ctx.lineTo(mapX(th.x2), mapY(th.y2));
      ctx.strokeStyle = customBgUrl
        ? th.strong
          ? 'rgba(232, 204, 152, 0.34)'
          : 'rgba(255, 248, 238, 0.16)'
        : th.strong
        ? activeTheme.threadStrong
        : activeTheme.threadSoft;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }

    // 4. Words with subtle contrast shadow so text shines cleanly over photos
    const baseScale = Math.min(w, h) / 880;
    for (const node of nodes) {
      const px = mapX(node.x);
      const py = mapY(node.y);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate((node.rotation * Math.PI) / 180);
      const fontSize = Math.round(31 * node.size * Math.max(0.95, baseScale));
      const fontFamily =
        node.direction === 'rtl'
          ? '"Noto Nastaliq Urdu", "Noto Naskh Arabic", serif'
          : '"Cormorant Garamond", Georgia, serif';
      ctx.font = `500 ${fontSize}px ${fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (useLightInk) {
        ctx.shadowColor = hasPhoto ? 'rgba(0, 0, 0, 0.72)' : 'rgba(0, 0, 0, 0.38)';
        ctx.shadowBlur = hasPhoto ? 14 : 8;
        ctx.shadowOffsetY = 2;
      }

      const rgb = hasPhoto
        ? node.themeGroup === 0
          ? [245, 218, 158]
          : node.themeGroup === 1
          ? [255, 252, 246]
          : [228, 222, 212]
        : activeTheme.groupRgb[node.themeGroup];
      ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${hasPhoto ? Math.max(0.78, node.opacity) : node.opacity})`;
      ctx.fillText(node.text, 0, 0);
      ctx.restore();
    }

    // 5. Quiet keepsake footer signature
    const sigFont = Math.round(18 * Math.max(0.95, baseScale));
    ctx.font = `400 ${sigFont}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillStyle = hasPhoto ? 'rgba(248, 240, 226, 0.85)' : activeTheme.signatureColor;
    if (hasPhoto) {
      ctx.shadowColor = 'rgba(0,0,0,0.65)';
      ctx.shadowBlur = 8;
    }
    ctx.textAlign = 'left';
    ctx.fillText('Echoes Within', pad + 26, h - pad - 24);
    ctx.textAlign = 'right';
    ctx.fillText('Created by Anum Gul', w - pad - 26, h - pad - 24);

    const link = document.createElement('a');
    link.download = `echoes-visual-poem-${aspectId}-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <section className="relative z-10 mx-auto max-w-6xl px-6 py-12 lg:py-16 animate-stage-enter">
      {studioUrl && (
        <audio
          ref={audioRef}
          src={studioUrl}
          onTimeUpdate={(e) => {
            if (!orderedNodes.length) return;
            const ratio = e.currentTarget.currentTime / (e.currentTarget.duration || 1);
            const idx = Math.min(orderedNodes.length - 1, Math.floor(ratio * orderedNodes.length));
            setSpokenIdx(idx);
          }}
          onEnded={() => {
            setIsPlaying(false);
            setSpokenIdx(null);
          }}
        />
      )}

      <div className="max-w-2xl">
        <h2 className="font-display text-4xl font-medium tracking-tight text-[#F5F0E6] sm:text-5xl">
          Visual Poem
        </h2>
        <p className="mt-2 font-prose text-base text-[#C8C0B0]">
          Shape your words over a dreamy theme or photo, then save and share.
        </p>
      </div>

      {/* Layout & Toolbar */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-y border-[#F5F0E6]/10 py-4">
        <div className="flex flex-wrap items-center gap-2">
          {(['constellation', 'river', 'spiral', 'stanza'] as PoemLayout[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => handleApplyLayout(mode)}
              className={`min-h-[36px] cursor-pointer rounded-full border px-3.5 py-1 font-sans text-xs capitalize transition-colors whitespace-nowrap shrink-0 ${
                layout === mode
                  ? 'border-[#C9A45C] bg-[#C9A45C]/18 text-[#DFBE7C]'
                  : 'border-[#F5F0E6]/15 text-[#C8C0B0] hover:border-[#F5F0E6]/35 hover:text-[#F5F0E6]'
              }`}
            >
              {mode}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setDriftEnabled((d) => !d)}
            className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1 font-sans text-xs transition-colors ${
              driftEnabled
                ? 'border-[#C9A45C]/45 text-[#DFBE7C]'
                : 'border-[#F5F0E6]/15 text-[#9D9688]'
            }`}
          >
            <Wind className="h-3.5 w-3.5" />
            <span>{driftEnabled ? 'Breathing' : 'Still'}</span>
          </button>
          <button
            type="button"
            onClick={() => handleApplyLayout(layout)}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[#F5F0E6]/15 px-3.5 py-1 font-sans text-xs text-[#C8C0B0] transition-colors hover:border-[#C9A45C]/50 hover:text-[#F5F0E6]"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>Rearrange</span>
          </button>
        </div>

        {/* Selected word actions */}
        <div className="flex flex-wrap items-center gap-2">
          {selectedIds.length > 0 && (
            <>
              <button
                type="button"
                onClick={handleToggleGlow}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 border border-[#C9A45C]/45 px-3 py-1 font-sans text-xs text-[#DFBE7C] transition-colors hover:bg-[#C9A45C]/15"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Shift Tone</span>
              </button>
              {selectedIds.length >= 2 && (
                <button
                  type="button"
                  onClick={handleCombineSelected}
                  className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 border border-[#C9A45C]/45 px-3 py-1 font-sans text-xs text-[#DFBE7C] transition-colors hover:bg-[#C9A45C]/15"
                >
                  <Combine className="h-3.5 w-3.5" />
                  <span>Combine</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleRemoveSelected}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 border border-[#D9826C]/45 px-3 py-1 font-sans text-xs text-[#F4D0C7] transition-colors hover:bg-[#D9826C]/15"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Remove</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Backdrop Theme, Photo Upload & Keep/Post Format Bar */}
      <div className="dreamy-surface mt-4 flex flex-col gap-4 border border-[#F5F0E6]/10 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-sans text-[11px] uppercase tracking-wider text-[#9D9688]">
            Backdrop
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {POEM_THEMES.map((theme) => {
              const active = !hasPhoto && themeId === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  title={theme.label}
                  aria-label={`Choose ${theme.label} theme`}
                  onClick={() => {
                    setCustomBgUrl(null);
                    setThemeId(theme.id);
                    setUploadError(null);
                  }}
                  style={{ background: theme.swatch }}
                  className={`h-7 w-7 cursor-pointer rounded-full border-2 transition-all duration-300 ${
                    active
                      ? 'scale-110 border-[#DFBE7C] shadow-[0_0_12px_rgba(223,190,124,0.6)]'
                      : 'border-[#F5F0E6]/25 opacity-85 hover:scale-105 hover:opacity-100'
                  }`}
                />
              );
            })}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 border px-3 py-1 font-sans text-xs transition-colors ${
              hasPhoto
                ? 'border-[#C9A45C] bg-[#C9A45C]/15 text-[#DFBE7C]'
                : 'border-[#F5F0E6]/20 text-[#F5F0E6] hover:border-[#C9A45C]/60'
            }`}
          >
            <ImagePlus className="h-3.5 w-3.5" />
            <span>{hasPhoto ? 'Change Photo' : 'Add Photo'}</span>
          </button>

          {hasPhoto && (
            <>
              <button
                type="button"
                onClick={() => setCustomBgUrl(null)}
                aria-label="Remove uploaded photo"
                className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 border border-[#F5F0E6]/15 px-2.5 py-1 font-sans text-xs text-[#C8C0B0] transition-colors hover:border-[#D9826C]/60 hover:text-[#F4D0C7]"
              >
                <X className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
              <div className="flex items-center gap-2 pl-1">
                <label htmlFor="poem-photo-dim" className="font-sans text-[11px] text-[#9D9688]">
                  Shade
                </label>
                <input
                  id="poem-photo-dim"
                  type="range"
                  min={5}
                  max={82}
                  value={photoDim}
                  onChange={(e) => setPhotoDim(Number(e.target.value))}
                  className="echo-slider w-20"
                />
              </div>
            </>
          )}
        </div>

        {/* Shareable aspect size */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-sans text-[11px] uppercase tracking-wider text-[#9D9688]">
            Size
          </span>
          {ASPECT_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setAspectId(opt.id)}
              className={`min-h-[32px] cursor-pointer border px-2.5 py-1 font-sans text-xs transition-colors whitespace-nowrap ${
                aspectId === opt.id
                  ? 'border-[#C9A45C] bg-[#C9A45C]/15 text-[#DFBE7C]'
                  : 'border-[#F5F0E6]/15 text-[#C8C0B0] hover:border-[#F5F0E6]/35 hover:text-[#F5F0E6]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {uploadError && (
        <div className="mt-3 flex items-center gap-2 border border-[#D9826C]/40 bg-[#2A1816]/65 px-3 py-2 font-sans text-xs text-[#F4D0C7]">
          <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#D9826C]" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Interactive Keepsake Visual Poem Canvas */}
      <div className="mt-6 flex justify-center">
        <div
          ref={canvasBoxRef}
          style={
            customBgUrl
              ? { backgroundColor: '#0A0F1A' }
              : { background: activeTheme.cssBackground }
          }
          className={`relative overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.5)] transition-all duration-500 ${activeAspect.previewClass}`}
        >
          {/* Uploaded photo layer */}
          {customBgUrl && (
            <>
              <img
                src={customBgUrl}
                alt="Custom poem background"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                style={{ backgroundColor: `rgba(9, 13, 22, ${photoDim / 100})` }}
                className="pointer-events-none absolute inset-0 transition-colors duration-200"
              />
              <div
                aria-hidden="true"
                style={{
                  background:
                    'radial-gradient(circle at 50% 45%, rgba(9,13,22,0) 20%, rgba(6,9,16,0.48) 100%)',
                }}
                className="pointer-events-none absolute inset-0"
              />
            </>
          )}

          {/* Subtle star/dust particles on curated themes */}
          {!customBgUrl && (
            <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
              {POSTER_SPARKLES.slice(0, 26).map((sp, i) => (
                <circle
                  key={i}
                  cx={`${sp.x}%`}
                  cy={`${sp.y}%`}
                  r={sp.r}
                  fill={activeTheme.sparkleColor}
                  opacity={sp.alpha}
                />
              ))}
            </svg>
          )}

          {/* Keepsake hairline inner frame */}
          <div
            aria-hidden="true"
            style={{
              borderColor: customBgUrl ? 'rgba(245, 232, 204, 0.42)' : activeTheme.borderColor,
            }}
            className="pointer-events-none absolute inset-4 border sm:inset-5"
          />

          {/* Faint thematic relationship threads */}
          <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
            {threads.map((th, idx) => (
              <line
                key={idx}
                x1={`${th.x1}%`}
                y1={`${th.y1}%`}
                x2={`${th.x2}%`}
                y2={`${th.y2}%`}
                stroke={
                  customBgUrl
                    ? th.strong
                      ? 'rgba(232, 204, 152, 0.34)'
                      : 'rgba(255, 248, 238, 0.16)'
                    : th.strong
                    ? activeTheme.threadStrong
                    : activeTheme.threadSoft
                }
                strokeWidth="1"
              />
            ))}
          </svg>

          {nodes.length === 0 ? (
            <div
              style={{ color: useLightInk ? 'rgba(232, 224, 210, 0.72)' : 'rgba(72, 54, 42, 0.7)' }}
              className="flex h-full items-center justify-center p-8 text-center font-prose text-base"
            >
              Enter a few lines below to watch your words gather across the canvas.
            </div>
          ) : (
            nodes.map((node, i) => {
              const isSelected = selectedIds.includes(node.id);
              const isSpoken = spokenIdx !== null && orderedNodes[spokenIdx]?.id === node.id;
              const nodeColor = isSpoken
                ? hasPhoto
                  ? '#FFF6DE'
                  : activeTheme.spokenColor
                : hasPhoto
                ? node.themeGroup === 0
                  ? '#F5DA9E'
                  : node.themeGroup === 1
                  ? '#FFFCF6'
                  : '#E4DED4'
                : activeTheme.groupColors[node.themeGroup];
              const fontClass =
                node.direction === 'rtl'
                  ? responseLanguage === 'ps'
                    ? 'script-ps'
                    : 'script-ur'
                  : 'font-display';

              return (
                <button
                  key={node.id}
                  type="button"
                  onPointerDown={(e) => handlePointerDown(e, node)}
                  onPointerMove={handlePointerMove}
                  onPointerUp={(e) => handlePointerUp(e, node.id)}
                  style={{
                    left: `${node.x}%`,
                    top: `${node.y}%`,
                    color: nodeColor,
                    fontSize: `${node.size * (node.direction === 'rtl' ? 1.2 : 1.38)}rem`,
                    opacity: isSelected || isSpoken ? 1 : hasPhoto ? Math.max(0.82, node.opacity) : node.opacity,
                    textShadow: isSpoken
                      ? `0 0 18px ${hasPhoto ? 'rgba(245, 218, 158, 0.9)' : activeTheme.spokenGlow}`
                      : hasPhoto
                      ? '0 2px 12px rgba(0, 0, 0, 0.72)'
                      : useLightInk
                      ? '0 2px 10px rgba(0, 0, 0, 0.35)'
                      : 'none',
                    transform: `translate(-50%, -50%) rotate(${node.rotation}deg)${isSpoken ? ' scale(1.08)' : ''}`,
                    animationDelay: `${(i * 0.45) % 4}s`,
                    touchAction: 'none',
                  }}
                  dir={node.direction}
                  className={`absolute cursor-grab select-none whitespace-nowrap px-2 py-1 transition-all duration-500 ease-out active:cursor-grabbing ${fontClass} ${
                    driftEnabled && !isSelected ? 'animate-poem-float' : ''
                  } ${
                    isSelected
                      ? 'border-b border-[#C9A45C] bg-[#0B1220]/25'
                      : 'hover:opacity-100'
                  }`}
                >
                  {node.text}
                </button>
              );
            })
          )}

          {/* Subtle keepsake signature inside canvas preview */}
          <div
            style={{ color: hasPhoto ? 'rgba(248, 240, 226, 0.82)' : activeTheme.signatureColor }}
            className="pointer-events-none absolute bottom-7 left-7 right-7 flex items-center justify-between font-display text-xs tracking-wide sm:bottom-8 sm:left-9 sm:right-9 sm:text-sm"
          >
            <span>Echoes Within</span>
            <span>Created by Anum Gul</span>
          </div>
        </div>
      </div>

      {/* Subtle editor hint */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1 font-sans text-[11px] text-[#9D9688]/80">
        <span>Click to select (pick two to combine) · Drag to move</span>
        <span className="text-[#DFBE7C]/80">
          {selectedIds.length > 0 ? `${selectedIds.length} selected` : `${nodes.length} fragments`}
        </span>
      </div>

      {/* Visible spoken poem line */}
      <div className="dreamy-surface mt-5 border border-[#F5F0E6]/10 p-5">
        <p
          dir={respMeta.direction}
          className={`text-center ${
            responseLanguage === 'en'
              ? 'font-display text-2xl italic leading-relaxed text-[#F5F0E6]'
              : `${respMeta.fontClass} text-xl text-[#F5F0E6]`
          }`}
        >
          {orderedNodes.map((n, idx) => (
            <span
              key={n.id}
              className={`mx-1 inline-block transition-colors duration-300 ${
                spokenIdx === idx
                  ? 'text-[#DFBE7C] underline decoration-[#C9A45C]/70 underline-offset-8'
                  : 'opacity-80'
              }`}
            >
              {n.text}
            </span>
          ))}
        </p>

        {/* Playback + Save controls */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#F5F0E6]/10 pt-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleListenStudio}
              disabled={ttsLoading}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 bg-[#C9A45C] px-5 py-2 font-sans text-xs font-medium text-[#0B1220] transition-colors hover:bg-[#DFBE7C] disabled:opacity-60"
            >
              {ttsLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : isPlaying ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <AudioLines className="h-3.5 w-3.5" />
              )}
              <span>
                {ttsLoading
                  ? 'Preparing Studio Voice...'
                  : isPlaying
                  ? 'Pause Studio Voice'
                  : 'Listen in Studio Voice'}
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleSaveImage}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 border border-[#C9A45C]/45 bg-[#C9A45C]/10 px-4 py-2 font-sans text-xs text-[#DFBE7C] transition-colors hover:bg-[#C9A45C]/20"
            >
              <ImageDown className="h-3.5 w-3.5" />
              <span>Save Keepsake Image</span>
            </button>
            <button
              type="button"
              onClick={handleSaveText}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 border border-[#F5F0E6]/20 px-4 py-2 font-sans text-xs text-[#F5F0E6] transition-colors hover:border-[#C9A45C]/60"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Save Text</span>
            </button>
          </div>
        </div>

        <AmbientSoundBar
          soundType={ambientType}
          ambienceVolume={ambienceVolume}
          onChangeSound={onChangeAmbientType}
          onChangeVolume={onChangeAmbienceVolume}
          compact
        />

        {audioError && (
          <div className="mt-3 flex items-start gap-2 border border-[#D9826C]/40 bg-[#2A1816]/65 px-3 py-2 font-sans text-xs text-[#F4D0C7]">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D9826C]" />
            <span>{audioError}</span>
          </div>
        )}
      </div>

      {/* Add fragment or rebuild from fresh text */}
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        <form onSubmit={handleAddWord} className="dreamy-surface border border-[#F5F0E6]/10 p-5">
          <label htmlFor="add-poem-word" className="block font-sans text-xs text-[#DFBE7C]">
            Add a word or phrase
          </label>
          <div className="mt-3 flex gap-2">
            <input
              id="add-poem-word"
              type="text"
              value={newWordInput}
              onChange={(e) => setNewWordInput(e.target.value)}
              dir="auto"
              placeholder="Write a word, memory, or phrase..."
              className="flex-1 border-b border-[#F5F0E6]/20 bg-transparent px-2 py-2 font-prose text-sm text-[#F5F0E6] placeholder-[#9D9688]/65 focus:border-[#C9A45C] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex cursor-pointer items-center gap-1 border border-[#C9A45C]/50 px-4 py-2 font-sans text-xs text-[#DFBE7C] transition-colors hover:bg-[#C9A45C]/15"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </div>
        </form>

        <div className="dreamy-surface border border-[#F5F0E6]/10 p-5">
          <label htmlFor="rebuild-poem-source" className="block font-sans text-xs text-[#DFBE7C]">
            Start from new writing
          </label>
          <div className="mt-3 flex gap-2">
            <input
              id="rebuild-poem-source"
              type="text"
              value={sourceDraft}
              onChange={(e) => setSourceDraft(e.target.value)}
              dir="auto"
              placeholder="Paste or write lines to rearrange..."
              className="flex-1 border-b border-[#F5F0E6]/20 bg-transparent px-2 py-2 font-prose text-sm text-[#F5F0E6] placeholder-[#9D9688]/65 focus:border-[#C9A45C] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleRebuild}
              className="inline-flex cursor-pointer items-center gap-1 border border-[#F5F0E6]/20 px-4 py-2 font-sans text-xs text-[#F5F0E6] transition-colors hover:border-[#C9A45C]/60"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Rebuild</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
