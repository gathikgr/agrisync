"use client";

import { motion } from "framer-motion";
import type { Language } from "@/types";

interface LanguageCardProps {
  greeting: string;
  languageName: string;
  nativeScript: string;
  code: Language;
  isSelected?: boolean;
  onClick: (code: Language) => void;
  delay?: number;
}

const bgColors: Record<Language, string> = {
  en: "bg-white",
  hi: "bg-white",
  te: "bg-white",
};

const hoverGlows: Record<Language, string> = {
  en: "rgba(58, 144, 56, 0.2)",
  hi: "rgba(246, 163, 58, 0.2)",
  te: "rgba(74, 157, 199, 0.2)",
};

export default function LanguageCard({
  greeting,
  languageName,
  nativeScript,
  code,
  isSelected = false,
  onClick,
  delay = 0,
}: LanguageCardProps) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 30, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.5,
        delay,
        type: "spring",
        stiffness: 120,
        damping: 15,
      }}
      whileHover={{
        scale: 1.04,
        y: -6,
        boxShadow: `0 20px 40px ${hoverGlows[code]}`,
      }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onClick(code)}
      className={`
        relative w-56 h-64 rounded-3xl cursor-pointer overflow-hidden
        ${bgColors[code]}
        border-2 transition-all duration-300
        ${isSelected ? "border-forest-500 shadow-xl" : "border-earth-200 shadow-sm hover:border-forest-300"}
      `}
    >
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-forest-900" />
        <div className="absolute -bottom-12 -left-8 w-40 h-40 rounded-full bg-forest-900" />
      </div>

      {/* Selected indicator */}
      {isSelected && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute top-4 right-4 w-6 h-6 bg-forest-500 rounded-full flex items-center justify-center"
        >
          <svg
            className="w-3.5 h-3.5 text-white"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
        </motion.div>
      )}

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full gap-3 px-6">
        {/* Greeting */}
        <motion.p
          className="font-display text-5xl font-bold text-earth-900 leading-tight"
          whileHover={{ scale: 1.05 }}
        >
          {greeting}
        </motion.p>

        {/* Divider */}
        <div className="w-12 h-px bg-earth-200 my-1" />

        {/* Language name in native script */}
        <p className="text-xl font-semibold text-forest-700">{nativeScript}</p>

        {/* Language name in English */}
        <p className="text-sm font-medium text-earth-500 tracking-wider uppercase">
          {languageName}
        </p>
      </div>
    </motion.button>
  );
}
