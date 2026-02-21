// ─── User & Auth Types ────────────────────────────────────────────────────────

export type UserRole = "farmer" | "buyer" | "transporter" | "storage_provider" | "admin";
export type Language = "en" | "hi" | "te";
export type UserStatus = "pending" | "approved" | "rejected";

export interface User {
  id: string;
  email: string;
  role: UserRole;
  language: Language;
  status: UserStatus;
  created_at: string;
}

export interface FarmerProfile {
  user_id: string;
  land_size: number;
  soil_type: string;
  location_lat: number;
  location_lng: number;
  budget: number;
  previous_crops: string[];
  current_crop: boolean;
}

export interface BuyerProfile {
  user_id: string;
  business_name: string;
  gst_number: string;
  location_lat: number;
  location_lng: number;
}

export interface TransporterProfile {
  user_id: string;
  vehicle_type: string;
  capacity: number;
  routes: Route[];
}

export interface StorageProviderProfile {
  user_id: string;
  capacity: number;
  cost_per_day: number;
  location_lat: number;
  location_lng: number;
}

// ─── Crop & Listing Types ─────────────────────────────────────────────────────

export type GrowthStage = "sowing" | "germination" | "vegetative" | "flowering" | "maturation" | "harvest_ready";

export interface Crop {
  id: string;
  farmer_id: string;
  crop_name: string;
  sowing_date: string;
  growth_stage: GrowthStage;
  expected_yield: number; // kg
  health_score: number; // 0-100
  harvest_date: string;
  created_at: string;
  land_size_acres?: number;
  soil_type?: string;
}

export type ListingStatus = "pending" | "approved" | "rejected";

export interface Listing {
  id: string;
  crop_id: string;
  farmer_id: string;
  quantity: number; // kg
  price: number; // per kg in INR
  video_url?: string;
  status: ListingStatus;
  created_at: string;
  crop?: Crop;
  farmer?: User;
}

// ─── Order Types ──────────────────────────────────────────────────────────────

export type OrderStatus = "placed" | "confirmed" | "in_transit" | "delivered" | "completed" | "cancelled";

export interface Order {
  id: string;
  listing_id: string;
  buyer_id: string;
  quantity: number;
  agreed_price: number;
  transport_needed: boolean;
  status: OrderStatus;
  created_at: string;
  listing?: Listing;
  buyer?: User;
}

// ─── Financial Types ──────────────────────────────────────────────────────────

export type ExpenseCategory = "seeds" | "fertilizer" | "pesticide" | "labor" | "irrigation" | "equipment" | "other";

export interface Expense {
  id: string;
  farmer_id: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  description?: string;
}

export interface PriceHistory {
  id: string;
  crop_name: string;
  mandi_price: number;
  platform_price: number;
  date: string;
}

// ─── Route & Transport Types ───────────────────────────────────────────────────

export interface Route {
  from: string;
  to: string;
  distance_km: number;
}

// ─── ML Service Types ─────────────────────────────────────────────────────────

export interface PricePredictionRequest {
  crop_name: string;
  historical_prices: number[];
}

export interface PricePredictionResponse {
  next_7_days_forecast: number[];
  next_14_days_forecast: number[];
  trend: "up" | "down" | "stable";
  confidence: number;
}

export interface CropRecommendationRequest {
  location: string;
  soil: string;
  budget: number;
  season: string;
}

export interface CropRecommendationResponse {
  top_3_crops: CropRecommendation[];
}

export interface CropRecommendation {
  crop_name: string;
  expected_profit: number;
  risk_level: "low" | "medium" | "high";
  water_requirement: string;
  growth_period_days: number;
}

export interface StorageDecisionRequest {
  current_price: number;
  predicted_price: number;
  storage_cost: number;
  spoilage_risk: number;
}

export interface StorageDecisionResponse {
  recommendation: "sell_now" | "store" | "partial_sell";
  estimated_profit_difference: number;
  reasoning: string;
}

// ─── Weather Types ────────────────────────────────────────────────────────────

export interface WeatherData {
  location: string;
  temperature: number;
  humidity: number;
  rainfall: number;
  condition: string;
  icon: string;
  forecast: WeatherForecast[];
}

export interface WeatherForecast {
  date: string;
  temp_min: number;
  temp_max: number;
  condition: string;
  icon: string;
}

// ─── Storage Provider Types ───────────────────────────────────────────────────

export interface StorageBooking {
  id: string;
  storage_provider_id: string;
  farmer_id: string;
  crop_id: string;
  quantity: number;
  start_date: string;
  end_date: string;
  status: "pending" | "confirmed" | "completed";
  total_cost: number;
}

// ─── Admin Types ───────────────────────────────────────────────────────────────

export interface PlatformStats {
  total_users: number;
  pending_approvals: number;
  total_listings: number;
  total_orders: number;
  total_revenue: number;
  active_farmers: number;
  active_buyers: number;
}
