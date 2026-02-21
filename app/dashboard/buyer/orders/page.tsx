"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/reactbits/Card";
import { AnimatedText } from "@/components/reactbits/AnimatedText";
import { Package, Truck, CheckCircle2, Clock } from "lucide-react";
import type { Order } from "@/types";

export default function BuyerOrdersPage() {
    const { t } = useTranslation();
    const { user } = useAuth();

    const { data: orders = [], isLoading } = useQuery({
        queryKey: ["buyer-orders-history", user?.id],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("orders")
                .select("*, listing:listings(*)")
                .eq("buyer_id", user!.id)
                .order("created_at", { ascending: false });

            if (error) throw error;

            // For now, fetch crop names manually due to RLS blocks on nested joins
            const activeCropIds = data.map(o => o.listing?.crop_id).filter(Boolean);
            if (activeCropIds.length > 0) {
                // Force bypass via edge functions or simple open select if possible
                // Since we can't guarantee crops RLS is open, we will just display "Fresh Produce" if name fails to load.

                const { data: crops } = await supabase.from("crops").select("id, crop_name").in("id", activeCropIds);

                return data.map(order => {
                    const c = crops?.find(crop => crop.id === order.listing?.crop_id);
                    return {
                        ...order,
                        listing: {
                            ...order.listing,
                            crop: c
                        }
                    };
                });
            }

            return data as any[];
        },
        enabled: !!user?.id,
    });

    const getStatusConfig = (status: string) => {
        switch (status) {
            case "placed": return { color: "text-blue-600 bg-blue-50 border-blue-200", icon: <Clock size={16} />, label: "Offer Placed" };
            case "confirmed": return { color: "text-amber-600 bg-amber-50 border-amber-200", icon: <Package size={16} />, label: "Confirmed" };
            case "in_transit": return { color: "text-purple-600 bg-purple-50 border-purple-200", icon: <Truck size={16} />, label: "In Transit" };
            case "delivered":
            case "completed": return { color: "text-green-600 bg-green-50 border-green-200", icon: <CheckCircle2 size={16} />, label: "Completed" };
            case "cancelled": return { color: "text-red-600 bg-red-50 border-red-200", icon: <Clock size={16} />, label: "Cancelled" };
            default: return { color: "text-gray-600 bg-gray-50 border-gray-200", icon: <Package size={16} />, label: status };
        }
    };

    return (
        <div className="space-y-6 pb-8  p-6 lg:p-8">
            <div className="mb-8">
                <AnimatedText
                    text={(t("navigation.orders") as string) || "My Orders"}
                    className="text-3xl font-display font-bold text-forest-900 mb-2"
                />
                <p className="text-earth-500 font-medium">Track and manage your active purchases.</p>
            </div>

            {isLoading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                        <Card key={i} className="p-6 border border-earth-100 flex gap-4 h-32 animate-pulse">
                            <div className="w-20 h-20 bg-earth-100 rounded-xl" />
                            <div className="flex-1 space-y-3 py-2">
                                <div className="h-4 bg-earth-100 rounded w-1/4" />
                                <div className="h-4 bg-earth-100 rounded w-1/3" />
                            </div>
                        </Card>
                    ))}
                </div>
            ) : orders.length === 0 ? (
                <Card className="text-center py-20 border-dashed bg-transparent border-2 border-earth-200">
                    <Package size={48} className="mx-auto mb-4 text-earth-300" />
                    <p className="text-earth-500 font-medium">No orders found.</p>
                    <p className="text-earth-400 text-sm mt-1">Visit the Live Marketplace to make your first offer!</p>
                </Card>
            ) : (
                <div className="space-y-4">
                    {orders.map((order) => {
                        const statusConfig = getStatusConfig(order.status);
                        const cropName = order.listing?.crop?.crop_name || "Fresh Produce";

                        return (
                            <Card key={order.id} className="p-6 border border-earth-100 hover:shadow-lg transition-all" hoverGlow={false}>
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div className="flex items-start gap-4">
                                        <div className="w-16 h-16 bg-forest-50 rounded-2xl flex items-center justify-center text-3xl shrink-0">
                                            📦
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-3 mb-1">
                                                <h3 className="font-bold text-lg text-earth-900 capitalize">{cropName}</h3>
                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${statusConfig.color}`}>
                                                    {statusConfig.icon}
                                                    {statusConfig.label}
                                                </span>
                                            </div>
                                            <p className="text-sm text-earth-500">
                                                Order #{order.id.split('-')[0]} • {new Date(order.created_at).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex flex-row sm:flex-col items-end justify-between sm:justify-center gap-2 sm:gap-1 mt-4 sm:mt-0 bg-earth-50 sm:bg-transparent p-3 sm:p-0 rounded-lg">
                                        <div className="text-left sm:text-right">
                                            <p className="text-xs text-earth-500 uppercase font-semibold tracking-wider">Total Amount</p>
                                            <p className="font-display text-xl font-bold text-forest-700">₹{(order.quantity * order.agreed_price).toLocaleString()}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm text-earth-700 font-medium">{order.quantity} kg @ ₹{order.agreed_price}/kg</p>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
