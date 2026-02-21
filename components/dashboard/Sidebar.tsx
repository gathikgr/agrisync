"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "react-i18next";
import { signOut } from "@/hooks/useAuth";
import type { User } from "@/types";
import {
  LayoutDashboard,
  Sprout,
  ShoppingCart,
  Truck,
  Warehouse,
  Receipt,
  LogOut,
  User as UserIcon,
  BarChart3,
  ShieldCheck,
  Package,
} from "lucide-react";
import { AgriLogo } from "./AgriLogo";

interface SidebarProps {
  user: User & { email: string };
}

function getFarmerLinks(t: any) {
  return [
    { href: "/dashboard/farmer", label: t("navigation.dashboard"), icon: LayoutDashboard },
    { href: "/dashboard/farmer/crops", label: t("navigation.crops"), icon: Sprout },
    { href: "/dashboard/farmer/sell", label: t("farmer.sellSection"), icon: ShoppingCart },
    { href: "/dashboard/farmer/offers", label: "Incoming Offers", icon: Package },
    { href: "/dashboard/farmer/storage", label: t("farmer.storage"), icon: Warehouse },
    { href: "/dashboard/farmer/transport", label: t("farmer.transport"), icon: Truck },
    { href: "/dashboard/farmer/expenses", label: t("farmer.expenses"), icon: Receipt },
  ];
}

function getBuyerLinks(t: any) {
  return [
    { href: "/dashboard/buyer", label: t("navigation.dashboard"), icon: LayoutDashboard },
    { href: "/dashboard/buyer/listings", label: t("navigation.listings"), icon: Package },
    { href: "/dashboard/buyer/orders", label: t("navigation.orders"), icon: ShoppingCart },
  ];
}

function getTransporterLinks(t: any) {
  return [
    { href: "/dashboard/transporter", label: t("navigation.dashboard"), icon: LayoutDashboard },
    { href: "/dashboard/transporter/deliveries", label: t("transporter.assignedDeliveries"), icon: Truck },
    { href: "/dashboard/transporter/earnings", label: t("transporter.earnings"), icon: Receipt },
  ];
}

function getStorageLinks(t: any) {
  return [
    { href: "/dashboard/storage-provider", label: t("navigation.dashboard"), icon: LayoutDashboard },
    { href: "/dashboard/storage-provider/bookings", label: t("storage.bookingRequests"), icon: Package },
    { href: "/dashboard/storage-provider/earnings", label: t("storage.earnings"), icon: Receipt },
  ];
}

function getAdminLinks(t: any) {
  return [
    { href: "/dashboard/admin", label: t("navigation.dashboard"), icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: t("admin.approveUsers"), icon: ShieldCheck },
    { href: "/dashboard/admin/listings", label: t("admin.approveListings"), icon: Package },
    { href: "/dashboard/admin/transactions", label: t("admin.transactions"), icon: Receipt },
    { href: "/dashboard/admin/ai-outputs", label: t("admin.aiOutputs"), icon: BarChart3 },
  ];
}

const roleColors: Record<string, string> = {
  farmer: "bg-forest-600",
  buyer: "bg-sky-dark",
  transporter: "bg-harvest-600",
  storage_provider: "bg-earth-600",
  admin: "bg-red-600",
};

export default function Sidebar({ user }: SidebarProps) {
  const { t } = useTranslation();
  const pathname = usePathname();

  const linkGroups: Record<string, typeof getFarmerLinks> = {
    farmer: getFarmerLinks,
    buyer: getBuyerLinks,
    transporter: getTransporterLinks,
    storage_provider: getStorageLinks,
    admin: getAdminLinks,
  };

  const links = linkGroups[user.role]?.(t) ?? [];

  return (
    <aside className="fixed left-0 top-0 h-screen w-[260px] bg-white border-r border-earth-100 flex flex-col shadow-earth-sm z-30">
      {/* Brand */}
      <div className="p-6 border-b border-earth-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#3E2723] rounded-xl flex items-center justify-center shadow-sm">
            <AgriLogo className="w-6 h-6 text-[#FFB300]" />
          </div>
          <div>
            <p className="font-display font-bold text-earth-900">AgriSync</p>
            <p className="text-[10px] text-earth-400 uppercase tracking-wider">
              {t(`roles.${user.role}`)}
            </p>
          </div>
        </div>
      </div>

      {/* User info */}
      <div className="px-4 py-3 border-b border-earth-100">
        <div className="flex items-center gap-3 p-3 bg-earth-50 rounded-xl">
          <div className={`w-8 h-8 ${roleColors[user.role]} rounded-full flex items-center justify-center text-white text-sm font-semibold`}>
            {user.email?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-earth-900 truncate">{user.email}</p>
            <p className="text-xs text-earth-500">{t(`roles.${user.role}`)}</p>
          </div>
        </div>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-1">
        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`sidebar-link ${pathname === href ? "active" : ""}`}
          >
            <Icon size={18} />
            <span className="text-sm">{label}</span>
          </Link>
        ))}
      </nav>

      {/* Bottom actions */}
      <div className="px-3 py-4 border-t border-earth-100 space-y-1">
        <Link
          href="/dashboard/profile"
          className={`sidebar-link ${pathname === "/dashboard/profile" ? "active" : ""}`}
        >
          <UserIcon size={18} />
          <span className="text-sm">{t("navigation.profile")}</span>
        </Link>
        <button
          onClick={signOut}
          className="sidebar-link w-full text-red-500 hover:bg-red-50 hover:text-red-600"
        >
          <LogOut size={18} />
          <span className="text-sm">{t("navigation.logout")}</span>
        </button>
      </div>
    </aside>
  );
}
