import { Trash2 } from 'lucide-react';
import { ServerHealth } from '../types';

interface AboutThesisViewProps {
  serverHealth?: ServerHealth | null;
  onEraseSession: () => void;
}

export function AboutThesisView({ onEraseSession }: AboutThesisViewProps) {
  return (
    <section className="relative z-10 mx-auto max-w-3xl px-6 py-16 lg:py-24 animate-stage-enter">
      <div className="border-b border-[#F5F0E6]/10 pb-8">
        <p className="font-sans text-xs text-[#DFBE7C]">
          Created by Anum Gul
        </p>
        <h2 className="mt-3 font-display text-4xl font-medium text-[#F5F0E6] sm:text-5xl">
          About Echoes Within
        </h2>
      </div>

      <div className="dreamy-surface animate-card-glow mt-10 border border-[#F5F0E6]/10 p-8 sm:p-10">
        <p className="font-prose text-lg leading-[1.9] text-[#F5F0E6]">
          Start by picking a language and writing whatever is on your mind in English, Urdu, Punjabi (Shahmukhi), or Pashto. Name your two listeners, hear them talk through your thoughts in the Listening Room with soft rain, breeze, or chimes underneath, and follow every word as it plays. Turn your writing into a moving Visual Poem to drag, combine, and save, listen to full readings inside the Literary Archive, or share a family saying, memory, or folk story inside The Unheard Archive.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#F5F0E6]/10 pt-6">
          <p className="max-w-md font-sans text-xs leading-relaxed text-[#9D9688]">
            Echoes Within is a creative literary space, not therapy. Personal writing in the Writing Space is never saved automatically.
          </p>

          <button
            type="button"
            onClick={onEraseSession}
            className="inline-flex cursor-pointer items-center gap-2 border border-[#F5F0E6]/20 px-4 py-2 font-sans text-xs text-[#F5F0E6] transition-colors hover:border-[#D9826C]/70 hover:text-[#D9826C]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear session</span>
          </button>
        </div>
      </div>
    </section>
  );
}
