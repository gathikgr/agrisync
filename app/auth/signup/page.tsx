"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/lib/supabaseClient";
import { useLanguage } from "@/components/language/LanguageContext";
import toast from "react-hot-toast";
import { Squares } from "@/components/reactbits/Squares";
import { Card } from "@/components/reactbits/Card";
import { Stepper } from "@/components/reactbits/Stepper";
import type { UserRole } from "@/types";

type SignupStep = "role" | "details";

const roles: { id: UserRole; icon: string; descKey: string }[] = [
  { id: "farmer", icon: "🌾", descKey: "roleDescriptions.farmer" },
  { id: "buyer", icon: "🛒", descKey: "roleDescriptions.buyer" },
  { id: "transporter", icon: "🚛", descKey: "roleDescriptions.transporter" },
  { id: "storage_provider", icon: "🏪", descKey: "roleDescriptions.storage_provider" },
];

export default function SignupPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const { language } = useLanguage();

  const [step, setStep] = useState<SignupStep>("role");
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedRole) return;

    if (password !== confirmPassword) {
      toast.error(t("errors.passwordMismatch"));
      return;
    }

    setIsLoading(true);

    try {
      // 1. Create auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error("User creation failed");

      // 2. Create user profile
      const { error: profileError } = await supabase.from("users").insert({
        id: authData.user.id,
        role: selectedRole,
        language,
        status: selectedRole === "admin" ? "approved" : "pending",
      });

      if (profileError) throw profileError;

      toast.success("Account created! Awaiting admin approval.");
      router.push("/auth/pending");
    } catch (err: any) {
      toast.error(err.message || t("errors.signupFailed"));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-earth-50 flex items-center justify-center px-4 py-10 relative overflow-hidden">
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
        className="w-full max-w-lg relative z-10"
      >
        <Card className="p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="font-display text-3xl font-bold text-earth-900">{t("signup")}</h1>
            <p className="text-earth-500 mt-1 text-sm">
              {step === "role" ? t("selectRoleSubtitle") : t("email")}
            </p>
          </div>

          <div className="mb-8">
            <Stepper
              steps={[t("selectRoleSubtitle") || "Role", "Details"]}
              currentStep={step === "role" ? 0 : 1}
              onStepClick={(index) => {
                if (index === 0) setStep("role");
              }}
            />
          </div>

          <AnimatePresence mode="wait">
            {step === "role" ? (
              <motion.div
                key="role"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
              >
                <h2 className="text-lg font-semibold text-earth-800 mb-4 text-center">{t("selectRole")}</h2>
                <div className="grid grid-cols-2 gap-3 mb-6">
                  {roles.map((role) => (
                    <button
                      key={role.id}
                      onClick={() => setSelectedRole(role.id)}
                      className={`p-4 rounded-2xl border-2 text-left transition-all duration-200 hover:border-forest-400 ${selectedRole === role.id
                          ? "border-forest-500 bg-forest-50"
                          : "border-earth-200 bg-white"
                        }`}
                    >
                      <div className="text-2xl mb-2">{role.icon}</div>
                      <div className="font-semibold text-earth-900 text-sm">
                        {t(`roles.${role.id}`)}
                      </div>
                      <div className="text-earth-500 text-xs mt-0.5">
                        {t(role.descKey)}
                      </div>
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => selectedRole && setStep("details")}
                  disabled={!selectedRole}
                  className="btn-primary w-full py-3"
                >
                  {t("common.next")}
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="details"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <div className="flex items-center gap-2 mb-6 p-3 bg-forest-50 rounded-xl">
                  <span className="text-xl">
                    {roles.find((r) => r.id === selectedRole)?.icon}
                  </span>
                  <div>
                    <p className="text-xs text-earth-500">{t("selectRole")}</p>
                    <p className="font-semibold text-earth-800 text-sm">
                      {t(`roles.${selectedRole}`)}
                    </p>
                  </div>
                  <button
                    onClick={() => setStep("role")}
                    className="ml-auto text-forest-600 text-xs hover:text-forest-700"
                  >
                    {t("common.edit")}
                  </button>
                </div>

                <form onSubmit={handleSignup} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-earth-700 mb-1.5">{t("email")}</label>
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
                    <label className="block text-sm font-medium text-earth-700 mb-1.5">{t("password")}</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="input-field"
                      placeholder="••••••••"
                      required
                      minLength={8}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-earth-700 mb-1.5">{t("confirmPassword")}</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="input-field"
                      placeholder="••••••••"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="btn-primary w-full py-3 flex items-center justify-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                        {t("common.loading")}
                      </>
                    ) : (
                      t("signup")
                    )}
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          <p className="text-center text-earth-500 text-sm mt-6">
            {t("haveAccount")}{" "}
            <Link href="/auth/login" className="text-forest-600 font-medium hover:text-forest-700">
              {t("login")}
            </Link>
          </p>
        </Card>
      </motion.div>
    </div>
  );
}
