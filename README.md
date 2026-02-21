# 🌾 AgriSync — Smart Pre-Harvest Coordination Platform

A full-stack agricultural coordination platform connecting Farmers, Buyers, Transporters, Storage Providers, and Admins with AI-powered crop recommendations and price predictions.

---

## 🗂 Project Structure

```
agrisync/
├── app/                          # Next.js App Router
│   ├── layout.tsx                # Root layout with providers
│   ├── page.tsx                  # Entry redirect
│   ├── language/                 # Language selector
│   ├── auth/                     # Login, signup, pending
│   └── dashboard/                # Role-based dashboards
│       ├── farmer/               # Farmer: crops, sell, storage, transport, expenses
│       ├── buyer/                # Buyer: listings, orders
│       ├── transporter/          # Transporter: requests, deliveries
│       ├── storage-provider/     # Storage: bookings, occupancy
│       └── admin/                # Admin: approvals, analytics
├── components/
│   ├── language/                 # LanguageContext, LanguageSelector, LanguageCard
│   ├── dashboard/                # Sidebar, Header, PriceChart, WeatherWidget
│   └── QueryProvider.tsx
├── hooks/
│   └── useAuth.ts
├── lib/
│   ├── supabaseClient.ts
│   ├── i18n.ts
│   └── api.ts                    # ML service + weather + Razorpay
├── translations/
│   ├── en.json
│   ├── hi.json
│   └── te.json
├── types/
│   └── index.ts
├── styles/
│   └── globals.css
├── supabase/
│   └── schema.sql                # Full schema + RLS policies
├── ml-service/
│   ├── main.py                   # FastAPI ML service
│   └── requirements.txt
├── middleware.ts                  # Route protection + role guard
└── .env.local.example
```

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js 18+
- Python 3.9+
- Supabase account (free tier works)
- OpenWeatherMap API key (free)
- Razorpay test account

---

### 1. Clone and install

```bash
git clone <your-repo>
cd agrisync
npm install
```

### 2. Configure environment

```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your credentials:
- **NEXT_PUBLIC_SUPABASE_URL** — from Supabase project settings
- **NEXT_PUBLIC_SUPABASE_ANON_KEY** — from Supabase API settings
- **NEXT_PUBLIC_WEATHER_API_KEY** — from openweathermap.org (free)
- **NEXT_PUBLIC_RAZORPAY_KEY_ID** — from Razorpay dashboard
- **RAZORPAY_KEY_SECRET** — from Razorpay dashboard

### 3. Set up Supabase database

1. Go to your Supabase project → SQL Editor
2. Paste the contents of `supabase/schema.sql`
3. Run it
4. Go to Storage → Create bucket: `crop-videos` (private)
5. Add storage policy (see schema.sql comments)

### 4. Set up admin account

After running the schema, manually create an admin user:
```sql
-- In Supabase SQL Editor
INSERT INTO auth.users ... -- use Supabase Auth API or dashboard
-- Then set status = 'approved' for the admin user
```

Or sign up via the app and manually run:
```sql
UPDATE public.users SET status = 'approved', role = 'admin' WHERE id = 'your-user-id';
```

### 5. Start the ML service

```bash
cd ml-service
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
python main.py
# Service runs on http://localhost:8000
```

### 6. Start the Next.js app

```bash
# Back in root
npm run dev
# App runs on http://localhost:3000
```

---

## 🌐 User Flow

```
Visit / → Language Selection (Hello / नमस्ते / నమస్కారం)
        → Entire app switches to selected language
        → Login / Sign Up
        → Select Role (Farmer / Buyer / Transporter / Storage Provider)
        → Account created → Pending admin approval
        → Admin approves → User accesses role dashboard
```

---

## 🔐 Role Permissions (RLS)

| Feature | Farmer | Buyer | Transporter | Storage | Admin |
|---------|--------|-------|-------------|---------|-------|
| Manage own crops | ✅ | ❌ | ❌ | ❌ | ✅ |
| View approved listings | ❌ | ✅ | ❌ | ❌ | ✅ |
| Place orders | ❌ | ✅ | ❌ | ❌ | ✅ |
| Manage transport | ❌ | ❌ | ✅ | ❌ | ✅ |
| Manage storage | ❌ | ❌ | ❌ | ✅ | ✅ |
| Approve users | ❌ | ❌ | ❌ | ❌ | ✅ |
| Approve listings | ❌ | ❌ | ❌ | ❌ | ✅ |

---

## 🤖 ML Service Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/predict-price` | POST | 7 & 14 day price forecast |
| `/recommend-crop` | POST | Top 3 crop recommendations |
| `/storage-decision` | POST | Sell now vs store recommendation |
| `/health` | GET | Health check |

---

## 🌍 Multilingual Support

- **English** (`en.json`) — Default
- **Hindi** (`hi.json`) — Devanagari script with Noto Sans Devanagari font
- **Telugu** (`te.json`) — Telugu script with Noto Sans Telugu font

Language preference is:
- Stored in `localStorage` before authentication
- Persisted to `users.language` column after login
- Loaded from database on every login

---

## 💳 Payment Flow

1. Buyer places order → Razorpay modal opens
2. Payment captured by Razorpay
3. Payment ID stored in orders table
4. Admin releases payment after delivery confirmation
5. Escrow logic placeholder (implement with Razorpay Route API)

---

## 📦 Production Checklist

- [ ] Set Supabase service role key server-side only
- [ ] Restrict CORS in `ml-service/main.py`
- [ ] Enable Supabase email verification
- [ ] Add rate limiting (Supabase Edge Functions or Upstash)
- [ ] Serve ML service over HTTPS (nginx + SSL)
- [ ] Use Razorpay production keys
- [ ] Replace mock Mandi API with real Agmarknet/APMC integration
- [ ] Configure proper storage bucket policies
- [ ] Set up Supabase scheduled functions for price data sync

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), TypeScript, TailwindCSS |
| State | React Query (@tanstack/react-query) |
| Auth | Supabase Auth |
| Database | Supabase PostgreSQL |
| Storage | Supabase Storage |
| Security | Row Level Security (RLS) |
| i18n | i18next + react-i18next |
| ML | Python FastAPI + NumPy + Scikit-learn |
| Charts | Recharts |
| Animations | Framer Motion |
| Payments | Razorpay |
| Weather | OpenWeatherMap API |
