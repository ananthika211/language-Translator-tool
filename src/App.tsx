import { useCallback, useEffect, useState } from "react";
import { Footer } from "./components/Footer";
import { Navbar } from "./components/Navbar";
import { ToastContainer } from "./components/ToastContainer";
import { AboutPage } from "./pages/AboutPage";
import { ContactPage } from "./pages/ContactPage";
import { FeaturesPage } from "./pages/FeaturesPage";
import { HistoryPage } from "./pages/HistoryPage";
import { HomePage } from "./pages/HomePage";
import { TranslatorPage } from "./pages/TranslatorPage";
import { HistoryItem, PageRoute, ToastItem } from "./types/translator";
import { getSavedTheme, loadHistory, persistTheme, saveHistory } from "./utils/storage";

const SECTION_IDS: PageRoute[] = ["home", "translator", "features", "history", "about", "contact"];

export default function App() {
  const [activeSection, setActiveSection] = useState<PageRoute>("home");
  const [theme, setTheme] = useState<"light" | "dark">(getSavedTheme);
  const [history, setHistory] = useState<HistoryItem[]>(() => loadHistory());
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Translator launch presets (when clicking a language chip or history item)
  const [translatorSeed, setTranslatorSeed] = useState<{
    sourceText: string;
    sourceLang: string;
    targetLang: string;
    nonce: number;
  }>({
    sourceText: "",
    sourceLang: "auto",
    targetLang: "ta",
    nonce: 0,
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    persistTheme(theme);
  }, [theme]);

  // Scroll-spy to highlight active navigation link as user scrolls the one-page site
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          const id = visible[0].target.id as PageRoute;
          if (SECTION_IDS.includes(id)) {
            setActiveSection(id);
          }
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.1, 0.25, 0.5],
      }
    );

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const scrollToSection = useCallback((section: PageRoute) => {
    setActiveSection(section);
    if (typeof window !== "undefined") {
      const target = document.getElementById(section);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      window.history.replaceState(null, "", `#${section}`);
    }
  }, []);

  // Scroll to initial hash on load if present
  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash) {
      const hash = window.location.hash.replace(/^#/, "") as PageRoute;
      if (SECTION_IDS.includes(hash) && hash !== "home") {
        setTimeout(() => {
          document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 80);
      }
    }
  }, []);

  const handleNotify = useCallback(
    (type: "success" | "error" | "info", title: string, description?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, title, description }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const handleDismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const handleSaveHistory = useCallback(
    (entry: Omit<HistoryItem, "id" | "timestamp">): HistoryItem => {
      const newItem: HistoryItem = {
        ...entry,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        timestamp: Date.now(),
      };

      setHistory((prev) => {
        const filtered = prev.filter(
          (item) =>
            !(
              item.sourceText === newItem.sourceText &&
              item.translatedText === newItem.translatedText &&
              item.targetLang === newItem.targetLang
            )
        );
        const existingMatch = prev.find(
          (item) =>
            item.sourceText === newItem.sourceText &&
            item.translatedText === newItem.translatedText &&
            item.targetLang === newItem.targetLang
        );
        const merged: HistoryItem = {
          ...newItem,
          isFavorite: entry.isFavorite || existingMatch?.isFavorite || false,
        };
        const updated = [merged, ...filtered];
        saveHistory(updated);
        return updated;
      });

      return newItem;
    },
    []
  );

  const handleToggleFavorite = useCallback((id: string) => {
    setHistory((prev) => {
      const updated = prev.map((item) =>
        item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
      );
      saveHistory(updated);
      return updated;
    });
  }, []);

  const handleToggleFavoriteByMatch = useCallback(
    (sourceText: string, translatedText: string, targetLang: string): boolean => {
      const idx = history.findIndex(
        (item) =>
          item.sourceText === sourceText &&
          item.translatedText === translatedText &&
          item.targetLang === targetLang
      );
      if (idx === -1) return false;
      setHistory((prev) => {
        const updated = prev.map((item) =>
          item.sourceText === sourceText &&
          item.translatedText === translatedText &&
          item.targetLang === targetLang
            ? { ...item, isFavorite: !item.isFavorite }
            : item
        );
        saveHistory(updated);
        return updated;
      });
      return true;
    },
    [history]
  );

  const isPairFavorited = useCallback(
    (sourceText: string, translatedText: string, targetLang: string): boolean => {
      return history.some(
        (item) =>
          item.sourceText === sourceText &&
          item.translatedText === translatedText &&
          item.targetLang === targetLang &&
          item.isFavorite
      );
    },
    [history]
  );

  const handleDeleteHistoryItem = useCallback(
    (id: string) => {
      setHistory((prev) => {
        const updated = prev.filter((item) => item.id !== id);
        saveHistory(updated);
        return updated;
      });
      handleNotify("info", "Deleted translation from history");
    },
    [handleNotify]
  );

  const handleClearHistory = useCallback(() => {
    setHistory([]);
    saveHistory([]);
    handleNotify("info", "Cleared all translation history");
  }, [handleNotify]);

  const handleLaunchWithLanguage = useCallback(
    (targetLang: string, sampleText?: string) => {
      setTranslatorSeed((prev) => ({
        sourceText: sampleText !== undefined ? sampleText : prev.sourceText,
        sourceLang: "auto",
        targetLang,
        nonce: Date.now(),
      }));
      scrollToSection("translator");
    },
    [scrollToSection]
  );

  const handleLoadIntoTranslator = useCallback(
    (item: HistoryItem) => {
      setTranslatorSeed({
        sourceText: item.sourceText,
        sourceLang: item.sourceLang || "auto",
        targetLang: item.targetLang,
        nonce: Date.now(),
      });
      scrollToSection("translator");
    },
    [scrollToSection]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFF] text-slate-900 dark:bg-[#090D1A] dark:text-slate-100 transition-colors duration-200">
      <Navbar
        activeSection={activeSection}
        onNavigate={scrollToSection}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        historyCount={history.length}
      />

      <main className="flex-1">
        <div id="home" className="scroll-mt-16">
          <HomePage
            onNavigate={scrollToSection}
            onLaunchWithLanguage={handleLaunchWithLanguage}
          />
        </div>

        <section
          id="translator"
          aria-label="AI Translation Studio"
          className="scroll-mt-16 border-b border-slate-200/70 dark:border-slate-800/70 bg-white/45 dark:bg-slate-900/25"
        >
          <TranslatorPage
            initialSourceText={translatorSeed.sourceText}
            initialSourceLang={translatorSeed.sourceLang}
            initialTargetLang={translatorSeed.targetLang}
            seedNonce={translatorSeed.nonce}
            onSaveHistory={handleSaveHistory}
            onToggleFavoriteByMatch={handleToggleFavoriteByMatch}
            isPairFavorited={isPairFavorited}
            onNotify={handleNotify}
          />
        </section>

        <section
          id="features"
          aria-label="Smart Features and Languages"
          className="scroll-mt-16 border-b border-slate-200/70 dark:border-slate-800/70"
        >
          <FeaturesPage
            onNavigate={scrollToSection}
            onLaunchWithLanguage={handleLaunchWithLanguage}
          />
        </section>

        <section
          id="history"
          aria-label="Translation History and Favorites"
          className="scroll-mt-16 border-b border-slate-200/70 dark:border-slate-800/70 bg-white/45 dark:bg-slate-900/25"
        >
          <HistoryPage
            items={history}
            onToggleFavorite={handleToggleFavorite}
            onDeleteItem={handleDeleteHistoryItem}
            onClearAll={handleClearHistory}
            onLoadIntoTranslator={handleLoadIntoTranslator}
            onNavigate={scrollToSection}
            onNotify={handleNotify}
          />
        </section>

        <section
          id="about"
          aria-label="About Fluentora"
          className="scroll-mt-16 border-b border-slate-200/70 dark:border-slate-800/70"
        >
          <AboutPage onNavigate={scrollToSection} />
        </section>

        <section
          id="contact"
          aria-label="Contact Fluentora"
          className="scroll-mt-16 bg-white/45 dark:bg-slate-900/25"
        >
          <ContactPage onNotify={handleNotify} />
        </section>
      </main>

      <Footer onNavigate={scrollToSection} />
      <ToastContainer toasts={toasts} onDismiss={handleDismissToast} />
    </div>
  );
}
