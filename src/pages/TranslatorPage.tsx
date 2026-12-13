import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeftRight,
  Check,
  Copy,
  Download,
  Loader2,
  Mic,
  RefreshCw,
  SlidersHorizontal,
  Square,
  Star,
  Trash2,
  Volume2,
  VolumeX,
  Wand2,
} from "lucide-react";
import { findLanguageByCode, LANGUAGES } from "../data/languages";
import { LanguageSelect } from "../components/LanguageSelect";
import {
  HistoryItem,
  SmartToolsConfig,
  TranslationResponse,
  TranslationTone,
} from "../types/translator";
import { downloadTranslationTxt } from "../utils/storage";

interface TranslatorPageProps {
  initialSourceText?: string;
  initialSourceLang?: string;
  initialTargetLang?: string;
  seedNonce?: number;
  onSaveHistory: (item: Omit<HistoryItem, "id" | "timestamp">) => HistoryItem;
  onToggleFavoriteByMatch: (sourceText: string, translatedText: string, targetLang: string) => boolean;
  isPairFavorited: (sourceText: string, translatedText: string, targetLang: string) => boolean;
  onNotify: (type: "success" | "error" | "info", title: string, description?: string) => void;
}

const TONES: { id: TranslationTone; label: string }[] = [
  { id: "standard", label: "Standard" },
  { id: "formal", label: "Formal" },
  { id: "informal", label: "Informal" },
  { id: "professional", label: "Professional" },
];

const QUICK_SAMPLES = [
  {
    label: "Business Greeting",
    text: "Hello! Thank you for sharing the quarterly roadmap. Could we schedule a brief call tomorrow to finalize the launch details?",
  },
  {
    label: "Travel Request",
    text: "Excuse me, could you please tell me the fastest route to the central railway station?",
  },
  {
    label: "Customer Support",
    text: "We apologize for the delay in shipping your order. Your replacement package has already been dispatched.",
  },
];

export const TranslatorPage: React.FC<TranslatorPageProps> = ({
  initialSourceText = "",
  initialSourceLang = "auto",
  initialTargetLang = "ta",
  seedNonce = 0,
  onSaveHistory,
  onToggleFavoriteByMatch,
  isPairFavorited,
  onNotify,
}) => {
  const [sourceLang, setSourceLang] = useState<string>(initialSourceLang);
  const [targetLang, setTargetLang] = useState<string>(initialTargetLang);
  const [sourceText, setSourceText] = useState<string>(initialSourceText);
  const [tone, setTone] = useState<TranslationTone>("standard");
  const [instantMode, setInstantMode] = useState<boolean>(true);
  const [smartTools, setSmartTools] = useState<SmartToolsConfig>({
    grammarCorrection: true,
    sentenceImprovement: true,
    preserveContext: true,
    includePronunciation: true,
  });

  const [result, setResult] = useState<TranslationResponse | null>(null);
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [copiedSide, setCopiedSide] = useState<"source" | "target" | null>(null);

  // Audio playback state
  const [speakingSide, setSpeakingSide] = useState<"source" | "target" | null>(null);
  const [loadingAudioSide, setLoadingAudioSide] = useState<"source" | "target" | null>(null);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);

  // Speech-to-text state
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isTranscribing, setIsTranscribing] = useState<boolean>(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const lastTranslatedPayloadRef = useRef<string>("");
  const lastSavedResultRef = useRef<TranslationResponse | null>(null);
  const resultRef = useRef<TranslationResponse | null>(null);

  useEffect(() => {
    resultRef.current = result;
  }, [result]);

  useEffect(() => {
    if (seedNonce === 0) return;
    if (initialSourceText !== undefined) setSourceText(initialSourceText);
    if (initialSourceLang) setSourceLang(initialSourceLang);
    if (initialTargetLang) setTargetLang(initialTargetLang);
  }, [seedNonce, initialSourceText, initialSourceLang, initialTargetLang]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      recognitionRef.current?.stop();
    };
  }, []);

  const sourceLangMeta = useMemo(
    () => (sourceLang === "auto" ? undefined : findLanguageByCode(sourceLang)),
    [sourceLang]
  );
  const targetLangMeta = useMemo(() => findLanguageByCode(targetLang), [targetLang]);

  const wordCount = useMemo(() => {
    const trimmed = sourceText.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [sourceText]);

  const recordToHistory = useCallback(
    (trimmedSource: string, data: TranslationResponse, showToast: boolean) => {
      if (!trimmedSource || !data.translatedText) return;
      const targetMeta = findLanguageByCode(targetLang);
      if (!targetMeta) return;
      const sourceMeta = sourceLang === "auto" ? undefined : findLanguageByCode(sourceLang);

      if (!showToast && lastSavedResultRef.current === data) {
        return;
      }

      lastSavedResultRef.current = data;
      onSaveHistory({
        sourceText: trimmedSource,
        translatedText: data.translatedText,
        sourceLang: sourceLang === "auto" ? data.detectedLanguageCode || "auto" : sourceLang,
        sourceLangName:
          sourceLang === "auto"
            ? data.detectedLanguage || "Auto"
            : sourceMeta?.name || sourceLang,
        targetLang,
        targetLangName: targetMeta.name,
        tone,
        pronunciation: data.pronunciation || undefined,
        improvedSentence: data.improvedSentence || undefined,
        contextNotes: data.contextNotes || undefined,
        isFavorite: false,
      });

      if (showToast) {
        onNotify("success", "Saved to history");
      }
    },
    [sourceLang, targetLang, tone, onSaveHistory, onNotify]
  );

  const executeTranslation = useCallback(
    async (textToTranslate: string, saveToHistoryList: boolean) => {
      const trimmed = textToTranslate.trim();
      if (!trimmed) {
        setResult(null);
        setErrorMsg("");
        return;
      }

      const targetMeta = findLanguageByCode(targetLang);
      if (!targetMeta) return;

      const sourceMeta = sourceLang === "auto" ? undefined : findLanguageByCode(sourceLang);
      const payloadKey = JSON.stringify({
        trimmed,
        sourceLang,
        targetLang,
        tone,
        smartTools,
      });

      if (payloadKey === lastTranslatedPayloadRef.current && resultRef.current) {
        if (saveToHistoryList) {
          recordToHistory(trimmed, resultRef.current, true);
        }
        return;
      }

      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsTranslating(true);
      setErrorMsg("");

      try {
        const res = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            text: trimmed,
            sourceLang,
            sourceLangName: sourceMeta?.name,
            targetLang,
            targetLangName: targetMeta.name,
            tone,
            smartTools,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Translation failed. Please try again.");
        }

        lastTranslatedPayloadRef.current = payloadKey;
        const typedData = data as TranslationResponse;
        setResult(typedData);

        if (saveToHistoryList && typedData.translatedText) {
          recordToHistory(trimmed, typedData, true);
        }
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        const message = err instanceof Error ? err.message : "Failed to translate text.";
        setErrorMsg(message);
        if (saveToHistoryList) {
          onNotify("error", "Translation error", message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsTranslating(false);
        }
      }
    },
    [sourceLang, targetLang, tone, smartTools, recordToHistory, onNotify]
  );

  // Instant translation debounce
  useEffect(() => {
    if (!instantMode) return;
    if (!sourceText.trim()) {
      setResult(null);
      setErrorMsg("");
      return;
    }

    const timer = setTimeout(() => {
      executeTranslation(sourceText, false);
    }, 650);

    return () => clearTimeout(timer);
  }, [sourceText, sourceLang, targetLang, tone, smartTools, instantMode, executeTranslation]);

  // Automatically record settled instant translations into History after user pauses typing
  useEffect(() => {
    if (isTranslating || errorMsg || !result?.translatedText) return;
    const trimmed = sourceText.trim();
    if (trimmed.length < 2) return;

    const saveTimer = setTimeout(() => {
      recordToHistory(trimmed, result, false);
    }, 900);

    return () => clearTimeout(saveTimer);
  }, [result, isTranslating, errorMsg, sourceText, recordToHistory]);

  const handleManualTranslate = () => {
    if (!sourceText.trim()) {
      onNotify("info", "Enter text first", "Type or dictate text in the left panel to translate.");
      return;
    }
    executeTranslation(sourceText, true);
  };

  const handleSwapLanguages = () => {
    const nextTarget =
      sourceLang === "auto"
        ? result?.detectedLanguageCode && findLanguageByCode(result.detectedLanguageCode)
          ? result.detectedLanguageCode
          : "en"
        : sourceLang;

    const nextSource = targetLang;
    setSourceLang(nextSource);
    setTargetLang(nextTarget);

    if (result?.translatedText) {
      setSourceText(result.translatedText);
      setResult(null);
    }
  };

  const handleCopy = async (text: string, side: "source" | "target") => {
    if (!text.trim()) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSide(side);
      onNotify("success", "Copied to clipboard");
      setTimeout(() => setCopiedSide(null), 1800);
    } catch {
      onNotify("error", "Clipboard access unavailable");
    }
  };

  const handleDownloadTxt = () => {
    if (!result?.translatedText || !sourceText.trim()) return;
    downloadTranslationTxt({
      sourceText: sourceText.trim(),
      translatedText: result.translatedText,
      sourceLangName:
        sourceLang === "auto"
          ? result.detectedLanguage || "Auto Detected"
          : sourceLangMeta?.name || sourceLang,
      targetLangName: targetLangMeta?.name || targetLang,
      tone,
      pronunciation: result.pronunciation,
      improvedSentence: result.improvedSentence,
      contextNotes: result.contextNotes,
    });
    onNotify("success", "Downloaded TXT file", "Translation exported with notes and pronunciation.");
  };

  const handleToggleFavorite = () => {
    if (!result?.translatedText || !sourceText.trim()) return;
    const saved = onToggleFavoriteByMatch(sourceText.trim(), result.translatedText, targetLang);
    if (!saved) {
      onSaveHistory({
        sourceText: sourceText.trim(),
        translatedText: result.translatedText,
        sourceLang: sourceLang === "auto" ? result.detectedLanguageCode || "auto" : sourceLang,
        sourceLangName:
          sourceLang === "auto"
            ? result.detectedLanguage || "Auto"
            : sourceLangMeta?.name || sourceLang,
        targetLang,
        targetLangName: targetLangMeta?.name || targetLang,
        tone,
        pronunciation: result.pronunciation || undefined,
        improvedSentence: result.improvedSentence || undefined,
        contextNotes: result.contextNotes || undefined,
        isFavorite: true,
      });
      onNotify("success", "Saved to favorites");
    } else {
      onNotify("info", "Updated favorites");
    }
  };

  const stopAllPlayback = () => {
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingSide(null);
    setLoadingAudioSide(null);
  };

  const handleSpeak = async (side: "source" | "target") => {
    if (speakingSide === side) {
      stopAllPlayback();
      return;
    }

    stopAllPlayback();

    const text = side === "source" ? sourceText.trim() : result?.translatedText?.trim() || "";
    if (!text) return;

    const langObj =
      side === "source"
        ? sourceLang === "auto"
          ? findLanguageByCode(result?.detectedLanguageCode || "en")
          : sourceLangMeta
        : targetLangMeta;

    const languageName =
      side === "source"
        ? sourceLang === "auto"
          ? result?.detectedLanguage || "English"
          : sourceLangMeta?.name || "English"
        : targetLangMeta?.name || "English";

    setLoadingAudioSide(side);

    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, languageName }),
      });

      if (!res.ok) throw new Error("Server TTS unavailable");
      const data = await res.json();
      if (!data.audioBase64) throw new Error("No audio returned");

      const audio = new Audio(`data:${data.mimeType || "audio/wav"};base64,${data.audioBase64}`);
      activeAudioRef.current = audio;
      setLoadingAudioSide(null);
      setSpeakingSide(side);

      audio.onended = () => {
        setSpeakingSide(null);
        activeAudioRef.current = null;
      };
      audio.onerror = () => {
        setSpeakingSide(null);
        activeAudioRef.current = null;
      };

      await audio.play();
    } catch {
      // Fallback to native browser SpeechSynthesis
      setLoadingAudioSide(null);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        if (langObj?.speechLocale) {
          utterance.lang = langObj.speechLocale;
        }
        utterance.onend = () => setSpeakingSide(null);
        utterance.onerror = () => setSpeakingSide(null);
        setSpeakingSide(side);
        window.speechSynthesis.speak(utterance);
      } else {
        onNotify("error", "Audio playback unavailable in this browser");
      }
    }
  };

  const handleToggleSpeechToText = async () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
      setIsRecording(false);
      return;
    }

    // Prefer native Web Speech API when available for low-latency dictation,
    // with MediaRecorder -> Gemini /api/transcribe fallback for universal browser support.
    const SpeechRecognitionCtor =
      (window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition;

    if (typeof SpeechRecognitionCtor === "function") {
      try {
        const recognition = new (SpeechRecognitionCtor as new () => {
          lang: string;
          continuous: boolean;
          interimResults: boolean;
          onresult: (e: { results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }> }) => void;
          onerror: () => void;
          onend: () => void;
          start: () => void;
          stop: () => void;
        })();

        recognition.lang = sourceLangMeta?.speechLocale || "en-US";
        recognition.continuous = true;
        recognition.interimResults = true;

        const baseText = sourceText.trim() ? `${sourceText.trim()} ` : "";
        recognition.onresult = (event) => {
          let transcript = "";
          for (let i = 0; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript;
          }
          setSourceText((baseText + transcript).slice(0, 5000));
        };
        recognition.onerror = () => {
          setIsRecording(false);
        };
        recognition.onend = () => {
          setIsRecording(false);
        };

        recognitionRef.current = recognition;
        setIsRecording(true);
        recognition.start();
        onNotify("info", "Listening...", "Speak clearly into your microphone.");
        return;
      } catch {
        // Fall through to MediaRecorder
      }
    }

    // MediaRecorder -> Gemini Transcribe fallback
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      onNotify("error", "Microphone not supported", "Your browser does not support audio recording.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "audio/mp4";
      const recorder = new MediaRecorder(stream, { mimeType });
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        if (audioBlob.size < 200) return;

        setIsTranscribing(true);
        try {
          const reader = new FileReader();
          const base64: string = await new Promise((resolve, reject) => {
            reader.onloadend = () => {
              const out = typeof reader.result === "string" ? reader.result.split(",")[1] : "";
              resolve(out);
            };
            reader.onerror = reject;
            reader.readAsDataURL(audioBlob);
          });

          const res = await fetch("/api/transcribe", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              audioBase64: base64,
              mimeType,
              languageName: sourceLangMeta?.name || "Auto Detect",
            }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Transcription failed");

          if (data.transcript) {
            setSourceText((prev) =>
              `${prev.trim() ? prev.trim() + " " : ""}${data.transcript}`.slice(0, 5000)
            );
            onNotify("success", "Voice transcribed", "Ready for translation.");
          }
        } catch (err) {
          onNotify(
            "error",
            "Transcription failed",
            err instanceof Error ? err.message : "Could not transcribe audio."
          );
        } finally {
          setIsTranscribing(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      onNotify("info", "Recording audio...", "Click the microphone button again to transcribe.");
    } catch {
      onNotify("error", "Microphone permission denied", "Allow microphone access to use voice input.");
    }
  };

  const handleClear = () => {
    setSourceText("");
    setResult(null);
    setErrorMsg("");
    lastTranslatedPayloadRef.current = "";
  };

  const favorited =
    result?.translatedText && sourceText.trim()
      ? isPairFavorited(sourceText.trim(), result.translatedText, targetLang)
      : false;

  const hasSmartInsights =
    result &&
    (result.correctedSource ||
      result.grammarNotes ||
      result.improvedSentence ||
      result.contextNotes ||
      (result.alternatives && result.alternatives.length > 0));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-6">
      {/* Workspace Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            AI Translation Studio
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Translate across 58 languages with tone control, grammar correction, voice input, and phonetic pronunciation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <input
              type="checkbox"
              checked={instantMode}
              onChange={(e) => setInstantMode(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>Instant Auto-Translate</span>
          </label>

          <button
            type="button"
            onClick={handleManualTranslate}
            disabled={isTranslating || !sourceText.trim()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-indigo-600/20 transition-all whitespace-nowrap shrink-0"
          >
            {isTranslating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Wand2 className="w-4 h-4" />
            )}
            <span>{isTranslating ? "Translating..." : "Translate & Save"}</span>
          </button>
        </div>
      </div>

      {/* Smart AI Controls Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Writing Style:</span>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
            {TONES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTone(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  tone === t.id
                    ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: "grammarCorrection", label: "Grammar Check" },
              { key: "sentenceImprovement", label: "Sentence Polish" },
              { key: "preserveContext", label: "Context Guard" },
              { key: "includePronunciation", label: "Pronunciation" },
            ] as const
          ).map((tool) => {
            const active = smartTools[tool.key];
            return (
              <button
                key={tool.key}
                type="button"
                onClick={() =>
                  setSmartTools((prev) => ({ ...prev, [tool.key]: !prev[tool.key] }))
                }
                aria-pressed={active}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                  active
                    ? "border-indigo-300 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300"
                    : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                {tool.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Two-Panel Translator Card */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl shadow-slate-900/5 dark:shadow-black/30 overflow-visible">
        {/* Language Selection Bar */}
        <div className="p-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <LanguageSelect
            label="Source language"
            value={sourceLang}
            onChange={setSourceLang}
            allowAuto
            detectedLanguageName={result?.detectedLanguage}
          />

          <button
            type="button"
            onClick={handleSwapLanguages}
            aria-label="Swap source and target languages"
            title="Swap languages"
            className="self-center w-11 h-11 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-all duration-150 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>

          <LanguageSelect
            label="Target language"
            value={targetLang}
            onChange={setTargetLang}
          />
        </div>

        {/* Two Side-by-Side Text Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
          {/* Source Panel */}
          <div className="p-5 sm:p-6 flex flex-col justify-between min-h-[300px]">
            <div className="space-y-3 flex-1 flex flex-col">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {sourceLang === "auto"
                    ? result?.detectedLanguage
                      ? `Detected: ${result.detectedLanguage}`
                      : "Source Text (Auto Detect)"
                    : `Source · ${sourceLangMeta?.name || sourceLang}`}
                </span>

                <div className="flex items-center gap-2">
                  {QUICK_SAMPLES.map((sample) => (
                    <button
                      key={sample.label}
                      type="button"
                      onClick={() => setSourceText(sample.text)}
                      className="hidden sm:inline-block text-xs text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                value={sourceText}
                onChange={(e) => setSourceText(e.target.value.slice(0, 5000))}
                dir={sourceLangMeta?.rtl ? "rtl" : "ltr"}
                placeholder="Type, paste, or use your microphone to dictate text..."
                aria-label="Source text to translate"
                className="w-full flex-1 min-h-[190px] resize-none bg-transparent text-base sm:text-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none leading-relaxed"
              />
            </div>

            <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleToggleSpeechToText}
                  disabled={isTranscribing}
                  aria-label={isRecording ? "Stop voice input" : "Start voice input"}
                  title={isRecording ? "Stop recording" : "Voice input (Speech-to-Text)"}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                    isRecording
                      ? "bg-rose-600 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 hover:text-indigo-600 dark:hover:text-indigo-400"
                  }`}
                >
                  {isTranscribing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : isRecording ? (
                    <Square className="w-3.5 h-3.5 fill-current" />
                  ) : (
                    <Mic className="w-4 h-4" />
                  )}
                  <span>
                    {isTranscribing
                      ? "Transcribing..."
                      : isRecording
                        ? "Stop"
                        : "Speak"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSpeak("source")}
                  disabled={!sourceText.trim() || loadingAudioSide === "source"}
                  title="Listen to source text"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 hover:text-indigo-600 dark:hover:text-indigo-400 disabled:opacity-40 transition-colors"
                >
                  {loadingAudioSide === "source" ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : speakingSide === "source" ? (
                    <VolumeX className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                  <span className="hidden sm:inline">Listen</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCopy(sourceText, "source")}
                  disabled={!sourceText.trim()}
                  title="Copy source text"
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 disabled:opacity-40 transition-colors"
                >
                  {copiedSide === "source" ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleClear}
                  disabled={!sourceText && !result}
                  title="Clear text"
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 disabled:opacity-40 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400 flex items-center gap-3">
                <span>{wordCount} words</span>
                <span aria-hidden="true">·</span>
                <span>{sourceText.length.toLocaleString()} / 5,000</span>
              </div>
            </div>
          </div>

          {/* Target Panel */}
          <div className="p-5 sm:p-6 flex flex-col justify-between min-h-[300px] bg-slate-50/60 dark:bg-slate-950/40">
            <div className="space-y-3 flex-1 flex flex-col">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                  Translation · {targetLangMeta?.name || targetLang} ({tone})
                </span>
                {isTranslating && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Refining translation...</span>
                  </span>
                )}
              </div>

              {errorMsg ? (
                <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 p-4 space-y-2 my-auto">
                  <p className="text-sm font-semibold text-rose-700 dark:text-rose-300">
                    Unable to complete translation
                  </p>
                  <p className="text-xs text-rose-600 dark:text-rose-400">{errorMsg}</p>
                  <button
                    type="button"
                    onClick={() => executeTranslation(sourceText, false)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300 underline"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Retry</span>
                  </button>
                </div>
              ) : isTranslating && !result ? (
                <div className="space-y-3 pt-2">
                  <div className="h-5 w-4/5 rounded-lg bg-slate-200 dark:bg-slate-800 loading-shimmer" />
                  <div className="h-5 w-3/5 rounded-lg bg-slate-200 dark:bg-slate-800 loading-shimmer" />
                  <div className="h-4 w-2/5 rounded-lg bg-slate-200/70 dark:bg-slate-800/70 loading-shimmer mt-4" />
                </div>
              ) : result?.translatedText ? (
                <div className="space-y-4">
                  <p
                    dir={targetLangMeta?.rtl ? "rtl" : "ltr"}
                    className={`text-base sm:text-lg text-slate-900 dark:text-white leading-relaxed whitespace-pre-wrap ${
                      isTranslating ? "opacity-60 transition-opacity" : ""
                    }`}
                  >
                    {result.translatedText}
                  </p>

                  {result.pronunciation && (
                    <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block mb-1">
                        Pronunciation
                      </span>
                      <p className="text-sm text-indigo-700 dark:text-indigo-300 italic leading-relaxed">
                        {result.pronunciation}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
                  <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">
                    Your AI-refined translation and phonetic guide will appear here instantly.
                  </p>
                  {sourceLangMeta && (
                    <button
                      type="button"
                      onClick={() => setSourceText(sourceLangMeta.sampleText)}
                      className="mt-3 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Load {sourceLangMeta.name} sample phrase
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="pt-4 mt-4 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSpeak("target")}
                  disabled={!result?.translatedText || loadingAudioSide === "target"}
                  title="Listen to translated audio"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 disabled:opacity-40 transition-colors"
                >
                  {loadingAudioSide === "target" ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : speakingSide === "target" ? (
                    <VolumeX className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                  <span>{speakingSide === "target" ? "Stop Audio" : "Listen"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCopy(result?.translatedText || "", "target")}
                  disabled={!result?.translatedText}
                  title="Copy translation"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 disabled:opacity-40 transition-colors"
                >
                  {copiedSide === "target" ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  <span>Copy</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadTxt}
                  disabled={!result?.translatedText}
                  title="Download translation as TXT"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 disabled:opacity-40 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span className="hidden sm:inline">Download TXT</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleToggleFavorite}
                disabled={!result?.translatedText}
                aria-label={favorited ? "Remove from favorites" : "Save to favorites"}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors disabled:opacity-40 ${
                  favorited
                    ? "border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300"
                    : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-amber-400"
                }`}
              >
                <Star className={`w-4 h-4 ${favorited ? "fill-amber-500 text-amber-500" : ""}`} />
                <span>{favorited ? "Favorited" : "Favorite"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Smart AI Linguistic Insights Section */}
      {hasSmartInsights && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800 pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Smart AI Linguistic Analysis
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Grammar refinement, enhanced phrasing, and cultural nuance notes
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {(result.correctedSource || result.grammarNotes) && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Grammar Correction
                </h3>
                {result.correctedSource ? (
                  <div className="space-y-2">
                    <p className="text-sm text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200/70 dark:border-slate-700/70">
                      {result.correctedSource}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSourceText(result.correctedSource)}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Apply correction to source text
                    </button>
                  </div>
                ) : null}
                {result.grammarNotes && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {result.grammarNotes}
                  </p>
                )}
              </div>
            )}

            {result.improvedSentence && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Sentence Improvement
                </h3>
                <p
                  dir={targetLangMeta?.rtl ? "rtl" : "ltr"}
                  className="text-sm text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200/70 dark:border-slate-700/70"
                >
                  {result.improvedSentence}
                </p>
                <button
                  type="button"
                  onClick={() => handleCopy(result.improvedSentence, "target")}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Copy enhanced phrasing
                </button>
              </div>
            )}

            {result.contextNotes && (
              <div className="space-y-1.5">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Context & Meaning Preservation
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {result.contextNotes}
                </p>
              </div>
            )}

            {result.alternatives && result.alternatives.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Alternative Phrasings
                </h3>
                <ul className="space-y-1.5">
                  {result.alternatives.map((alt, idx) => (
                    <li
                      key={idx}
                      className="flex items-center justify-between gap-3 text-sm text-slate-700 dark:text-slate-300 py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-0"
                    >
                      <span dir={targetLangMeta?.rtl ? "rtl" : "ltr"}>{alt}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(alt, "target")}
                        className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
                      >
                        Copy
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
