import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { LanguageCode } from '../types';
import { LANGUAGE_LIST, LANGUAGES_BY_CODE, UI_STRINGS } from '../data/languages';

const HERO_IMAGE = '/src/assets/images/echoes_entrance_hero_1797756852757.jpg';

interface EntranceViewProps {
  uiLanguage: LanguageCode;
  onSelectLanguageQuick: (code: LanguageCode) => void;
  onBegin: () => void;
  onHowToUse: () => void;
}

export function EntranceView({
  uiLanguage,
  onSelectLanguageQuick,
  onBegin,
  onHowToUse,
}: EntranceViewProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const strings = UI_STRINGS[uiLanguage];
  const langMeta = LANGUAGES_BY_CODE[uiLanguage];

  return (
    <section className="relative flex min-h-[calc(100vh-73px)] flex-col justify-between overflow-hidden">
      {/* Full-bleed atmospheric arched courtyard lantern backdrop with gentle drift */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {!imgFailed ? (
          <img
            src={HERO_IMAGE}
            alt="Serene midnight blue arched courtyard reflecting a warm lantern over still water"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="animate-ken-burns h-full w-full object-cover object-center opacity-58"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[#0E182B] via-[#0B1220] to-[#1A1A22]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1220] via-[#0B1220]/66 to-[#0B1220]/50" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1220]/82 via-[#0B1220]/40 to-transparent" />

        {/* Delicate drifting celestial orbital rings */}
        <div className="animate-slow-spin absolute -right-40 top-1/2 h-[540px] w-[540px] -translate-y-1/2 rounded-full border border-[#DFBE7C]/15 sm:h-[680px] sm:w-[680px]">
          <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#DFBE7C]/70 shadow-[0_0_12px_rgba(223,190,124,0.8)]" />
        </div>
        <div className="animate-slow-spin-reverse absolute -right-24 top-1/2 h-[420px] w-[420px] -translate-y-1/2 rounded-full border border-dashed border-[#F5F0E6]/10 sm:h-[520px] sm:w-[520px]" />
      </div>

      {/* Main Focal Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6 py-20 lg:py-28">
        <div className={`max-w-3xl animate-stage-enter ${langMeta.direction === 'rtl' ? 'ms-auto text-right' : 'text-left'}`}>
          <h1
            className="font-display font-medium text-[#F5F0E6] tracking-tight"
            style={{
              fontSize: 'clamp(3rem, 7vw, 5.5rem)',
              lineHeight: 1.04,
              textWrap: 'balance',
            }}
          >
            Echoes Within
          </h1>

          <p
            className={`mt-6 text-[#DFBE7C] ${
              uiLanguage === 'en'
                ? 'font-display text-2xl italic leading-snug sm:text-3xl'
                : `${langMeta.displayFontClass} text-2xl sm:text-3xl`
            }`}
            dir={langMeta.direction}
          >
            {strings.entrance.tagline}
          </p>

          <p
            className={`mt-6 max-w-2xl text-[#C8C0B0] ${
              uiLanguage === 'en'
                ? 'font-prose text-base leading-relaxed sm:text-lg'
                : `${langMeta.fontClass} text-lg sm:text-xl`
            }`}
            dir={langMeta.direction}
          >
            {strings.entrance.subtitle}
          </p>

          <div
            className={`mt-10 flex flex-wrap items-center gap-6 ${
              langMeta.direction === 'rtl' ? 'justify-end' : 'justify-start'
            }`}
          >
            <button
              type="button"
              onClick={onBegin}
              className={`group inline-flex min-h-[48px] cursor-pointer items-center gap-3 bg-[#C9A45C] px-8 py-3 text-base font-medium text-[#0B1220] transition-colors duration-200 hover:bg-[#DFBE7C] whitespace-nowrap shrink-0 ${
                uiLanguage === 'en' ? 'font-sans tracking-wide' : `${langMeta.fontClass} leading-relaxed`
              }`}
            >
              <span>{strings.entrance.beginBtn}</span>
              <ArrowRight
                className={`h-4 w-4 transition-transform duration-200 ${
                  langMeta.direction === 'rtl'
                    ? 'rotate-180 group-hover:-translate-x-1'
                    : 'group-hover:translate-x-1'
                }`}
              />
            </button>

            <button
              type="button"
              onClick={onHowToUse}
              className="cursor-pointer border border-[#F5F0E6]/25 bg-[#0D1524]/45 px-7 py-3 font-sans text-sm tracking-wide text-[#F5F0E6] backdrop-blur-sm transition-colors duration-200 hover:border-[#C9A45C]/70 hover:text-[#DFBE7C] whitespace-nowrap shrink-0 min-h-[48px]"
            >
              How to Use
            </button>
          </div>
        </div>
      </div>

      {/* Quiet bottom language ribbon with creator credit */}
      <div className="relative z-10 border-t border-[#F5F0E6]/10 bg-[#0B1220]/70 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-sans text-xs text-[#DFBE7C]">
              Created by Anum Gul
            </span>
            <span className="text-[#9D9688]" aria-hidden="true">·</span>
            <span
              className={`text-xs text-[#9D9688] ${
                uiLanguage === 'en' ? 'font-sans tracking-wide' : `${langMeta.fontClass} text-sm`
              }`}
              dir={langMeta.direction}
            >
              {strings.entrance.languagesLabel}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {LANGUAGE_LIST.map((lang) => {
              const selected = lang.code === uiLanguage;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onSelectLanguageQuick(lang.code)}
                  dir={lang.direction}
                  className={`cursor-pointer border-b pb-0.5 text-base transition-colors duration-200 whitespace-nowrap shrink-0 ${
                    lang.fontClass
                  } ${
                    lang.code === 'en' ? 'text-sm font-sans' : 'leading-relaxed'
                  } ${
                    selected
                      ? 'border-[#C9A45C] text-[#DFBE7C]'
                      : 'border-transparent text-[#C8C0B0] hover:text-[#F5F0E6]'
                  }`}
                >
                  {lang.nativeName}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
