"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/reactbits/Card";
import { AnimatedText } from "@/components/reactbits/AnimatedText";
import { Plus, Sprout, Calendar, ArrowRight, X, Trash2 } from "lucide-react";
import type { Crop } from "@/types";
import toast from "react-hot-toast";

export default function FarmerCropsPage() {
    const { t } = useTranslation();
    const { user } = useAuth();
    const queryClient = useQueryClient();

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Form states
    const [cropName, setCropName] = useState("");
    const [sowingDate, setSowingDate] = useState(new Date().toISOString().split("T")[0]);
    const [landSize, setLandSize] = useState(5);
    const [soilType, setSoilType] = useState("loamy");

    const { data: crops = [], isLoading } = useQuery({
        queryKey: ["farmer-crops", user?.id],
        queryFn: async () => {
            const { data } = await supabase
                .from("crops")
                .select("*")
                .eq("farmer_id", user!.id)
                .order("created_at", { ascending: false });
            return (data as Crop[]) || [];
        },
        enabled: !!user?.id,
    });

    const deleteCrop = async (id: string, name: string) => {
        if (!confirm(`Are you sure you want to permanently delete ${name}?`)) return;

        try {
            const { error } = await supabase.from("crops").delete().eq("id", id);
            if (error) throw error;
            toast.success(`Deleted ${name}`);
            queryClient.invalidateQueries({ queryKey: ["farmer-crops"] });
        } catch (err: any) {
            toast.error(err.message || "Failed to delete crop");
        }
    };

    const handleAddCrop = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !cropName || !sowingDate || !landSize || !soilType) return;

        setIsSubmitting(true);
        try {
            // Calculate a plausible harvest date (e.g. +90 days)
            const sd = new Date(sowingDate);
            const hd = new Date(sd.getTime() + 90 * 86400000);

            const payload = {
                farmer_id: user.id,
                crop_name: cropName.toLowerCase(),
                sowing_date: sd.toISOString(),
                growth_stage: "sowing",
                expected_yield: landSize * (cropName.toLowerCase() === 'tomato' ? 10000 : cropName.toLowerCase() === 'potato' ? 9500 : 1500),
                health_score: 98,
                harvest_date: hd.toISOString(),
                land_size_acres: landSize,
                soil_type: soilType
            };

            let { error } = await supabase.from("crops").insert(payload);

            if (error && error.message.includes("land_size_acres")) {
                toast.error("Schema outdated! Attempting fallback save without Land Size...", { duration: 4000 });
                const fallbackPayload = { ...payload };
                delete (fallbackPayload as any).land_size_acres;
                delete (fallbackPayload as any).soil_type;
                const retry = await supabase.from("crops").insert(fallbackPayload);
                error = retry.error;
            }

            if (error) throw error;

            toast.success(`${cropName} added successfully!`);
            setIsAddModalOpen(false);
            setCropName("");

            // Invalidate to refresh both this page and the main dashboard's global toggle
            queryClient.invalidateQueries({ queryKey: ["farmer-crops"] });

        } catch (error: any) {
            console.error(error);
            toast.error(error.message || "Failed to add crop");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-8 pb-8  p-6 lg:p-8 relative">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <AnimatedText
                        text="My Crops"
                        className="text-3xl font-display font-bold text-forest-900 mb-1"
                    />
                    <p className="text-earth-500 font-medium tracking-wide">Manage your active fields and expected yields.</p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="btn-harvest flex items-center gap-2 py-2 px-5 rounded-full font-semibold shadow-md hover:scale-105 transition-transform"
                >
                    <Plus size={18} />
                    Add New Crop
                </button>
            </div>

            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <Card key={i} className="p-6 h-48 flex justify-center items-center">
                            <div className="w-8 h-8 rounded-full border-4 border-earth-200 border-t-forest-600 animate-spin"></div>
                        </Card>
                    ))}
                </div>
            ) : crops.length === 0 ? (
                <Card className="text-center py-20 border-dashed border-2 bg-transparent">
                    <Sprout size={48} className="mx-auto text-earth-300 mb-4" />
                    <p className="text-earth-500 font-medium mb-1">No crops planted yet</p>
                    <p className="text-earth-400 text-sm">Add your first crop to start tracking your harvest</p>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {crops.map((crop) => {
                        const cropEmojis: Record<string, string> = {
                            wheat: "🌾", rice: "🍚", corn: "🌽", cotton: "☁️", tomato: "🍅",
                            onion: "🧅", potato: "🥔", chilli: "🌶️", soybean: "🫘",
                        };
                        const emoji = cropEmojis[crop.crop_name.toLowerCase()] || "🌿";

                        return (
                            <Card key={crop.id} className="p-6 flex flex-col justify-between hover:shadow-xl hover:border-forest-200 transition-all group">
                                <div>
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 bg-forest-50 text-forest-600 rounded-2xl flex items-center justify-center text-2xl shadow-sm border border-forest-100">
                                                {emoji}
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-lg text-earth-900 capitalize">{crop.crop_name}</h3>
                                                <span className="inline-block px-2 py-0.5 bg-earth-100 text-earth-600 text-[10px] font-bold uppercase tracking-wider rounded-md mt-1">
                                                    {crop.growth_stage}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex gap-2 items-center">
                                            <button
                                                onClick={() => deleteCrop(crop.id, crop.crop_name)}
                                                className="w-8 h-8 rounded-full border border-red-200 text-red-500 hover:bg-red-50 flex items-center justify-center transition-colors shadow-sm"
                                                title="Delete Crop"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                            <div className="w-10 h-10 rounded-full border-4 border-earth-100 flex items-center justify-center relative shadow-sm bg-white">
                                                <div className="absolute inset-0 rounded-full border-4 border-forest-500" style={{ clipPath: `polygon(0 0, 100% 0, 100% ${crop.health_score}%, 0 ${crop.health_score}%)` }}></div>
                                                <span className="text-[10px] font-bold text-earth-700 z-10">{crop.health_score}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 text-sm bg-earth-50/50 p-4 rounded-xl border border-earth-100 mb-4">
                                        <div>
                                            <p className="text-earth-400 text-xs mb-1 flex items-center gap-1"><Sprout size={12} /> Expected Yield</p>
                                            <p className="font-semibold text-earth-800">{crop.expected_yield} kg</p>
                                        </div>
                                        <div>
                                            <p className="text-earth-400 text-xs mb-1 flex items-center gap-1"><Calendar size={12} /> Est. Harvest</p>
                                            <p className="font-semibold text-earth-800">{new Date(crop.harvest_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</p>
                                        </div>
                                        <div className="col-span-2 pt-2 border-t border-earth-200 flex justify-between">
                                            <div>
                                                <p className="text-earth-400 text-[10px] uppercase font-bold">Land Size</p>
                                                <p className="font-semibold text-earth-700">{crop.land_size_acres || '--'} Acres</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-earth-400 text-[10px] uppercase font-bold">Soil</p>
                                                <p className="font-semibold text-earth-700 capitalize">{crop.soil_type || '--'}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <button className="w-full flex justify-between items-center py-2.5 px-4 bg-white border border-forest-200 text-forest-700 font-semibold rounded-xl group-hover:bg-forest-50 transition-colors">
                                    View Details
                                    <ArrowRight size={16} className="text-forest-400 group-hover:text-forest-600 group-hover:translate-x-1 transition-transform" />
                                </button>
                            </Card>
                        )
                    })}
                </div>
            )}

            {/* Add Crop Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-earth-900/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center p-5 border-b border-earth-100 bg-earth-50">
                            <h2 className="font-bold text-lg text-earth-900 flex items-center gap-2">
                                <Sprout className="text-forest-600" size={20} /> Add New Crop
                            </h2>
                            <button onClick={() => setIsAddModalOpen(false)} className="text-earth-400 hover:text-earth-600 transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleAddCrop} className="p-6 space-y-5">
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold text-earth-700">Crop Type</label>
                                <select
                                    value={cropName}
                                    onChange={(e) => setCropName(e.target.value)}
                                    required
                                    className="input-field py-2.5 w-full bg-white font-medium capitalize appearance-none"
                                >
                                    <option value="">Select Crop...</option>
                                    <option value="wheat">Wheat</option>
                                    <option value="rice">Rice</option>
                                    <option value="corn">Corn</option>
                                    <option value="cotton">Cotton</option>
                                    <option value="tomato">Tomato</option>
                                    <option value="onion">Onion</option>
                                    <option value="potato">Potato</option>
                                    <option value="chilli">Chilli</option>
                                    <option value="soybean">Soybean</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-sm font-semibold text-earth-700">Sowing Date</label>
                                    <input
                                        type="date"
                                        value={sowingDate}
                                        onChange={(e) => setSowingDate(e.target.value)}
                                        required
                                        className="input-field py-2.5 w-full bg-white font-medium"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-semibold text-earth-700">Land (Acres)</label>
                                    <input
                                        type="number"
                                        min="0.1"
                                        step="0.1"
                                        value={landSize}
                                        onChange={(e) => setLandSize(Number(e.target.value))}
                                        required
                                        className="input-field py-2.5 w-full bg-white font-medium"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold text-earth-700">Soil Type</label>
                                <select
                                    value={soilType}
                                    onChange={(e) => setSoilType(e.target.value)}
                                    required
                                    className="input-field py-2.5 w-full bg-white font-medium capitalize appearance-none"
                                >
                                    <option value="loamy">Loamy</option>
                                    <option value="clay">Clay</option>
                                    <option value="sandy">Sandy</option>
                                    <option value="silt">Silt</option>
                                </select>
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsAddModalOpen(false)}
                                    className="px-5 py-2.5 text-sm font-semibold text-earth-600 bg-earth-100 hover:bg-earth-200 rounded-xl transition-colors flex-1"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting || !cropName}
                                    className="bg-forest-600 hover:bg-forest-700 text-white px-6 py-2.5 rounded-xl font-semibold transition-colors flex-1 disabled:opacity-50"
                                >
                                    {isSubmitting ? "Adding..." : "Plant Crop"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
