"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/reactbits/Card";
import { AnimatedText } from "@/components/reactbits/AnimatedText";
import { Inbox, CheckCircle2, XCircle, Package, User as UserIcon } from "lucide-react";
import toast from "react-hot-toast";

export default function FarmerOffersPage() {
    const { t } = useTranslation();
    const { user } = useAuth();
    const qc = useQueryClient();

    const { data: offers = [], isLoading } = useQuery({
        queryKey: ["farmer-offers", user?.id],
        queryFn: async () => {
            // Fetch all listings for this farmer first
            const { data: listings } = await supabase
                .from("listings")
                .select("id, crops(crop_name)")
                .eq("farmer_id", user!.id);

            if (!listings || listings.length === 0) return [];

            const listingIds = listings.map(l => l.id);

            // Fetch orders targeting those listings
            const { data: orders, error } = await supabase
                .from("orders")
                .select("*, buyer:users(*)")
                .in("listing_id", listingIds)
                .order("created_at", { ascending: false });

            if (error) throw error;

            // Map crop names safely
            return orders.map(order => {
                const listing = listings.find(l => l.id === order.listing_id);
                return {
                    ...order,
                    crop_name: listing?.crops?.crop_name || "Unknown Crop"
                };
            });
        },
        enabled: !!user?.id,
    });

    const updateOffer = useMutation({
        mutationFn: async ({ orderId, status }: { orderId: string, status: string }) => {
            const { error } = await supabase
                .from("orders")
                .update({ status })
                .eq("id", orderId);

            if (error) throw error;
        },
        onSuccess: (_, variables) => {
            toast.success(`Offer ${variables.status === "confirmed" ? "approved" : "declined"}!`);
            qc.invalidateQueries({ queryKey: ["farmer-offers"] });
        },
        onError: (err: any) => {
            toast.error(err.message || "Failed to update offer. Did you run the SQL command?");
        }
    });

    const pendingOffers = offers.filter(o => o.status === "placed");
    const pastOffers = offers.filter(o => o.status !== "placed");

    return (
        <div className="space-y-6 pb-8 p-6 lg:p-8">
            <div className="mb-8 items-center flex justify-between">
                <div>
                    <AnimatedText
                        text="Manage Offers"
                        className="text-3xl font-display font-bold text-forest-900 mb-2"
                    />
                    <p className="text-earth-500 font-medium">Review and respond to buyer requests.</p>
                </div>
            </div>

            {isLoading ? (
                <div className="space-y-4">
                    {[1, 2].map(i => (
                        <Card key={i} className="p-6 border border-earth-100 flex gap-4 h-32 animate-pulse">
                            <div className="w-16 h-16 bg-earth-100 rounded-xl" />
                            <div className="flex-1 space-y-3 py-2">
                                <div className="h-4 bg-earth-100 rounded w-1/4" />
                                <div className="h-4 bg-earth-100 rounded w-1/3" />
                            </div>
                        </Card>
                    ))}
                </div>
            ) : offers.length === 0 ? (
                <Card className="text-center py-20 border-dashed bg-transparent border-2 border-earth-200" hoverGlow={false}>
                    <Inbox size={48} className="mx-auto mb-4 text-earth-300" />
                    <p className="text-earth-500 font-medium">No offers yet.</p>
                    <p className="text-earth-400 text-sm mt-1">When buyers make offers on your listings, they will appear here.</p>
                </Card>
            ) : (
                <div className="space-y-8">
                    {/* Active Pending Offers */}
                    {pendingOffers.length > 0 && (
                        <div className="space-y-4">
                            <h2 className="text-lg font-bold text-earth-900 border-b border-earth-200 pb-2">Pending Action Needed</h2>
                            {pendingOffers.map(offer => (
                                <Card key={offer.id} className="p-6 border-2 border-harvest-200 bg-harvest-50/30" hoverGlow={false}>
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                        <div className="flex gap-4">
                                            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center border border-earth-100 text-3xl shrink-0 shadow-sm">
                                                📦
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-3 mb-1">
                                                    <h3 className="font-bold text-xl text-earth-900 capitalize">{offer.crop_name}</h3>
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                                                        New Offer
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-earth-600 bg-white px-3 py-1 rounded-lg border border-earth-100 inline-flex mt-2 shadow-sm">
                                                    <UserIcon size={14} className="text-earth-400" />
                                                    <span className="font-semibold">{offer.buyer?.email || "Anonymous Buyer"}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-white p-4 rounded-xl shadow-sm border border-earth-100 flex-1 md:flex-none flex justify-between md:justify-end gap-8 items-center">
                                            <div>
                                                <p className="text-xs text-earth-500 uppercase font-bold tracking-wider mb-1">Requested</p>
                                                <p className="font-semibold text-earth-900">{offer.quantity} kg @ ₹{offer.agreed_price}</p>
                                            </div>
                                            <div className="text-right pl-4 border-l border-earth-100">
                                                <p className="text-xs text-earth-500 uppercase font-bold tracking-wider mb-1">Total Value</p>
                                                <p className="font-display text-2xl font-bold text-forest-700">₹{(offer.quantity * offer.agreed_price).toLocaleString()}</p>
                                            </div>
                                        </div>

                                        <div className="flex flex-row md:flex-col gap-2">
                                            <button
                                                onClick={() => updateOffer.mutate({ orderId: offer.id, status: "confirmed" })}
                                                disabled={updateOffer.isPending}
                                                className="flex-1 py-3 md:py-2 px-6 bg-forest-600 hover:bg-forest-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-md shadow-forest-500/20 active:scale-95"
                                            >
                                                <CheckCircle2 size={18} /> Approve
                                            </button>
                                            <button
                                                onClick={() => updateOffer.mutate({ orderId: offer.id, status: "cancelled" })}
                                                disabled={updateOffer.isPending}
                                                className="flex-1 py-3 md:py-2 px-6 bg-white border-2 border-red-200 text-red-600 hover:bg-red-50 rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-95"
                                            >
                                                <XCircle size={18} /> Decline
                                            </button>
                                        </div>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    )}

                    {/* Historical Deals */}
                    {pastOffers.length > 0 && (
                        <div className="space-y-4 pt-4">
                            <h2 className="text-lg font-bold text-earth-900 border-b border-earth-200 pb-2">Past Interactions</h2>
                            {pastOffers.map(offer => {
                                const isApproved = offer.status !== "cancelled";
                                return (
                                    <Card key={offer.id} className="p-5 border border-earth-100 opacity-75 hover:opacity-100 transition-opacity" hoverGlow={false}>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl shrink-0 ${isApproved ? "bg-forest-50" : "bg-red-50"}`}>
                                                    {isApproved ? "🤝" : "❌"}
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2 mb-0.5">
                                                        <h3 className="font-bold text-earth-900 capitalize">{offer.crop_name}</h3>
                                                        <span className="text-earth-400 text-xs text-center">•</span>
                                                        <span className={`text-xs font-bold uppercase tracking-wider ${isApproved ? "text-forest-600" : "text-red-500"}`}>
                                                            {offer.status}
                                                        </span>
                                                    </div>
                                                    <p className="text-sm text-earth-600 font-medium">{offer.quantity} kg • Total ₹{(offer.quantity * offer.agreed_price).toLocaleString()}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </Card>
                                )
                            })}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
