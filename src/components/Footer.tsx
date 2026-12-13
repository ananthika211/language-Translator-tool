import React from "react";
import { PageRoute } from "../types/translator";

interface FooterProps {
  onNavigate: (section: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const handleLink = (e: React.MouseEvent, section: PageRoute) => {
    e.preventDefault();
    onNavigate(section);
  };

  return (
    <footer className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white/70 dark:bg-[#090D1A] transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-3">
            <a
              href="#home"
              onClick={(e) => handleLink(e, "home")}
              className="inline-flex items-center gap-2.5 text-left"
            >
              <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-600 to-blue-600 flex items-center justify-center">
                <svg viewBox="0 0 24 24" fill="none" className="w-3.5 h-3.5 text-white" aria-hidden="true">
                  <path
                    d="M4 7h10M9 4v3m-3 0c0 4.5 2.5 7.5 6 9m-1-5c-1.5 2.5-3.5 4.2-6 5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M14 19l3-8 3 8m-5-2.5h4"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="font-display text-base font-bold text-slate-900 dark:text-white">
                Fluentora
              </span>
            </a>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm leading-relaxed">
              Every Language, One Platform. Context-aware neural translation, grammar refinement,
              and voice synthesis across 58 global and regional languages.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Sections</h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <a href="#home" onClick={(e) => handleLink(e, "home")} className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="#translator" onClick={(e) => handleLink(e, "translator")} className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  AI Translator
                </a>
              </li>
              <li>
                <a href="#features" onClick={(e) => handleLink(e, "features")} className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Smart Features
                </a>
              </li>
              <li>
                <a href="#history" onClick={(e) => handleLink(e, "history")} className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  History & Favorites
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Company & Support</h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <a href="#about" onClick={(e) => handleLink(e, "about")} className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  About Fluentora
                </a>
              </li>
              <li>
                <a href="#contact" onClick={(e) => handleLink(e, "contact")} className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Contact & Enterprise
                </a>
              </li>
            </ul>
            <p className="text-xs text-slate-500 dark:text-slate-500 pt-2 leading-relaxed">
              Supporting Tamil, English, Hindi, Malayalam, Telugu, Kannada, French, German,
              Spanish, Japanese, Korean, Chinese, Arabic, and 45+ more languages.
            </p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200/70 dark:border-slate-800/70 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} Fluentora. All rights reserved.</p>
          <p>Fluentora – Smart Language Translator</p>
        </div>
      </div>
    </footer>
  );
};
