import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { LANGUAGES } from "../data/languages";
import { LanguageRegion } from "../types/translator";

interface LanguageSelectProps {
  value: string;
  onChange: (code: string) => void;
  allowAuto?: boolean;
  detectedLanguageName?: string;
  label: string;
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

export const LanguageSelect: React.FC<LanguageSelectProps> = ({
  value,
  onChange,
  allowAuto = false,
  detectedLanguageName,
  label,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState<LanguageRegion>("All");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => searchInputRef.current?.focus(), 40);
    } else {
      setQuery("");
      setRegion("All");
    }
  }, [open]);

  const selectedLang = useMemo(
    () => LANGUAGES.find((l) => l.code === value),
    [value]
  );

  const filteredLanguages = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LANGUAGES.filter((lang) => {
      const matchesRegion = region === "All" || lang.region === region;
      const matchesQuery =
        !q ||
        lang.name.toLowerCase().includes(q) ||
        lang.nativeName.toLowerCase().includes(q) ||
        lang.code.toLowerCase().includes(q);
      return matchesRegion && matchesQuery;
    });
  }, [query, region]);

  const displayLabel =
    value === "auto"
      ? detectedLanguageName
        ? `Auto Detect · ${detectedLanguageName}`
        : "Auto Detect"
      : selectedLang
        ? selectedLang.name
        : "Select Language";

  const displayNative =
    value === "auto"
      ? "Automatic"
      : selectedLang
        ? selectedLang.nativeName
        : "";

  return (
    <div ref={containerRef} className="relative flex-1 min-w-0">
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full h-12 px-4 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 hover:border-indigo-300 dark:hover:border-indigo-700 flex items-center justify-between gap-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        <div className="min-w-0 flex items-baseline gap-2 truncate">
          <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
            {displayLabel}
          </span>
          {displayNative && displayNative !== displayLabel && (
            <span className="text-xs text-slate-500 dark:text-slate-400 truncate hidden sm:inline">
              {displayNative}
            </span>
          )}
        </div>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-150 ${
            open ? "rotate-180 text-indigo-500" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 sm:w-[440px] max-w-[92vw] mt-2 z-50 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl shadow-slate-900/15 dark:shadow-black/50 overflow-hidden">
          <div className="p-3 border-b border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 58+ languages (e.g. Tamil, French, 日本語)..."
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
              {REGIONS.map((reg) => (
                <button
                  key={reg}
                  type="button"
                  onClick={() => setRegion(reg)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    region === reg
                      ? "bg-indigo-600 text-white"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  {reg}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-72 overflow-y-auto p-2 space-y-0.5">
            {allowAuto && !query.trim() && region === "All" && (
              <button
                type="button"
                onClick={() => {
                  onChange("auto");
                  setOpen(false);
                }}
                className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between text-left text-sm transition-colors ${
                  value === "auto"
                    ? "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold"
                    : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                }`}
              >
                <div>
                  <span>Auto Detect</span>
                  <span className="ml-2 text-xs text-slate-500 dark:text-slate-400 font-normal">
                    Identify source language automatically
                  </span>
                </div>
                {value === "auto" && <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />}
              </button>
            )}

            {filteredLanguages.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                No languages matched "{query}"
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                {filteredLanguages.map((lang) => {
                  const selected = value === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        onChange(lang.code);
                        setOpen(false);
                      }}
                      className={`px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-left transition-colors ${
                        selected
                          ? "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300"
                          : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{lang.name}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {lang.nativeName}
                        </div>
                      </div>
                      {selected && (
                        <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
