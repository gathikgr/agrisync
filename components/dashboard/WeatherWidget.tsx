"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { getWeather } from "@/lib/api";
import { Droplets, Wind, Thermometer, CloudRain } from "lucide-react";

interface WeatherWidgetProps {
  lat: number;
  lng: number;
}

export default function WeatherWidget({ lat, lng }: WeatherWidgetProps) {
  const { t } = useTranslation();
  const { data: weather, isLoading } = useQuery({
    queryKey: ["weather", lat, lng],
    queryFn: () => getWeather(lat, lng),
    staleTime: 30 * 60 * 1000, // 30 min
  });

  if (isLoading) {
    return (
      <div className="card">
        <div className="shimmer-bg h-4 w-24 rounded mb-3" />
        <div className="shimmer-bg h-12 w-16 rounded mb-2" />
        <div className="shimmer-bg h-4 w-32 rounded" />
      </div>
    );
  }

  if (!weather) {
    return (
      <div className="card text-center text-earth-400 text-sm py-6">
        {t("errors.networkError")}
      </div>
    );
  }

  return (
    <div className="card bg-gradient-to-br from-sky-dark to-forest-800 text-white">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-white/60 text-xs font-medium uppercase tracking-wider mb-1">
            {t("farmer.weather")}
          </p>
          <p className="font-semibold">{weather.location}</p>
        </div>
        <img
          src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
          alt={weather.condition}
          className="w-14 h-14"
        />
      </div>

      <p className="font-display text-5xl font-bold mb-1">
        {Math.round(weather.temperature)}°
      </p>
      <p className="text-white/70 text-sm capitalize mb-4">{weather.condition}</p>

      <div className="grid grid-cols-3 gap-3">
        {[
          { icon: Droplets, label: t("farmer.humidity"), value: `${weather.humidity}%` },
          { icon: CloudRain, label: t("farmer.rainfall"), value: `${weather.rainfall}mm` },
          { icon: Thermometer, label: t("farmer.temperature"), value: `${Math.round(weather.temperature)}°C` },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="bg-white/10 rounded-xl p-2 text-center">
            <Icon size={14} className="mx-auto mb-1 text-white/70" />
            <p className="text-white font-semibold text-sm">{value}</p>
            <p className="text-white/50 text-[10px]">{label}</p>
          </div>
        ))}
      </div>

      {/* Forecast strip */}
      {weather.forecast.length > 0 && (
        <div className="mt-4 flex gap-2 overflow-x-auto scrollbar-hide">
          {weather.forecast.slice(0, 5).map((f, i) => (
            <div key={i} className="flex flex-col items-center min-w-[48px] bg-white/10 rounded-xl px-2 py-1.5">
              <p className="text-white/50 text-[10px]">
                {new Date(f.date).toLocaleDateString("en", { weekday: "short" })}
              </p>
              <img
                src={`https://openweathermap.org/img/wn/${f.icon}.png`}
                alt={f.condition}
                className="w-8 h-8"
              />
              <p className="text-white text-xs font-medium">{Math.round(f.temp_max)}°</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
