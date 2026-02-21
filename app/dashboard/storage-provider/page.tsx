"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/hooks/useAuth";
import toast from "react-hot-toast";
import { Warehouse, CheckCircle, Package, DollarSign } from "lucide-react";
import { differenceInDays } from "date-fns";

export default function StorageProviderDashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const qc = useQueryClient();

  const { data: bookings = [] } = useQuery({
    queryKey: ["storage-bookings", user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("storage_bookings")
        .select("*")
        .eq("storage_provider_id", user!.id)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
    enabled: !!user?.id,
  });

  const { data: profile } = useQuery({
    queryKey: ["storage-profile", user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("storage_provider_profiles")
        .select("*")
        .eq("user_id", user!.id)
        .single();
      return data;
    },
    enabled: !!user?.id,
  });

  const updateBooking = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("storage_bookings").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Booking updated");
      qc.invalidateQueries({ queryKey: ["storage-bookings"] });
    },
  });

  const confirmedBookings = bookings.filter((b: any) => b.status === "confirmed");
  const totalOccupied = confirmedBookings.reduce((sum: number, b: any) => sum + b.quantity, 0);
  const totalEarnings = bookings
    .filter((b: any) => b.status === "completed")
    .reduce((sum: number, b: any) => sum + (b.total_cost || 0), 0);

  const occupancyPct = profile?.capacity ? Math.min(100, (totalOccupied / profile.capacity) * 100) : 0;

  return (
    <div className="space-y-6 pb-8 ">
      <h1 className="section-title">{t("storage.dashboard")}</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: t("storage.totalCapacity"), value: `${profile?.capacity || 0} T`, icon: Warehouse },
          { label: t("storage.availableSpace"), value: `${Math.max(0, (profile?.capacity || 0) - totalOccupied)} T`, icon: Package },
          { label: t("storage.occupancy"), value: `${occupancyPct.toFixed(0)}%`, icon: Warehouse },
          { label: t("storage.earnings"), value: `₹${totalEarnings.toLocaleString()}`, icon: DollarSign },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="stat-card">
            <Icon size={18} className="text-forest-600 mb-2" />
            <p className="font-display text-2xl font-bold text-earth-900">{value}</p>
            <p className="text-earth-400 text-xs mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Occupancy bar */}
      <div className="card">
        <div className="flex justify-between mb-2 text-sm">
          <span className="font-medium text-earth-700">{t("storage.occupancy")}</span>
          <span className="text-earth-500">{totalOccupied} / {profile?.capacity || 0} tonnes</span>
        </div>
        <div className="h-3 bg-earth-100 rounded-full">
          <div
            className="h-full bg-gradient-to-r from-forest-400 to-forest-600 rounded-full transition-all duration-500"
            style={{ width: `${occupancyPct}%` }}
          />
        </div>
      </div>

      {/* Booking requests */}
      <div className="card">
        <h2 className="font-semibold text-earth-900 mb-4">{t("storage.bookingRequests")}</h2>
        {bookings.length === 0 ? (
          <p className="text-earth-400 text-sm text-center py-8">No bookings yet</p>
        ) : (
          <div className="space-y-3">
            {bookings.map((booking: any) => {
              const days = differenceInDays(new Date(booking.end_date), new Date(booking.start_date));
              return (
                <div key={booking.id} className="flex items-center gap-4 p-4 bg-earth-50 rounded-2xl">
                  <div className="w-10 h-10 bg-forest-100 rounded-xl flex items-center justify-center">
                    <Warehouse size={20} className="text-forest-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-earth-900">
                      {booking.quantity} {t("common.kg")} · {days} {t("common.days")}
                    </p>
                    <p className="text-xs text-earth-400 mt-0.5">
                      {new Date(booking.start_date).toLocaleDateString()} – {new Date(booking.end_date).toLocaleDateString()}
                    </p>
                    <span className={`text-xs px-2 py-0.5 rounded-full mt-1 inline-block ${
                      booking.status === "confirmed" ? "badge-success" :
                      booking.status === "pending" ? "badge-warning" : "badge-info"
                    }`}>
                      {t(`status.${booking.status}`)}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-forest-700">₹{booking.total_cost?.toLocaleString()}</p>
                    {booking.status === "pending" && (
                      <div className="flex gap-2 mt-2">
                        <button
                          onClick={() => updateBooking.mutate({ id: booking.id, status: "confirmed" })}
                          className="text-xs px-3 py-1.5 bg-forest-600 text-white rounded-lg hover:bg-forest-700"
                        >
                          {t("storage.confirmBooking")}
                        </button>
                        <button
                          onClick={() => updateBooking.mutate({ id: booking.id, status: "cancelled" })}
                          className="text-xs px-3 py-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600"
                        >
                          ✕
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
