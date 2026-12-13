export type PageRoute = "home" | "translator" | "features" | "history" | "about" | "contact";

export type TranslationTone = "standard" | "formal" | "informal" | "professional";

export type LanguageRegion =
  | "All"
  | "Indic"
  | "European"
  | "East Asian"
  | "Middle Eastern"
  | "Southeast Asian"
  | "African & Other";

export interface LanguageOption {
  code: string;
  name: string;
  nativeName: string;
  speechLocale: string;
  region: Exclude<LanguageRegion, "All">;
  rtl?: boolean;
  sampleText: string;
}

export interface SmartToolsConfig {
  grammarCorrection: boolean;
  sentenceImprovement: boolean;
  preserveContext: boolean;
  includePronunciation: boolean;
}

export interface TranslationResponse {
  translatedText: string;
  detectedLanguage: string;
  detectedLanguageCode: string;
  pronunciation: string;
  correctedSource: string;
  grammarNotes: string;
  improvedSentence: string;
  contextNotes: string;
  alternatives: string[];
}

export interface HistoryItem {
  id: string;
  sourceText: string;
  translatedText: string;
  sourceLang: string;
  sourceLangName: string;
  targetLang: string;
  targetLangName: string;
  tone: TranslationTone;
  pronunciation?: string;
  improvedSentence?: string;
  contextNotes?: string;
  timestamp: number;
  isFavorite: boolean;
}

export interface ToastItem {
  id: string;
  type: "success" | "error" | "info";
  title: string;
  description?: string;
}
