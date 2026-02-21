"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabaseClient";
import { Card } from "@/components/reactbits/Card";
import { Squares } from "@/components/reactbits/Squares";
import toast from "react-hot-toast";

// Example expansive crop list inspired by typical agricultural datasets
const ALL_CROPS = [
    "Rice", "Wheat", "Maize", "Cotton", "Soybean", "Sugarcane",
    "Groundnut", "Mustard", "Potato", "Tomato", "Onion", "Garlic",
    "Millets", "Turmeric", "Ginger", "Chili", "Banana", "Mango",
    "Apple", "Grapes", "Orange", "Papaya", "Pomegranate"
]

export default function ProfileSetupPage() {
    const router = useRouter();
    const { user, isLoading } = useAuth();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [step, setStep] = useState(1);

    // Form State
    const [selectedCrop, setSelectedCrop] = useState("");
    const [budget, setBudget] = useState("");
    const [verificationDoc, setVerificationDoc] = useState("");
    const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [weatherData, setWeatherData] = useState<{ temp: number; condition: string } | null>(null);
    const [locationError, setLocationError] = useState("");

    // ML Recommendations
    const [mlSuggestions, setMlSuggestions] = useState<{ crop_name: string, expected_profit: number }[]>([]);
    const [isFetchingML, setIsFetchingML] = useState(false);

    const handleFetchLocation = () => {
        if (!navigator.geolocation) {
            setLocationError("Geolocation is not supported by your browser");
            return;
        }

        navigator.geolocation.getCurrentPosition(
            async (pos) => {
                const lat = pos.coords.latitude;
                const lng = pos.coords.longitude;
                setLocation({ lat, lng });

                // Fetch free weather from Open-Meteo
                try {
                    const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current_weather=true`);
                    const data = await res.json();
                    if (data.current_weather) {
                        setWeatherData({
                            temp: data.current_weather.temperature,
                            // Simple mapping from WMO codes to words
                            condition: data.current_weather.weathercode <= 3 ? "Clear/Cloudy" : "Rain/Snow/Extreme"
                        });
                        toast.success("Location and current weather recorded!");
                        setStep(2);
                    }
                } catch (err) {
                    console.error("Weather fetch failed", err);
                    setLocationError("Failed to fetch weather data");
                }
            },
            (err) => {
                setLocationError("Please allow location access to continue.");
            },
            { timeout: 10000 }
        );
    };

    const handleFetchRecommendations = async () => {
        if (!budget || isNaN(Number(budget))) {
            toast.error("Please enter a valid budget amount");
            return;
        }
        setIsFetchingML(true);
        try {
            // In a real app we would use location lat/lng to get soil data, currently passing dummy soil for MVP
            const res = await fetch("http://localhost:8000/recommend-crop", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    location: "lat_lng_placeholder",
                    soil: "loamy", // default assumption
                    budget: Number(budget),
                    season: "kharif" // current season assumption
                })
            });
            const data = await res.json();
            if (data.top_3_crops) {
                setMlSuggestions(data.top_3_crops);
                toast.success("ML recommendations loaded!");
            }
        } catch (err) {
            console.error(err);
            toast.error("ML service unreachable. Ensure it is running on port 8000.");
        } finally {
            setIsFetchingML(false);
        }
    };

    const handleCompleteSetup = async () => {
        if (!user) return;
        if (!selectedCrop) {
            toast.error("Please select a crop preference.");
            return;
        }

        setIsSubmitting(true);
        try {
            // Depending on the role, update the correct profile table
            const profileUpdates = {
                user_id: user.id,
                location_lat: location?.lat,
                location_lng: location?.lng,
                updated_at: new Date().toISOString()
            };

            if (user.role === 'farmer') {
                // First check if profile exists
                const { data: existing } = await supabase.from('farmer_profiles').select('*').eq('user_id', user.id).single();

                const fData = {
                    ...profileUpdates,
                    current_crop: true,
                    kishan_pehchan_patra: verificationDoc || null,
                    is_verified: !!verificationDoc
                };

                if (existing) {
                    await supabase.from('farmer_profiles').update(fData).eq('user_id', user.id);
                } else {
                    await supabase.from('farmer_profiles').insert([fData]);
                }

                // Add intended crop to crops table
                await supabase.from('crops').insert([{
                    farmer_id: user.id,
                    crop_name: selectedCrop,
                    sowing_date: new Date().toISOString(),
                    growth_stage: 'sowing',
                }]);

            } else if (user.role === 'buyer') {
                const { data: existing, error: fetchErr } = await supabase.from('buyer_profiles').select('*').eq('user_id', user.id).single();

                const bData = {
                    user_id: user.id,
                    location_lat: location?.lat || 28.6139, // fallback if lost
                    location_lng: location?.lng || 77.2090,
                    updated_at: new Date().toISOString(),
                    fssai_license: verificationDoc || null,
                    is_verified: !!verificationDoc
                };

                if (existing) {
                    const { error } = await supabase.from('buyer_profiles').update(bData).eq('user_id', user.id);
                    if (error) { toast.error("Buyer DB Update Failed: " + error.message); throw error; }
                } else {
                    const { error } = await supabase.from('buyer_profiles').insert([bData]);
                    if (error) { toast.error("Buyer DB Insert Failed: " + error.message); throw error; }
                }
            }

            // Mark user profile setup as complete (e.g. status)
            // Note: Admin approvals might still be necessary based on previous codebase rules.
            toast.success("Profile Setup Complete!");
            router.push(`/dashboard/${user.role.replace("_", "-")}`);

        } catch (err: any) {
            console.error(err);
            toast.error(err.message || "Failed to complete setup");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) return null;
    if (!user) {
        router.replace('/auth/login');
        return null;
    }

    return (
        <div className="min-h-screen bg-earth-50 relative flex items-center justify-center p-4">
            <div className="absolute inset-0 z-0 pointer-events-auto">
                <Squares direction="diagonal" speed={0.5} squareSize={40} borderColor="#dcf0db" hoverFillColor="#8dca8b" />
            </div>

            <div className="w-full max-w-md relative z-10 space-y-6">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-display font-bold text-forest-900 mb-2">Welcome to AgriSync</h1>
                    <p className="text-earth-600 font-medium tracking-wide">Let's finish setting up your account.</p>
                </div>

                <Card className="p-8">
                    {step === 1 && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="text-center">
                                <div className="w-16 h-16 bg-forest-100 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">
                                    📍
                                </div>
                                <h2 className="text-xl font-bold text-earth-900 mb-2">Location & Weather</h2>
                                <p className="text-sm text-earth-500 mb-6">
                                    We need your location to map nearby listings and provide localized ML weather predictions.
                                </p>
                                <button
                                    onClick={handleFetchLocation}
                                    className="w-full btn-primary flex justify-center items-center gap-2"
                                >
                                    Detect My Location
                                </button>
                                {locationError && <p className="text-red-500 text-sm mt-3 font-medium bg-red-50 p-2 rounded-xl">{locationError}</p>}
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
                            <div className="bg-forest-50 p-4 rounded-xl border border-forest-100 flex items-center justify-between mb-4">
                                <div>
                                    <p className="text-xs text-forest-700 font-semibold uppercase tracking-wider">Current Weather</p>
                                    <p className="font-display font-bold text-lg text-forest-900">{weatherData?.temp}°C — {weatherData?.condition}</p>
                                </div>
                                <div className="text-3xl">⛅</div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-earth-900 mb-2">
                                    {user.role === 'farmer' ? "Verification: Kishan Pehchan Patra ID (Optional)" : "Verification: FSSAI License Number (Optional)"}
                                </label>
                                <input
                                    type="text"
                                    placeholder="Enter ID to get verified badge"
                                    className="input-field mb-4"
                                    value={verificationDoc}
                                    onChange={(e) => setVerificationDoc(e.target.value)}
                                />

                                <label className="block text-sm font-semibold text-earth-900 mb-2">
                                    {user.role === 'farmer' ? "Estimated Farming Budget (₹)" : "Estimated Buying Budget (₹)"}
                                </label>
                                <div className="flex gap-2 mb-4">
                                    <input
                                        type="number"
                                        placeholder="e.g. 50000"
                                        className="input-field"
                                        value={budget}
                                        onChange={(e) => setBudget(e.target.value)}
                                    />
                                    <button
                                        onClick={handleFetchRecommendations}
                                        disabled={isFetchingML || !budget}
                                        className="btn flex-shrink-0 px-4 py-2 bg-forest-100 text-forest-700 rounded-xl hover:bg-forest-200 transition-colors disabled:opacity-50 text-sm font-semibold"
                                    >
                                        {isFetchingML ? "Thinking..." : "AI Suggest"}
                                    </button>
                                </div>

                                {mlSuggestions.length > 0 && (
                                    <div className="mb-4 space-y-2">
                                        <p className="text-xs font-semibold text-forest-700 uppercase tracking-wider">AI Top Recommendations</p>
                                        <div className="grid grid-cols-2 gap-2">
                                            {mlSuggestions.slice(0, 2).map((sugg) => (
                                                <button
                                                    key={sugg.crop_name}
                                                    onClick={() => setSelectedCrop(sugg.crop_name)}
                                                    className={`p-2 text-left text-sm rounded-lg border transition-colors ${selectedCrop === sugg.crop_name ? 'bg-forest-600 text-white border-forest-600' : 'bg-white border-earth-200 hover:border-forest-400'}`}
                                                >
                                                    <span className="font-bold block">{sugg.crop_name}</span>
                                                    <span className={`text-xs ${selectedCrop === sugg.crop_name ? 'text-forest-100' : 'text-earth-500'}`}>Est. ₹{sugg.expected_profit}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <label className="block text-sm font-semibold text-earth-900 mb-2">
                                    {user.role === 'farmer' ? "What primary crop are you growing?" : "What primary crop do you want to analyze/buy?"}
                                </label>
                                <select
                                    className="input-field appearance-none bg-white"
                                    value={selectedCrop}
                                    onChange={(e) => setSelectedCrop(e.target.value)}
                                    style={{ backgroundImage: 'url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'currentColor\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3e%3cpolyline points=\'6 9 12 15 18 9\'%3e%3c/polyline%3e%3c/svg%3e")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1em' }}
                                >
                                    <option value="" disabled>Select a crop...</option>
                                    {ALL_CROPS.map(c => (
                                        <option key={c} value={c}>{c}</option>
                                    ))}
                                    {mlSuggestions.map(s => s.crop_name).some(c => !ALL_CROPS.includes(c)) && (
                                        <optgroup label="AI Suggestions">
                                            {mlSuggestions.filter(s => !ALL_CROPS.includes(s.crop_name)).map(sugg => (
                                                <option key={sugg.crop_name} value={sugg.crop_name}>{sugg.crop_name}</option>
                                            ))}
                                        </optgroup>
                                    )}
                                </select>
                            </div>

                            <button
                                onClick={handleCompleteSetup}
                                disabled={isSubmitting || !selectedCrop}
                                className="w-full btn-primary mt-8 disabled:opacity-50"
                            >
                                {isSubmitting ? "Saving..." : "Complete Setup"}
                            </button>
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
}
