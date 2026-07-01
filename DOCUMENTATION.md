# UKBIC Battery Simulation Platform — Documentation

## Table of Contents

1. [Overview](#overview)
2. [Getting Started](#getting-started)
3. [Authentication](#authentication)
4. [Subscription & Payments](#subscription--payments)
5. [Simulations](#simulations)
   - [De-Gas Model](#de-gas-model)
   - [Boiling Point Calculator](#boiling-point-calculator)
6. [Dashboard](#dashboard)
7. [Physics Reference](#physics-reference)
8. [API Routes](#api-routes)
9. [Database Schema](#database-schema)
10. [Deployment](#deployment)

---

## Overview

The UKBIC Battery Simulation Platform is a web-based SaaS application providing physics-based simulations for battery slurry manufacturing processes. It is built on Next.js 16 with a copper/white design theme matching UKBIC branding.

Access to simulations requires a **Premium subscription** (£4.99/month via Stripe). Free accounts can view the dashboard and platform overview.

---

## Getting Started

### System Requirements

| Requirement | Version |
|---|---|
| Node.js | 22+ (required — Prisma 7 / libsql breaks on Node 18) |
| npm | 10+ |
| Python | 3.10+ (only for reference validation script) |

### Installation

```bash
# 1. Clone and install
git clone <repo>
cd battery-app
npm install

# 2. Set up environment variables
cp .env.example .env.local
# Edit .env.local with your values

# 3. Initialise database
npx prisma migrate dev

# 4. Start development server
npm run dev
```

App available at `http://localhost:3000`.

### Node Version Management

```bash
nvm install 22
nvm use 22
node --version   # should print v22.x.x
```

---

## Authentication

Two sign-in methods are supported:

| Method | Setup |
|---|---|
| Email / Password | Works out of the box; passwords hashed with bcrypt |
| Google OAuth | Requires `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env.local` |

### Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com) → APIs & Services → Credentials
2. Create an OAuth 2.0 Client ID (Web application)
3. Add authorised redirect URI: `http://localhost:3000/api/auth/callback/google`
4. Copy Client ID and Secret into `.env.local`

---

## Subscription & Payments

Powered by **Stripe** in test mode.

### Test Card

```
Card number : 4242 4242 4242 4242
Expiry      : Any future date (e.g. 12/34)
CVC         : Any 3 digits
```

### Stripe Setup

1. Create a product and monthly price at [dashboard.stripe.com/test/products](https://dashboard.stripe.com/test/products)
2. Copy the `price_...` ID into `STRIPE_PRICE_ID`
3. For webhooks in local dev, install the Stripe CLI and run:

```bash
stripe listen --forward-to localhost:3000/api/subscription/webhook
```

Copy the `whsec_...` secret into `STRIPE_WEBHOOK_SECRET`.

### Payment Flow

1. User navigates to **Subscription** page or clicks a locked simulation
2. Clicks "Subscribe Now" → POST `/api/subscription/create-checkout`
3. Redirected to Stripe Checkout (hosted page)
4. On success, Stripe sends a `checkout.session.completed` webhook
5. Webhook handler at `/api/subscription/webhook` activates the subscription
6. User is redirected to `/simulations?activated=1`

---

## Simulations

All simulations require an active subscription. Non-subscribed users see a blurred lock overlay with an upgrade prompt.

---

### De-Gas Model

**Location:** `app/simulations/page.tsx` — `DegasPanel` component and `runPhysicsSimulation` function

Simulates the collapse and rise of a gas bubble in battery slurry under vacuum, using the Rayleigh-Plesset equation. Validated against the UKBIC De-Gas Time Calculator V4.0 (Python / scipy).

#### Inputs

| Parameter | Symbol | Unit | Default | Description |
|---|---|---|---|---|
| Slurry Density | ρ | kg/m³ | 1 800 | Density of the battery slurry |
| Initial Bubble Radius | R₀ | mm | 5 | Radius of bubble at start |
| Degas Pressure | P₂ | Pa | 3 000 | Applied vacuum pressure |
| Surface Tension | γ | N/m | 0.07 | Slurry surface tension |
| Dynamic Viscosity | μ | Pa·s | 1.0 | Slurry viscosity |
| Vessel Size | — | L | 100 | 50 L, 100 L, or 250 L vessel |
| Mix Volume | — | L | 60 | Volume of slurry in vessel |

#### Outputs

| Output | Description |
|---|---|
| Final Radius | Bubble radius at surface (µm) |
| Degas Time | Time for bubble to reach surface (min) |
| Calc Time | Browser computation time (s) |
| Radius vs Time chart | Bubble radius trajectory |
| Height in Slurry vs Time chart | Bubble depth trajectory |

#### Algorithm

1. **Setup:** Compute fill height from mix volume and vessel diameter. Calculate initial bubble volume, atmospheric + hydrostatic pressure, kinematic viscosity.
2. **Iterations 1–100 (dt = 0.0001 s):** Integrate Rayleigh-Plesset ODE using 4th-order Runge-Kutta (RK4). Reference state `P·V` updated each step.
3. **Iterations 101–50 000 (dt = 0.5 s):** Quasi-static equilibrium solver. Bubble radius converges to mechanical equilibrium at each step using 20-iteration fixed-point loop.
4. **Each iteration:** Compute new volume and pressure (isothermal gas law), bubble density (ideal gas), Stokes rise velocity, update depth. Break when bubble reaches surface (h ≤ 0).
5. **Time recording:** `i × dt` per iteration — matches UKBIC V4.0 Python convention.

---

### Boiling Point Calculator

**Location:** `app/simulations/page.tsx` — `BoilingPointPanel` component and `boilingPt` function

Calculates solvent boiling points at any vacuum pressure using the Clausius-Clapeyron equation. Results update instantly as the pressure input changes — no "Run" button needed.

#### Inputs

| Parameter | Unit | Description |
|---|---|---|
| Degas Pressure | Pa | Target vacuum pressure |

Quick-select presets: Atmospheric (101 325 Pa), 5 000, 3 000, 1 000, 500 Pa.

#### Outputs

For each solvent (Water, NMP):
- Boiling point in °C and K at the given pressure
- Reference table across 9 common vacuum pressures

#### Reference Data (from UKBIC Excel)

| Solvent | Ref. Temp T₁ | Ref. Pressure P₁ | ΔH vaporisation |
|---|---|---|---|
| Water (H₂O) | 100 °C | 101 325 Pa | 40 650 J/mol |
| NMP | 121.85 °C | 101 325 Pa | 49 500 J/mol |

---

## Dashboard

**Location:** `app/dashboard/page.tsx`

Displays a platform overview and live simulation statistics.

### Stats Cards

| Card | Source |
|---|---|
| De-Gas runs | `localStorage["ukbic_degas_runs"]` — incremented after each successful De-Gas run |
| Avg degas time | Placeholder |
| Boiling Pt calcs | Placeholder |
| Validated against | Fixed: V4.0 |

The run counter persists across page navigations and browser restarts via `localStorage`.

---

## API Routes

| Route | Method | Description |
|---|---|---|
| `/api/auth/[...nextauth]` | GET/POST | NextAuth session handlers |
| `/api/auth/register` | POST | Create new email/password account |
| `/api/subscription/status` | GET | Returns `{ active: boolean, status, currentPeriodEnd }` |
| `/api/subscription/create-checkout` | POST | Creates Stripe Checkout session, returns `{ url }` |
| `/api/subscription/webhook` | POST | Stripe webhook — activates subscription on payment |
| `/api/subscription/activate` | POST | Manual activation after Stripe redirect (fallback) |

---

## Database Schema

Managed by **Prisma 7** with SQLite (local) or libSQL/Turso (production).

| Model | Key Fields |
|---|---|
| `User` | id, name, email, password (hashed), createdAt |
| `Account` | OAuth provider accounts (Google) |
| `Session` | NextAuth sessions |
| `Subscription` | stripeCustomerId, stripeSubscriptionId, status, currentPeriodEnd |
| `Simulation` | userId, type, parameters (JSON string), results (JSON string), status |
| `Report` | userId, simulationId, title, content |

Run migrations:

```bash
npx prisma migrate dev --name <migration-name>
npx prisma studio          # GUI to inspect data
```

---

## Deployment

### Build

```bash
npm run build
npm start
```

### Production Environment Variables

Replace all `localhost` references and use production Stripe keys (`sk_live_...`, `pk_live_...`).

For the database, switch to a hosted libSQL provider (e.g. [Turso](https://turso.tech)):

```env
DATABASE_URL="libsql://your-db.turso.io?authToken=your-token"
```

Update `prisma/schema.prisma` datasource provider from `"sqlite"` to `"libsql"` and add the adapter config.

### Stripe Webhook (Production)

Register your production webhook URL at [dashboard.stripe.com/webhooks](https://dashboard.stripe.com/webhooks):

```
https://your-domain.com/api/subscription/webhook
```

Event to listen for: `checkout.session.completed`
