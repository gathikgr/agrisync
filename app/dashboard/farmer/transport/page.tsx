"use client";

import { useTranslation } from "react-i18next";
import { Card } from "@/components/reactbits/Card";
import { AnimatedText } from "@/components/reactbits/AnimatedText";
import { Truck, MapPin, Search, Star, Clock, ShieldCheck } from "lucide-react";
import { useState } from "react";

// Dummy Data
const TRANSPORT_PROVIDERS = [
    { id: 1, name: "RapidAgri Logistics", distance: "2.5 km", capacity: "10 Tonnes", rate: "₹15 / km", rating: 4.7, vehicle: "Heavy Duty Truck", eta: "2 Hours", verified: true },
    { id: 2, name: "Kisan Haulers", distance: "8.1 km", capacity: "4 Tonnes", rate: "₹10 / km", rating: 4.4, vehicle: "Mini Truck", eta: "45 Mins", verified: true },
    { id: 3, name: "Cross-State Transporters", distance: "18.0 km", capacity: "18 Tonnes", rate: "₹22 / km", rating: 4.9, vehicle: "Trailer", eta: "4 Hours", verified: false },
    { id: 4, name: "Local Mandi Routes", distance: "5.5 km", capacity: "2 Tonnes", rate: "₹8 / km", rating: 4.1, vehicle: "Pickup Van", eta: "30 Mins", verified: true },
];

export default function FarmerTransportPage() {
    const { t } = useTranslation();
    const [search, setSearch] = useState("");

    return (
        <div className="space-y-8 pb-8  p-6 lg:p-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <AnimatedText
                        text="Transport & Logistics"
                        className="text-3xl font-display font-bold text-forest-900 mb-1"
                    />
                    <p className="text-earth-500 font-medium tracking-wide">Connect with verified drivers to transport your yield securely.</p>
                </div>
                <div className="relative w-full sm:w-auto">
                    <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-earth-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="input-field pl-10 w-full sm:w-64"
                        placeholder="Search transporters..."
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {TRANSPORT_PROVIDERS.filter(f => f.name.toLowerCase().includes(search.toLowerCase())).map((provider) => (
                    <Card key={provider.id} className="p-6 flex flex-col justify-between hover:shadow-xl hover:border-forest-200 transition-all">
                        <div>
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center shadow-sm border border-amber-100">
                                        <Truck size={24} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg text-earth-900 flex items-center gap-1.5">
                                            {provider.name}
                                            {provider.verified && <ShieldCheck size={16} className="text-green-500" />}
                                        </h3>
                                        <p className="text-earth-500 text-sm flex items-center gap-1"><MapPin size={12} /> {provider.distance}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 text-sm bg-earth-50/50 p-4 rounded-xl border border-earth-100 mb-6">
                                <div>
                                    <p className="text-earth-400 text-xs mb-1">Max Capacity</p>
                                    <p className="font-semibold text-earth-800">{provider.capacity}</p>
                                </div>
                                <div>
                                    <p className="text-earth-400 text-xs mb-1">Freight Rate</p>
                                    <p className="font-semibold text-earth-800">{provider.rate}</p>
                                </div>
                                <div>
                                    <p className="text-earth-400 text-xs mb-1">Vehicle Type</p>
                                    <p className="font-semibold text-earth-800">{provider.vehicle}</p>
                                </div>
                                <div className="flex flex-col">
                                    <p className="text-earth-400 text-xs mb-1">Est. Arrival</p>
                                    <p className="font-semibold text-earth-800 flex items-center gap-1"><Clock size={14} className="text-amber-500" /> {provider.eta}</p>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between mt-auto">
                            <div className="flex items-center gap-1 text-sm font-bold text-earth-600">
                                <Star size={16} className="fill-earth-400" /> {provider.rating}
                            </div>
                            <button className="bg-forest-600 hover:bg-forest-700 text-white py-2 px-6 rounded-xl font-semibold transition-colors shadow-sm">
                                Request Quote
                            </button>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
}
