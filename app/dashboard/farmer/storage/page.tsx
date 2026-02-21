"use client";

import { useTranslation } from "react-i18next";
import { Card } from "@/components/reactbits/Card";
import { AnimatedText } from "@/components/reactbits/AnimatedText";
import { Warehouse, MapPin, Search, Star, Thermometer, ShieldCheck } from "lucide-react";
import { useState } from "react";

// Dummy Data
const STORAGE_FACILITIES = [
    { id: 1, name: "Kisan Cold Storage", distance: "4.2 km", capacity: "120 Tonnes", rate: 50, rating: 4.8, type: "Cold Storage", temp: "2°C - 8°C", verified: true },
    { id: 2, name: "Green Valley Silos", distance: "12.1 km", capacity: "500 Tonnes", rate: 35, rating: 4.5, type: "Dry Silo", temp: "Ambient", verified: true },
    { id: 3, name: "AgriTech Warehouse Co.", distance: "15.5 km", capacity: "80 Tonnes", rate: 45, rating: 4.2, type: "Ventilated", temp: "Ambient", verified: false },
    { id: 4, name: "FreshKeep Cooling Services", distance: "22.0 km", capacity: "250 Tonnes", rate: 60, rating: 4.9, type: "Cold Storage", temp: "-5°C - 5°C", verified: true },
];

export default function FarmerStoragePage() {
    const { t } = useTranslation();
    const [search, setSearch] = useState("");

    return (
        <div className="space-y-8 pb-8  p-6 lg:p-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <AnimatedText
                        text="Storage Providers"
                        className="text-3xl font-display font-bold text-forest-900 mb-1"
                    />
                    <p className="text-earth-500 font-medium tracking-wide">Find secure and local storage for your harvest to time the market perfectly.</p>
                </div>
                <div className="relative w-full sm:w-auto">
                    <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-earth-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="input-field pl-10 w-full sm:w-64"
                        placeholder="Search facilities..."
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {STORAGE_FACILITIES.filter(f => f.name.toLowerCase().includes(search.toLowerCase())).map((facility) => (
                    <Card key={facility.id} className="p-6 flex flex-col justify-between hover:shadow-xl hover:border-forest-200 transition-all">
                        <div>
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-sky-50 text-sky-600 rounded-2xl flex items-center justify-center shadow-sm border border-sky-100">
                                        <Warehouse size={24} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg text-earth-900 flex items-center gap-1.5">
                                            {facility.name}
                                            {facility.verified && <ShieldCheck size={16} className="text-green-500" />}
                                        </h3>
                                        <p className="text-earth-500 text-sm flex items-center gap-1"><MapPin size={12} /> {facility.distance}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 text-sm bg-earth-50/50 p-4 rounded-xl border border-earth-100 mb-6">
                                <div>
                                    <p className="text-earth-400 text-xs mb-1">Capacity Avail.</p>
                                    <p className="font-semibold text-earth-800">{facility.capacity}</p>
                                </div>
                                <div>
                                    <p className="text-earth-400 text-xs mb-1">Daily Rate</p>
                                    <p className="font-semibold text-earth-800">₹{facility.rate} / Tonne</p>
                                </div>
                                <div>
                                    <p className="text-earth-400 text-xs mb-1">Facility Type</p>
                                    <p className="font-semibold text-earth-800">{facility.type}</p>
                                </div>
                                <div className="flex flex-col">
                                    <p className="text-earth-400 text-xs mb-1">Temperature</p>
                                    <p className="font-semibold text-earth-800 flex items-center gap-1"><Thermometer size={14} className="text-sky-500" /> {facility.temp}</p>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between mt-auto">
                            <div className="flex items-center gap-1 text-sm font-bold text-amber-500">
                                <Star size={16} className="fill-amber-500" /> {facility.rating}
                            </div>
                            <button className="bg-forest-600 hover:bg-forest-700 text-white py-2 px-6 rounded-xl font-semibold transition-colors shadow-sm">
                                Book Space
                            </button>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
}
