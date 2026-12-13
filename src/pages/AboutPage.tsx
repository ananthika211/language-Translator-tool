import React from "react";
import { ArrowUp, Globe2, Lock, MessageSquareText } from "lucide-react";
import { PageRoute } from "../types/translator";

interface AboutPageProps {
  onNavigate: (section: PageRoute) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-14">
      <div className="max-w-3xl space-y-4">
        <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
          About Fluentora
        </p>
        <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
          Designed to make cross-border communication effortless and culturally accurate
        </h2>
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
          Fluentora combines modern neural language models with practical linguistic controls so
          students, travelers, researchers, and global product teams can communicate across 58
          languages without losing nuance or tone.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-7 space-y-3">
          <Globe2 className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            01. Deep Indic & Global Support
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            First-class support for Tamil, Hindi, Malayalam, Telugu, Kannada, Bengali, and Marathi
            alongside French, German, Spanish, Japanese, Korean, Chinese, and Arabic.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-7 space-y-3">
          <MessageSquareText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            02. Register & Context Fidelity
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Respects honorifics, polite forms, and idiomatic intent. Switch cleanly between Formal,
            Informal, and Professional communication styles.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-7 space-y-3">
          <Lock className="w-6 h-6 text-violet-600 dark:text-violet-400" />
          <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            03. Secure API & Local Privacy
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            All AI translation and speech requests are routed through secure server endpoints while
            your saved translation history and favorites remain strictly in your browser.
          </p>
        </div>
      </div>

      {/* Proof / Outcome Band */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-3">
          <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
            Real-World Localization Impact
          </p>
          <blockquote className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
            “Switching our regional documentation from literal dictionary tools to Fluentora’s
            formal Tamil and Hindi register mode cut review cycles by 60% in three months.”
          </blockquote>
          <div className="text-sm text-slate-600 dark:text-slate-400 pt-1">
            <span className="font-semibold text-slate-900 dark:text-white">Priya Sundaram</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>Head of Product Localization, Meridian Commerce</span>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-end gap-4">
          <div className="grid grid-cols-2 gap-4 w-full">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4">
              <div className="font-display text-2xl font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
                -60%
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Faster editorial turnaround
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4">
              <div className="font-display text-2xl font-bold tabular-nums text-blue-600 dark:text-blue-400">
                100%
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Browser-local privacy
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("translator")}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 whitespace-nowrap"
          >
            <span>Jump to Translator</span>
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
