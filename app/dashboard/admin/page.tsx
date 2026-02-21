"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { supabase } from "@/lib/supabaseClient";
import toast from "react-hot-toast";
import { CheckCircle, XCircle, Users, Package, BarChart2, ShieldAlert } from "lucide-react";
import type { User, Listing } from "@/types";

export default function AdminDashboard() {
  const { t } = useTranslation();
  const qc = useQueryClient();

  // Pending users
  const { data: pendingUsers = [] } = useQuery({
    queryKey: ["pending-users"],
    queryFn: async () => {
      const { data } = await supabase
        .from("users")
        .select("*")
        .eq("status", "pending")
        .order("created_at", { ascending: false });
      return data as User[];
    },
  });

  // Pending listings
  const { data: pendingListings = [] } = useQuery({
    queryKey: ["pending-listings"],
    queryFn: async () => {
      const { data } = await supabase
        .from("listings")
        .select("*, crop:crops(*)")
        .eq("status", "pending")
        .order("created_at", { ascending: false });
      return data as Listing[];
    },
  });

  // Platform stats
  const { data: stats } = useQuery({
    queryKey: ["platform-stats"],
    queryFn: async () => {
      const [users, listings, orders] = await Promise.all([
        supabase.from("users").select("id", { count: "exact" }),
        supabase.from("listings").select("id", { count: "exact" }),
        supabase.from("orders").select("id, agreed_price, quantity", { count: "exact" }),
      ]);
      return {
        totalUsers: users.count ?? 0,
        totalListings: listings.count ?? 0,
        totalOrders: orders.count ?? 0,
        totalRevenue: orders.data?.reduce((s, o) => s + o.agreed_price * o.quantity * 0.02, 0) ?? 0,
      };
    },
  });

  const updateUserStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("users").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("User status updated");
      qc.invalidateQueries({ queryKey: ["pending-users"] });
    },
    onError: () => toast.error(t("errors.serverError")),
  });

  const updateListingStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("listings").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Listing status updated");
      qc.invalidateQueries({ queryKey: ["pending-listings"] });
    },
    onError: () => toast.error(t("errors.serverError")),
  });

  const statCards = [
    { label: t("admin.totalUsers"), value: stats?.totalUsers ?? 0, icon: Users, color: "forest" },
    { label: t("admin.activeListings"), value: stats?.totalListings ?? 0, icon: Package, color: "harvest" },
    { label: t("admin.totalOrders"), value: stats?.totalOrders ?? 0, icon: BarChart2, color: "sky" },
    { label: t("admin.revenue"), value: `₹${((stats?.totalRevenue ?? 0) / 1000).toFixed(1)}k`, icon: ShieldAlert, color: "earth" },
  ];

  return (
    <div className="space-y-6 pb-8 ">
      <div>
        <h1 className="section-title">{t("admin.dashboard")}</h1>
        <p className="text-earth-500 text-sm mt-0.5">Platform overview and approvals</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="stat-card">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${
              color === "forest" ? "bg-forest-100 text-forest-600" :
              color === "harvest" ? "bg-harvest-100 text-harvest-600" :
              color === "sky" ? "bg-sky-light text-sky-dark" :
              "bg-earth-100 text-earth-600"
            }`}>
              <Icon size={20} />
            </div>
            <p className="font-display text-3xl font-bold text-earth-900">{value}</p>
            <p className="text-xs text-earth-500 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Pending Users */}
      <div className="card">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-6 h-6 bg-harvest-100 rounded-lg flex items-center justify-center">
            <Users size={14} className="text-harvest-600" />
          </div>
          <h2 className="font-semibold text-earth-900">{t("admin.approveUsers")}</h2>
          {pendingUsers.length > 0 && (
            <span className="ml-auto badge-warning">{pendingUsers.length} pending</span>
          )}
        </div>

        {pendingUsers.length === 0 ? (
          <p className="text-earth-400 text-sm text-center py-6">No pending approvals</p>
        ) : (
          <div className="space-y-3">
            {pendingUsers.map((user) => (
              <div key={user.id} className="flex items-center gap-4 p-4 bg-earth-50 rounded-2xl">
                <div className="w-10 h-10 bg-earth-200 rounded-full flex items-center justify-center font-bold text-earth-600">
                  {user.id.slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-earth-900 text-sm">{user.id}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="badge-info">{t(`roles.${user.role}`)}</span>
                    <span className="text-xs text-earth-400">
                      {new Date(user.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateUserStatus.mutate({ id: user.id, status: "approved" })}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-forest-600 text-white text-xs rounded-lg hover:bg-forest-700 transition-colors"
                  >
                    <CheckCircle size={14} />
                    {t("admin.approve")}
                  </button>
                  <button
                    onClick={() => updateUserStatus.mutate({ id: user.id, status: "rejected" })}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500 text-white text-xs rounded-lg hover:bg-red-600 transition-colors"
                  >
                    <XCircle size={14} />
                    {t("admin.reject")}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pending Listings */}
      <div className="card">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-6 h-6 bg-harvest-100 rounded-lg flex items-center justify-center">
            <Package size={14} className="text-harvest-600" />
          </div>
          <h2 className="font-semibold text-earth-900">{t("admin.approveListings")}</h2>
          {pendingListings.length > 0 && (
            <span className="ml-auto badge-warning">{pendingListings.length} pending</span>
          )}
        </div>

        {pendingListings.length === 0 ? (
          <p className="text-earth-400 text-sm text-center py-6">No pending listings</p>
        ) : (
          <div className="space-y-3">
            {pendingListings.map((listing) => (
              <div key={listing.id} className="flex items-center gap-4 p-4 bg-earth-50 rounded-2xl">
                <div className="w-10 h-10 bg-forest-100 rounded-xl flex items-center justify-center text-xl">
                  🌾
                </div>
                <div className="flex-1">
                  <p className="font-medium text-earth-900 text-sm capitalize">
                    {listing.crop?.crop_name} — {listing.quantity} kg
                  </p>
                  <p className="text-xs text-earth-500 mt-0.5">
                    ₹{listing.price}/kg · Listed {new Date(listing.created_at).toLocaleDateString()}
                  </p>
                  {listing.video_url && (
                    <a
                      href={listing.video_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-sky-dark hover:text-sky-DEFAULT mt-1 block"
                    >
                      ▶ View crop video
                    </a>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateListingStatus.mutate({ id: listing.id, status: "approved" })}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-forest-600 text-white text-xs rounded-lg hover:bg-forest-700 transition-colors"
                  >
                    <CheckCircle size={14} />
                    {t("admin.approve")}
                  </button>
                  <button
                    onClick={() => updateListingStatus.mutate({ id: listing.id, status: "rejected" })}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500 text-white text-xs rounded-lg hover:bg-red-600 transition-colors"
                  >
                    <XCircle size={14} />
                    {t("admin.reject")}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
