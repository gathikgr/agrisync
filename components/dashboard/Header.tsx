"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useLanguage } from "@/components/language/LanguageContext";
import { Bell, Globe, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { User } from "@/types";
import type { Language } from "@/types";

interface HeaderProps {
  user: User & { email: string };
}

const langMeta: Record<Language, { label: string; native: string }> = {
  en: { label: "English", native: "EN" },
  hi: { label: "हिंदी", native: "HI" },
  te: { label: "తెలుగు", native: "TE" },
};

export default function Header({ user }: HeaderProps) {
  const { t } = useTranslation();
  const { language, setLanguage } = useLanguage();
  const [langOpen, setLangOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  return (
    <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-sm border-b border-earth-100 px-6 py-4 flex items-center justify-between ">
      {/* Page title placeholder (filled by each page) */}
      <div className="flex-1" />

      {/* Right actions */}
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setNotifOpen((v) => !v)}
            className="relative w-9 h-9 flex items-center justify-center rounded-xl bg-earth-50 hover:bg-earth-100 transition-colors"
          >
            <Bell size={18} className="text-earth-600" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
          </button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-earth-lg border border-earth-100 p-4 z-50"
              >
                <p className="font-semibold text-earth-900 mb-3 text-sm">
                  {t("notifications")}
                </p>
                <p className="text-earth-400 text-xs text-center py-4">
                  No new notifications
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Language switcher */}
        <div className="relative">
          <button
            onClick={() => setLangOpen((v) => !v)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-earth-50 hover:bg-earth-100 transition-colors text-earth-700"
          >
            <Globe size={15} />
            <span className="text-xs font-medium">{langMeta[language].native}</span>
            <ChevronDown size={13} className={`transition-transform ${langOpen ? "rotate-180" : ""}`} />
          </button>

          <AnimatePresence>
            {langOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                className="absolute right-0 mt-2 w-40 bg-white rounded-2xl shadow-earth-lg border border-earth-100 p-2 z-50"
              >
                {(Object.entries(langMeta) as [Language, { label: string; native: string }][]).map(([code, meta]) => (
                  <button
                    key={code}
                    onClick={() => {
                      setLanguage(code);
                      setLangOpen(false);
                    }}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-colors ${
                      language === code
                        ? "bg-forest-50 text-forest-700 font-medium"
                        : "text-earth-600 hover:bg-earth-50"
                    }`}
                  >
                    <span className="w-6 text-xs font-bold text-center">{meta.native}</span>
                    <span>{meta.label}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
