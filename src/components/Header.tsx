import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppStage, LanguageCode } from '../types';
import { LANGUAGES_BY_CODE } from '../data/languages';

interface HeaderProps {
  stage: AppStage;
  uiLanguage: LanguageCode;
  onNavigate: (nextStage: AppStage) => void;
}

export function Header({ stage, uiLanguage, onNavigate }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const langMeta = LANGUAGES_BY_CODE[uiLanguage];

  const navItems: { id: AppStage; label: string }[] = [
    { id: 'entrance', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'language', label: 'Listening Room' },
    { id: 'poem', label: 'Visual Poem' },
    { id: 'archive', label: 'Literary Archive' },
    { id: 'unheard', label: 'Unheard Archive' },
  ];

  const handleSelect = (next: AppStage) => {
    setMobileMenuOpen(false);
    onNavigate(next);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#F5F0E6]/10 bg-[#0B1220]/78 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-4">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('entrance')}
          className="cursor-pointer font-display text-2xl font-medium tracking-wide text-[#F5F0E6] transition-colors duration-200 hover:text-[#DFBE7C] whitespace-nowrap shrink-0"
        >
          Echoes Within
        </button>

        {/* Zone 2: Ordered single-line navigation links */}
        <nav aria-label="Primary" className="hidden items-center gap-5 lg:gap-7 md:flex">
          {navItems.map((item) => {
            const isActive =
              stage === item.id ||
              (item.id === 'language' &&
                (stage === 'write' || stage === 'composing' || stage === 'listening'));
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`cursor-pointer border-b pb-0.5 font-sans text-xs lg:text-sm tracking-wide transition-colors duration-200 whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'border-[#C9A45C] text-[#DFBE7C]'
                    : 'border-transparent text-[#C8C0B0] hover:border-[#F5F0E6]/30 hover:text-[#F5F0E6]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Mobile menu toggle */}
        <button
          type="button"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[#F5F0E6]/15 text-[#F5F0E6] transition-colors hover:border-[#C9A45C]/60 md:hidden"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#F5F0E6]/10 bg-[#0B1220]/98 px-6 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {navItems.map((item) => {
              const isActive =
                stage === item.id ||
                (item.id === 'language' &&
                  (stage === 'write' || stage === 'composing' || stage === 'listening'));
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  dir={langMeta.direction}
                  className={`min-h-[44px] w-full cursor-pointer border-b border-[#F5F0E6]/5 px-1 font-sans text-base transition-colors ${
                    langMeta.direction === 'rtl' ? 'text-right' : 'text-left'
                  } ${isActive ? 'text-[#DFBE7C]' : 'text-[#C8C0B0] hover:text-[#F5F0E6]'}`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
