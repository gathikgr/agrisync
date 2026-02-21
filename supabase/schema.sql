-- ============================================================
-- AgriSync Database Schema
-- Apply in Supabase SQL Editor
-- ============================================================

-- ─── USERS ────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.users (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role        TEXT NOT NULL CHECK (role IN ('farmer', 'buyer', 'transporter', 'storage_provider', 'admin')),
  language    TEXT NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'hi', 'te')),
  status      TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── FARMER PROFILES ──────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.farmer_profiles (
  user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  farm_size_acres DECIMAL(10,2),
  location_lat DECIMAL(10,8),
  location_lng DECIMAL(10,8),
  current_crop BOOLEAN DEFAULT false,
  kishan_pehchan_patra TEXT,
  is_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ─── BUYER PROFILES ───────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.buyer_profiles (
  user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  company_name TEXT,
  business_type TEXT, -- e.g., 'retail', 'wholesale', 'processing'
  location_lat DECIMAL(10,8),
  location_lng DECIMAL(10,8),
  fssai_license TEXT,
  is_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ─── TRANSPORTER PROFILES ─────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.transporter_profiles (
  user_id      UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  vehicle_type TEXT,
  capacity     NUMERIC,  -- in tonnes
  routes       JSONB DEFAULT '[]',
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ─── STORAGE PROVIDER PROFILES ────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.storage_provider_profiles (
  user_id       UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  capacity      NUMERIC,       -- in tonnes
  cost_per_day  NUMERIC,       -- per tonne per day in INR
  location_lat  NUMERIC,
  location_lng  NUMERIC,
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─── CROPS ────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.crops (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id      UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  crop_name      TEXT NOT NULL,
  sowing_date    DATE NOT NULL,
  growth_stage   TEXT NOT NULL CHECK (growth_stage IN ('sowing', 'germination', 'vegetative', 'flowering', 'maturation', 'harvest_ready')),
  expected_yield NUMERIC,  -- kg
  health_score   NUMERIC CHECK (health_score BETWEEN 0 AND 100),
  harvest_date   DATE,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── LISTINGS ─────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.listings (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  crop_id    UUID NOT NULL REFERENCES public.crops(id) ON DELETE CASCADE,
  farmer_id  UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  quantity   NUMERIC NOT NULL,   -- kg
  price      NUMERIC NOT NULL,   -- INR per kg
  video_url  TEXT,
  status     TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── ORDERS ───────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.orders (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id       UUID NOT NULL REFERENCES public.listings(id),
  buyer_id         UUID NOT NULL REFERENCES public.users(id),
  quantity         NUMERIC NOT NULL,
  agreed_price     NUMERIC NOT NULL,
  transport_needed BOOLEAN DEFAULT FALSE,
  status           TEXT NOT NULL DEFAULT 'placed' CHECK (status IN ('placed', 'confirmed', 'in_transit', 'delivered', 'completed', 'cancelled')),
  payment_id       TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── EXPENSES ─────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.expenses (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id   UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  category    TEXT NOT NULL CHECK (category IN ('seeds', 'fertilizer', 'pesticide', 'labor', 'irrigation', 'equipment', 'other')),
  amount      NUMERIC NOT NULL,
  date        DATE NOT NULL,
  description TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── PRICE HISTORY ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.price_history (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  crop_name      TEXT NOT NULL,
  mandi_price    NUMERIC NOT NULL,
  platform_price NUMERIC,
  date           DATE NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── STORAGE BOOKINGS ─────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.storage_bookings (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  storage_provider_id UUID NOT NULL REFERENCES public.users(id),
  farmer_id           UUID NOT NULL REFERENCES public.users(id),
  crop_id             UUID REFERENCES public.crops(id),
  quantity            NUMERIC NOT NULL,
  start_date          DATE NOT NULL,
  end_date            DATE NOT NULL,
  status              TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed')),
  total_cost          NUMERIC,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── TRANSPORT REQUESTS ───────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.transport_requests (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id        UUID REFERENCES public.orders(id),
  farmer_id       UUID NOT NULL REFERENCES public.users(id),
  transporter_id  UUID REFERENCES public.users(id),
  pickup_location TEXT,
  delivery_location TEXT,
  quantity        NUMERIC,
  status          TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'assigned', 'in_transit', 'completed')),
  estimated_cost  NUMERIC,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── REVIEWS ──────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.reviews (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id   UUID NOT NULL REFERENCES public.orders(id),
  reviewer_id UUID NOT NULL REFERENCES public.users(id),
  reviewee_id UUID NOT NULL REFERENCES public.users(id),
  rating     INTEGER CHECK (rating BETWEEN 1 AND 5),
  comment    TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farmer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.buyer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transporter_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.storage_provider_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.storage_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transport_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;


-- ─── Helper function: get caller role ─────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS TEXT AS $$
  SELECT role FROM public.users WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;


-- ─── USERS TABLE POLICIES ─────────────────────────────────────────────────────

-- Users can read their own profile
CREATE POLICY "users_select_own" ON public.users
  FOR SELECT USING (id = auth.uid());

-- Admin can read all users
CREATE POLICY "admin_select_all_users" ON public.users
  FOR SELECT USING (get_user_role() = 'admin');

-- Users can update own profile
CREATE POLICY "users_update_own" ON public.users
  FOR UPDATE USING (id = auth.uid());

-- Admin can update any user
CREATE POLICY "admin_update_users" ON public.users
  FOR UPDATE USING (get_user_role() = 'admin');

-- Allow insert on signup (handled by trigger or direct insert)
CREATE POLICY "users_insert_own" ON public.users
  FOR INSERT WITH CHECK (id = auth.uid());


-- ─── FARMER PROFILES POLICIES ─────────────────────────────────────────────────

CREATE POLICY "farmers_select_own_profile" ON public.farmer_profiles
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "farmers_insert_own_profile" ON public.farmer_profiles
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "farmers_update_own_profile" ON public.farmer_profiles
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "admin_select_all_farmer_profiles" ON public.farmer_profiles
  FOR SELECT USING (get_user_role() = 'admin');

-- ─── BUYER PROFILES POLICIES ──────────────────────────────────────────────────

CREATE POLICY "buyers_select_own_profile" ON public.buyer_profiles
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "buyers_insert_own_profile" ON public.buyer_profiles
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "buyers_update_own_profile" ON public.buyer_profiles
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "admin_select_all_buyer_profiles" ON public.buyer_profiles
  FOR SELECT USING (get_user_role() = 'admin');

-- ─── CROPS POLICIES ───────────────────────────────────────────────────────────

-- Farmers can CRUD their own crops
CREATE POLICY "farmers_manage_own_crops" ON public.crops
  FOR ALL USING (farmer_id = auth.uid());

-- Buyers can view crops associated with approved listings
CREATE POLICY "buyers_view_crops" ON public.crops
  FOR SELECT USING (
    get_user_role() = 'buyer' AND
    EXISTS (
      SELECT 1 FROM public.listings l
      WHERE l.crop_id = id AND l.status = 'approved'
    )
  );

-- Admin can view all crops
CREATE POLICY "admin_view_all_crops" ON public.crops
  FOR SELECT USING (get_user_role() = 'admin');


-- ─── LISTINGS POLICIES ────────────────────────────────────────────────────────

-- Farmers can manage their own listings
CREATE POLICY "farmers_manage_own_listings" ON public.listings
  FOR ALL USING (farmer_id = auth.uid());

-- Buyers can only see approved listings
CREATE POLICY "buyers_view_approved_listings" ON public.listings
  FOR SELECT USING (
    get_user_role() = 'buyer' AND status = 'approved'
  );

-- Admin can view and modify all listings
CREATE POLICY "admin_manage_all_listings" ON public.listings
  FOR ALL USING (get_user_role() = 'admin');


-- ─── ORDERS POLICIES ─────────────────────────────────────────────────────────

-- Buyers can create and view their own orders
CREATE POLICY "buyers_manage_own_orders" ON public.orders
  FOR ALL USING (buyer_id = auth.uid());

-- Farmers can see orders on their listings
CREATE POLICY "farmers_view_related_orders" ON public.orders
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.listings l
      WHERE l.id = listing_id AND l.farmer_id = auth.uid()
    )
  );

-- Admin can see all orders
CREATE POLICY "admin_view_all_orders" ON public.orders
  FOR ALL USING (get_user_role() = 'admin');


-- ─── EXPENSES POLICIES ────────────────────────────────────────────────────────

CREATE POLICY "farmers_manage_own_expenses" ON public.expenses
  FOR ALL USING (farmer_id = auth.uid());

CREATE POLICY "admin_view_all_expenses" ON public.expenses
  FOR SELECT USING (get_user_role() = 'admin');


-- ─── PRICE HISTORY (public read) ──────────────────────────────────────────────

CREATE POLICY "anyone_read_price_history" ON public.price_history
  FOR SELECT USING (true);

CREATE POLICY "admin_manage_price_history" ON public.price_history
  FOR ALL USING (get_user_role() = 'admin');


-- ─── STORAGE BOOKINGS POLICIES ────────────────────────────────────────────────

CREATE POLICY "storage_providers_manage_bookings" ON public.storage_bookings
  FOR ALL USING (storage_provider_id = auth.uid());

CREATE POLICY "farmers_view_own_bookings" ON public.storage_bookings
  FOR SELECT USING (farmer_id = auth.uid());

CREATE POLICY "admin_view_all_bookings" ON public.storage_bookings
  FOR SELECT USING (get_user_role() = 'admin');


-- ─── TRANSPORT REQUESTS POLICIES ─────────────────────────────────────────────

CREATE POLICY "transporters_view_available_requests" ON public.transport_requests
  FOR SELECT USING (
    get_user_role() = 'transporter' AND status = 'available'
  );

CREATE POLICY "transporters_update_assigned_requests" ON public.transport_requests
  FOR UPDATE USING (transporter_id = auth.uid());

CREATE POLICY "farmers_manage_own_transport_requests" ON public.transport_requests
  FOR ALL USING (farmer_id = auth.uid());

CREATE POLICY "admin_manage_all_transport" ON public.transport_requests
  FOR ALL USING (get_user_role() = 'admin');


-- ─── REVIEWS POLICIES ─────────────────────────────────────────────────────────

CREATE POLICY "users_create_reviews" ON public.reviews
  FOR INSERT WITH CHECK (reviewer_id = auth.uid());

CREATE POLICY "users_view_reviews" ON public.reviews
  FOR SELECT USING (reviewee_id = auth.uid() OR reviewer_id = auth.uid());

CREATE POLICY "admin_view_all_reviews" ON public.reviews
  FOR SELECT USING (get_user_role() = 'admin');


-- ============================================================
-- STORAGE BUCKETS
-- ============================================================
-- Run these in Supabase Dashboard > Storage > Create Bucket

-- Create bucket: crop-videos (public: false, size limit: 50MB)
-- CREATE POLICY "farmers_upload_crop_videos" ON storage.objects
--   FOR INSERT WITH CHECK (
--     bucket_id = 'crop-videos' AND auth.uid()::text = (storage.foldername(name))[1]
--   );

-- ============================================================
-- INDEXES for performance
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_crops_farmer_id ON public.crops(farmer_id);
CREATE INDEX IF NOT EXISTS idx_listings_status ON public.listings(status);
CREATE INDEX IF NOT EXISTS idx_listings_farmer_id ON public.listings(farmer_id);
CREATE INDEX IF NOT EXISTS idx_orders_buyer_id ON public.orders(buyer_id);
CREATE INDEX IF NOT EXISTS idx_expenses_farmer_id ON public.expenses(farmer_id);
CREATE INDEX IF NOT EXISTS idx_price_history_crop_date ON public.price_history(crop_name, date);
CREATE INDEX IF NOT EXISTS idx_users_status ON public.users(status);
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(role);
