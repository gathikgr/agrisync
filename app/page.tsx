"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function RootPage() {
  const router = useRouter();

  useEffect(() => {
    async function checkSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user) {
        // Fetch user role and redirect accordingly
        const { data: profile } = await supabase
          .from("users")
          .select("role, status")
          .eq("id", session.user.id)
          .single();

        if (profile?.status === "approved" || profile?.role === "admin") {
          router.replace(`/dashboard/${profile.role.replace("_", "-")}`);
        } else if (profile?.status === "pending") {
          router.replace("/auth/pending");
        } else {
          router.replace("/language");
        }
      } else {
        router.replace("/language");
      }
    }

    checkSession();
  }, [router]);

  return (
    <div className="min-h-screen bg-forest-900 flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-forest-400 border-t-harvest-400 rounded-full animate-spin" />
    </div>
  );
}
