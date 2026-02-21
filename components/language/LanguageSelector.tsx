"use client";

import { useState, useEffect } from "react";
import { Search, Globe, ChevronRight } from "lucide-react";
import { AgriLogo } from "@/components/dashboard/AgriLogo";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { useLanguage } from "./LanguageContext";
import LanguageCard from "./LanguageCard";
import { Squares } from "@/components/reactbits/Squares";
import type { Language } from "@/types";

const languages: {
  code: Language;
  greeting: string;
  nativeScript: string;
  languageName: string;
}[] = [
    {
      code: "en",
      greeting: "Hello",
      nativeScript: "English",
      languageName: "English",
    },
    {
      code: "hi",
      greeting: "नमस्ते",
      nativeScript: "हिंदी",
      languageName: "Hindi",
    },
    {
      code: "te",
      greeting: "నమస్కారం",
      nativeScript: "తెలుగు",
      languageName: "Telugu",
    },
  ];

export default function LanguageSelector() {
  const { setLanguage } = useLanguage();
  const { t } = useTranslation();
  const router = useRouter();
  const [selected, setSelected] = useState<Language | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [promptIndex, setPromptIndex] = useState(0);

  const prompts = [
    { text: "Choose your language", lang: "English" },
    { text: "अपनी भाषा चुनें", lang: "Hindi" },
    { text: "మీ భాషను ఎంచుకోండి", lang: "Telugu" }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setPromptIndex((prev) => (prev + 1) % prompts.length);
    }, 2500);
    return () => clearInterval(interval);
  }, [prompts.length]);

  async function handleSelect(code: Language) {
    if (isTransitioning) return;
    setSelected(code);
    setIsTransitioning(true);

    await setLanguage(code);

    // Brief pause so user can see selection, then navigate
    await new Promise((r) => setTimeout(r, 700));
    router.push("/auth/login");
  }

  return (
    <div className="min-h-screen bg-earth-50 flex flex-col items-center justify-center relative overflow-hidden">
      {/* Animated Squares Background */}
      <div className="absolute inset-0 z-0 pointer-events-auto">
        <Squares
          direction="diagonal"
          speed={0.5}
          squareSize={40}
          borderColor="#dcf0db"
          hoverFillColor="#8dca8b"
        />
      </div>

      {/* Logo / Brand */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-16 text-center relative z-10"
      >
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="w-14 h-14 bg-[#3E2723] rounded-2xl flex items-center justify-center shadow-lg">
            <AgriLogo className="w-10 h-10 text-[#FFB300]" />
          </div>
          <h1 className="font-display text-5xl font-bold text-forest-900">
            AgriSync
          </h1>
        </div>
        <p className="text-forest-700 text-sm tracking-widest uppercase font-semibold">
          Smart Pre-Harvest Coordination
        </p>
      </motion.div>

      {/* Prompt */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="text-center mb-12 relative z-10 h-20"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={promptIndex}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0"
          >
            <h2 className="text-3xl font-display font-semibold text-earth-900 mb-3">
              {prompts[promptIndex].text}
            </h2>
            <p className="text-earth-600 text-sm font-medium uppercase tracking-widest">{prompts[promptIndex].lang}</p>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Language Cards */}
      <div className="flex flex-wrap justify-center gap-8 relative z-10 px-4">
        {languages.map((lang, i) => (
          <LanguageCard
            key={lang.code}
            code={lang.code}
            greeting={lang.greeting}
            nativeScript={lang.nativeScript}
            languageName={lang.languageName}
            isSelected={selected === lang.code}
            onClick={handleSelect}
            delay={0.4 + i * 0.12}
          />
        ))}
      </div>

      {/* Transition overlay */}
      <AnimatePresence>
        {isTransitioning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-forest-900/80 flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center bg-white p-8 rounded-3xl shadow-forest-glow"
            >
              <div className="w-16 h-16 border-4 border-forest-100 border-t-forest-600 rounded-full animate-spin mx-auto mb-6" />
              <p className="text-forest-800 font-display font-bold text-2xl">
                {languages.find((l) => l.code === selected)?.greeting}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer note */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9 }}
        className="absolute bottom-8 text-earth-500 text-xs"
      >
        You can change your language anytime from settings
      </motion.p>
    </div>
  );
}
