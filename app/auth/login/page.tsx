"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { supabase } from "@/lib/supabaseClient";
import toast from "react-hot-toast";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Squares } from "@/components/reactbits/Squares";
import { Card } from "@/components/reactbits/Card";
import { AgriLogo } from "@/components/dashboard/AgriLogo";

export default function LoginPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      // Fetch role to redirect
      const { data: profile } = await supabase
        .from("users")
        .select("role, status, language")
        .eq("id", data.user.id)
        .single();

      if (!profile) throw new Error("Profile not found");

      if (profile.status === "pending" && profile.role !== "admin") {
        router.push("/auth/pending");
        return;
      }

      if (profile.status === "rejected") {
        toast.error("Your account has been rejected. Contact support.");
        await supabase.auth.signOut();
        return;
      }

      // Apply language from DB
      if (profile.language) {
        localStorage.setItem("agrisync_lang", profile.language);
      }

      const roleRoute = profile.role.replace("_", "-");
      router.push(`/dashboard/${roleRoute}`);
      toast.success("Welcome back!");
    } catch (err: any) {
      toast.error(err.message || t("errors.loginFailed"));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-earth-50 flex items-center justify-center px-4 relative overflow-hidden">
      {/* React Bits Squares Background */}
      <div className="absolute inset-0 z-0">
        <Squares
          direction="diagonal"
          speed={0.5}
          squareSize={40}
          borderColor="rgba(200, 200, 200, 0.4)"
          hoverFillColor="rgba(34, 197, 94, 0.1)"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        <Card className="p-8">
          {/* Logo */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-14 h-14 bg-[#3E2723] rounded-2xl flex items-center justify-center mb-4 shadow-lg">
              <AgriLogo className="w-10 h-10 text-[#FFB300]" />
            </div>
            <h1 className="font-display text-3xl font-bold text-earth-900">AgriSync</h1>
            <p className="text-earth-500 mt-1 text-sm">{t("login")}</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-earth-700 mb-1.5">
                {t("email")}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="you@example.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-earth-700 mb-1.5">
                {t("password")}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                placeholder="••••••••"
                required
              />
              <div className="text-right mt-1.5">
                <Link href="/auth/forgot-password" className="text-xs text-forest-600 hover:text-forest-700">
                  {t("forgotPassword")}
                </Link>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full py-3 text-base flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  {t("common.loading")}
                </>
              ) : (
                t("login")
              )}
            </button>
          </form>

          <p className="text-center text-earth-500 text-sm mt-6">
            {t("noAccount")}{" "}
            <Link href="/auth/signup" className="text-forest-600 font-medium hover:text-forest-700">
              {t("signup")}
            </Link>
          </p>

          <div className="mt-6 pt-6 border-t border-earth-100 text-center">
            <Link href="/language" className="text-xs text-earth-400 hover:text-earth-600 flex items-center justify-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
              </svg>
              {t("language")}
            </Link>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
