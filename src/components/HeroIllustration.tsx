import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeftRight, Volume2, ArrowRight } from "lucide-react";

interface HeroSample {
  sourceCode: string;
  sourceLabel: string;
  sourceText: string;
  targetCode: string;
  targetLabel: string;
  targetText: string;
  pronunciation: string;
}

const HERO_SAMPLES: HeroSample[] = [
  {
    sourceCode: "EN",
    sourceLabel: "English",
    sourceText: "Good morning! Let us collaborate across borders seamlessly.",
    targetCode: "TA",
    targetLabel: "Tamil",
    targetText: "காலை வணக்கம்! எல்லைகளைக் கடந்து தடையின்றி இணைந்து பணியாற்றுவோம்.",
    pronunciation: "Kālai vaṇakkam! Ellaikaḷaik kaṭantu taṭaiyiṉṟi iṇaintu paṇiyāṟṟuvōm.",
  },
  {
    sourceCode: "EN",
    sourceLabel: "English",
    sourceText: "Our product launch begins tomorrow at nine in Paris.",
    targetCode: "FR",
    targetLabel: "French",
    targetText: "Le lancement de notre produit commence demain à neuf heures à Paris.",
    pronunciation: "Luh lahns-mahn duh not-ruh proh-dwee koh-mahns duh-mahn.",
  },
  {
    sourceCode: "EN",
    sourceLabel: "English",
    sourceText: "Thank you for joining our global engineering summit today.",
    targetCode: "JA",
    targetLabel: "Japanese",
    targetText: "本日はグローバルエンジニアリングサミットにご参加いただきありがとうございます。",
    pronunciation: "Honjitsu wa gurōbaru enjiniaringu samitto ni gosanka itadaki arigatō gozaimasu.",
  },
];

interface HeroIllustrationProps {
  onTrySample: (targetCode: string, text: string) => void;
}

export const HeroIllustration: React.FC<HeroIllustrationProps> = ({ onTrySample }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SAMPLES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const current = HERO_SAMPLES[activeIndex];

  return (
    <div className="relative w-full h-full min-h-[380px] flex items-center justify-center select-none">
      {/* Ambient gradient backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-4 rounded-[32px] bg-gradient-to-br from-indigo-500/15 via-violet-500/10 to-blue-500/20 dark:from-indigo-500/25 dark:via-violet-500/15 dark:to-blue-500/25 blur-2xl"
      />

      {/* Main Layered Glass Showcase */}
      <div className="relative w-full max-w-xl">
        {/* Top Floating Auto-Detect Header Bar */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mx-auto w-fit mb-5 px-4 py-2 rounded-2xl glass-surface border border-indigo-200/70 dark:border-indigo-700/40 shadow-sm flex items-center gap-3"
        >
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Auto Detect</span>
          <span className="w-9 h-5 rounded-full bg-gradient-to-r from-indigo-600 to-blue-600 p-0.5 flex items-center justify-end">
            <span className="w-4 h-4 rounded-full bg-white shadow-sm" />
          </span>
        </motion.div>

        {/* Two-Panel Floating Translation Visual */}
        <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
          {/* Source Card */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45 }}
            className="glass-surface rounded-2xl border border-slate-200/90 dark:border-slate-700/70 p-5 shadow-xl shadow-indigo-950/5 dark:shadow-black/30 flex flex-col justify-between min-h-[210px]"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="font-mono-tabular text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    {current.sourceCode}
                  </span>
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {current.sourceLabel}
                  </span>
                </div>
                <Volume2 className="w-4 h-4 text-slate-400 dark:text-slate-500" />
              </div>

              <AnimatePresence mode="wait">
                <motion.p
                  key={current.sourceText}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                  className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 font-medium"
                >
                  {current.sourceText}
                </motion.p>
              </AnimatePresence>
            </div>

            {/* Animated Audio Waveform */}
            <div className="mt-5 pt-3 border-t border-slate-200/70 dark:border-slate-700/60 flex items-center gap-1.5">
              {[0.4, 0.9, 0.6, 1, 0.5, 0.85, 0.45, 0.75, 0.55, 0.9, 0.4, 0.7].map((h, i) => (
                <motion.span
                  key={i}
                  animate={{ scaleY: [0.45, h, 0.45] }}
                  transition={{
                    duration: 1.4,
                    repeat: Infinity,
                    delay: i * 0.08,
                    ease: "easeInOut",
                  }}
                  style={{ originY: 0.5 }}
                  className="h-5 flex-1 rounded-full bg-gradient-to-t from-indigo-500 to-blue-400 opacity-75"
                />
              ))}
            </div>
          </motion.div>

          {/* Center Swap Floating Orb */}
          <div className="hidden sm:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
            <motion.button
              type="button"
              onClick={() => setActiveIndex((prev) => (prev + 1) % HERO_SAMPLES.length)}
              whileHover={{ scale: 1.08, rotate: 180 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.2 }}
              aria-label="Preview next language pair"
              className="w-11 h-11 rounded-full bg-gradient-to-br from-indigo-600 via-violet-600 to-blue-600 text-white shadow-lg shadow-indigo-600/30 flex items-center justify-center border-2 border-white dark:border-slate-900"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </motion.button>
          </div>

          {/* Target Card */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45 }}
            className="glass-surface rounded-2xl border border-indigo-200/80 dark:border-indigo-800/60 p-5 shadow-xl shadow-indigo-950/5 dark:shadow-black/30 flex flex-col justify-between min-h-[210px]"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="font-mono-tabular text-xs font-semibold text-blue-600 dark:text-blue-400">
                    {current.targetCode}
                  </span>
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {current.targetLabel}
                  </span>
                </div>
                <Volume2 className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={current.targetText}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-2"
                >
                  <p className="text-sm leading-relaxed text-slate-900 dark:text-white font-medium">
                    {current.targetText}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 italic leading-snug">
                    {current.pronunciation}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Tone · Professional</span>
              <span className="font-mono-tabular text-indigo-600 dark:text-indigo-400">58 Languages</span>
            </div>
          </motion.div>
        </div>

        {/* Bottom Floating Action + Sample Switcher */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
            {HERO_SAMPLES.map((sample, idx) => (
              <button
                key={sample.targetCode}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  idx === activeIndex
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {sample.targetLabel}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              onTrySample(
                current.targetCode === "TA" ? "ta" : current.targetCode === "FR" ? "fr" : "ja",
                current.sourceText
              )
            }
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 shadow-md shadow-indigo-600/25 transition-all whitespace-nowrap shrink-0"
          >
            <span>Try this in Translator</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
