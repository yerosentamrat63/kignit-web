import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { getAppStrings, type AppLanguage, type AppStrings, type ThemeMode } from "./i18n";

const LANG_KEY = "kignit_language";
const THEME_KEY = "kignit_theme_mode";
const ONBOARDING_KEY = "kignit_onboarding_seen";
const COACH_PREFIX = "kignit_coach_";

export type CoachTabKey = "detector" | "library" | "scales" | "tuner" | "history";

interface SettingsContextValue {
  hydrated: boolean;
  language: AppLanguage;
  themeMode: ThemeMode;
  isDark: boolean;
  isAmharic: boolean;
  strings: AppStrings;
  onboardingSeen: boolean;
  languageModalOpen: boolean;
  openLanguageModal: () => void;
  closeLanguageModal: () => void;
  setLanguage: (lang: AppLanguage) => void;
  setThemeMode: (mode: ThemeMode) => void;
  completeOnboarding: () => void;
  isCoachSeen: (tab: CoachTabKey) => boolean;
  markCoachSeen: (tab: CoachTabKey) => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

function applyThemeToDocument(mode: ThemeMode) {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute("data-theme", mode);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", mode === "dark" ? "#11120d" : "#d8cfbc");
  }
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [language, setLanguageState] = useState<AppLanguage>("en");
  const [themeMode, setThemeModeState] = useState<ThemeMode>("light");
  const [onboardingSeen, setOnboardingSeen] = useState(true);
  const [languageModalOpen, setLanguageModalOpen] = useState(false);
  const [coachSeenMap, setCoachSeenMap] = useState<Record<CoachTabKey, boolean>>({
    detector: true,
    library: true,
    scales: true,
    tuner: true,
    history: true,
  });

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem(LANG_KEY);
      if (savedLang === "am" || savedLang === "en") {
        setLanguageState(savedLang);
      }
      const savedTheme = localStorage.getItem(THEME_KEY);
      const resolvedTheme: ThemeMode = savedTheme === "dark" ? "dark" : "light";
      setThemeModeState(resolvedTheme);
      applyThemeToDocument(resolvedTheme);

      setOnboardingSeen(localStorage.getItem(ONBOARDING_KEY) === "true");
      setCoachSeenMap({
        detector: localStorage.getItem(`${COACH_PREFIX}detector`) === "true",
        library: localStorage.getItem(`${COACH_PREFIX}library`) === "true",
        scales: localStorage.getItem(`${COACH_PREFIX}scales`) === "true",
        tuner: localStorage.getItem(`${COACH_PREFIX}tuner`) === "true",
        history: localStorage.getItem(`${COACH_PREFIX}history`) === "true",
      });
    } catch {
      applyThemeToDocument("light");
    } finally {
      setHydrated(true);
    }
  }, []);

  const setLanguage = useCallback((lang: AppLanguage) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, []);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
    applyThemeToDocument(mode);
    try {
      localStorage.setItem(THEME_KEY, mode);
    } catch {
      // ignore storage errors
    }
  }, []);

  const completeOnboarding = useCallback(() => {
    setOnboardingSeen(true);
    try {
      localStorage.setItem(ONBOARDING_KEY, "true");
    } catch {
      // ignore storage errors
    }
  }, []);

  const isCoachSeen = useCallback((tab: CoachTabKey) => coachSeenMap[tab], [coachSeenMap]);

  const markCoachSeen = useCallback((tab: CoachTabKey) => {
    setCoachSeenMap((prev) => ({ ...prev, [tab]: true }));
    try {
      localStorage.setItem(`${COACH_PREFIX}${tab}`, "true");
    } catch {
      // ignore storage errors
    }
  }, []);

  const isAmharic = language === "am";
  const strings = getAppStrings(isAmharic);

  return (
    <SettingsContext.Provider
      value={{
        hydrated,
        language,
        themeMode,
        isDark: themeMode === "dark",
        isAmharic,
        strings,
        onboardingSeen,
        languageModalOpen,
        openLanguageModal: () => setLanguageModalOpen(true),
        closeLanguageModal: () => setLanguageModalOpen(false),
        setLanguage,
        setThemeMode,
        completeOnboarding,
        isCoachSeen,
        markCoachSeen,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used inside SettingsProvider");
  return ctx;
}
