"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/hooks/useAuth";
import Sidebar from "@/components/dashboard/Sidebar";
import Header from "@/components/dashboard/Header";
import { Nav } from "@/components/reactbits/Nav";
import { useTranslation } from "react-i18next";
import {
  LayoutDashboard,
  Sprout,
  ShoppingCart,
  Truck,
  Warehouse,
  Receipt,
  ShieldCheck,
  Package,
} from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const { t } = useTranslation();

  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/auth/login");
      return;
    }

    // Check if user has completed profile setup (only for farmer and buyer for now)
    const checkProfileSetup = async () => {
      if (!user || pathname === "/dashboard/profile-setup" || user.role === "admin") return;

      const table = user.role === "farmer" ? "farmer_profiles" : user.role === "buyer" ? "buyer_profiles" : null;
      if (!table) return;

      const { data } = await supabase.from(table).select("location_lat").eq("user_id", user.id).single();
      if (!data || !data.location_lat) {
        router.replace("/dashboard/profile-setup");
      }
    };

    if (user && !isLoading) {
      checkProfileSetup();
    }
  }, [user, isLoading, router, pathname]);

  const getNavItems = () => {
    if (!user) return [];
    switch (user.role) {
      case "farmer":
        return [
          { name: t("navigation.dashboard"), href: "/dashboard/farmer", icon: <LayoutDashboard size={18} /> },
          { name: t("navigation.crops"), href: "/dashboard/farmer/crops", icon: <Sprout size={18} /> },
          { name: t("farmer.sellSection"), href: "/dashboard/farmer/sell", icon: <ShoppingCart size={18} /> },
        ];
      case "buyer":
        return [
          { name: t("navigation.dashboard"), href: "/dashboard/buyer", icon: <LayoutDashboard size={18} /> },
          { name: t("navigation.listings"), href: "/dashboard/buyer/listings", icon: <Package size={18} /> },
          { name: t("navigation.orders"), href: "/dashboard/buyer/orders", icon: <ShoppingCart size={18} /> },
        ];
      case "transporter":
        return [
          { name: t("navigation.dashboard"), href: "/dashboard/transporter", icon: <LayoutDashboard size={18} /> },
          { name: t("transporter.assignedDeliveries"), href: "/dashboard/transporter/deliveries", icon: <Truck size={18} /> },
        ];
      case "storage_provider":
        return [
          { name: t("navigation.dashboard"), href: "/dashboard/storage-provider", icon: <LayoutDashboard size={18} /> },
          { name: t("storage.bookingRequests"), href: "/dashboard/storage-provider/bookings", icon: <Package size={18} /> },
        ];
      case "admin":
        return [
          { name: t("navigation.dashboard"), href: "/dashboard/admin", icon: <LayoutDashboard size={18} /> },
          { name: t("admin.approveUsers"), href: "/dashboard/admin/users", icon: <ShieldCheck size={18} /> },
        ];
      default:
        return [];
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-earth-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-forest-200 border-t-forest-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="dashboard-layout bg-earth-50 h-screen overflow-hidden">
      {/* Sidebar - hidden on mobile by default */}
      <div className="hidden md:block">
        <Sidebar user={user} />
      </div>

      {/* Main content */}
      <div className="flex flex-col h-screen overflow-hidden relative">
        <Header user={user} />
        <main className="flex-1 p-6 overflow-y-auto pb-24 md:pb-6 relative w-full">{children}</main>
      </div>

      {/* Floating Bottom Navigation */}
      <Nav items={getNavItems()} className="md:hidden" />
    </div>
  );
}
