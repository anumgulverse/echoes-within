import { useEffect, useState } from 'react';
import { LanguageCode } from '../types';
import { LANGUAGES_BY_CODE, UI_STRINGS } from '../data/languages';
import { SoundWaveCanvas } from './SoundWaveCanvas';

interface ComposingInterludeProps {
  uiLanguage: LanguageCode;
  responseLanguage: LanguageCode;
}

export function ComposingInterlude({ uiLanguage, responseLanguage }: ComposingInterludeProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const strings = UI_STRINGS[uiLanguage];
  const uiMeta = LANGUAGES_BY_CODE[uiLanguage];
  const responseMeta = LANGUAGES_BY_CODE[responseLanguage];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev < 4 ? prev + 1 : 4));
    }, 1800);
    return () => window.clearInterval(timer);
  }, []);

  const currentStage = strings.composing.stages[activeIndex] ?? strings.composing.stages[0];

  return (
    <section
      aria-live="polite"
      className="relative z-10 mx-auto flex min-h-[calc(100vh-73px)] max-w-3xl flex-col items-center justify-center px-6 py-20 text-center animate-stage-enter"
    >
      <div className="w-full max-w-lg">
        <SoundWaveCanvas isPlaying={true} activeSpeaker="nadia" analyser={null} mode="browser-prototype" />
      </div>

      <h2
        className={`mt-8 text-[#F5F0E6] ${
          uiLanguage === 'en'
            ? 'font-display text-3xl font-medium sm:text-4xl'
            : `${uiMeta.displayFontClass} text-3xl sm:text-4xl`
        }`}
        dir={uiMeta.direction}
      >
        {strings.composing.heading}
      </h2>

      <p
        className={`mt-3 max-w-xl text-[#9D9688] ${
          uiLanguage === 'en' ? 'font-prose text-sm leading-relaxed sm:text-base' : `${uiMeta.fontClass} text-base`
        }`}
        dir={uiMeta.direction}
      >
        {strings.composing.subtitle}
      </p>

      {/* Single unified progress sequence — not five chatbot boxes */}
      <div className="mt-10 w-full max-w-xl border-t border-[#F5F0E6]/10 pt-8">
        <div className="flex items-center justify-center gap-3">
          {strings.composing.stages.map((st, idx) => (
            <div key={st.role} className="flex items-center gap-3">
              <span
                className={`h-1.5 transition-all duration-500 ${
                  idx === activeIndex
                    ? 'w-10 bg-[#C9A45C]'
                    : idx < activeIndex
                    ? 'w-5 bg-[#C9A45C]/55'
                    : 'w-5 bg-[#F5F0E6]/15'
                }`}
              />
            </div>
          ))}
        </div>

        <div className="mt-7 min-h-[84px]" dir={uiMeta.direction}>
          <p
            className={`text-[#DFBE7C] ${
              uiLanguage === 'en' ? 'font-display text-2xl italic' : `${uiMeta.displayFontClass} text-2xl`
            }`}
          >
            {String(activeIndex + 1).padStart(2, '0')}. {currentStage.role}
          </p>
          <p
            className={`mt-2 text-[#C8C0B0] ${
              uiLanguage === 'en' ? 'font-prose text-sm sm:text-base' : `${uiMeta.fontClass} text-base`
            }`}
          >
            {currentStage.note}
          </p>
        </div>

        <p className="mt-6 font-sans text-xs text-[#9D9688]">
          Composing in <span className={responseMeta.code === 'en' ? '' : responseMeta.fontClass}>{responseMeta.nativeName}</span>
        </p>
      </div>
    </section>
  );
}
