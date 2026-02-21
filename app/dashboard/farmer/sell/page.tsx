"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { supabase } from "@/lib/supabaseClient";
import { uploadFile, getCurrentUser } from "@/lib/supabaseClient";
import { getMandiPrice } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import toast from "react-hot-toast";
import { Upload, DollarSign, Package, Video } from "lucide-react";
import type { Crop } from "@/types";

export default function SellPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const qc = useQueryClient();

  const [selectedCropId, setSelectedCropId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const { data: crops } = useQuery({
    queryKey: ["farmer-crops-all", user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("crops")
        .select("*")
        .eq("farmer_id", user!.id);
      return data as Crop[];
    },
    enabled: !!user?.id,
  });

  const selectedCrop = crops?.find((c) => c.id === selectedCropId);

  const { data: mandiData } = useQuery({
    queryKey: ["mandi-price", selectedCrop?.crop_name],
    queryFn: () => getMandiPrice(selectedCrop!.crop_name),
    enabled: !!selectedCrop?.crop_name,
  });

  useEffect(() => {
    if (mandiData && !price) {
      setPrice(mandiData.price.toString());
    }
  }, [mandiData, price]);

  const estimatedProfit = price && quantity
    ? parseFloat(price) * parseFloat(quantity)
    : 0;

  const submitListing = useMutation({
    mutationFn: async () => {
      if (!selectedCropId || !quantity || !price) throw new Error("Fill all fields");

      setIsUploading(true);
      let videoUrl: string | null = null;

      if (videoFile) {
        const path = `crop-videos/${user!.id}/${Date.now()}-${videoFile.name}`;
        videoUrl = await uploadFile("crop-videos", path, videoFile);
      }

      const { error } = await supabase.from("listings").insert({
        crop_id: selectedCropId,
        farmer_id: user!.id,
        quantity: parseFloat(quantity),
        price: parseFloat(price),
        video_url: videoUrl,
        status: "pending",
      });

      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(t("farmer.listingSubmitted"));
      setSelectedCropId("");
      setQuantity("");
      setPrice("");
      setVideoFile(null);
      qc.invalidateQueries({ queryKey: ["farmer-listings"] });
    },
    onError: (err: any) => {
      toast.error(err.message || t("errors.serverError"));
    },
    onSettled: () => setIsUploading(false),
  });

  return (
    <div className="space-y-6 pb-8 ">
      <div>
        <h1 className="section-title">{t("farmer.sellSection")}</h1>
        <p className="text-earth-500 text-sm mt-0.5">Create a listing for your crop</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Listing Form */}
        <div className="card space-y-5">
          {/* Crop selector */}
          <div>
            <label className="block text-sm font-medium text-earth-700 mb-1.5">
              {t("navigation.crops")}
            </label>
            <select
              value={selectedCropId}
              onChange={(e) => setSelectedCropId(e.target.value)}
              className="input-field"
            >
              <option value="">Select a crop</option>
              {crops?.map((crop) => (
                <option key={crop.id} value={crop.id}>
                  {crop.crop_name} — {crop.expected_yield} {t("common.kg")}
                </option>
              ))}
            </select>
          </div>

          {/* Quantity */}
          <div>
            <label className="block text-sm font-medium text-earth-700 mb-1.5">
              {t("farmer.quantity")}
            </label>
            <div className="relative">
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                max={selectedCrop?.expected_yield}
                className="input-field pr-16"
                placeholder="0"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-earth-400 text-sm">
                {t("common.kg")}
              </span>
            </div>
            {selectedCrop && (
              <p className="text-xs text-earth-400 mt-1">
                Max: {selectedCrop.expected_yield} {t("common.kg")}
              </p>
            )}
          </div>

          {/* Price */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-medium text-earth-700">
                {t("farmer.pricePerKg")}
              </label>
              {mandiData && (
                <button
                  onClick={() => setPrice(mandiData.price.toString())}
                  className="text-xs text-forest-600 hover:text-forest-700"
                >
                  Use mandi price (₹{mandiData.price})
                </button>
              )}
            </div>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-earth-500 font-medium">₹</span>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="input-field pl-8"
                placeholder="0.00"
              />
            </div>
          </div>

          {/* Video upload */}
          <div>
            <label className="block text-sm font-medium text-earth-700 mb-1.5">
              {t("farmer.uploadVideo")}
            </label>
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-earth-200 rounded-2xl cursor-pointer hover:border-forest-400 hover:bg-forest-50 transition-all">
              <input
                type="file"
                accept="video/*"
                className="hidden"
                onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
              />
              {videoFile ? (
                <div className="text-center">
                  <Video size={24} className="mx-auto text-forest-600 mb-2" />
                  <p className="text-sm font-medium text-forest-700">{videoFile.name}</p>
                  <p className="text-xs text-earth-400">{(videoFile.size / 1024 / 1024).toFixed(1)} MB</p>
                </div>
              ) : (
                <div className="text-center">
                  <Upload size={24} className="mx-auto text-earth-400 mb-2" />
                  <p className="text-sm text-earth-500">Click to upload crop video</p>
                  <p className="text-xs text-earth-400 mt-1">MP4, MOV up to 50MB</p>
                </div>
              )}
            </label>
          </div>

          <button
            onClick={() => submitListing.mutate()}
            disabled={!selectedCropId || !quantity || !price || isUploading}
            className="btn-primary w-full py-3 flex items-center justify-center gap-2"
          >
            {isUploading || submitListing.isPending ? (
              <>
                <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Package size={18} />
                Submit Listing
              </>
            )}
          </button>
        </div>

        {/* Price summary */}
        <div className="space-y-4">
          {/* Market prices */}
          <div className="card">
            <h3 className="font-semibold text-earth-900 mb-4">Market Prices</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-earth-100">
                <span className="text-earth-600 text-sm">{t("farmer.currentMandi")}</span>
                <span className="font-bold text-forest-700">
                  ₹{mandiData?.price ?? "--"}/kg
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-earth-100">
                <span className="text-earth-600 text-sm">Your Listed Price</span>
                <span className="font-bold text-harvest-700">
                  ₹{price || "--"}/kg
                </span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-earth-600 text-sm">Quantity</span>
                <span className="font-semibold text-earth-900">
                  {quantity || "--"} {t("common.kg")}
                </span>
              </div>
            </div>
          </div>

          {/* Profit estimate */}
          <div className={`card border-2 ${estimatedProfit > 0 ? "border-forest-200 bg-forest-50" : "border-earth-200"}`}>
            <div className="flex items-center gap-2 mb-3">
              <DollarSign size={20} className="text-forest-600" />
              <h3 className="font-semibold text-earth-900">{t("farmer.profitEstimate")}</h3>
            </div>
            <p className="font-display text-4xl font-bold text-forest-700">
              ₹{estimatedProfit.toLocaleString()}
            </p>
            <p className="text-earth-500 text-sm mt-1">
              {quantity} kg × ₹{price}/kg
            </p>
          </div>

          {/* Listing note */}
          <div className="card bg-harvest-50 border border-harvest-200">
            <p className="text-harvest-800 text-sm">
              📋 Your listing will be reviewed by an admin before being visible to buyers. This typically takes a few hours.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
