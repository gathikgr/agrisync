"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { supabase } from "@/lib/supabaseClient";
import toast from "react-hot-toast";
import { CheckCircle, XCircle, Package } from "lucide-react";
import type { Listing } from "@/types";

export default function AdminListingsPage() {
    const { t } = useTranslation();
    const qc = useQueryClient();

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

    return (
        <div className="space-y-6 pb-8 ">
            <div>
                <h1 className="section-title">{t("admin.approveListings")}</h1>
                <p className="text-earth-500 text-sm mt-0.5">Review and manage pending crop listings</p>
            </div>

            <div className="card">
                <div className="flex items-center gap-2 mb-5">
                    <div className="w-6 h-6 bg-harvest-100 rounded-lg flex items-center justify-center">
                        <Package size={14} className="text-harvest-600" />
                    </div>
                    <h2 className="font-semibold text-earth-900">Pending Listings</h2>
                    {pendingListings.length > 0 && (
                        <span className="ml-auto badge-warning">{pendingListings.length}</span>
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
