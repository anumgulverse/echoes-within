export type LanguageCode = 'en' | 'ur' | 'pa' | 'ps';

export type AppStage =
  | 'entrance'
  | 'language'
  | 'write'
  | 'composing'
  | 'listening'
  | 'poem'
  | 'archive'
  | 'unheard'
  | 'about';

export type InterpretationTone = 'reflective' | 'poetic' | 'philosophical';

export type SpeakerId = 'nadia' | 'tariq';

export type AmbientSoundType = 'off' | 'rain' | 'breeze' | 'drone' | 'chimes';

export interface CustomSpeakerNames {
  reflective: string;
  companion: string;
}

export interface LiteraryWorkRef {
  title: string;
  originalTitle?: string;
  year?: string;
  form: string;
  thematicNote: string;
  excerpt?: string;
  excerptLang?: LanguageCode;
  excerptLabel?: string;
}

export interface CuratedWriter {
  id: string;
  name: string;
  nativeName: string;
  nativeScriptClass: 'script-en' | 'script-ur' | 'script-pa' | 'script-ps';
  years: string;
  tradition: 'urdu-south-asian' | 'punjabi-mystic' | 'pashto' | 'world';
  traditionLabel: string;
  languages: string;
  origin: string;
  themes: string[];
  summary: string;
  literarySignificance: string;
  works: LiteraryWorkRef[];
  attributionNote: string;
}

export interface DialogueTurn {
  id: string;
  speaker: SpeakerId;
  speakerName: string;
  text: string;
  direction: 'ltr' | 'rtl';
  styleCue?: string;
}

export interface LiteraryConnection {
  writerId: string;
  writerName: string;
  workTitle: string;
  connectionNote: string;
  attributionType: 'Verified Work Reference' | 'Thematic Parallel';
}

export interface EditorialRoleNotes {
  listener: string;
  curator: string;
  reflectiveVoice: string;
  producer: string;
  qualityCheck: string;
}

export interface EchoResponse {
  id: string;
  title: string;
  subtitle: string;
  responseLanguage: LanguageCode;
  direction: 'ltr' | 'rtl';
  detectedInputLanguages: string[];
  tone: InterpretationTone;
  themes: string[];
  editorialRoles?: EditorialRoleNotes;
  relatedWriterIds: string[];
  literaryConnections: LiteraryConnection[];
  dialogue: DialogueTurn[];
  closingPrompt: string;
  aiDisclosure: string;
  sourceWriting: string;
  createdAt: number;
  model: string;
  speakerNames?: CustomSpeakerNames;
}

export interface ServerHealth {
  ok: boolean;
  textModelConfigured: boolean;
  textModel: string;
  ttsModel: string;
}

export type AudioMode = 'idle' | 'gemini-studio' | 'browser-prototype';

export interface ConversationTurnRecord {
  writing: string;
  responseTitle: string;
  responseLanguage: LanguageCode;
  dialogueSummary: string;
}

export type PoemLayout = 'constellation' | 'river' | 'spiral' | 'stanza';

export interface PoemWordNode {
  id: string;
  text: string;
  x: number; // percentage 8..92
  y: number; // percentage 12..88
  size: number; // relative font scale 0.9..1.65
  opacity: number; // 0.55..1
  themeGroup: number; // 0: anchor/gold, 1: memory/ivory, 2: soft echo/parchment
  rotation: number; // subtle tilt -4..4 deg
  driftPhase: number;
  direction: 'ltr' | 'rtl';
}

export type UnheardCategory =
  | 'saying'
  | 'folk-story'
  | 'memory'
  | 'untranslatable'
  | 'lullaby';

export interface UnheardEntry {
  id: string;
  text: string;
  meaningNote?: string;
  category: UnheardCategory;
  language: LanguageCode | 'mixed';
  regionContext?: string;
  contributorName: string; // "Anonymous" or chosen name
  isAnonymous: boolean;
  consentGiven: boolean;
  createdAt: number;
}
