import dotenv from "dotenv";
dotenv.config();

import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getApiKey(): string {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key === "MY_GEMINI_API_KEY") {
    throw new Error("GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.");
  }
  return key;
}

let sharedAi: GoogleGenAI | null = null;
let sharedTtsAi: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  const apiKey = getApiKey();
  if (!sharedAi) {
    sharedAi = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return sharedAi;
}

function getTtsAiClient(): GoogleGenAI {
  const apiKey = getApiKey();
  if (!sharedTtsAi) {
    sharedTtsAi = new GoogleGenAI({
      apiKey,
      apiVersion: "v1beta",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return sharedTtsAi;
}

function extractCleanMessage(raw: string): string {
  try {
    const parsed = JSON.parse(raw);
    if (parsed?.error?.message) return String(parsed.error.message);
  } catch {
    // Not JSON
  }
  return raw;
}

function formatApiError(err: unknown): { status: number; message: string } {
  const rawMsg = err instanceof Error ? err.message : "An unexpected error occurred.";
  const msg = extractCleanMessage(rawMsg);
  if (msg.includes("GEMINI_API_KEY is not configured")) {
    return { status: 500, message: msg };
  }
  if (msg.includes("API_KEY_INVALID") || msg.includes("PERMISSION_DENIED") || msg.includes("403")) {
    return {
      status: 403,
      message: "API key is invalid or unauthorized. Please check your GEMINI_API_KEY in Settings > Secrets.",
    };
  }
  if (msg.includes("RESOURCE_EXHAUSTED") || msg.includes("429")) {
    return {
      status: 429,
      message: "Rate limit reached. Please wait a moment and try again.",
    };
  }
  if (msg.includes("UNAVAILABLE") || msg.includes("high demand") || msg.includes("503")) {
    return {
      status: 503,
      message: "The translation service is temporarily busy. Please try again in a few seconds.",
    };
  }
  return { status: 500, message: msg };
}

function isTransientError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return msg.includes("503") || msg.includes("UNAVAILABLE") || msg.includes("429") || msg.includes("ECONNRESET");
}

async function withRetry<T>(fn: () => Promise<T>, retries = 2, baseDelayMs = 600): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt < retries && isTransientError(err)) {
        await new Promise((r) => setTimeout(r, baseDelayMs * Math.pow(2, attempt)));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

interface TranslateRequestBody {
  text: string;
  sourceLang: string;
  sourceLangName?: string;
  targetLang: string;
  targetLangName: string;
  tone: "standard" | "formal" | "informal" | "professional";
  smartTools?: {
    grammarCorrection?: boolean;
    sentenceImprovement?: boolean;
    preserveContext?: boolean;
    includePronunciation?: boolean;
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "15mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, service: "Fluentora API" });
  });

  app.post("/api/translate", async (req, res) => {
    try {
      const body = req.body as TranslateRequestBody;
      const text = typeof body.text === "string" ? body.text.trim() : "";

      if (!text) {
        res.status(400).json({ error: "Please enter text to translate." });
        return;
      }
      if (text.length > 5000) {
        res.status(400).json({ error: "Input text exceeds the 5,000 character limit." });
        return;
      }
      if (!body.targetLang || !body.targetLangName) {
        res.status(400).json({ error: "Target language is required." });
        return;
      }

      const ai = getAiClient();
      const tone = body.tone || "standard";
      const tools = body.smartTools || {};
      const isAutoDetect = !body.sourceLang || body.sourceLang === "auto";

      const toneDescriptions: Record<string, string> = {
        standard: "natural, accurate everyday phrasing",
        formal: "polite, respectful, formal register suitable for official or academic communication",
        informal: "warm, conversational, friendly everyday speech",
        professional: "executive, clear, polished corporate business communication",
      };

      const systemInstruction = `You are Fluentora, an expert multilingual neural translator and linguistic editor.
Translate the user's text accurately into ${body.targetLangName} (${body.targetLang}).
Style requirement: Use ${toneDescriptions[tone] || toneDescriptions.standard}.
${isAutoDetect ? "Detect the source language automatically and report its exact English name and ISO 639-1 code." : `The source language is ${body.sourceLangName || body.sourceLang} (${body.sourceLang}).`}
${tools.grammarCorrection ? "If the source text has grammar, spelling, or punctuation mistakes, provide a corrected version in correctedSource and briefly explain the fixes in grammarNotes. If the source text is already grammatically sound, leave correctedSource empty and note that no corrections were needed." : "Leave correctedSource and grammarNotes as empty strings."}
${tools.sentenceImprovement ? "Provide a more eloquent, fluent, and impactful phrasing of the translated text in improvedSentence." : "Leave improvedSentence as an empty string."}
${tools.preserveContext ? "Preserve idioms, cultural nuance, metaphors, and domain intent rather than translating word-for-word, and briefly explain any nuance preserved in contextNotes." : "Preserve meaning accurately; leave contextNotes empty."}
${tools.includePronunciation ? "Provide an accurate phonetic / romanized pronunciation guide for the translated text in pronunciation (especially essential for non-Latin scripts such as Tamil, Hindi, Malayalam, Telugu, Kannada, Japanese, Korean, Chinese, Arabic, Russian, etc.)." : "Provide pronunciation only if the target script is non-Latin; otherwise leave pronunciation empty."}
Always provide up to 3 useful alternative translations in alternatives when relevant.
Output ONLY valid JSON matching the requested schema.`;

      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          translatedText: {
            type: Type.STRING,
            description: "The complete, accurate translation in the target language.",
          },
          detectedLanguage: {
            type: Type.STRING,
            description: "Full English name of the detected source language (e.g., English, Tamil, French).",
          },
          detectedLanguageCode: {
            type: Type.STRING,
            description: "ISO 639-1 language code of the detected source language (e.g., en, ta, fr).",
          },
          pronunciation: {
            type: Type.STRING,
            description: "Romanized transliteration or phonetic pronunciation guide for the translated text.",
          },
          correctedSource: {
            type: Type.STRING,
            description: "Grammar-corrected version of the source text, or empty string if none needed.",
          },
          grammarNotes: {
            type: Type.STRING,
            description: "Brief explanation of grammar corrections made to the source text.",
          },
          improvedSentence: {
            type: Type.STRING,
            description: "Enhanced, fluent alternative phrasing of the translated text.",
          },
          contextNotes: {
            type: Type.STRING,
            description: "Note explaining cultural nuance, idioms, or tone preservation.",
          },
          alternatives: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Up to 3 natural alternative translations in the target language.",
          },
        },
        required: ["translatedText", "detectedLanguage", "detectedLanguageCode"],
      };

      let response;
      try {
        response = await withRetry(() =>
          ai.models.generateContent({
            model: "gemini-4-hydrogen",
            contents: text,
            config: {
              systemInstruction,
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              responseMimeType: "application/json",
              responseSchema,
            },
          })
        );
      } catch (primaryErr) {
        if (isTransientError(primaryErr)) {
          response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: text,
            config: {
              systemInstruction,
              responseMimeType: "application/json",
              responseSchema,
            },
          });
        } else {
          throw primaryErr;
        }
      }

      const raw = (response.text ?? "{}").trim();
      const parsed = JSON.parse(raw);
      res.json({
        translatedText: parsed.translatedText ?? "",
        detectedLanguage: parsed.detectedLanguage ?? (body.sourceLangName || "Auto"),
        detectedLanguageCode: parsed.detectedLanguageCode ?? body.sourceLang,
        pronunciation: parsed.pronunciation ?? "",
        correctedSource: parsed.correctedSource ?? "",
        grammarNotes: parsed.grammarNotes ?? "",
        improvedSentence: parsed.improvedSentence ?? "",
        contextNotes: parsed.contextNotes ?? "",
        alternatives: Array.isArray(parsed.alternatives) ? parsed.alternatives.slice(0, 3) : [],
      });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post("/api/tts", async (req, res) => {
    try {
      const { text, languageName } = req.body as { text?: string; languageName?: string };
      const cleanText = typeof text === "string" ? text.trim() : "";

      if (!cleanText) {
        res.status(400).json({ error: "Text is required for speech generation." });
        return;
      }

      const clippedText = cleanText.slice(0, 1200);
      const ttsAi = getTtsAiClient();

      const response = await ttsAi.models.generateContent({
        model: "gemini-3.8-flash-lite-tts",
        contents: [
          {
            role: "user",
            parts: [
              {
                text: clippedText,
                speechMetadata: {
                  style: `Clear, natural, articulate native ${languageName || ""} pronunciation`,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: "Kore" },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.status(502).json({ error: "Audio could not be generated for this text." });
        return;
      }

      res.json({
        audioBase64: base64Audio,
        mimeType: "audio/wav",
      });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post("/api/transcribe", async (req, res) => {
    try {
      const { audioBase64, mimeType, languageName } = req.body as {
        audioBase64?: string;
        mimeType?: string;
        languageName?: string;
      };

      if (!audioBase64 || !mimeType) {
        res.status(400).json({ error: "Audio recording data is required." });
        return;
      }

      const ai = getAiClient();
      const audioPart = {
        inlineData: {
          mimeType,
          data: audioBase64,
        },
      };

      const promptText =
        languageName && languageName !== "Auto Detect"
          ? `Transcribe this spoken audio accurately in ${languageName}. Return only the transcribed text with proper punctuation, no commentary.`
          : "Transcribe this spoken audio accurately in its original spoken language. Return only the transcribed text with proper punctuation, no commentary.";

      const response = await ai.models.generateContent({
        model: "gemini-3.5-transcribe",
        contents: { parts: [audioPart, { text: promptText }] },
      });

      res.json({
        transcript: (response.text ?? "").trim(),
      });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post("/api/contact", async (req, res) => {
    try {
      const { name, email, topic, message } = req.body as {
        name?: string;
        email?: string;
        topic?: string;
        message?: string;
      };

      if (!name?.trim() || !email?.trim() || !message?.trim()) {
        res.status(400).json({ error: "Please complete your name, email address, and message." });
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        res.status(400).json({ error: "Please enter a valid email address." });
        return;
      }

      res.json({
        ok: true,
        referenceId: `LF-${Date.now().toString(36).toUpperCase()}`,
        receivedAt: new Date().toISOString(),
        topic: topic || "General Inquiry",
      });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Fluentora server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
