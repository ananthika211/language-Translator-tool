import { HistoryItem } from "../types/translator";

const HISTORY_KEY = "linguaflow_history_v1";
const THEME_KEY = "linguaflow_theme";
const MAX_HISTORY_ITEMS = 100;

export function loadHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(items: HistoryItem[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, MAX_HISTORY_ITEMS)));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function getSavedTheme(): "light" | "dark" {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") return saved;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
  } catch {
    // Ignore
  }
  return "light";
}

export function persistTheme(theme: "light" | "dark"): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore
  }
}

export function downloadTranslationTxt(params: {
  sourceText: string;
  translatedText: string;
  sourceLangName: string;
  targetLangName: string;
  tone?: string;
  pronunciation?: string;
  improvedSentence?: string;
  contextNotes?: string;
}): void {
  const lines = [
    "Fluentora – Smart Language Translator",
    `Exported: ${new Date().toLocaleString()}`,
    `Pair: ${params.sourceLangName} -> ${params.targetLangName}`,
  ];

  if (params.tone) {
    lines.push(`Style: ${params.tone.charAt(0).toUpperCase() + params.tone.slice(1)}`);
  }

  lines.push("", "--- Source Text ---", params.sourceText, "", "--- Translation ---", params.translatedText);

  if (params.pronunciation) {
    lines.push("", "--- Pronunciation Guide ---", params.pronunciation);
  }
  if (params.improvedSentence) {
    lines.push("", "--- Fluency Enhancement ---", params.improvedSentence);
  }
  if (params.contextNotes) {
    lines.push("", "--- Context & Nuance Notes ---", params.contextNotes);
  }

  const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `fluentora-${params.targetLangName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadHistoryReportTxt(items: HistoryItem[]): void {
  const lines = [
    "Fluentora – Translation History Report",
    `Generated: ${new Date().toLocaleString()}`,
    `Total Entries: ${items.length}`,
    "============================================================",
    "",
  ];

  items.forEach((item, index) => {
    lines.push(
      `#${index + 1} | ${item.sourceLangName} -> ${item.targetLangName} (${item.tone})${item.isFavorite ? " [Favorite]" : ""}`,
      `Date: ${new Date(item.timestamp).toLocaleString()}`,
      `Source: ${item.sourceText}`,
      `Translation: ${item.translatedText}`,
      ...(item.pronunciation ? [`Pronunciation: ${item.pronunciation}`] : []),
      "------------------------------------------------------------",
      ""
    );
  });

  const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `fluentora-history-report-${new Date().toISOString().slice(0, 10)}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
