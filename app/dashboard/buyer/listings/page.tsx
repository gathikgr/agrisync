"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabaseClient";
import { Card } from "@/components/reactbits/Card";
import { Folder } from "@/components/reactbits/Folder";
import { AnimatedText } from "@/components/reactbits/AnimatedText";
import { ShieldCheck, MapPin, TrendingUp, Truck, Warehouse, IndianRupee, X } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

type Listing = {
    id: string;
    farmer_id: string;
    quantity: number;
    price: number;
    available_from: string;
    status: string;
    crop?: { crop_name: string };
    farmer?: { email: string; full_name?: string };
    crops?: { crop_name: string };
    users?: { full_name: string };
    is_verified?: boolean;
};

// Dummy Real-time Insights
const INSIGHTS = [
    { crop: "Wheat", trend: "+2.4%", price: 24, demand: "High" },
    { crop: "Rice", trend: "-1.1%", price: 32, demand: "Moderate" },
    { crop: "Tomato", trend: "+5.8%", price: 18, demand: "Very High" },
];

const NEARBY_FACILITIES = [
    { name: "Kisan Cold Storage", type: "Storage", distance: "4.2 km", icon: <Warehouse size={16} /> },
    { name: "AgriTech Logistics", type: "Transport", distance: "6.8 km", icon: <Truck size={16} /> },
    { name: "Green Valley Silos", type: "Storage", distance: "12.1 km", icon: <Warehouse size={16} /> },
];

export default function BuyerListingsPage() {
    const { user } = useAuth();
    const qc = useQueryClient();

    const [listings, setListings] = useState<Listing[]>([]);
    const [loading, setLoading] = useState(true);

    // Modal State
    const [offerListing, setOfferListing] = useState<Listing | null>(null);
    const [offerQty, setOfferQty] = useState("");
    const [offerPrice, setOfferPrice] = useState("");

    useEffect(() => {
        async function fetchMarketplace() {
            try {
                // Fetch basic listing info
                const { data: listingsData, error: lError } = await supabase
                    .from('listings')
                    .select('*, crop:crops(*), farmer:users(*)')
                    .eq('status', 'approved');

                if (lError) throw lError;

                // Fetch verification status for farmers
                const { data: profilesData, error: pError } = await supabase
                    .from('farmer_profiles')
                    .select('user_id, is_verified');

                if (pError) throw pError;

                // Merge
                if (listingsData && profilesData) {
                    const merged = listingsData.map(listing => {
                        const profile = profilesData.find(p => p.user_id === listing.farmer_id);
                        return {
                            ...listing,
                            is_verified: profile ? profile.is_verified : false
                        };
                    });
                    setListings(merged);
                }
            } catch (err: any) {
                console.error(err);
                toast.error("Failed to load marketplace listings");
            } finally {
                setLoading(false);
            }
        }

        if (user) {
            fetchMarketplace();
        }
    }, [user]);

    const placeOffer = useMutation({
        mutationFn: async () => {
            if (!offerListing) throw new Error("No listing selected.");
            const qty = parseFloat(offerQty);
            const price = parseFloat(offerPrice);

            if (!qty || qty <= 0 || qty > offerListing.quantity) throw new Error("Invalid quantity.");
            if (!price || price <= 0) throw new Error("Invalid offer price.");

            const { error } = await supabase.from("orders").insert({
                listing_id: offerListing.id,
                buyer_id: user!.id,
                quantity: qty,
                agreed_price: price, // buyer's counter-offer or matched price
                transport_needed: false,
                status: "placed",
            });

            if (error) throw error;
        },
        onSuccess: () => {
            toast.success("Offer placed successfully! Tracking in My Orders.");
            setOfferListing(null);
            setOfferQty("");
            setOfferPrice("");
            qc.invalidateQueries({ queryKey: ["buyer-orders-history"] });
        },
        onError: (err: any) => {
            toast.error(err.message || "Failed to place offer.");
        }
    });

    const openOfferModal = (listing: Listing) => {
        setOfferListing(listing);
        setOfferPrice(listing.price.toString());
        setOfferQty("");
    };

    return (
        <div className="space-y-8 pb-12 w-full max-w-7xl mx-auto xl:px-8">
            <div className="mb-6">
                <AnimatedText
                    text="Live Marketplace"
                    className="text-4xl font-display font-bold text-forest-900 mb-2"
                />
                <p className="text-earth-600 font-medium">Connect with verified farmers and discover real-time insights.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left Column: Listings */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-earth-900 border-b-2 border-primary-500 pb-2 inline-block">Available Crops</h2>
                    </div>

                    {loading ? (
                        <div className="py-20 text-center animate-pulse text-earth-500">Loading marketplace...</div>
                    ) : listings.length === 0 ? (
                        <Card className="p-12 text-center border-dashed border-2 bg-transparent text-earth-500">
                            No active listings available right now.
                        </Card>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {listings.map(listing => (
                                <Card key={listing.id} className="p-5 flex flex-col justify-between hover:shadow-xl transition-shadow border border-earth-100">
                                    <div>
                                        <div className="flex justify-between items-start mb-3">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-forest-100 text-forest-800">
                                                {listing.crop?.crop_name || "Unknown Crop"}
                                            </span>
                                            {listing.is_verified && (
                                                <div className="flex items-center text-xs text-green-600 font-bold bg-green-50 px-2 py-1 rounded-full gap-1">
                                                    <ShieldCheck size={14} />
                                                    Verified
                                                </div>
                                            )}
                                        </div>
                                        <h3 className="text-lg font-bold text-earth-900 mb-1">
                                            {listing.farmer?.email || "Independent Farmer"}
                                        </h3>
                                        <div className="text-sm text-earth-600 mb-4 space-y-1">
                                            <p className="flex items-center gap-1"><IndianRupee size={14} /> {listing.price} / kg</p>
                                            <p>Quantity: <span className="font-semibold">{listing.quantity} kg</span></p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => openOfferModal(listing)}
                                        className="w-full btn-primary text-sm py-2 rounded-lg"
                                    >
                                        Make Offer
                                    </button>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>

                {/* Right Column: Insights & Logistics */}
                <div className="space-y-6">
                    {/* Insights Panel */}
                    <Card className="p-6 bg-gradient-to-br from-earth-50 to-white border border-earth-100">
                        <div className="flex items-center gap-2 mb-4">
                            <TrendingUp className="text-primary-600" size={20} />
                            <h2 className="text-lg font-bold text-earth-900">Real-Time Insights</h2>
                        </div>
                        <p className="text-xs text-earth-500 mb-4">Powered by AgriSync ML</p>
                        <div className="space-y-4">
                            {INSIGHTS.map((insight, idx) => (
                                <div key={idx} className="flex justify-between items-center p-3 bg-white rounded-lg shadow-sm border border-earth-50">
                                    <div>
                                        <p className="font-bold text-sm text-earth-900">{insight.crop}</p>
                                        <p className="text-xs text-earth-500">Demand: {insight.demand}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-semibold text-sm text-earth-900">₹{insight.price}/kg</p>
                                        <p className={`text-xs font-bold ${insight.trend.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>{insight.trend}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>

                    {/* Nearby Logistics Panel */}
                    <Card className="p-6 border border-earth-100">
                        <div className="flex items-center gap-2 mb-4">
                            <MapPin className="text-primary-600" size={20} />
                            <h2 className="text-lg font-bold text-earth-900">Nearby Facilities</h2>
                        </div>
                        <p className="text-xs text-earth-500 mb-4">Logistics near your registered location</p>
                        <div className="space-y-3">
                            {NEARBY_FACILITIES.map((facility, idx) => (
                                <div key={idx} className="flex items-center gap-3 p-3 hover:bg-earth-50 rounded-lg transition-colors cursor-pointer border border-transparent hover:border-earth-100">
                                    <div className="w-8 h-8 rounded-full bg-forest-100 text-forest-700 flex items-center justify-center flex-shrink-0">
                                        {facility.icon}
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-bold text-earth-900">{facility.name}</p>
                                        <p className="text-xs text-earth-500">{facility.type}</p>
                                    </div>
                                    <div className="text-xs font-semibold text-forest-600 bg-forest-50 px-2 py-1 rounded-md">
                                        {facility.distance}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button className="w-full mt-4 text-sm font-semibold text-primary-600 hover:text-primary-700">View Map</button>
                    </Card>
                </div>
            </div>

            {/* MAKE OFFER MODAL */}
            {offerListing && (
                <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl relative animate-in zoom-in-95 duration-200">
                        <button
                            onClick={() => setOfferListing(null)}
                            className="absolute top-4 right-4 text-earth-400 hover:text-earth-900 bg-earth-100 rounded-full p-1"
                        >
                            <X size={20} />
                        </button>

                        <h2 className="text-2xl font-display font-bold text-forest-900 mb-1">Make an Offer</h2>
                        <p className="text-earth-500 text-sm mb-6">Placing an offer directly to {offerListing.farmer?.email || "the Farmer"}</p>

                        <div className="space-y-4">
                            <div className="p-4 bg-earth-50 rounded-xl border border-earth-100 flex justify-between items-center">
                                <div>
                                    <p className="font-bold text-earth-900 capitalize">{offerListing.crop?.crop_name || "Fresh Produce"}</p>
                                    <p className="text-xs text-earth-500">{offerListing.quantity} kg available</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-forest-700 font-display">₹{offerListing.price} <span className="text-xs text-earth-500 font-sans">/kg limit</span></p>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-earth-900 mb-1">Quantity Requested (kg)</label>
                                <input
                                    type="number"
                                    value={offerQty}
                                    onChange={e => setOfferQty(e.target.value)}
                                    className="input-field py-3"
                                    placeholder={`Max ${offerListing.quantity} kg`}
                                    max={offerListing.quantity}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-earth-900 mb-1">Your Price Offer (₹ per kg)</label>
                                <input
                                    type="number"
                                    value={offerPrice}
                                    onChange={e => setOfferPrice(e.target.value)}
                                    className="input-field py-3"
                                    placeholder={`e.g. ${offerListing.price}`}
                                />
                            </div>

                            <div className="pt-4 border-t border-earth-100 flex items-center justify-between">
                                <span className="text-earth-600 font-medium">Total Offer Commitment:</span>
                                <span className="text-xl font-bold font-display text-forest-700">
                                    ₹{((parseFloat(offerQty) || 0) * (parseFloat(offerPrice) || 0)).toLocaleString()}
                                </span>
                            </div>

                            <button
                                onClick={() => placeOffer.mutate()}
                                disabled={placeOffer.isPending || !offerQty || !offerPrice}
                                className="w-full btn-primary py-3 text-lg font-bold shadow-xl shadow-forest-500/20 disabled:opacity-50 mt-4"
                            >
                                {placeOffer.isPending ? "Sending Offer..." : "Submit Offer"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
