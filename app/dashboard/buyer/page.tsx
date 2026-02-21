"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/hooks/useAuth";
import { initiatePayment } from "@/lib/api";
import toast from "react-hot-toast";
import { Search, SlidersHorizontal, ShoppingCart, Star, Package } from "lucide-react";
import type { Listing } from "@/types";
import { AnimatedText } from "@/components/reactbits/AnimatedText";
import { Card } from "@/components/reactbits/Card";
import { Folder } from "@/components/reactbits/Folder";

export default function BuyerDashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const qc = useQueryClient();

  const [search, setSearch] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [orderQty, setOrderQty] = useState<Record<string, string>>({});
  const [showFilters, setShowFilters] = useState(false);

  const { data: listings = [], isLoading } = useQuery({
    queryKey: ["approved-listings", search, maxPrice],
    queryFn: async () => {
      let query = supabase
        .from("listings")
        .select("*, crop:crops(*)")
        .eq("status", "approved");

      if (search) {
        query = query.ilike("crop.crop_name", `%${search}%`);
      }
      if (maxPrice) {
        query = query.lte("price", parseFloat(maxPrice));
      }

      const { data } = await query.order("created_at", { ascending: false });
      return data as Listing[];
    },
  });

  const placeOrder = useMutation({
    mutationFn: async (listing: Listing) => {
      const qty = parseFloat(orderQty[listing.id] || "0");
      if (!qty || qty > listing.quantity) throw new Error("Invalid quantity");

      const { data: order, error } = await supabase.from("orders").insert({
        listing_id: listing.id,
        buyer_id: user!.id,
        quantity: qty,
        agreed_price: listing.price,
        transport_needed: false,
        status: "placed",
      }).select().single();

      if (error) throw error;

      // Initiate payment
      await initiatePayment(order.id, qty * listing.price, user!.email, "Buyer");
    },
    onSuccess: () => {
      toast.success("Order placed successfully!");
      qc.invalidateQueries({ queryKey: ["buyer-orders"] });
    },
    onError: (err: any) => toast.error(err.message),
  });

  return (
    <div className="space-y-6 pb-8 ">
      <div>
        <AnimatedText
          text={(t("buyer.dashboard") as string) || "Buyer Dashboard"}
          className="text-3xl font-display font-bold text-earth-900"
          highlightWords={["buyer", "dashboard"]}
        />
        <p className="text-earth-500 text-sm mt-0.5">Browse fresh produce from farmers</p>
      </div>

      {/* Search + filter bar */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-earth-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-10"
            placeholder={`${t("common.search")} crops...`}
          />
        </div>
        <button
          onClick={() => setShowFilters((v) => !v)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 transition-all text-sm font-medium ${showFilters ? "border-forest-500 bg-forest-50 text-forest-700" : "border-earth-200 text-earth-700 hover:border-earth-300"
            }`}
        >
          <SlidersHorizontal size={16} />
          {t("common.filter")}
        </button>
      </div>

      {showFilters && (
        <Card className="p-4 border-2 border-forest-100" hoverGlow={false}>
          <div className="flex items-center gap-4">
            <div>
              <label className="block text-xs text-earth-500 mb-1">{t("buyer.filterByPrice")} (max ₹/kg)</label>
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="input-field w-40 py-2"
                placeholder="e.g. 2000"
              />
            </div>
            <button onClick={() => setMaxPrice("")} className="btn-secondary text-sm mt-4">
              Clear
            </button>
          </div>
        </Card>
      )}

      <Folder
        tabs={[
          {
            id: "all",
            label: "All Fresh Produce",
            content: isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Card key={i} className="p-4" hoverGlow={false}>
                    <div className="shimmer-bg h-5 w-24 rounded mb-3" />
                    <div className="shimmer-bg h-8 w-32 rounded mb-2" />
                    <div className="shimmer-bg h-4 w-full rounded mb-1" />
                    <div className="shimmer-bg h-4 w-3/4 rounded" />
                  </Card>
                ))}
              </div>
            ) : listings.length === 0 ? (
              <Card className="text-center py-16" hoverGlow={false}>
                <Package size={48} className="mx-auto mb-4 text-earth-300" />
                <p className="text-earth-500 font-medium">No listings available</p>
                <p className="text-earth-400 text-sm mt-1">Try adjusting your filters</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {listings.map((listing) => (
                  <ListingCard
                    key={listing.id}
                    listing={listing}
                    orderQty={orderQty[listing.id] || ""}
                    onQtyChange={(qty: string) => setOrderQty((prev: Record<string, string>) => ({ ...prev, [listing.id]: qty }))}
                    onOrder={() => placeOrder.mutate(listing)}
                    isOrdering={placeOrder.isPending}
                    t={t}
                  />
                ))}
              </div>
            )
          },
          {
            id: "popular",
            label: "Popular Crops",
            content: (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {listings.slice(0, 3).map((listing) => (
                  <ListingCard
                    key={`pop-${listing.id}`}
                    listing={listing}
                    orderQty={orderQty[listing.id] || ""}
                    onQtyChange={(qty: string) => setOrderQty((prev: Record<string, string>) => ({ ...prev, [listing.id]: qty }))}
                    onOrder={() => placeOrder.mutate(listing)}
                    isOrdering={placeOrder.isPending}
                    t={t}
                  />
                ))}
              </div>
            )
          }
        ]}
      />
    </div>
  );
}

function ListingCard({
  listing,
  orderQty,
  onQtyChange,
  onOrder,
  isOrdering,
  t,
}: any) {
  const cropEmojis: Record<string, string> = {
    wheat: "🌾", rice: "🍚", corn: "🌽", cotton: "☁️", tomato: "🍅",
    onion: "🧅", potato: "🥔", chilli: "🌶️", soybean: "🫘",
  };

  const emoji = cropEmojis[listing.crop?.crop_name?.toLowerCase()] || "🌿";
  const total = parseFloat(orderQty || "0") * listing.price;

  return (
    <Card className="p-5" hoverGlow={true}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-earth-100 rounded-2xl flex items-center justify-center text-2xl">
            {emoji}
          </div>
          <div>
            <p className="font-semibold text-earth-900 capitalize">
              {listing.crop?.crop_name}
            </p>
            <p className="text-xs text-earth-400 mt-0.5">
              {listing.quantity} {t("common.kg")} available
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-display text-xl font-bold text-forest-700">₹{listing.price}</p>
          <p className="text-xs text-earth-400">{t("common.perKg")}</p>
        </div>
      </div>

      {/* Crop info */}
      <div className="grid grid-cols-2 gap-2 text-xs mb-4">
        <div className="bg-earth-50 rounded-lg p-2">
          <p className="text-earth-400">{t("farmer.growthStage")}</p>
          <p className="font-medium text-earth-700 capitalize mt-0.5">
            {t(`growthStages.${listing.crop?.growth_stage}`)}
          </p>
        </div>
        <div className="bg-earth-50 rounded-lg p-2">
          <p className="text-earth-400">{t("farmer.healthScore")}</p>
          <p className="font-medium text-earth-700 mt-0.5">
            {listing.crop?.health_score}%
          </p>
        </div>
      </div>

      {/* Video indicator */}
      {listing.video_url && (
        <a
          href={listing.video_url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-xs text-sky-dark hover:text-sky-DEFAULT mb-4"
        >
          <span>▶</span> Watch crop video
        </a>
      )}

      {/* Order input */}
      <div className="space-y-2">
        <input
          type="number"
          value={orderQty}
          onChange={(e) => onQtyChange(e.target.value)}
          max={listing.quantity}
          className="input-field py-2 text-sm"
          placeholder={`Qty (max ${listing.quantity} ${t("common.kg")})`}
        />

        {total > 0 && (
          <div className="flex items-center justify-between text-sm px-1">
            <span className="text-earth-500">Total:</span>
            <span className="font-bold text-forest-700">₹{total.toLocaleString()}</span>
          </div>
        )}

        <button
          onClick={onOrder}
          disabled={!orderQty || isOrdering}
          className="btn-harvest w-full text-sm py-2 flex items-center justify-center gap-2"
        >
          <ShoppingCart size={16} />
          {t("buyer.placeOrder")}
        </button>
      </div>
    </Card>
  );
}
