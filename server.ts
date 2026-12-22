import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Persistent JSON file store for The Unheard Archive (shared across visitors on this server)
const DATA_DIR = path.resolve(__dirname, 'data');
const UNHEARD_FILE = path.join(DATA_DIR, 'unheard-archive.json');

interface StoredUnheardEntry {
  id: string;
  text: string;
  meaningNote?: string;
  category: 'saying' | 'folk-story' | 'memory' | 'untranslatable' | 'lullaby';
  language: 'en' | 'ur' | 'pa' | 'ps' | 'mixed';
  regionContext?: string;
  contributorName: string;
  isAnonymous: boolean;
  consentGiven: boolean;
  createdAt: number;
  deleteTokenHash: string;
}

function readUnheardEntries(): StoredUnheardEntry[] {
  try {
    if (!fs.existsSync(UNHEARD_FILE)) return [];
    const raw = fs.readFileSync(UNHEARD_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeUnheardEntries(entries: StoredUnheardEntry[]) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(UNHEARD_FILE, JSON.stringify(entries, null, 2), 'utf-8');
  } catch (err) {
    console.error('Could not write unheard archive file:', err);
  }
}

function toPublicUnheard(entry: StoredUnheardEntry) {
  return {
    id: entry.id,
    text: entry.text,
    meaningNote: entry.meaningNote || '',
    category: entry.category,
    language: entry.language,
    regionContext: entry.regionContext || '',
    contributorName: entry.isAnonymous ? 'Anonymous' : entry.contributorName,
    isAnonymous: entry.isAnonymous,
    consentGiven: entry.consentGiven,
    createdAt: entry.createdAt,
  };
}

// Shared Gemini client for text generation (store: false keeps personal writing private)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

// Dedicated v1beta client for Gemini 3.8 TTS audio generation
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const WRITER_CATALOG = [
  { id: 'allama-iqbal', name: 'Allama Muhammad Iqbal', years: '1877 to 1938', lang: 'Urdu/Persian', works: ['Asrar-e-Khudi (1915)', 'Bang-e-Dra (1924)', 'Bal-e-Jibril (1935)'], themes: 'Khudi (selfhood), agency, becoming, hope', philosophy: 'Philosophy of Khudi: strengthening the inner self through love, awareness, and creative action rather than resignation.' },
  { id: 'faiz-ahmed-faiz', name: 'Faiz Ahmed Faiz', years: '1911 to 1984', lang: 'Urdu', works: ['Naqsh-e-Faryadi (1941)', 'Dast-e-Saba (1952)', 'Zindan-Nama (1956)'], themes: 'Longing, memory, endurance, inner freedom', philosophy: 'Quiet humanism where personal longing connects directly with collective justice, dignity, and unbroken hope.' },
  { id: 'parveen-shakir', name: 'Parveen Shakir', years: '1952 to 1994', lang: 'Urdu', works: ['Khushboo (1976)', 'Sad-Barg (1980)', 'Khud-Kalami (1990)'], themes: 'Vulnerability, memory, voice, quiet strength', philosophy: 'Emotional honesty and intimate self-dialogue that honors tenderness, unspoken hesitation, and inner resilience.' },
  { id: 'bulleh-shah', name: 'Bulleh Shah', years: '1680 to 1757', lang: 'Punjabi (Shahmukhi)', works: ['Kafian Bulleh Shah', 'Athwara & Bara Maha'], themes: 'Self-inquiry, humility, questioning labels', philosophy: 'Mystical skepticism toward outward pride and rigid labels, turning inward to discover humility and universal kinship.' },
  { id: 'khushal-khan-khattak', name: 'Khushal Khan Khattak', years: '1613 to 1689', lang: 'Pashto', works: ['Diwan-e-Khushal', 'Dastar-Nama (1665)'], themes: 'Dignity, courage, homeland, character', philosophy: 'Ethics of honor, self-mastery, steadfast courage, and deep attachment to beauty and homeland amid fleeting time.' },
  { id: 'rahman-baba', name: 'Rahman Baba', years: '1632 to 1706', lang: 'Pashto', works: ['Diwan of Rahman Baba'], themes: 'Compassion, stillness, transience, love', philosophy: 'Contemplative humility emphasizing kindness, detachment from vanity, and love as the only enduring measure of a life.' },
  { id: 'rumi', name: 'Jalal al-Din Rumi', years: '1207 to 1273', lang: 'Persian', works: ['Masnavi-ye Ma’navi', 'Divan-e Shams-e Tabrizi'], themes: 'Transformation, longing, listening, wonder', philosophy: 'Longing as a doorway to growth: sorrow and silence teach the heart to listen beyond narrow appearances.' },
  { id: 'virginia-woolf', name: 'Virginia Woolf', years: '1882 to 1941', lang: 'English', works: ['Mrs Dalloway (1925)', 'To the Lighthouse (1927)', "A Room of One's Own (1929)"], themes: 'Inner time, memory, solitude, perception', philosophy: 'Inner time matters as deeply as outer events; fleeting perceptions, solitude, and creative sanctuary shape human identity.' },
  { id: 'albert-camus', name: 'Albert Camus', years: '1913 to 1960', lang: 'French', works: ['The Myth of Sisyphus (1942)', 'The Plague (1947)'], themes: 'Meaning, uncertainty, solidarity, lucidity', philosophy: 'Philosophy of the absurd: facing silence and uncertainty with lucidity, tenderness, and solidarity rather than despair.' },
  { id: 'franz-kafka', name: 'Franz Kafka', years: '1883 to 1924', lang: 'German', works: ['The Metamorphosis (1915)', 'Letters to Milena (1952)'], themes: 'Estrangement, waiting, thresholds, self-doubt', philosophy: 'Spare existential inquiry into hesitation, expectation, and the uncanny distance between inner truth and outward roles.' },
];

const LANGUAGE_INSTRUCTIONS: Record<string, { label: string; bcp47: string; dir: 'ltr' | 'rtl'; speakerNadia: string; speakerTariq: string; scriptGuidance: string }> = {
  en: {
    label: 'English',
    bcp47: 'en-US',
    dir: 'ltr',
    speakerNadia: 'Nadia',
    speakerTariq: 'Tariq',
    scriptGuidance: 'Write in lyrical yet natural, clear contemporary English.',
  },
  ur: {
    label: 'Urdu (اردو)',
    bcp47: 'ur-PK',
    dir: 'rtl',
    speakerNadia: 'نادیہ',
    speakerTariq: 'طارق',
    scriptGuidance: 'Write completely in refined, graceful, idiomatic Urdu script (Nastaliq-friendly اردو). Avoid Roman Urdu. Keep prose natural, warm, and literary.',
  },
  pa: {
    label: 'Pakistani Punjabi (Shahmukhi script, پنجابی)',
    bcp47: 'pa-Arab-PK',
    dir: 'rtl',
    speakerNadia: 'نادیہ',
    speakerTariq: 'طارق',
    scriptGuidance: 'Write completely in authentic Pakistani Punjabi using Shahmukhi script (پنجابی شاہ مکھی). Do NOT write Gurmukhi and do NOT merely write Urdu with one Punjabi word. Use natural, heartfelt Punjabi phrasing, rhythm, and literary warmth.',
  },
  ps: {
    label: 'Pashto (پښتو)',
    bcp47: 'ps-AF',
    dir: 'rtl',
    speakerNadia: 'نادیہ',
    speakerTariq: 'طارق',
    scriptGuidance: 'Write completely in authentic, idiomatic Pashto script (پښتو) using correct Pashto characters such as ښ، ږ، ځ، څ، ړ، ڼ، ډ، ټ، ۍ، ې. Keep the register calm, poetic, and respectful.',
  },
};

function sanitizeSpeakerName(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.trim().replace(/[\r\n\t<>]/g, '').slice(0, 28);
  return cleaned.length > 0 ? cleaned : fallback;
}

function parseApiError(error: unknown): { status: number; message: string } {
  const err = error as { status?: number; message?: string; code?: string } | undefined;
  const rawMessage = err?.message || 'Unexpected server error while contacting Gemini API.';
  const status = typeof err?.status === 'number' ? err.status : 500;

  if (rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('PERMISSION_DENIED') || status === 401 || status === 403) {
    return {
      status: 403,
      message: 'The Gemini API key appears invalid or lacks permission. Please verify it in Settings > Secrets.',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || status === 429) {
    return {
      status: 429,
      message: 'API usage quota reached for the moment. Wait briefly before trying again, or check your quota in Settings > Secrets.',
    };
  }
  if (rawMessage.includes('NOT_FOUND') || status === 404) {
    return {
      status: 404,
      message: 'The requested Gemini model endpoint was not found. Please confirm model availability.',
    };
  }
  return { status: status >= 400 && status < 600 ? status : 500, message: rawMessage };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      textModelConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
      textModel: 'gemini-helium',
      ttsModel: 'gemini-3.8-flash-tts',
    });
  });

  // Unheard Archive persistent shared endpoints
  app.get('/api/unheard', (_req, res) => {
    const entries = readUnheardEntries()
      .filter((e) => e.consentGiven)
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 120)
      .map(toPublicUnheard);
    res.json({ entries });
  });

  app.post('/api/unheard', (req, res) => {
    const body = req.body ?? {};
    const text = typeof body.text === 'string' ? body.text.trim() : '';
    const meaningNote = typeof body.meaningNote === 'string' ? body.meaningNote.trim().slice(0, 600) : '';
    const regionContext = typeof body.regionContext === 'string' ? body.regionContext.trim().slice(0, 100) : '';
    const validCategories = ['saying', 'folk-story', 'memory', 'untranslatable', 'lullaby'];
    const category = validCategories.includes(body.category) ? body.category : 'memory';
    const validLangs = ['en', 'ur', 'pa', 'ps', 'mixed'];
    const language = validLangs.includes(body.language) ? body.language : 'mixed';
    const isAnonymous = Boolean(body.isAnonymous);
    const consentGiven = Boolean(body.consentGiven);
    const rawName = typeof body.contributorName === 'string' ? body.contributorName.trim().slice(0, 48) : '';

    if (!consentGiven) {
      res.status(400).json({ error: 'Please confirm consent before sharing your contribution in The Unheard Archive.' });
      return;
    }
    if (!text || text.length < 4) {
      res.status(400).json({ error: 'Please write at least a short phrase or memory before contributing.' });
      return;
    }
    if (text.length > 1500) {
      res.status(400).json({ error: 'Please keep each contribution under 1,500 characters.' });
      return;
    }

    const deleteToken = crypto.randomBytes(16).toString('hex');
    const deleteTokenHash = crypto.createHash('sha256').update(deleteToken).digest('hex');

    const entry: StoredUnheardEntry = {
      id: `unheard-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      text,
      meaningNote,
      category,
      language,
      regionContext,
      contributorName: isAnonymous ? 'Anonymous' : rawName || 'Anonymous',
      isAnonymous: isAnonymous || !rawName,
      consentGiven: true,
      createdAt: Date.now(),
      deleteTokenHash,
    };

    const existing = readUnheardEntries();
    existing.unshift(entry);
    writeUnheardEntries(existing.slice(0, 300));

    res.status(201).json({ entry: toPublicUnheard(entry), deleteToken });
  });

  app.delete('/api/unheard/:id', (req, res) => {
    const id = req.params.id;
    const token = typeof req.headers['x-delete-token'] === 'string' ? req.headers['x-delete-token'] : '';
    if (!token) {
      res.status(403).json({ error: 'Only the contributor who saved this memory can remove it.' });
      return;
    }
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const entries = readUnheardEntries();
    const target = entries.find((e) => e.id === id);
    if (!target) {
      res.status(404).json({ error: 'Contribution not found.' });
      return;
    }
    if (target.deleteTokenHash !== tokenHash) {
      res.status(403).json({ error: 'You do not have permission to delete this entry.' });
      return;
    }
    writeUnheardEntries(entries.filter((e) => e.id !== id));
    res.json({ ok: true });
  });

  // Two-voice literary dialogue endpoint
  app.post('/api/reflect', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured yet. Please add your Gemini API key in Settings > Secrets.',
        });
        return;
      }

      const body = req.body ?? {};
      const writing = typeof body.writing === 'string' ? body.writing.trim() : '';
      const responseLanguage = typeof body.responseLanguage === 'string' && LANGUAGE_INSTRUCTIONS[body.responseLanguage]
        ? body.responseLanguage
        : 'en';
      const tone = typeof body.tone === 'string' && ['reflective', 'poetic', 'philosophical'].includes(body.tone)
        ? body.tone
        : 'reflective';
      const previousContext = typeof body.previousContext === 'string' ? body.previousContext.trim().slice(0, 2400) : '';
      const focusWriterId = typeof body.focusWriterId === 'string' ? body.focusWriterId.trim() : '';
      const archiveInspiration = typeof body.archiveInspiration === 'string' ? body.archiveInspiration.trim().slice(0, 800) : '';

      if (!writing || writing.length < 3) {
        res.status(400).json({ error: 'Please write at least a brief thought before composing a dialogue.' });
        return;
      }
      if (writing.length > 4000) {
        res.status(400).json({ error: 'Please keep your reflection under 4,000 characters.' });
        return;
      }

      const langMeta = LANGUAGE_INSTRUCTIONS[responseLanguage];
      const reflectiveName = sanitizeSpeakerName(body.reflectiveName, langMeta.speakerNadia);
      const companionName = sanitizeSpeakerName(body.companionName, langMeta.speakerTariq);

      const catalogText = WRITER_CATALOG.map(
        (w) => `- id: "${w.id}" | ${w.name} (${w.years}, ${w.lang}) | Works: ${w.works.join(', ')} | Philosophy: ${w.philosophy} | Themes: ${w.themes}`
      ).join('\n');

      const systemInstruction = `You are the literary studio behind Echoes Within ("Where thoughts become stories, and stories find a voice"), created by Anum Gul.

You are NOT a chatbot or therapist. Do not diagnose or give medical advice.

Craft ONE deeply immersive, unhurried, warm two-voice literary audio conversation designed to last ABOUT 3 MINUTES when read slowly aloud (around 380 to 460 words total across 8 to 10 alternating turns):
- ${reflectiveName} ("nadia"): The Reflective Voice. Tender, lyrical, notices silence, memory, and emotion.
- ${companionName} ("tariq"): The Literary Companion. Grounded, curious, organically weaves 2 to 3 verified writers' REAL works and philosophies from the archive below right into the conversation itself.

Each turn should be 2 to 4 graceful, conversational, speakable sentences (40 to 55 words per turn) so the dialogue feels deep, calm, and unhurried like a late-night literary conversation lasting about 3 minutes.

STRICT LITERARY ATTRIBUTION RULE (CRITICAL):
- NEVER invent or fabricate verbatim quotations from any real author.
- NEVER put quotes around original lines and attribute them to Iqbal, Faiz, Parveen Shakir, Bulleh Shah, Khushal Khan Khattak, Rahman Baba, Rumi, Virginia Woolf, Albert Camus, or Franz Kafka.
- Accurately reference their real works and discuss their philosophy and themes naturally inside the conversation.

STYLE RULE:
- Do NOT use em-dashes, en-dashes, or underscores anywhere. Use commas, periods, colons, or parentheses instead.

LANGUAGE RULE:
- Target language: **${langMeta.label}**.
- ${langMeta.scriptGuidance}
- Use "${reflectiveName}" and "${companionName}" naturally when they address each other.
- Tone lens: **${tone}**.

Verified Archive (use ONLY ids from this list):
${catalogText}`;

      const userPrompt = [
        previousContext
          ? `Prior context from this session:\n${previousContext}\n`
          : '',
        focusWriterId
          ? `Keep this writer close in the conversation: ${focusWriterId}\n`
          : '',
        archiveInspiration
          ? `Inspired by a shared community contribution from The Unheard Archive (credit gently without inventing facts):\n${archiveInspiration}\n`
          : '',
        `Visitor's reflection:\n"""\n${writing}\n"""`,
        `\nCompose a full, unhurried 3-minute two-voice literary conversation (8 to 10 turns, ~380 to 460 words total) in ${langMeta.label} with a ${tone} lens. NO invented quotes, NO em-dashes, NO underscores.`,
      ].filter(Boolean).join('\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: userPrompt,
        store: false,
        generation_config: {
          thinking_level: 'minimal',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              subtitle: { type: 'string' },
              detectedInputLanguages: {
                type: 'array',
                items: { type: 'string' },
              },
              themes: {
                type: 'array',
                items: { type: 'string' },
              },
              relatedWriterIds: {
                type: 'array',
                items: { type: 'string' },
              },
              literaryConnections: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    writerId: { type: 'string' },
                    writerName: { type: 'string' },
                    workTitle: { type: 'string' },
                    connectionNote: { type: 'string' },
                    attributionType: { type: 'string', enum: ['Verified Work Reference', 'Thematic Parallel'] },
                  },
                  required: ['writerId', 'writerName', 'workTitle', 'connectionNote', 'attributionType'],
                },
              },
              dialogue: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    speaker: { type: 'string', enum: ['nadia', 'tariq'] },
                    text: { type: 'string' },
                    styleCue: { type: 'string' },
                  },
                  required: ['speaker', 'text', 'styleCue'],
                },
              },
              closingPrompt: { type: 'string' },
            },
            required: [
              'title',
              'subtitle',
              'detectedInputLanguages',
              'themes',
              'relatedWriterIds',
              'literaryConnections',
              'dialogue',
              'closingPrompt',
            ],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({ error: 'The literary model returned an empty response. Please try again.' });
        return;
      }

      const parsed = JSON.parse(raw);
      const validIds = new Set(WRITER_CATALOG.map((w) => w.id));
      const cleanRelatedIds = Array.isArray(parsed.relatedWriterIds)
        ? parsed.relatedWriterIds.filter((id: string) => validIds.has(id)).slice(0, 4)
        : [];
      const cleanConnections = Array.isArray(parsed.literaryConnections)
        ? parsed.literaryConnections.filter((c: { writerId?: string }) => c && typeof c.writerId === 'string' && validIds.has(c.writerId)).slice(0, 4)
        : [];

      const dialogue = Array.isArray(parsed.dialogue)
        ? parsed.dialogue
            .filter((t: { text?: string }) => t && typeof t.text === 'string' && t.text.trim().length > 0)
            .map((t: { speaker?: string; text: string; styleCue?: string }, idx: number) => {
              const speaker = t.speaker === 'tariq' ? 'tariq' : 'nadia';
              return {
                id: `turn-${Date.now()}-${idx}`,
                speaker,
                speakerName: speaker === 'nadia' ? reflectiveName : companionName,
                text: t.text.trim().replace(/[—–]/g, ', '),
                direction: langMeta.dir,
                styleCue: typeof t.styleCue === 'string' ? t.styleCue : 'calm, literary, unhurried',
              };
            })
        : [];

      if (dialogue.length === 0) {
        res.status(502).json({ error: 'Unable to construct a two-voice dialogue from the response. Please try again.' });
        return;
      }

      res.json({
        id: `echo-${Date.now()}`,
        title: String(parsed.title || 'Echoes').replace(/[—–]/g, ', '),
        subtitle: String(parsed.subtitle || '').replace(/[—–]/g, ', '),
        responseLanguage,
        direction: langMeta.dir,
        detectedInputLanguages: Array.isArray(parsed.detectedInputLanguages) ? parsed.detectedInputLanguages : [langMeta.label],
        tone,
        themes: Array.isArray(parsed.themes) ? parsed.themes.slice(0, 5) : [],
        relatedWriterIds: cleanRelatedIds.length > 0 ? cleanRelatedIds : cleanConnections.map((c: { writerId: string }) => c.writerId),
        literaryConnections: cleanConnections,
        dialogue,
        closingPrompt: String(parsed.closingPrompt || '').replace(/[—–]/g, ', '),
        aiDisclosure:
          'Original AI-generated literary dialogue created dynamically via Gemini. Referenced authors and works are linked to verified archival entries; no verbatim quotes were invented.',
        sourceWriting: writing,
        createdAt: Date.now(),
        model: 'gemini-helium',
        speakerNames: { reflective: reflectiveName, companion: companionName },
      });
    } catch (error) {
      const { status, message } = parseApiError(error);
      res.status(status).json({ error: message });
    }
  });

  // Honest spoken literary commentary for Archive writer works (no invented verbatim quotes)
  app.post('/api/writer-reading', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured yet. Please add your Gemini API key in Settings > Secrets.',
        });
        return;
      }
      const body = req.body ?? {};
      const writerId = typeof body.writerId === 'string' ? body.writerId : '';
      const workTitle = typeof body.workTitle === 'string' ? body.workTitle.trim().slice(0, 140) : '';
      const language = typeof body.language === 'string' && LANGUAGE_INSTRUCTIONS[body.language]
        ? body.language
        : 'en';

      const writer = WRITER_CATALOG.find((w) => w.id === writerId);
      if (!writer) {
        res.status(404).json({ error: 'Writer not found in the archive.' });
        return;
      }

      const openingExcerpt = typeof body.openingExcerpt === 'string' ? body.openingExcerpt.trim().slice(0, 600) : '';
      const langMeta = LANGUAGE_INSTRUCTIONS[language];
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        generation_config: {
          thinking_level: 'minimal',
        },
        system_instruction: `You are a serene, deeply poetic literary voice for Echoes Within. Deliver an extended, unhurried literary recitation lasting AT LEAST 5 MINUTES when read slowly aloud (around 600 to 750 words, formatted as clean short lines separated by newlines so captions flow one line at a time) in ${langMeta.label}. ${langMeta.scriptGuidance}
CRITICAL:
- Start DIRECTLY with the poetic lines or verified opening words. Do NOT include any introduction, preamble, biography, or phrases like "In this poem..." or "Today we read...".
- When verified opening lines are provided, open with those exact words and continue seamlessly in the same spirit, imagery, and philosophy as an extended original literary homage (never falsely claiming original lines are verbatim quotations).
- Write 28 to 40 lyrical lines or short poetic sentences separated by single newlines, each easy to read as one quiet subtitle caption (8 to 16 words per line).
- Do NOT use em-dashes, en-dashes, or underscores.`,
        input: [
          `Author: ${writer.name} (${writer.years}, ${writer.lang})`,
          `Work: ${workTitle || writer.works[0]}`,
          `Philosophy: ${writer.philosophy}`,
          `Themes: ${writer.themes}`,
          openingExcerpt ? `Verified opening lines to begin with verbatim:\n${openingExcerpt}` : '',
          `\nDeliver the full 5+ minute line-by-line poetic reading now.`,
        ].filter(Boolean).join('\n'),
      });

      const text = (interaction.output_text || '').trim().replace(/[—–]/g, ', ');
      if (!text) {
        res.status(502).json({ error: 'Could not prepare this reading right now.' });
        return;
      }
      res.json({
        writerId: writer.id,
        writerName: writer.name,
        workTitle: workTitle || writer.works[0],
        language,
        direction: langMeta.dir,
        script: text,
        disclosure: 'Direct reading / inspired passage',
      });
    } catch (error) {
      const { status, message } = parseApiError(error);
      res.status(status).json({ error: message });
    }
  });

  // Single-speaker or dual-speaker Gemini Studio TTS synthesis
  app.post('/api/speak', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
        res.status(503).json({
          error: 'Studio Voice requires GEMINI_API_KEY to be configured in Settings > Secrets.',
        });
        return;
      }

      const body = req.body ?? {};
      const dialogue = Array.isArray(body.dialogue) ? body.dialogue : [];
      const singleText = typeof body.text === 'string' ? body.text.trim() : '';
      const language = typeof body.language === 'string' && LANGUAGE_INSTRUCTIONS[body.language]
        ? body.language
        : 'en';
      const langMeta = LANGUAGE_INSTRUCTIONS[language];

      // Single-speaker mode (for Visual Poem or Writer Reading Cinema)
      if (singleText && dialogue.length === 0) {
        const interaction = await audioAi.interactions.create({
          model: 'gemini-3.8-flash-lite-tts',
          input: [
            {
              type: 'text',
              text: singleText.slice(0, 3200),
              annotations: [
                {
                  type: 'speech_metadata',
                  style: `Slow, unhurried, deeply clear and human poetic recitation with gentle warmth, natural breathing, and deliberate calm pauses between lines and sentences. Never rush. Language: ${langMeta.label}.`,
                },
              ],
            },
          ],
          response_format: { type: 'audio' },
          generation_config: {
            speech_config: [
              {
                language: langMeta.bcp47,
                voice: 'Kore',
              },
            ],
          },
          store: false,
        });

        const audio = interaction.output_audio;
        if (!audio?.data) {
          res.status(502).json({
            error: 'Studio voice synthesis returned no audio data. Please try again in a moment.',
          });
          return;
        }
        res.json({
          audioBase64: audio.data,
          mimeType: audio.mime_type || 'audio/wav',
          model: 'gemini-3.8-flash-lite-tts',
          language: langMeta.bcp47,
        });
        return;
      }

      if (dialogue.length === 0) {
        res.status(400).json({ error: 'No dialogue turns or text provided for voice synthesis.' });
        return;
      }

      const safeTurns = dialogue
        .slice(0, 16)
        .filter((t: { text?: string }) => t && typeof t.text === 'string' && t.text.trim().length > 0)
        .map((t: { speaker?: string; text: string; styleCue?: string }) => {
          const isTariq = t.speaker === 'tariq';
          const speakerLabel = isTariq ? 'Tariq' : 'Nadia';
          const styleBase = isTariq
            ? 'Slow, unhurried, warm and grounded human voice, clear diction, gentle natural breath and reflective pauses between sentences, intimate late-night literary conversation, never rushed'
            : 'Slow, unhurried, tender and clear human voice, contemplative warmth, delicate natural pauses between thoughts, intimate late-night literary conversation, never rushed';
          return {
            type: 'text' as const,
            text: `${speakerLabel}: ${t.text.trim()}`,
            annotations: [
              {
                type: 'speech_metadata' as const,
                speaker: speakerLabel,
                style: `${styleBase}${t.styleCue ? `, ${t.styleCue}` : ''}. Language: ${langMeta.label}.`,
              },
            ],
          };
        });

      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-tts',
        input: safeTurns,
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: {
            speakers: [
              { speaker: 'Nadia', voice: 'Kore' },
              { speaker: 'Tariq', voice: 'Charon' },
            ],
          },
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({
          error: 'Studio voice synthesis returned no audio data for this conversation. Please try again.',
        });
        return;
      }

      res.json({
        audioBase64: audio.data,
        mimeType: audio.mime_type || 'audio/wav',
        model: 'gemini-3.8-flash-tts',
        language: langMeta.bcp47,
      });
    } catch (error) {
      const { status, message } = parseApiError(error);
      res.status(status).json({ error: message });
    }
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API endpoint not found.' });
        return;
      }
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Echoes Within listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Echoes Within server:', err);
  process.exit(1);
});
