# Galaxy Boutique Manager 🌸

A production-quality boutique and tailoring management application built with **React Native (Expo)**, **Express.js**, and **MongoDB**. Designed specifically with an intuitive, large-touch-target interface for the boutique owner's mother to operate independently every day.

---

## 🎨 Design System

* **Brand Colors:**
  * Burgundy: `#702D43` (Primary buttons, headers, active navigation)
  * Champagne: `#D9BE91` (Accents, badges, dividers)
  * Ivory: `#FAF6EF` (Screen backgrounds)
  * Dark Text: `#30262A` (High contrast, easy-to-read typography)
  * Muted Text: `#796D70` (Secondary captions)
* **Touch Targets:** Minimum 52dp height on all buttons and inputs.
* **Terminology:** Conversational everyday phrasing (*"Money still to collect"* instead of *"Receivables"*, *"Ready for collection"* instead of *"Status: PENDING"*).

---

## 📱 Mobile App (React Native + Expo)

Compatible with **Expo Go** on Android smartphones.

### How to Run on Your Phone:
1. Ensure your computer and your Android phone are connected to the **same Wi-Fi network**.
2. Install the **Expo Go** app from the Google Play Store on your phone.
3. Start the mobile development server:
   ```bash
   npm run mobile:start
   ```
4. A QR code will appear in your terminal.
5. Open the **Expo Go** app on your phone and tap **"Scan QR code"**.

---

## 👗 Phase 3: Ready-Made Stock & Inventory Management

Full end-to-end stock and inventory tracking for ready-made clothes:
* **Garment Categories & Sequential SKUs:** Automatic category prefixes (`KRT-1001`, `SAR-1002`, `DRS-1003`, `NGT-1004`, `BTM-1005`, `DPT-1006`, `ACC-1007`, `ITM-1008`).
* **Pricing & Margin Computation:** Tracks wholesale cost price and retail selling price, calculating live profit per piece and margin percentage.
* **Stock Adjustments & Quick Sell:** 1-tap `-1 Sold` quick sales, restock increments, exact count audits, and low stock warning triggers.
* **Mobile Inventory Hub:** Search by name/SKU/fabric/color, category filter carousel, real-time valuation summary, and live sync with Home Screen.
* **Automated Unit Tests:** 9 test cases verifying schema parsing, pricing validation, prefix generation, and stock math.

---

## 💻 Backend (Express.js + TypeScript + MongoDB)

### Environment Configuration:
The backend configuration is located in `backend/.env`.
```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/galaxy_boutique
JWT_SECRET=super_secret_boutique_jwt_key_replace_in_production
JWT_EXPIRES_IN=7d
CORS_ORIGIN=*
```

### Commands:
```bash
# Run backend development server (with auto-reload):
npm run backend:dev

# Run security & authentication test suite:
npm run backend:test

# Build backend for production:
npm run backend:build
```

---

## 📂 Project Structure

```text
galaxy/
├── backend/                     # Node.js + Express + TypeScript + Mongoose API
│   ├── src/
│   │   ├── config/              # Zod env loader & Mongoose connection
│   │   ├── controllers/         # Auth & domain controllers
│   │   ├── middleware/          # JWT auth, error handler, Zod validator
│   │   ├── models/              # Mongoose models (User, Customer, Order, etc.)
│   │   ├── routes/              # Express route definitions
│   │   ├── schemas/             # Request payload Zod validation
│   │   ├── tests/               # Backend unit test suite
│   │   └── utils/               # JWT token utilities
│   └── package.json
│
├── mobile/                      # Expo React Native + TypeScript + Expo Router
│   ├── app/                     # File-based navigation
│   │   ├── (auth)/login.tsx     # Owner sign-in & registration
│   │   └── (tabs)/              # 5-tab bottom navigation
│   │       ├── index.tsx        # Home Screen (Daily business overview & 4 quick actions)
│   │       ├── stitching/       # Stitching orders & measurements
│   │       ├── stock/           # Ready-made inventory & variants
│   │       ├── customers/       # Unified customer profiles
│   │       └── money/           # Income, collections & expenses
│   ├── src/
│   │   ├── api/                 # Axios client, dynamic IP resolution, auth API
│   │   ├── components/          # Reusable 52dp buttons, inputs, cards, empty states
│   │   ├── constants/           # Colors, Typography, Spacing, Layout
│   │   ├── context/             # AuthContext (session state)
│   │   ├── providers/           # QueryProvider (TanStack Query)
│   │   └── utils/               # Hardware-backed SecureStore wrapper
│   └── package.json
│
├── .gitignore
├── package.json                 # Monorepo root workspace configuration
└── README.md
```
