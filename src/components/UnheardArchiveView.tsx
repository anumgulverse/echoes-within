import { useEffect, useState } from 'react';
import { Trash2, Sparkles, Check, AlertCircle, HeartHandshake } from 'lucide-react';
import { LanguageCode, UnheardCategory, UnheardEntry } from '../types';
import { LANGUAGE_LIST } from '../data/languages';

interface UnheardArchiveViewProps {
  onInspireStory: (entry: UnheardEntry) => void;
}

const CATEGORIES: { id: UnheardCategory; label: string }[] = [
  { id: 'saying', label: 'Family Saying' },
  { id: 'folk-story', label: 'Folk Story' },
  { id: 'memory', label: 'Childhood Memory' },
  { id: 'untranslatable', label: 'Untranslatable Phrase' },
  { id: 'lullaby', label: 'Lullaby / Song' },
];

const TOKEN_STORAGE_KEY = 'echoes_unheard_tokens';

function getSavedTokens(): Record<string, string> {
  try {
    const raw = window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveToken(id: string, token: string) {
  try {
    const map = getSavedTokens();
    map[id] = token;
    window.sessionStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

function getCategoryLabel(cat: UnheardCategory): string {
  return CATEGORIES.find((c) => c.id === cat)?.label || 'Memory';
}

function getLangLabel(lang: LanguageCode | 'mixed'): string {
  if (lang === 'mixed') return 'Mixed Languages';
  return LANGUAGE_LIST.find((l) => l.code === lang)?.englishName || lang;
}

export function UnheardArchiveView({ onInspireStory }: UnheardArchiveViewProps) {
  const [entries, setEntries] = useState<UnheardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCat, setFilterCat] = useState<string>('all');
  const [myTokens, setMyTokens] = useState<Record<string, string>>({});

  // Contribution form
  const [text, setText] = useState('');
  const [meaningNote, setMeaningNote] = useState('');
  const [regionContext, setRegionContext] = useState('');
  const [category, setCategory] = useState<UnheardCategory>('saying');
  const [language, setLanguage] = useState<LanguageCode | 'mixed'>('pa');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [contributorName, setContributorName] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'error' | 'ok'; msg: string } | null>(null);

  useEffect(() => {
    setMyTokens(getSavedTokens());
    fetch('/api/unheard')
      .then((r) => (r.ok ? r.json() : { entries: [] }))
      .then((data) => {
        if (Array.isArray(data.entries)) setEntries(data.entries);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!consentGiven) {
      setFeedback({ kind: 'error', msg: 'Please check the consent box so we know you wish to share this with others.' });
      return;
    }
    if (text.trim().length < 4) {
      setFeedback({ kind: 'error', msg: 'Please write a short saying, memory, or expression first.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/unheard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text.trim(),
          meaningNote: meaningNote.trim(),
          regionContext: regionContext.trim(),
          category,
          language,
          isAnonymous,
          contributorName: isAnonymous ? '' : contributorName.trim(),
          consentGiven,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ kind: 'error', msg: data.error || 'Could not save your contribution right now.' });
        return;
      }
      if (data.entry && data.deleteToken) {
        saveToken(data.entry.id, data.deleteToken);
        setMyTokens((prev) => ({ ...prev, [data.entry.id]: data.deleteToken }));
        setEntries((prev) => [data.entry, ...prev]);
      }
      setText('');
      setMeaningNote('');
      setRegionContext('');
      setConsentGiven(false);
      setFeedback({ kind: 'ok', msg: 'Saved to The Unheard Archive. Thank you for preserving this memory.' });
    } catch {
      setFeedback({ kind: 'error', msg: 'Unable to reach the server to save right now.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    const token = myTokens[id];
    if (!token) return;
    try {
      const res = await fetch(`/api/unheard/${id}`, {
        method: 'DELETE',
        headers: { 'x-delete-token': token },
      });
      if (res.ok) {
        setEntries((prev) => prev.filter((e) => e.id !== id));
      }
    } catch {
      // ignore
    }
  };

  const filtered = filterCat === 'all' ? entries : entries.filter((e) => e.category === filterCat);

  const textDir =
    language === 'en' ? 'ltr' : language === 'mixed' ? 'auto' : 'rtl';
  const textFontClass =
    language === 'ps'
      ? 'script-ps'
      : language === 'ur' || language === 'pa'
      ? 'script-ur'
      : 'font-prose';

  return (
    <section className="relative z-10 mx-auto max-w-6xl px-6 py-12 lg:py-16 animate-stage-enter">
      <div className="max-w-2xl">
        <h2 className="font-display text-4xl font-medium tracking-tight text-[#F5F0E6] sm:text-5xl">
          The Unheard Archive
        </h2>
        <p className="mt-2 font-prose text-base text-[#C8C0B0]">
          Preserve a memory, saying, lullaby, or folk story for others.
        </p>
      </div>

      {/* Contribution Form */}
      <form onSubmit={handleSubmit} className="dreamy-surface mt-10 border border-[#C9A45C]/25 p-6 sm:p-8">
        <div className="flex items-center gap-2.5 text-[#DFBE7C]">
          <HeartHandshake className="h-5 w-5" />
          <h3 className="font-display text-2xl font-medium text-[#F5F0E6]">
            Contribute a Memory or Expression
          </h3>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="unheard-cat" className="mb-2 block font-sans text-xs text-[#9D9688]">
              Type of contribution
            </label>
            <select
              id="unheard-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as UnheardCategory)}
              className="w-full border border-[#F5F0E6]/18 bg-[#0B1220] px-3 py-2.5 font-sans text-sm text-[#F5F0E6] focus:border-[#C9A45C] focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="unheard-lang" className="mb-2 block font-sans text-xs text-[#9D9688]">
              Language
            </label>
            <select
              id="unheard-lang"
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode | 'mixed')}
              className="w-full border border-[#F5F0E6]/18 bg-[#0B1220] px-3 py-2.5 font-sans text-sm text-[#F5F0E6] focus:border-[#C9A45C] focus:outline-none"
            >
              {LANGUAGE_LIST.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.englishName} ({l.nativeName})
                </option>
              ))}
              <option value="mixed">Mixed Languages</option>
            </select>
          </div>
        </div>

        <div className="mt-5">
          <label htmlFor="unheard-text" className="mb-2 block font-sans text-xs text-[#9D9688]">
            Your memory, saying, story, or phrase
          </label>
          <textarea
            id="unheard-text"
            rows={4}
            maxLength={1500}
            value={text}
            onChange={(e) => setText(e.target.value)}
            dir={textDir === 'auto' ? 'auto' : textDir}
            placeholder="Write it the way it is remembered at home..."
            className={`w-full resize-y border border-[#F5F0E6]/18 bg-[#0B1220]/65 px-4 py-3 text-base text-[#F5F0E6] placeholder-[#9D9688]/60 focus:border-[#C9A45C] focus:outline-none ${textFontClass}`}
          />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="unheard-meaning" className="mb-2 block font-sans text-xs text-[#9D9688]">
              Meaning or feeling behind it (optional)
            </label>
            <input
              id="unheard-meaning"
              type="text"
              maxLength={600}
              value={meaningNote}
              onChange={(e) => setMeaningNote(e.target.value)}
              placeholder="Explain its warmth or untranslatable nuance..."
              className="w-full border border-[#F5F0E6]/18 bg-[#0B1220]/65 px-3 py-2.5 font-prose text-sm text-[#F5F0E6] placeholder-[#9D9688]/60 focus:border-[#C9A45C] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="unheard-region" className="mb-2 block font-sans text-xs text-[#9D9688]">
              Place or era (optional)
            </label>
            <input
              id="unheard-region"
              type="text"
              maxLength={100}
              value={regionContext}
              onChange={(e) => setRegionContext(e.target.value)}
              placeholder="e.g., Peshawar, Lahore, rural Punjab, 1980s"
              className="w-full border border-[#F5F0E6]/18 bg-[#0B1220]/65 px-3 py-2.5 font-sans text-sm text-[#F5F0E6] placeholder-[#9D9688]/60 focus:border-[#C9A45C] focus:outline-none"
            />
          </div>
        </div>

        {/* Anonymous toggle & contributor name */}
        <div className="mt-6 flex flex-wrap items-center gap-6">
          <label className="inline-flex cursor-pointer items-center gap-2.5 font-sans text-xs text-[#C8C0B0]">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="h-4 w-4 accent-[#C9A45C]"
            />
            <span>Share anonymously</span>
          </label>

          {!isAnonymous && (
            <input
              type="text"
              value={contributorName}
              onChange={(e) => setContributorName(e.target.value)}
              maxLength={48}
              placeholder="Your name or family credit"
              className="border-b border-[#F5F0E6]/25 bg-transparent px-2 py-1 font-sans text-sm text-[#F5F0E6] placeholder-[#9D9688]/60 focus:border-[#C9A45C] focus:outline-none"
            />
          )}
        </div>

        {/* Explicit sharing consent */}
        <div className="mt-4">
          <label className="inline-flex cursor-pointer items-start gap-2.5 font-sans text-xs leading-relaxed text-[#C8C0B0]">
            <input
              type="checkbox"
              checked={consentGiven}
              onChange={(e) => setConsentGiven(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#C9A45C]"
            />
            <span>
              I explicitly consent to saving this short memory or expression in The Unheard Archive so other visitors can read it and generate literary reflections inspired by it.
            </span>
          </label>
        </div>

        {feedback && (
          <div
            role="alert"
            className={`mt-5 flex items-start gap-2.5 border px-4 py-3 font-sans text-xs ${
              feedback.kind === 'error'
                ? 'border-[#D9826C]/45 bg-[#2A1816]/65 text-[#F4D0C7]'
                : 'border-[#C9A45C]/45 bg-[#1B2638]/75 text-[#DFBE7C]'
            }`}
          >
            {feedback.kind === 'error' ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <Check className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{feedback.msg}</span>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="min-h-[44px] cursor-pointer bg-[#C9A45C] px-7 py-2.5 font-sans text-sm font-medium text-[#0B1220] transition-colors hover:bg-[#DFBE7C] disabled:opacity-60"
          >
            {submitting ? 'Saving...' : 'Preserve in Archive'}
          </button>
        </div>
      </form>

      {/* Filter & Saved Community Contributions */}
      <div className="mt-14">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F5F0E6]/10 pb-5">
          <h3 className="font-display text-3xl text-[#F5F0E6]">Preserved Voices</h3>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFilterCat('all')}
              className={`min-h-[34px] cursor-pointer rounded-full border px-3 py-1 font-sans text-xs transition-colors ${
                filterCat === 'all'
                  ? 'border-[#C9A45C] bg-[#C9A45C]/18 text-[#DFBE7C]'
                  : 'border-[#F5F0E6]/15 text-[#C8C0B0]'
              }`}
            >
              All ({entries.length})
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setFilterCat(c.id)}
                className={`min-h-[34px] cursor-pointer rounded-full border px-3 py-1 font-sans text-xs transition-colors ${
                  filterCat === c.id
                    ? 'border-[#C9A45C] bg-[#C9A45C]/18 text-[#DFBE7C]'
                    : 'border-[#F5F0E6]/15 text-[#C8C0B0]'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="py-12 text-center font-prose text-sm text-[#9D9688]">Loading preserved voices...</p>
        ) : filtered.length === 0 ? (
          <div className="py-14 text-center">
            <p className="font-display text-2xl italic text-[#C8C0B0]">
              The archive is quiet right now, waiting for its first preserved voice.
            </p>
            <p className="mt-2 font-sans text-xs text-[#9D9688]">
              Share a saying, lullaby, or memory above to begin preserving cultural heritage here.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
            {filtered.map((entry) => {
              const isRtl = entry.language === 'ur' || entry.language === 'pa' || entry.language === 'ps';
              const entryFont =
                entry.language === 'ps'
                  ? 'script-ps'
                  : entry.language === 'ur' || entry.language === 'pa'
                  ? 'script-ur'
                  : 'font-prose';
              const canDelete = Boolean(myTokens[entry.id]);

              return (
                <article
                  key={entry.id}
                  className="dreamy-surface flex flex-col justify-between border border-[#F5F0E6]/12 p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-sans text-xs text-[#9D9688]">
                      <span className="text-[#C9A45C]">{getCategoryLabel(entry.category)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{getLangLabel(entry.language)}</span>
                      {entry.regionContext && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{entry.regionContext}</span>
                        </>
                      )}
                    </div>

                    <p
                      dir={isRtl ? 'rtl' : 'auto'}
                      className={`mt-4 text-lg text-[#F5F0E6] ${entryFont} ${
                        isRtl ? 'text-right text-xl' : 'leading-relaxed'
                      }`}
                    >
                      {entry.text}
                    </p>

                    {entry.meaningNote && (
                      <p className="mt-3 font-prose text-sm italic leading-relaxed text-[#C8C0B0]">
                        {entry.meaningNote}
                      </p>
                    )}
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#F5F0E6]/10 pt-4">
                    <span className="font-sans text-xs text-[#9D9688]">
                      Shared by {entry.contributorName}
                    </span>

                    <div className="flex items-center gap-3">
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => handleDelete(entry.id)}
                          aria-label="Delete your contribution"
                          className="cursor-pointer text-[#9D9688] transition-colors hover:text-[#D9826C]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onInspireStory(entry)}
                        className="inline-flex cursor-pointer items-center gap-1.5 font-sans text-xs text-[#DFBE7C] transition-colors hover:text-[#FFF0CE]"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Create Story</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
