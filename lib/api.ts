import axios from "axios";
import type {
  PricePredictionRequest,
  PricePredictionResponse,
  CropRecommendationRequest,
  CropRecommendationResponse,
  StorageDecisionRequest,
  StorageDecisionResponse,
  WeatherData,
} from "@/types";

const ML_BASE = process.env.NEXT_PUBLIC_ML_SERVICE_URL || "http://localhost:8000";
const WEATHER_KEY = process.env.NEXT_PUBLIC_WEATHER_API_KEY;

// ─── ML Service API ──────────────────────────────────────────────────────────

export async function predictPrice(
  payload: PricePredictionRequest
): Promise<PricePredictionResponse> {
  const { data } = await axios.post(`${ML_BASE}/predict-price`, payload);
  return data;
}

export async function recommendCrop(
  payload: CropRecommendationRequest
): Promise<CropRecommendationResponse> {
  const { data } = await axios.post(`${ML_BASE}/recommend-crop`, payload);
  return data;
}

export async function getStorageDecision(
  payload: StorageDecisionRequest
): Promise<StorageDecisionResponse> {
  const { data } = await axios.post(`${ML_BASE}/storage-decision`, payload);
  return data;
}

// ─── Weather API ──────────────────────────────────────────────────────────────

export async function getWeather(
  lat: number,
  lng: number
): Promise<WeatherData> {
  const { data } = await axios.get(
    `https://api.open-meteo.com/v1/forecast`,
    {
      params: {
        latitude: lat,
        longitude: lng,
        current: ["temperature_2m", "relative_humidity_2m", "precipitation", "weather_code"],
        daily: ["weather_code", "temperature_2m_max", "temperature_2m_min"],
        timezone: "auto",
        forecast_days: 8
      },
    }
  );

  const current = data.current;
  const initWeatherCondition = (code: number) => {
    if (code === 0) return { condition: "Clear", icon: "01d" };
    if (code <= 3) return { condition: "Cloudy", icon: "03d" };
    if (code <= 67) return { condition: "Rain", icon: "09d" };
    if (code <= 77) return { condition: "Snow", icon: "13d" };
    if (code >= 95) return { condition: "Thunderstorm", icon: "11d" };
    return { condition: "Unknown", icon: "50d" };
  }

  const currentCond = initWeatherCondition(current.weather_code);

  return {
    location: "Local Farm", // Open-meteo doesn't return reverse geocoded city name by default
    temperature: current.temperature_2m,
    humidity: current.relative_humidity_2m,
    rainfall: current.precipitation || 0,
    condition: currentCond.condition,
    icon: currentCond.icon,
    forecast: data.daily.time.slice(1).map((dateStr: string, index: number) => {
      const cond = initWeatherCondition(data.daily.weather_code[index + 1]);
      return {
        date: dateStr,
        temp_min: data.daily.temperature_2m_min[index + 1],
        temp_max: data.daily.temperature_2m_max[index + 1],
        condition: cond.condition,
        icon: cond.icon
      }
    }),
  };
}

// ─── Mandi Price (Mock for MVP, replace with real API) ────────────────────────

export async function getMandiPrice(
  cropName: string
): Promise<{ price: number; market: string }> {
  // TODO: Replace with actual Agmarknet API or APMC data
  const mockPrices: Record<string, number> = {
    wheat: 2180,
    rice: 2050,
    corn: 1850,
    cotton: 6500,
    sugarcane: 320,
    tomato: 1500,
    onion: 1200,
    potato: 900,
    chilli: 8000,
    soybean: 4200,
  };

  const normalized = cropName.toLowerCase();
  return {
    price: (mockPrices[normalized] || 1500) / 100, // Convert quintal price to per-kg price
    market: "Delhi APMC",
  };
}

// ─── Razorpay Payment ─────────────────────────────────────────────────────────

export async function initiatePayment(
  orderId: string,
  amount: number,
  userEmail: string,
  userName: string
): Promise<void> {
  const options = {
    key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    amount: amount * 100, // paise
    currency: "INR",
    name: "AgriSync",
    description: `Order #${orderId}`,
    handler: async (response: any) => {
      // Verify payment on backend
      await axios.post("/api/payment/verify", {
        order_id: orderId,
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_order_id: response.razorpay_order_id,
        razorpay_signature: response.razorpay_signature,
      });
    },
    prefill: { email: userEmail, name: userName },
    theme: { color: "#2b7229" },
  };

  // @ts-ignore - Razorpay is loaded via script tag
  const rzp = new window.Razorpay(options);
  rzp.open();
}
