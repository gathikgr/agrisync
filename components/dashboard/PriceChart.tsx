"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { useTranslation } from "react-i18next";
import { format } from "date-fns";

interface PriceChartProps {
  historicalData: { date: string; mandi: number; platform: number }[];
  forecastData?: { date: string; predicted: number }[];
  cropName: string;
}

function formatDate(dateStr: string) {
  try {
    return format(new Date(dateStr), "MMM d");
  } catch {
    return dateStr;
  }
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-earth-100 rounded-xl shadow-earth-md p-3 text-sm">
      <p className="font-medium text-earth-700 mb-2">{formatDate(label)}</p>
      {payload.map((entry: any) => (
        <div key={entry.name} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-earth-600">{entry.name}:</span>
          <span className="font-semibold text-earth-900">₹{entry.value}/kg</span>
        </div>
      ))}
    </div>
  );
}

export default function PriceChart({ historicalData, forecastData = [], cropName }: PriceChartProps) {
  const { t } = useTranslation();

  // Merge historical + forecast
  const allData = [
    ...historicalData.map((d) => ({ ...d, type: "historical" })),
    ...forecastData.map((d) => ({ date: d.date, predicted: d.predicted, type: "forecast" })),
  ];

  const todayIdx = historicalData.length - 1;

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-semibold text-earth-900 capitalize">{cropName}</h3>
          <p className="text-xs text-earth-500 mt-0.5">{t("common.trend")}</p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span className="flex items-center gap-1.5 text-forest-600">
            <span className="w-3 h-0.5 bg-forest-500 inline-block rounded" />
            Mandi Price
          </span>
          <span className="flex items-center gap-1.5 text-harvest-600">
            <span className="w-3 h-0.5 bg-harvest-500 inline-block rounded" />
            Platform Price
          </span>
          {forecastData.length > 0 && (
            <span className="flex items-center gap-1.5 text-sky-dark">
              <span className="w-3 h-0.5 bg-sky-DEFAULT inline-block rounded border-dashed border border-sky-DEFAULT" />
              Forecast
            </span>
          )}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={allData} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0ebe0" />
          <XAxis
            dataKey="date"
            tickFormatter={formatDate}
            tick={{ fontSize: 11, fill: "#a87d3a" }}
            axisLine={{ stroke: "#e4d5b0" }}
          />
          <YAxis
            tickFormatter={(v) => `₹${v}`}
            tick={{ fontSize: 11, fill: "#a87d3a" }}
            axisLine={{ stroke: "#e4d5b0" }}
            width={52}
          />
          <Tooltip content={<CustomTooltip />} />
          {todayIdx >= 0 && (
            <ReferenceLine
              x={historicalData[todayIdx]?.date}
              stroke="#e4d5b0"
              strokeDasharray="3 3"
              label={{ value: "Today", fontSize: 10, fill: "#a87d3a" }}
            />
          )}
          <Line
            type="monotone"
            dataKey="mandi"
            name="Mandi"
            stroke="#3a9038"
            strokeWidth={2}
            dot={{ fill: "#3a9038", r: 3 }}
            activeDot={{ r: 5 }}
          />
          <Line
            type="monotone"
            dataKey="platform"
            name="Platform"
            stroke="#f6a33a"
            strokeWidth={2}
            dot={{ fill: "#f6a33a", r: 3 }}
            activeDot={{ r: 5 }}
          />
          <Line
            type="monotone"
            dataKey="predicted"
            name="Forecast"
            stroke="#4a9dc7"
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
