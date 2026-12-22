import { useState } from 'react';
import { ArrowRight, Trash2, AlertCircle, Sparkles } from 'lucide-react';
import { CustomSpeakerNames, InterpretationTone, LanguageCode } from '../types';
import { LANGUAGE_LIST, LANGUAGES_BY_CODE, UI_STRINGS } from '../data/languages';

const WRITING_IMAGE = '/src/assets/images/echoes_writing_paper_1797756852594.jpg';

interface WritingSpaceViewProps {
  uiLanguage: LanguageCode;
  responseLanguage: LanguageCode;
  tone: InterpretationTone;
  writing: string;
  speakerNames: CustomSpeakerNames;
  errorMessage: string | null;
  onChangeWriting: (val: string) => void;
  onChangeResponseLanguage: (code: LanguageCode) => void;
  onChangeTone: (tone: InterpretationTone) => void;
  onChangeSpeakerNames: (names: CustomSpeakerNames) => void;
  onClearWriting: () => void;
  onOpenVisualPoem: () => void;
  onSubmit: () => void;
  focusWriterName?: string | null;
}

function detectDominantDirection(text: string, fallback: 'ltr' | 'rtl'): 'ltr' | 'rtl' {
  const rtlChars = (text.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g) || []).length;
  const latinChars = (text.match(/[A-Za-z]/g) || []).length;
  if (rtlChars === 0 && latinChars === 0) return fallback;
  return rtlChars >= latinChars ? 'rtl' : 'ltr';
}

export function WritingSpaceView({
  uiLanguage,
  responseLanguage,
  tone,
  writing,
  speakerNames,
  errorMessage,
  onChangeWriting,
  onChangeResponseLanguage,
  onChangeTone,
  onChangeSpeakerNames,
  onClearWriting,
  onOpenVisualPoem,
  onSubmit,
  focusWriterName,
}: WritingSpaceViewProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const strings = UI_STRINGS[uiLanguage];
  const uiMeta = LANGUAGES_BY_CODE[uiLanguage];
  const responseMeta = LANGUAGES_BY_CODE[responseLanguage];

  const inputDir = detectDominantDirection(writing, uiMeta.direction);
  const inputScriptClass =
    inputDir === 'ltr'
      ? 'script-en'
      : responseLanguage === 'ps' || uiLanguage === 'ps'
      ? 'script-ps'
      : 'script-ur';

  const handleComposeClick = () => {
    if (writing.trim().length < 3) {
      setLocalError(strings.writeStage.emptyError);
      return;
    }
    setLocalError(null);
    onSubmit();
  };

  const activeError = localError || errorMessage;
  const tones: InterpretationTone[] = ['reflective', 'poetic', 'philosophical'];

  return (
    <section className="relative min-h-[calc(100vh-73px)] overflow-hidden">
      {/* Subtle candlelit desk atmospheric backdrop */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-22">
        {!imgFailed ? (
          <img
            src={WRITING_IMAGE}
            alt="Quiet midnight slate desk with handmade cotton paper and brass inkwell"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-center"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-b from-[#0E1626] to-[#0B1220]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B1220]/90 via-[#0B1220]/82 to-[#0B1220]" />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl px-6 py-14 lg:py-20 animate-stage-enter">
        {/* Main poetic invitation */}
        <div className={uiMeta.direction === 'rtl' ? 'text-right' : 'text-left'}>
          {focusWriterName && (
            <p className="mb-3 font-sans text-xs text-[#C9A45C]">
              Reflecting alongside {focusWriterName}
            </p>
          )}
          <h2
            className={`text-[#F5F0E6] ${
              uiLanguage === 'en'
                ? 'font-display text-4xl font-medium tracking-tight sm:text-5xl'
                : `${uiMeta.displayFontClass} text-3xl sm:text-5xl`
            }`}
            dir={uiMeta.direction}
            style={{ textWrap: 'balance' }}
          >
            {strings.writeStage.invitation}
          </h2>
          <p
            className={`mt-4 max-w-2xl text-[#C8C0B0] ${
              uiLanguage === 'en'
                ? 'font-prose text-base leading-relaxed'
                : `${uiMeta.fontClass} text-lg`
            }`}
            dir={uiMeta.direction}
          >
            {strings.writeStage.helper}
          </p>
        </div>

        {/* Writing Sanctuary Sheet */}
        <div className="dreamy-surface mt-10 border border-[#C9A45C]/30">
          <textarea
            value={writing}
            onChange={(e) => {
              onChangeWriting(e.target.value);
              if (localError && e.target.value.trim().length >= 3) setLocalError(null);
            }}
            dir={inputDir}
            rows={8}
            maxLength={4000}
            aria-label={strings.writeStage.invitation}
            placeholder={strings.writeStage.placeholder}
            className={`w-full resize-y bg-transparent px-6 py-8 text-[#F5F0E6] placeholder-[#9D9688]/65 focus:outline-none sm:px-8 sm:text-xl ${inputScriptClass} ${
              inputDir === 'rtl' ? 'text-xl sm:text-2xl' : 'text-lg leading-relaxed'
            }`}
          />

          {/* Quiet utility footer inside writing sheet */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#F5F0E6]/10 px-6 py-3 sm:px-8">
            <span className="font-sans text-xs tabular-nums text-[#9D9688]">
              {writing.length} / 4000 {strings.writeStage.charCount}
            </span>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={onOpenVisualPoem}
                className="inline-flex cursor-pointer items-center gap-1.5 font-sans text-xs text-[#DFBE7C] transition-colors hover:text-[#FFF1D0] whitespace-nowrap shrink-0"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Visual Poem</span>
              </button>

              {writing.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onClearWriting();
                    setLocalError(null);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-sans text-xs text-[#C8C0B0] transition-colors hover:text-[#DFBE7C] whitespace-nowrap shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{strings.writeStage.eraseBtn}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Gentle starting doorways */}
        <div className={`mt-6 ${uiMeta.direction === 'rtl' ? 'text-right' : 'text-left'}`}>
          <p className={`mb-2.5 text-xs text-[#9D9688] ${uiLanguage === 'en' ? 'font-sans' : uiMeta.fontClass}`}>
            {strings.writeStage.startersLabel}
          </p>
          <div className={`flex flex-col gap-2 ${uiMeta.direction === 'rtl' ? 'items-end' : 'items-start'}`}>
            {strings.writeStage.starters.map((starter, idx) => {
              const starterDir = detectDominantDirection(starter, uiMeta.direction);
              const starterClass =
                starterDir === 'rtl' ? (uiLanguage === 'ps' ? 'script-ps' : 'script-ur') : 'script-en italic';
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    onChangeWriting(starter);
                    setLocalError(null);
                  }}
                  dir={starterDir}
                  className={`cursor-pointer border-b border-transparent pb-0.5 text-sm text-[#C8C0B0] transition-colors hover:border-[#C9A45C]/50 hover:text-[#F5F0E6] ${starterClass} ${
                    starterDir === 'rtl' ? 'text-right text-base' : 'text-left'
                  }`}
                >
                  {starter}
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom names for both conversational voices */}
        <div className="dreamy-surface mt-10 border border-[#F5F0E6]/10 p-6">
          <p className="font-sans text-xs text-[#DFBE7C]">
            Name your two voices (optional)
          </p>
          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="voice-name-reflective" className="mb-1.5 block font-sans text-xs text-[#9D9688]">
                Reflective Voice
              </label>
              <input
                id="voice-name-reflective"
                type="text"
                maxLength={28}
                dir="auto"
                value={speakerNames.reflective}
                onChange={(e) =>
                  onChangeSpeakerNames({ ...speakerNames, reflective: e.target.value })
                }
                placeholder={responseMeta.speakerNames.nadia}
                className="w-full border-b border-[#F5F0E6]/20 bg-transparent py-2 font-prose text-base text-[#F5F0E6] placeholder-[#9D9688]/60 focus:border-[#C9A45C] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="voice-name-companion" className="mb-1.5 block font-sans text-xs text-[#9D9688]">
                Literary Companion
              </label>
              <input
                id="voice-name-companion"
                type="text"
                maxLength={28}
                dir="auto"
                value={speakerNames.companion}
                onChange={(e) =>
                  onChangeSpeakerNames({ ...speakerNames, companion: e.target.value })
                }
                placeholder={responseMeta.speakerNames.tariq}
                className="w-full border-b border-[#F5F0E6]/20 bg-transparent py-2 font-prose text-base text-[#F5F0E6] placeholder-[#9D9688]/60 focus:border-[#C9A45C] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Response Language & Listening Lens Controls */}
        <div className="mt-8 grid grid-cols-1 gap-8 border-t border-[#F5F0E6]/10 pt-8 md:grid-cols-2">
          {/* Response language switcher */}
          <div className={uiMeta.direction === 'rtl' ? 'text-right' : 'text-left'}>
            <label
              className={`mb-3 block text-xs text-[#9D9688] ${
                uiLanguage === 'en' ? 'font-sans tracking-wide' : `${uiMeta.fontClass} text-sm`
              }`}
            >
              {strings.writeStage.responseLangLabel}
            </label>
            <div className={`flex flex-wrap gap-2 ${uiMeta.direction === 'rtl' ? 'justify-end' : 'justify-start'}`}>
              {LANGUAGE_LIST.map((lang) => {
                const active = lang.code === responseLanguage;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => onChangeResponseLanguage(lang.code)}
                    dir={lang.direction}
                    className={`min-h-[40px] cursor-pointer rounded-full border px-3.5 py-1.5 text-sm transition-colors whitespace-nowrap shrink-0 ${
                      lang.code === 'en' ? 'font-sans' : `${lang.fontClass} leading-relaxed`
                    } ${
                      active
                        ? 'border-[#C9A45C] bg-[#C9A45C]/18 text-[#DFBE7C]'
                        : 'border-[#F5F0E6]/15 text-[#C8C0B0] hover:border-[#F5F0E6]/35 hover:text-[#F5F0E6]'
                    }`}
                  >
                    {lang.nativeName}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Listening lens selector */}
          <div className={uiMeta.direction === 'rtl' ? 'text-right' : 'text-left'}>
            <label
              className={`mb-3 block text-xs text-[#9D9688] ${
                uiLanguage === 'en' ? 'font-sans tracking-wide' : `${uiMeta.fontClass} text-sm`
              }`}
            >
              {strings.writeStage.toneLabel}
            </label>
            <div className={`flex flex-wrap gap-2 ${uiMeta.direction === 'rtl' ? 'justify-end' : 'justify-start'}`}>
              {tones.map((t) => {
                const active = t === tone;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => onChangeTone(t)}
                    title={strings.writeStage.tones[t].hint}
                    className={`min-h-[40px] cursor-pointer rounded-full border px-3.5 py-1.5 text-sm transition-colors whitespace-nowrap shrink-0 ${
                      uiLanguage === 'en' ? 'font-sans' : `${uiMeta.fontClass} leading-relaxed`
                    } ${
                      active
                        ? 'border-[#C9A45C] bg-[#C9A45C]/18 text-[#DFBE7C]'
                        : 'border-[#F5F0E6]/15 text-[#C8C0B0] hover:border-[#F5F0E6]/35 hover:text-[#F5F0E6]'
                    }`}
                  >
                    {strings.writeStage.tones[t].label}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 font-sans text-xs text-[#9D9688]">
              {strings.writeStage.tones[tone].hint}
            </p>
          </div>
        </div>

        {/* Inline error feedback */}
        {activeError && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 border border-[#D9826C]/45 bg-[#2A1816]/70 px-4 py-3 text-sm text-[#F4D0C7]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D9826C]" />
            <p className="font-sans leading-relaxed">{activeError}</p>
          </div>
        )}

        {/* Submit & Privacy line */}
        <div
          className={`mt-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between ${
            uiMeta.direction === 'rtl' ? 'sm:flex-row-reverse' : ''
          }`}
        >
          <p
            className={`max-w-md text-xs text-[#9D9688] ${
              uiLanguage === 'en' ? 'font-sans leading-relaxed' : `${uiMeta.fontClass} text-sm text-right`
            }`}
            dir={uiMeta.direction}
          >
            {strings.writeStage.privacyNote}
          </p>

          <button
            type="button"
            onClick={handleComposeClick}
            className={`group inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-3 bg-[#C9A45C] px-8 py-3 text-sm font-medium text-[#0B1220] transition-colors duration-200 hover:bg-[#DFBE7C] whitespace-nowrap shrink-0 ${
              uiLanguage === 'en' ? 'font-sans tracking-wide' : `${uiMeta.fontClass} text-base leading-relaxed`
            }`}
          >
            <span>{strings.writeStage.composeBtn}</span>
            <span className="text-xs opacity-75">
              ({responseMeta.nativeName})
            </span>
            <ArrowRight
              className={`h-4 w-4 transition-transform duration-200 ${
                uiMeta.direction === 'rtl'
                  ? 'rotate-180 group-hover:-translate-x-1'
                  : 'group-hover:translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>
    </section>
  );
}
