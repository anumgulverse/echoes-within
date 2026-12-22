import { ArrowRight, Check } from 'lucide-react';
import { LanguageCode } from '../types';
import { LANGUAGE_LIST, LANGUAGES_BY_CODE, UI_STRINGS } from '../data/languages';

interface LanguageSelectionViewProps {
  uiLanguage: LanguageCode;
  responseLanguage: LanguageCode;
  onSelectUiLanguage: (code: LanguageCode) => void;
  onSelectResponseLanguage: (code: LanguageCode) => void;
  onContinue: () => void;
}

export function LanguageSelectionView({
  uiLanguage,
  responseLanguage,
  onSelectUiLanguage,
  onSelectResponseLanguage,
  onContinue,
}: LanguageSelectionViewProps) {
  const strings = UI_STRINGS[uiLanguage];
  const uiMeta = LANGUAGES_BY_CODE[uiLanguage];

  return (
    <section className="relative z-10 mx-auto max-w-5xl px-6 py-16 lg:py-24 animate-stage-enter">
      <div className={`mx-auto max-w-2xl ${uiMeta.direction === 'rtl' ? 'text-right' : 'text-center'}`}>
        <p className="mb-3 font-sans text-xs tracking-wide text-[#DFBE7C]">
          Listening Room
        </p>
        <h2
          className={`text-[#F5F0E6] ${
            uiLanguage === 'en'
              ? 'font-display text-4xl font-medium tracking-tight sm:text-5xl'
              : `${uiMeta.displayFontClass} text-3xl sm:text-4xl`
          }`}
          dir={uiMeta.direction}
          style={{ textWrap: 'balance' }}
        >
          {strings.languageStage.heading}
        </h2>
        <p
          className={`mt-5 text-[#C8C0B0] ${
            uiLanguage === 'en'
              ? 'font-prose text-base leading-relaxed sm:text-lg'
              : `${uiMeta.fontClass} text-lg`
          }`}
          dir={uiMeta.direction}
        >
          {strings.languageStage.subheading}
        </p>
      </div>

      {/* Interface language selection grid */}
      <div className="mt-14">
        <p
          className={`mb-5 text-xs text-[#9D9688] ${
            uiLanguage === 'en' ? 'font-sans tracking-wide' : `${uiMeta.fontClass} text-sm text-right`
          }`}
          dir={uiMeta.direction}
        >
          {strings.languageStage.uiLabel}
        </p>

        <div className="grid grid-cols-1 gap-px border border-[#F5F0E6]/10 bg-[#F5F0E6]/10 sm:grid-cols-2">
          {LANGUAGE_LIST.map((lang) => {
            const isSelected = lang.code === uiLanguage;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => {
                  onSelectUiLanguage(lang.code);
                  onSelectResponseLanguage(lang.code);
                }}
                dir={lang.direction}
                className={`group flex min-h-[168px] cursor-pointer flex-col justify-between p-8 text-left transition-colors duration-200 ${
                  lang.direction === 'rtl' ? 'text-right' : 'text-left'
                } ${
                  isSelected
                    ? 'bg-[#162135] text-[#F5F0E6]'
                    : 'bg-[#0D1524] text-[#C8C0B0] hover:bg-[#121C2F]'
                }`}
              >
                <div className="flex w-full items-start justify-between gap-4">
                  <div>
                    <div
                      className={`text-3xl font-medium ${
                        lang.code === 'en' ? 'font-display' : lang.displayFontClass
                      } ${isSelected ? 'text-[#DFBE7C]' : 'text-[#F5F0E6]'}`}
                    >
                      {lang.nativeName}
                    </div>
                    <div className="mt-2 font-sans text-xs text-[#9D9688]">
                      <span>{lang.englishName}</span>
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span className={lang.code === 'en' ? '' : lang.fontClass}>{lang.scriptName}</span>
                    </div>
                  </div>
                  <span
                    aria-hidden="true"
                    className={`flex h-7 w-7 shrink-0 items-center justify-center border transition-colors ${
                      isSelected
                        ? 'border-[#C9A45C] bg-[#C9A45C] text-[#0B1220]'
                        : 'border-[#F5F0E6]/20 text-transparent'
                    }`}
                  >
                    <Check className="h-4 w-4" />
                  </span>
                </div>

                <p
                  className={`mt-6 text-sm ${
                    lang.code === 'en'
                      ? 'font-prose italic text-[#C8C0B0]'
                      : `${lang.fontClass} text-base text-[#C8C0B0]`
                  }`}
                >
                  {lang.sampleLine}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Independent response language preference */}
      <div className="mt-12 border-t border-[#F5F0E6]/10 pt-8">
        <div
          className={`flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between ${
            uiMeta.direction === 'rtl' ? 'sm:flex-row-reverse' : ''
          }`}
        >
          <span
            className={`text-sm text-[#C8C0B0] ${
              uiLanguage === 'en' ? 'font-sans' : uiMeta.fontClass
            }`}
            dir={uiMeta.direction}
          >
            {strings.languageStage.responseLabel}
          </span>

          <div className="flex flex-wrap items-center gap-2">
            {LANGUAGE_LIST.map((lang) => {
              const active = lang.code === responseLanguage;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onSelectResponseLanguage(lang.code)}
                  dir={lang.direction}
                  className={`min-h-[40px] cursor-pointer border px-4 py-1.5 text-sm transition-colors duration-200 whitespace-nowrap shrink-0 ${
                    lang.code === 'en' ? 'font-sans' : `${lang.fontClass} leading-relaxed`
                  } ${
                    active
                      ? 'border-[#C9A45C] bg-[#C9A45C]/15 text-[#DFBE7C]'
                      : 'border-[#F5F0E6]/15 bg-transparent text-[#C8C0B0] hover:border-[#F5F0E6]/35 hover:text-[#F5F0E6]'
                  }`}
                >
                  {lang.nativeName}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className={`mt-14 flex ${uiMeta.direction === 'rtl' ? 'justify-start' : 'justify-end'}`}>
        <button
          type="button"
          onClick={onContinue}
          className={`group inline-flex min-h-[48px] cursor-pointer items-center gap-3 bg-[#C9A45C] px-8 py-3 text-base font-medium text-[#0B1220] transition-colors duration-200 hover:bg-[#DFBE7C] whitespace-nowrap shrink-0 ${
            uiLanguage === 'en' ? 'font-sans tracking-wide' : `${uiMeta.fontClass} leading-relaxed`
          }`}
        >
          <span>{strings.languageStage.continueBtn}</span>
          <ArrowRight
            className={`h-4 w-4 transition-transform duration-200 ${
              uiMeta.direction === 'rtl'
                ? 'rotate-180 group-hover:-translate-x-1'
                : 'group-hover:translate-x-1'
            }`}
          />
        </button>
      </div>
    </section>
  );
}
