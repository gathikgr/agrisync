"use client";

import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { signOut } from "@/hooks/useAuth";

export default function PendingPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-forest-900 via-earth-900 to-forest-800 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white/95 rounded-3xl shadow-earth-lg p-10 max-w-md w-full text-center"
      >
        <div className="w-20 h-20 bg-harvest-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-harvest-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h1 className="font-display text-2xl font-bold text-earth-900 mb-3">
          Approval Pending
        </h1>
        <p className="text-earth-600 leading-relaxed mb-8">
          Your account is under review. An admin will approve your registration shortly. You'll be notified by email once approved.
        </p>
        <div className="flex items-center justify-center gap-2 text-harvest-600 text-sm mb-8">
          <div className="w-2 h-2 bg-harvest-400 rounded-full animate-pulse" />
          <span>Usually takes 24–48 hours</span>
        </div>
        <button onClick={signOut} className="btn-secondary w-full">
          {t("logout")}
        </button>
      </motion.div>
    </div>
  );
}
