"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/hooks/useAuth";
import { getMandiPrice, getWeather, recommendCrop } from "@/lib/api";
import PriceChart from "@/components/dashboard/PriceChart";
import WeatherWidget from "@/components/dashboard/WeatherWidget";
import { FarmingBot } from "@/components/dashboard/FarmingBot";
import {
  Sprout,
  TrendingUp,
  TrendingDown,
  Leaf,
  Calendar,
  BarChart2,
  DollarSign,
  Wand2,
  X
} from "lucide-react";
import { differenceInDays } from "date-fns";
import type { Crop } from "@/types";
import toast from "react-hot-toast";

function StatCard({
  label,
  value,
  unit,
  icon: Icon,
  trend,
  color = "forest",
}: {
  label: string;
  value: string | number;
  unit?: string;
  icon: any;
  trend?: "up" | "down" | "neutral";
  color?: "forest" | "harvest" | "earth" | "sky";
}) {
  const colors = {
    forest: "text-forest-600 bg-forest-50",
    harvest: "text-harvest-600 bg-harvest-50",
    earth: "text-earth-600 bg-earth-100",
    sky: "text-sky-600 bg-sky-50",
  };

  return (
    <div className="card shadow-sm border border-earth-100 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <p className="text-earth-500 text-xs font-medium uppercase tracking-wider">{label}</p>
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${colors[color]}`}>
          <Icon size={16} />
        </div>
      </div>
      <div className="flex items-end gap-2 mt-2">
        <p className="font-display text-3xl font-bold text-earth-900">{value}</p>
        {unit && <p className="text-earth-500 text-sm mb-0.5">{unit}</p>}
      </div>
      {trend && (
        <div className={`flex items-center gap-1 text-xs mt-1 ${trend === "up" ? "text-forest-600" : trend === "down" ? "text-red-500" : "text-earth-400"}`}>
          {trend === "up" ? <TrendingUp size={12} /> : trend === "down" ? <TrendingDown size={12} /> : null}
          <span>{trend === "up" ? "Increasing" : trend === "down" ? "Decreasing" : "Stable"}</span>
        </div>
      )}
    </div>
  );
}

export default function FarmerDashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();

  // 1. Fetch dependencies
  const { data: crops = [] } = useQuery({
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

  const { data: profile } = useQuery({
    queryKey: ["farmer-profile", user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("farmer_profiles")
        .select("*")
        .eq("user_id", user!.id)
        .single();
      return data;
    },
    enabled: !!user?.id,
  });

  const lat = profile?.location_lat ?? 17.3850;
  const lng = profile?.location_lng ?? 78.4867;

  const { data: weatherData } = useQuery({
    queryKey: ["weather", lat, lng],
    queryFn: () => getWeather(lat, lng),
    staleTime: 30 * 60 * 1000,
  });

  const { data: expenses } = useQuery({
    queryKey: ["farmer-expenses", user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("expenses")
        .select("*")
        .eq("farmer_id", user!.id);
      return data;
    },
    enabled: !!user?.id,
  });

  // 2. States for UI & Simulation
  const [activeCropId, setActiveCropId] = useState<string | null>(null);

  // Simulation States
  const [simulationMode, setSimulationMode] = useState(false);
  const [simulatedCrop, setSimulatedCrop] = useState("");
  const [landSize, setLandSize] = useState(5);
  const [soil, setSoil] = useState("loamy");
  const [sowingDate, setSowingDate] = useState(new Date().toISOString().split("T")[0]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiRecData, setAiRecData] = useState<any>(null);

  useMemo(() => {
    if (crops.length > 0 && !activeCropId) {
      setActiveCropId(crops[0].id);
    }
  }, [crops, activeCropId]);

  useMemo(() => {
    if (profile) {
      if (profile.land_size) setLandSize(profile.land_size);
      if (profile.soil_type) setSoil(profile.soil_type);
    }
  }, [profile]);

  const CURRENT_METRICS = useMemo(() => {
    const BASE_METRICS: Record<string, { yieldPerAcre: number, expensesPerAcre: number, growthDays: number }> = {
      wheat: { yieldPerAcre: 1500, expensesPerAcre: 8500, growthDays: 120 },
      rice: { yieldPerAcre: 2000, expensesPerAcre: 12000, growthDays: 135 },
      corn: { yieldPerAcre: 2500, expensesPerAcre: 9000, growthDays: 100 },
      cotton: { yieldPerAcre: 800, expensesPerAcre: 15000, growthDays: 160 },
      tomato: { yieldPerAcre: 10000, expensesPerAcre: 25000, growthDays: 90 },
      onion: { yieldPerAcre: 8000, expensesPerAcre: 20000, growthDays: 110 },
      potato: { yieldPerAcre: 9500, expensesPerAcre: 22000, growthDays: 105 },
      chilli: { yieldPerAcre: 1200, expensesPerAcre: 18000, growthDays: 150 },
      soybean: { yieldPerAcre: 1000, expensesPerAcre: 7000, growthDays: 100 },
    };

    const target = simulationMode ? simulatedCrop : (crops.find(c => c.id === activeCropId)?.crop_name || '');
    return BASE_METRICS[target.toLowerCase()] || { yieldPerAcre: 1500, expensesPerAcre: 8500, growthDays: 90 };
  }, [simulationMode, simulatedCrop, activeCropId, crops]);

  // 3. Compute the effectively visible active crop (Actual vs Simulated)
  const activeCropData = useMemo(() => {
    if (simulationMode && simulatedCrop) {
      const growthPeriod = aiRecData ? aiRecData.growth_period_days : 90; // Default or AI
      const sd = new Date(sowingDate);
      const hd = new Date(sd.getTime() + growthPeriod * 86400000);

      return {
        crop_name: simulatedCrop,
        harvest_date: hd.toISOString(),
        sowing_date: sd.toISOString(),
        expected_yield: landSize * CURRENT_METRICS.yieldPerAcre,
        health_score: 98,
        growth_stage: "vegetative", // plausible mock stage
      } as Crop;
    }
    return crops.find(c => c.id === activeCropId) || crops[0];
  }, [simulationMode, simulatedCrop, landSize, crops, activeCropId, sowingDate, aiRecData, CURRENT_METRICS]);

  let daysToHarvest = activeCropData
    ? differenceInDays(new Date(activeCropData.harvest_date), new Date())
    : null;

  if (daysToHarvest !== null && weatherData) {
    if (weatherData.temperature > 35) {
      daysToHarvest -= 2;
    } else if (weatherData.temperature < 15) {
      daysToHarvest += 3;
    }
  }

  // Fetch Mandi Price for the active target
  const { data: mandiData } = useQuery({
    queryKey: ["mandi-price", activeCropData?.crop_name],
    queryFn: () => getMandiPrice(activeCropData!.crop_name),
    enabled: !!activeCropData?.crop_name,
  });

  // Derived financials
  const activeLandSize = simulationMode ? landSize : (activeCropData?.land_size_acres || profile?.farm_size_acres || 5);
  const totalExpenses = simulationMode ? (activeLandSize * CURRENT_METRICS.expensesPerAcre) : (expenses?.reduce((sum, e) => sum + e.amount, 0) ?? 0);
  const estimatedRevenue = mandiData && activeCropData
    ? mandiData.price * activeCropData.expected_yield
    : 0;
  const estimatedProfit = estimatedRevenue - totalExpenses;

  const priceHistory = useMemo(() => {
    const basePrice = mandiData?.price ?? 2000;
    // Use crop name length to produce a consistent faux-random curve
    const seed = activeCropData?.crop_name?.length || 5;
    return Array.from({ length: 7 }, (_, i) => {
      const offset = Math.sin((i + seed) * 1.5) * 150;
      return {
        date: new Date(Date.now() - (6 - i) * 86400000).toISOString().split("T")[0],
        mandi: basePrice + offset - 50,
        platform: basePrice + offset + 80,
      };
    });
  }, [mandiData?.price, activeCropData?.crop_name]);

  // 4. Action Handlers
  const handleAiRecommend = async () => {
    setIsAiLoading(true);
    try {
      const r = await recommendCrop({
        budget: profile?.budget || 50000,
        location: "Local Farm",
        soil: soil,
        season: "Kharif",
      });
      if (r.top_3_crops && r.top_3_crops.length > 0) {
        setSimulatedCrop(r.top_3_crops[0].crop_name);
        setAiRecData(r.top_3_crops[0]);
        setSimulationMode(true);
        toast.success(`AI Recommended: ${r.top_3_crops[0].crop_name}`, { icon: '🤖' });
      }
    } catch (e) {
      console.error(e);
      toast.error("Failed to generate AI recommendation");
    } finally {
      setIsAiLoading(false);
    }
  };

  const clearSimulation = () => {
    setSimulationMode(false);
    setSimulatedCrop("");
    setAiRecData(null);
  }

  return (
    <div className="space-y-6 pb-8  p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between shadow-none bg-transparent">
        <div>
          <h1 className="section-title">{t("farmer.dashboard")}</h1>
          <p className="text-earth-500 text-sm mt-0.5">
            {new Date().toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
        {crops.length > 0 && (
          <div className={`mt-4 md:mt-0 flex bg-white rounded-xl shadow-sm border border-earth-200 overflow-hidden transition-all ${simulationMode ? 'opacity-40 pointer-events-none' : ''}`}>
            <select
              value={activeCropId || ""}
              onChange={(e) => setActiveCropId(e.target.value)}
              className="bg-transparent border-none text-sm font-semibold text-earth-900 py-2.5 pl-4 pr-10 focus:ring-0 cursor-pointer capitalize appearance-none"
            >
              {crops.map((crop: Crop) => (
                <option key={crop.id} value={crop.id}>{crop.crop_name}</option>
              ))}
            </select>
            <div className="bg-forest-50 px-3 py-2 border-l border-earth-200 flex items-center justify-center">
              <div className="w-2 h-2 bg-forest-500 rounded-full animate-pulse" />
            </div>
          </div>
        )}
      </div>

      {/* Interactive Crop Simulator */}
      <div className={`card mb-6 border-2 transition-all ${simulationMode ? 'border-amber-400 bg-amber-50/20 shadow-amber-100/50' : 'border-forest-200 bg-gradient-to-br from-forest-50/50 to-white shadow-sm'} overflow-visible`}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-forest-900 flex items-center gap-2">
            <Wand2 size={18} className="text-forest-600" /> Interactive Crop Simulator
          </h2>
          {simulationMode && (
            <button onClick={clearSimulation} className="text-xs font-semibold px-3 py-1 bg-white border border-earth-200 rounded-full flex items-center gap-1 text-earth-600 hover:text-earth-900 hover:border-earth-300 transition-colors">
              <X size={14} /> Clear Simulation
            </button>
          )}
        </div>
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-end flex-wrap">
          <div className="flex-1 space-y-2 min-w-[120px]">
            <label className="text-xs font-bold text-earth-600 uppercase tracking-wider">Explore Crop</label>
            <select
              value={simulatedCrop}
              onChange={(e) => {
                const val = e.target.value;
                setSimulatedCrop(val);
                if (val) {
                  setSimulationMode(true);
                  setAiRecData(null);
                } else {
                  clearSimulation();
                }
              }}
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
          <div className="w-full md:w-32 space-y-2">
            <label className="text-xs font-bold text-earth-600 uppercase tracking-wider">Sowing Date</label>
            <input
              type="date"
              value={sowingDate}
              onChange={(e) => { setSowingDate(e.target.value); if (simulatedCrop) setSimulationMode(true); }}
              className="input-field py-2.5 w-full bg-white font-medium"
            />
          </div>
          <div className="w-full md:w-32 space-y-2">
            <label className="text-xs font-bold text-earth-600 uppercase tracking-wider">Land (Acres)</label>
            <input
              type="number"
              min="1"
              value={landSize}
              onChange={(e) => { setLandSize(Number(e.target.value)); if (simulatedCrop) setSimulationMode(true); }}
              className="input-field py-2.5 w-full bg-white font-medium"
            />
          </div>
          <div className="w-full md:w-40 space-y-2">
            <label className="text-xs font-bold text-earth-600 uppercase tracking-wider">Soil Type</label>
            <select
              value={soil}
              onChange={(e) => { setSoil(e.target.value); if (simulatedCrop) setSimulationMode(true); }}
              className="input-field py-2.5 w-full bg-white font-medium capitalize appearance-none"
            >
              <option value="loamy">Loamy</option>
              <option value="clay">Clay</option>
              <option value="sandy">Sandy</option>
              <option value="silt">Silt</option>
            </select>
          </div>
          <button
            onClick={handleAiRecommend}
            disabled={isAiLoading}
            className="w-full md:w-auto btn-harvest py-2.5 px-6 rounded-xl flex items-center justify-center gap-2 font-semibold shadow-md whitespace-nowrap disabled:opacity-70 transition-transform active:scale-95"
          >
            {isAiLoading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Wand2 size={16} />}
            AI Recommend
          </button>
        </div>

        {/* Helper text if simulating */}
        {simulationMode && (
          <div className="mt-4 pt-4 border-t border-amber-200/50 flex flex-col md:flex-row justify-between items-start md:items-center text-sm gap-2">
            <p className="text-amber-700 font-medium">✨ Dashboard is actively simulating <strong className="capitalize">{simulatedCrop}</strong> metrics.</p>
            {aiRecData && (
              <div className="flex gap-3 text-xs bg-white rounded-lg px-3 py-1.5 border border-amber-200 shadow-sm">
                <span className="flex gap-1"><span className="text-earth-500">Risk:</span> <span className="font-bold text-earth-800 capitalize">{aiRecData.risk_level}</span></span>
                <span className="text-earth-300">|</span>
                <span className="flex gap-1"><span className="text-earth-500">Growth:</span> <span className="font-bold text-earth-800">{aiRecData.growth_period_days}d</span></span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Dynamic Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label={simulationMode ? "Simulated Harvest" : t("farmer.daysToHarvest")}
          value={daysToHarvest ?? "--"}
          unit={t("common.days")}
          icon={Calendar}
          color="harvest"
          trend={daysToHarvest && daysToHarvest < 14 ? "up" : "neutral"}
        />
        <StatCard
          label={t("farmer.currentMandi")}
          value={mandiData ? `₹${mandiData.price}` : "--"}
          unit={t("common.perKg")}
          icon={BarChart2}
          color="forest"
          trend="up"
        />
        <StatCard
          label={simulationMode ? "Simulated Yield" : t("farmer.expectedYield")}
          value={activeCropData?.expected_yield ?? "--"}
          unit={t("common.kg")}
          icon={Sprout}
          color="sky"
        />
        <StatCard
          label={simulationMode ? "Simulated Profit" : t("common.profit")}
          value={estimatedProfit > 0 ? `₹${(estimatedProfit / 1000).toFixed(1)}k` : "--"}
          icon={DollarSign}
          color={estimatedProfit > 0 ? "forest" : "harvest"}
          trend={estimatedProfit > 0 ? "up" : "down"}
        />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <PriceChart
            historicalData={priceHistory}
            cropName={activeCropData?.crop_name ?? ""}
          />
        </div>
        <div>
          <WeatherWidget lat={lat} lng={lng} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Crop Health */}
        <div className="card shadow-sm">
          <div className="flex items-center gap-2 mb-4 p-2 bg-earth-50 rounded-xl inline-flex">
            <Leaf size={16} className="text-forest-600" />
            <span className="font-bold text-sm text-forest-900">{t("farmer.cropStatus")}</span>
          </div>

          {activeCropData ? (
            <div className="space-y-5">
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-earth-600 font-medium">{t("farmer.healthScore")}</span>
                  <span className="font-bold text-forest-700">{activeCropData.health_score}%</span>
                </div>
                <div className="h-2.5 bg-earth-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-forest-400 to-forest-600 transition-all duration-1000"
                    style={{ width: `${activeCropData.health_score}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm bg-earth-50/50 p-4 border border-earth-100 rounded-xl">
                <div>
                  <p className="text-earth-500 text-xs mb-0.5">{t("farmer.growthStage")}</p>
                  <p className="font-bold text-earth-900 capitalize">
                    {activeCropData.growth_stage}
                  </p>
                </div>
                <div>
                  <p className="text-earth-500 text-xs mb-0.5">{t("farmer.sowingDate")}</p>
                  <p className="font-bold text-earth-900">
                    {new Date(activeCropData.sowing_date).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-earth-500 text-xs mb-0.5">{t("farmer.harvestDate")}</p>
                  <p className="font-bold text-earth-900">
                    {new Date(activeCropData.harvest_date).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-earth-500 text-xs mb-0.5">{t("farmer.expectedYield")}</p>
                  <p className="font-bold text-earth-900">
                    {activeCropData.expected_yield} kg
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center text-earth-400 text-sm py-10 border-2 border-dashed border-earth-200 rounded-xl">
              No crop selected to track.
            </div>
          )}
        </div>

        {/* Expense summary */}
        <div className="card shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-earth-900 text-lg">{t("farmer.totalExpenses")}</h3>
            <span className="font-display text-2xl font-bold text-earth-900 bg-earth-100 px-3 py-1 rounded-lg">
              ₹{totalExpenses.toLocaleString()}
            </span>
          </div>
          <div className="text-sm text-earth-500 mb-6 bg-amber-50 text-amber-800 p-3 rounded-xl border border-amber-100">
            {simulationMode ? "These expenses are automatically aggregated mock values calculated dynamically against your simulator acres." : "Active breakdown of past transactions scaling into present revenue streams."}
          </div>
          <div className="grid grid-cols-3 gap-3 text-sm mt-auto">
            <div className="p-3 bg-earth-50 border border-earth-100 rounded-xl text-center">
              <p className="text-earth-500 text-[10px] uppercase font-bold tracking-wider mb-1">Revenue Est.</p>
              <p className="font-bold text-forest-700">₹{estimatedRevenue.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-earth-50 border border-earth-100 rounded-xl text-center flex flex-col justify-center">
              <p className="text-earth-500 text-[10px] uppercase font-bold tracking-wider mb-1">Brk Even</p>
              <p className="font-bold text-earth-900">
                ₹{activeCropData ? Math.round(totalExpenses / activeCropData.expected_yield) : "--"}/kg
              </p>
            </div>
            <div className={`p-3 border rounded-xl text-center flex flex-col justify-center ${estimatedProfit > 0 ? "bg-forest-50 border-forest-100" : "bg-red-50 border-red-100"}`}>
              <p className={`text-[10px] uppercase font-bold tracking-wider mb-1 ${estimatedProfit > 0 ? "text-forest-600" : "text-red-500"}`}>{t("common.profit")}</p>
              <p className={`font-bold ${estimatedProfit > 0 ? "text-forest-700" : "text-red-600"}`}>
                ₹{estimatedProfit.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      <FarmingBot />
    </div>
  );
}
