"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { supabase } from "@/lib/supabaseClient";
import "@/lib/i18n";
import i18n from "i18next";
import type { Language } from "@/types";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => Promise<void>;
  isLoading: boolean;
}

const LanguageContext = createContext<LanguageContextType>({
  language: "en",
  setLanguage: async () => {},
  isLoading: true,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLangState] = useState<Language>("en");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function initLanguage() {
      try {
        // Check if authenticated user has language preference
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          const { data: profile } = await supabase
            .from("users")
            .select("language")
            .eq("id", user.id)
            .single();

          if (profile?.language) {
            applyLanguage(profile.language as Language);
            setIsLoading(false);
            return;
          }
        }

        // Fall back to localStorage
        const stored =
          (localStorage.getItem("agrisync_lang") as Language) || "en";
        applyLanguage(stored);
      } catch {
        applyLanguage("en");
      } finally {
        setIsLoading(false);
      }
    }

    initLanguage();
  }, []);

  function applyLanguage(lang: Language) {
    setLangState(lang);
    i18n.changeLanguage(lang);
    localStorage.setItem("agrisync_lang", lang);
    document.documentElement.setAttribute("lang", lang);

    // Apply font classes
    document.body.classList.remove("lang-en", "lang-hi", "lang-te");
    document.body.classList.add(`lang-${lang}`);
  }

  async function setLanguage(lang: Language) {
    applyLanguage(lang);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        await supabase
          .from("users")
          .update({ language: lang })
          .eq("id", user.id);
      }
    } catch (err) {
      console.error("Failed to persist language to DB:", err);
    }
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, isLoading }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
