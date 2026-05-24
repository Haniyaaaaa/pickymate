import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { LANGUAGES, translations } from "./translations";

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    if (typeof window === "undefined") return "en";
    return localStorage.getItem("pickypal-lang") || "en";
  });

  const meta = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];
  const t = translations[lang] || translations.en;

  useEffect(() => {
    localStorage.setItem("pickypal-lang", lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = meta.dir;
  }, [lang, meta.dir]);

  const value = useMemo(
    () => ({ lang, setLang, t, meta, languages: LANGUAGES }),
    [lang, t, meta]
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}
