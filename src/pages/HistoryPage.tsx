import React, { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Search,
  Star,
  Trash2,
  Volume2,
} from "lucide-react";
import { HistoryItem, PageRoute } from "../types/translator";
import { downloadHistoryReportTxt, downloadTranslationTxt } from "../utils/storage";
import { findLanguageByCode } from "../data/languages";

interface HistoryPageProps {
  items: HistoryItem[];
  onToggleFavorite: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
  onLoadIntoTranslator: (item: HistoryItem) => void;
  onNavigate: (page: PageRoute) => void;
  onNotify: (type: "success" | "error" | "info", title: string, description?: string) => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({
  items,
  onToggleFavorite,
  onDeleteItem,
  onClearAll,
  onLoadIntoTranslator,
  onNavigate,
  onNotify,
}) => {
  const [tab, setTab] = useState<"all" | "favorites">("all");
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const favoritesCount = useMemo(
    () => items.filter((item) => item.isFavorite).length,
    [items]
  );

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (tab === "favorites" && !item.isFavorite) return false;
      if (!q) return true;
      return (
        item.sourceText.toLowerCase().includes(q) ||
        item.translatedText.toLowerCase().includes(q) ||
        item.sourceLangName.toLowerCase().includes(q) ||
        item.targetLangName.toLowerCase().includes(q)
      );
    });
  }, [items, tab, search]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      onNotify("success", "Translation copied");
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      onNotify("error", "Clipboard access unavailable");
    }
  };

  const handleSpeak = (item: HistoryItem) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      onNotify("error", "Audio playback unavailable in this browser");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(item.translatedText);
    const meta = findLanguageByCode(item.targetLang);
    if (meta?.speechLocale) {
      utterance.lang = meta.speechLocale;
    }
    window.speechSynthesis.speak(utterance);
  };

  const handleDownloadItem = (item: HistoryItem) => {
    downloadTranslationTxt({
      sourceText: item.sourceText,
      translatedText: item.translatedText,
      sourceLangName: item.sourceLangName,
      targetLangName: item.targetLangName,
      tone: item.tone,
      pronunciation: item.pronunciation,
      improvedSentence: item.improvedSentence,
      contextNotes: item.contextNotes,
    });
    onNotify("success", "Downloaded TXT file");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Translation History & Favorites
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Saved locally in your browser for instant recall, copying, and TXT export.
          </p>
        </div>

        {items.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                downloadHistoryReportTxt(filteredItems);
                onNotify("success", "Exported history report", `${filteredItems.length} entries saved as TXT.`);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Report</span>
            </button>

            {confirmClear ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-rose-600 dark:text-rose-400 font-medium">
                  Clear all {items.length} items?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                  }}
                  className="px-3 py-2 rounded-xl text-xs font-semibold bg-rose-600 text-white hover:bg-rose-500"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-3 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-rose-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear History</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 w-fit">
          <button
            type="button"
            onClick={() => setTab("all")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === "all"
                ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            All Translations ({items.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("favorites")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === "favorites"
                ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Favorites ({favoritesCount})
          </button>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search saved translations or languages..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* List / Empty State */}
      {filteredItems.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-12 text-center space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            {tab === "favorites"
              ? "No favorite translations yet"
              : items.length === 0
                ? "Your translation history is empty"
                : "No translations matched your search"}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            {tab === "favorites"
              ? "Click the star icon in the Translator or on any history entry to save key translations here."
              : "Use the AI Translator and click Translate & Save to keep your important translations handy."}
          </p>
          <button
            type="button"
            onClick={() => onNavigate("translator")}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500"
          >
            <span>Open AI Translator</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {item.sourceLangName} → {item.targetLangName}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize">{item.tone}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">
                    {new Date(item.timestamp).toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(item.id)}
                    aria-label={item.isFavorite ? "Remove from favorites" : "Add to favorites"}
                    title={item.isFavorite ? "Unfavorite" : "Add to favorites"}
                    className={`p-2 rounded-xl border transition-colors ${
                      item.isFavorite
                        ? "border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-500"
                        : "border-slate-200 dark:border-slate-700 text-slate-500 hover:text-amber-500"
                    }`}
                  >
                    <Star className={`w-4 h-4 ${item.isFavorite ? "fill-amber-500" : ""}`} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSpeak(item)}
                    title="Listen to translation"
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopy(item.id, item.translatedText)}
                    title="Copy translation"
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                  >
                    {copiedId === item.id ? (
                      <Check className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadItem(item)}
                    title="Download TXT"
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onLoadIntoTranslator(item)}
                    title="Open in Translator"
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors whitespace-nowrap"
                  >
                    Open
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    aria-label="Delete translation"
                    title="Delete item"
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <span className="text-xs font-medium text-slate-400 block mb-1">Source</span>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {item.sourceText}
                  </p>
                </div>
                <div>
                  <span className="text-xs font-medium text-indigo-500 dark:text-indigo-400 block mb-1">
                    Translation
                  </span>
                  <p className="text-sm font-medium text-slate-900 dark:text-white leading-relaxed whitespace-pre-wrap">
                    {item.translatedText}
                  </p>
                  {item.pronunciation && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 italic mt-1.5">
                      {item.pronunciation}
                    </p>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
