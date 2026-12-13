import React, { useMemo, useState } from "react";
import { ArrowRight, Check, Mic, Search, SlidersHorizontal, Volume2 } from "lucide-react";
import { LANGUAGES } from "../data/languages";
import { LanguageRegion, PageRoute } from "../types/translator";

interface FeaturesPageProps {
  onNavigate: (page: PageRoute) => void;
  onLaunchWithLanguage: (targetLang: string, sampleText?: string) => void;
}

const REGIONS: LanguageRegion[] = [
  "All",
  "Indic",
  "European",
  "East Asian",
  "Middle Eastern",
  "Southeast Asian",
  "African & Other",
];

const WRITING_DEMOS = [
  {
    id: "formal",
    label: "Formal",
    source: "Can you send me the updated contract by tomorrow?",
    output: "Could you kindly forward the revised agreement at your earliest convenience tomorrow?",
    note: "Elevated courtesy and formal phrasing suitable for legal or official correspondence.",
  },
  {
    id: "professional",
    label: "Professional",
    source: "We had a few delays, so the launch is moved to Friday.",
    output: "Due to minor scheduling adjustments, the product launch has been rescheduled to Friday.",
    note: "Executive clarity that preserves transparency and stakeholder confidence.",
  },
  {
    id: "informal",
    label: "Informal",
    source: "I appreciate your assistance with today's presentation.",
    output: "Thanks so much for helping me out with today's presentation!",
    note: "Warm, conversational register suited for teammates and friends.",
  },
  {
    id: "grammar",
    label: "Grammar Fix",
    source: "Yesterday I go to Chennai office and meet with client team for discuss plan.",
    output: "Yesterday I went to the Chennai office and met with the client team to discuss the plan.",
    note: "Tense consistency, article insertion, and infinitive structure corrected before translation.",
  },
];

export const FeaturesPage: React.FC<FeaturesPageProps> = ({
  onNavigate,
  onLaunchWithLanguage,
}) => {
  const [selectedRegion, setSelectedRegion] = useState<LanguageRegion>("All");
  const [search, setSearch] = useState("");
  const [activeDemo, setActiveDemo] = useState(WRITING_DEMOS[0].id);

  const filteredLanguages = useMemo(() => {
    const q = search.trim().toLowerCase();
    return LANGUAGES.filter((lang) => {
      const matchesRegion = selectedRegion === "All" || lang.region === selectedRegion;
      const matchesQuery =
        !q ||
        lang.name.toLowerCase().includes(q) ||
        lang.nativeName.toLowerCase().includes(q) ||
        lang.code.toLowerCase().includes(q);
      return matchesRegion && matchesQuery;
    });
  }, [selectedRegion, search]);

  const currentDemo = WRITING_DEMOS.find((d) => d.id === activeDemo) || WRITING_DEMOS[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-20">
      {/* Header */}
      <div className="max-w-3xl space-y-4">
        <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
          Platform Features
        </p>
        <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
          Smart linguistic intelligence built into every translation
        </h2>
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
          Beyond word-for-word replacement, Fluentora refines grammar, adapts tone, preserves
          cultural idioms, and speaks translated phrases aloud across 58 global languages.
        </p>
      </div>

      {/* Smart AI Writing & Tone Demonstration */}
      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-6 sm:p-10 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="flex items-center gap-2 text-sm font-semibold text-indigo-600 dark:text-indigo-400">
              <SlidersHorizontal className="w-4 h-4" />
              <span>01. Smart AI Writing & Register Engine</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Grammar correction, tone shifting, and context preservation
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 w-fit">
            {WRITING_DEMOS.map((demo) => (
              <button
                key={demo.id}
                type="button"
                onClick={() => setActiveDemo(demo.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeDemo === demo.id
                    ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {demo.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-6 space-y-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Original Input
            </span>
            <p className="text-base text-slate-800 dark:text-slate-200 leading-relaxed">
              {currentDemo.source}
            </p>
          </div>
          <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/30 p-6 space-y-2">
            <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
              Fluentora Output ({currentDemo.label})
            </span>
            <p className="text-base font-medium text-slate-900 dark:text-white leading-relaxed">
              {currentDemo.output}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 pt-2">{currentDemo.note}</p>
          </div>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/70 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-6 text-sm text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-2">
              <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Grammar correction
            </span>
            <span className="inline-flex items-center gap-2">
              <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Formal & informal modes
            </span>
            <span className="inline-flex items-center gap-2">
              <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Pronunciation guides
            </span>
          </div>
          <button
            type="button"
            onClick={() => onLaunchWithLanguage("ta", currentDemo.source)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            <span>Test this sentence in Translator</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Voice & Export Capabilities */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-7 space-y-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Mic className="w-5 h-5" />
          </div>
          <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            02. Speech-to-Text Voice Dictation
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Dictate sentences directly through your microphone. Fluentora captures real-time speech
            or transcribes recorded audio clips cleanly into the source panel for instant translation.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-7 space-y-4">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Volume2 className="w-5 h-5" />
          </div>
          <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            03. Neural Text-to-Speech & TXT Exports
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Hear natural pronunciation for both source and translated passages, review phonetic
            transliteration, and download clean TXT files containing full translation notes.
          </p>
        </div>
      </section>

      {/* 58+ Languages Interactive Directory */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
              58 Supported Languages
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Browse supported scripts and launch directly
            </h2>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter languages..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {REGIONS.map((reg) => (
            <button
              key={reg}
              type="button"
              onClick={() => setSelectedRegion(reg)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                selectedRegion === reg
                  ? "bg-indigo-600 text-white"
                  : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {reg}
            </button>
          ))}
        </div>

        {filteredLanguages.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No languages matched "{search}".
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {filteredLanguages.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => onLaunchWithLanguage(lang.code)}
                className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:border-indigo-400 dark:hover:border-indigo-600 p-4 text-left transition-all"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate">
                    {lang.name}
                  </span>
                  <span className="font-mono-tabular text-xs text-slate-400 uppercase shrink-0">
                    {lang.code}
                  </span>
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-400 mt-1 truncate">
                  {lang.nativeName}
                </div>
                <div className="text-xs text-slate-400 dark:text-slate-500 mt-2">
                  {lang.region}
                </div>
              </button>
            ))}
          </div>
        )}

        <div className="pt-4 flex justify-center">
          <button
            type="button"
            onClick={() => onNavigate("translator")}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 shadow-md"
          >
            <span>Open AI Translator</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
