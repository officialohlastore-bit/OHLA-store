import { createContext, useContext, useEffect, useState } from "react";
import type { Lang } from "@/lib/translations";
import t from "@/lib/translations";

type Translations = typeof t["en"];

interface LanguageContextValue {
  lang: Lang;
  toggleLang: () => void;
  T: Translations;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  toggleLang: () => {},
  T: t.en,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    return (localStorage.getItem("ohla-lang") as Lang) || "en";
  });

  const T = t[lang];

  useEffect(() => {
    localStorage.setItem("ohla-lang", lang);
    const html = document.documentElement;
    if (lang === "ar") {
      html.setAttribute("dir", "rtl");
      html.setAttribute("lang", "ar");
    } else {
      html.setAttribute("dir", "ltr");
      html.setAttribute("lang", "en");
    }
  }, [lang]);

  const toggleLang = () => {
    setLang(prev => (prev === "en" ? "ar" : "en"));
  };

  return (
    <LanguageContext.Provider value={{ lang, toggleLang, T: T as Translations }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
