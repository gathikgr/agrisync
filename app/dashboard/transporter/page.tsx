"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/hooks/useAuth";
import toast from "react-hot-toast";
import { Truck, MapPin, Package, CheckCircle } from "lucide-react";

export default function TransporterDashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const qc = useQueryClient();

  const { data: availableRequests = [] } = useQuery({
    queryKey: ["transport-requests"],
    queryFn: async () => {
      const { data } = await supabase
        .from("transport_requests")
        .select("*")
        .eq("status", "available");
      return data ?? [];
    },
  });

  const { data: myRequests = [] } = useQuery({
    queryKey: ["my-transport-requests", user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("transport_requests")
        .select("*")
        .eq("transporter_id", user!.id);
      return data ?? [];
    },
    enabled: !!user?.id,
  });

  const acceptRequest = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("transport_requests")
        .update({ transporter_id: user!.id, status: "assigned" })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Request accepted!");
      qc.invalidateQueries({ queryKey: ["transport-requests"] });
      qc.invalidateQueries({ queryKey: ["my-transport-requests"] });
    },
    onError: () => toast.error(t("errors.serverError")),
  });

  const confirmDelivery = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("transport_requests")
        .update({ status: "completed" })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Delivery confirmed!");
      qc.invalidateQueries({ queryKey: ["my-transport-requests"] });
    },
  });

  const earnings = myRequests
    .filter((r: any) => r.status === "completed")
    .reduce((sum: number, r: any) => sum + (r.estimated_cost || 0), 0);

  return (
    <div className="space-y-6 pb-8 ">
      <h1 className="section-title">{t("transporter.dashboard")}</h1>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: t("transporter.availableRequests"), value: availableRequests.length, icon: Truck, color: "harvest" },
          { label: t("transporter.assignedDeliveries"), value: myRequests.filter((r: any) => r.status === "assigned").length, icon: Package, color: "forest" },
          { label: t("transporter.earnings"), value: `₹${earnings.toLocaleString()}`, icon: CheckCircle, color: "sky" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="stat-card">
            <Icon size={20} className={`mb-2 ${color === "harvest" ? "text-harvest-600" : color === "forest" ? "text-forest-600" : "text-sky-dark"}`} />
            <p className="font-display text-3xl font-bold text-earth-900">{value}</p>
            <p className="text-earth-500 text-xs mt-1">{label}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <h2 className="font-semibold text-earth-900 mb-4">{t("transporter.availableRequests")}</h2>
        {availableRequests.length === 0 ? (
          <p className="text-earth-400 text-sm text-center py-8">No available transport requests</p>
        ) : (
          <div className="space-y-3">
            {availableRequests.map((req: any) => (
              <div key={req.id} className="flex items-center gap-4 p-4 bg-earth-50 rounded-2xl">
                <div className="w-10 h-10 bg-harvest-100 rounded-xl flex items-center justify-center">
                  <Truck size={20} className="text-harvest-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin size={14} className="text-earth-400" />
                    <span>{req.pickup_location || "Farm"} → {req.delivery_location || "Market"}</span>
                  </div>
                  <p className="text-xs text-earth-400 mt-0.5">{req.quantity} {t("common.kg")} · Est. ₹{req.estimated_cost?.toLocaleString()}</p>
                </div>
                <button onClick={() => acceptRequest.mutate(req.id)} className="btn-primary text-sm px-4 py-2">
                  Accept
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <h2 className="font-semibold text-earth-900 mb-4">{t("transporter.assignedDeliveries")}</h2>
        {myRequests.length === 0 ? (
          <p className="text-earth-400 text-sm text-center py-8">No assigned deliveries</p>
        ) : (
          <div className="space-y-3">
            {myRequests.map((req: any) => (
              <div key={req.id} className="flex items-center gap-4 p-4 bg-earth-50 rounded-2xl">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${req.status === "completed" ? "bg-forest-100" : "bg-sky-light"}`}>
                  {req.status === "completed" ? <CheckCircle size={20} className="text-forest-600" /> : <Truck size={20} className="text-sky-dark" />}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-earth-900">{req.pickup_location} → {req.delivery_location}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full mt-1 inline-block ${req.status === "completed" ? "badge-success" : "badge-warning"}`}>
                    {t(`status.${req.status}`)}
                  </span>
                </div>
                {req.status === "assigned" && (
                  <button onClick={() => confirmDelivery.mutate(req.id)} className="btn-primary text-sm px-4 py-2">
                    {t("transporter.confirmDelivery")}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
