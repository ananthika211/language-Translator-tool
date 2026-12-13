import React from "react";
import { motion } from "motion/react";
import { ArrowDown } from "lucide-react";
import { LANGUAGES, POPULAR_LANGUAGE_CODES } from "../data/languages";
import { PageRoute } from "../types/translator";
import { HeroIllustration } from "../components/HeroIllustration";

interface HomePageProps {
  onNavigate: (section: PageRoute) => void;
  onLaunchWithLanguage: (targetLang: string, sampleText?: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onLaunchWithLanguage }) => {
  const featuredLanguages = LANGUAGES.filter((l) => POPULAR_LANGUAGE_CODES.includes(l.code));

  return (
    <section className="ambient-hero-bg border-b border-slate-200/70 dark:border-slate-800/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-stretch">
          {/* Left Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-6 flex flex-col justify-center space-y-6"
          >
            <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
              Neural Translation · 58 Languages · Context-Aware AI
            </p>

            <h1
              className="font-display font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.08]"
              style={{ fontSize: "clamp(2.35rem, 4.4vw, 3.85rem)", textWrap: "balance" }}
            >
              Every Language,{" "}
              <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-600 dark:from-indigo-400 dark:via-violet-400 dark:to-blue-400 bg-clip-text text-transparent">
                One Platform.
              </span>
            </h1>

            <p className="text-lg sm:text-xl font-medium text-slate-700 dark:text-slate-200 max-w-xl leading-relaxed">
              Translate the world with the power of AI.
            </p>

            <p className="text-base text-slate-600 dark:text-slate-400 max-w-xl leading-relaxed">
              Communicate naturally across Indic, European, East Asian, and Middle Eastern
              languages with automatic detection, grammar correction, tone adaptation, and
              real-time voice output.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate("translator")}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl text-base font-semibold text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 shadow-lg shadow-indigo-600/25 transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <span>Get Started</span>
                <ArrowDown className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate("features")}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-base font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Explore Smart Tools</span>
              </button>
            </div>

            {/* Quick Featured Language Launch Chips */}
            <div className="pt-3 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
                Quick launch:
              </span>
              {featuredLanguages.slice(0, 7).map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onLaunchWithLanguage(lang.code)}
                  className="px-2.5 py-1 rounded-lg text-xs font-medium bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  {lang.name}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Right Animated Illustration Column */}
          <div className="lg:col-span-6 flex items-center">
            <HeroIllustration onTrySample={(code, text) => onLaunchWithLanguage(code, text)} />
          </div>
        </div>

        {/* Full-width 4-Column Platform Metric Strip */}
        <div className="mt-14 pt-10 border-t border-slate-200/80 dark:border-slate-800/80 grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="font-display text-2xl sm:text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
              58+ Languages
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Indic, European, East Asian, and RTL scripts
            </p>
          </div>
          <div>
            <div className="font-display text-2xl sm:text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
              4 Writing Styles
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Standard, Formal, Informal, and Professional
            </p>
          </div>
          <div>
            <div className="font-display text-2xl sm:text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
              Voice & Audio
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Speech-to-text dictation and neural playback
            </p>
          </div>
          <div>
            <div className="font-display text-2xl sm:text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
              Private History
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Favorites and TXT exports stored locally
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
