import React, { useState } from "react";
import { Menu, Moon, Sun, X, ArrowDown } from "lucide-react";
import { PageRoute } from "../types/translator";

interface NavbarProps {
  activeSection: PageRoute;
  onNavigate: (section: PageRoute) => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  historyCount: number;
}

const NAV_ITEMS: { id: PageRoute; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "translator", label: "Translator" },
  { id: "features", label: "Features" },
  { id: "history", label: "History" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  onNavigate,
  theme,
  onToggleTheme,
  historyCount,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (section: PageRoute) => {
    onNavigate(section);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-[#090D1A]/85 backdrop-blur-xl transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Clean single-line brand wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleSelect("home");
          }}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg"
        >
          <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-blue-600 flex items-center justify-center shadow-sm">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="w-4 h-4 text-white"
              aria-hidden="true"
            >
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
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            Fluentora
          </span>
        </a>

        {/* Zone 2: Clean single-line anchor links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Section navigation">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleSelect(item.id);
                }}
                className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded ${
                  active
                    ? "text-indigo-600 dark:text-indigo-400"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <span>{item.label}</span>
                {item.id === "history" && historyCount > 0 && (
                  <span className="ml-1.5 text-xs tabular-nums text-slate-400 dark:text-slate-500">
                    ({historyCount})
                  </span>
                )}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-[17px] h-0.5 bg-gradient-to-r from-indigo-600 to-blue-500 rounded-full" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Theme toggle + Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-300 dark:hover:border-indigo-700 flex items-center justify-center transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <a
            href="#translator"
            onClick={(e) => {
              e.preventDefault();
              handleSelect("translator");
            }}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 shadow-sm shadow-indigo-500/20 transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <span>Translate Now</span>
            <ArrowDown className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="md:hidden w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 flex items-center justify-center"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1020] px-4 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleSelect(item.id);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300"
                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60"
                }`}
              >
                <span>{item.label}</span>
                {item.id === "history" && historyCount > 0 && (
                  <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    {historyCount}
                  </span>
                )}
              </a>
            );
          })}
          <div className="pt-2">
            <a
              href="#translator"
              onClick={(e) => {
                e.preventDefault();
                handleSelect("translator");
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-blue-600"
            >
              <span>Translate Now</span>
              <ArrowDown className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
