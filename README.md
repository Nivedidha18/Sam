# UKBIC Battery Simulation Platform

A web-based battery simulation SaaS built for the **UK Battery Industrialisation Centre (UKBIC)**. Provides physics-based simulations for battery slurry manufacturing processes, with a subscription-gated access model.

## Workflow

```mermaid
flowchart TD
    A([User visits app]) --> B{Has account?}

    B -- No --> C[Register with email/password]
    C --> D[Verify email]
    D --> E[Login]

    B -- Yes --> F{Auth method}
    F -- Credentials --> E
    F -- Google OAuth --> G[NextAuth Google flow]
    G --> H

    E --> H[Dashboard]

    H --> I{Subscription active?}

    I -- No --> J[Subscription page]
    J --> K[Stripe Checkout]
    K --> L[Payment processed]
    L --> M[Stripe webhook → activate]
    M --> N[Subscription active]
    N --> O

    I -- Yes --> O[Simulations page]

    O --> P{Choose simulation}

    P --> Q[De-Gas Model]
    Q --> Q1["Input: density, bubble radius,\npressure, viscosity, vessel size"]
    Q1 --> Q2[Rayleigh-Plesset RK4 solver]
    Q2 --> Q3["Output: degas time, final radius,\nbubble trajectory chart"]

    P --> R[Boiling Point Calculator]
    R --> R1["Input: solvent, vacuum pressure"]
    R1 --> R2[Clausius-Clapeyron equation]
    R2 --> R3["Output: boiling point °C/K,\nreference pressure table"]

    H --> S[Settings / Account]
    H --> T[Reports]

    subgraph Admin
        U[Admin dashboard]
        U --> V[User management]
        U --> W[Usage stats & reports]
    end
```

## Simulations

### De-Gas Model
Rayleigh-Plesset bubble dynamics solver validated against the UKBIC De-Gas Time Calculator V4.0 (Python / scipy).

**Inputs:** Slurry density, initial bubble radius, degas pressure, surface tension, dynamic viscosity, vessel size, mix volume  
**Outputs:** Final bubble radius (µm), degas time (min), height-in-slurry trajectory, radius vs time chart

### Boiling Point Calculator
Clausius-Clapeyron equation for solvent boiling points at any vacuum pressure. Reference data from *Boiling point calculator for degassing.xlsx*.

**Solvents:** Water (ΔH = 40 650 J/mol, T₁ = 100 °C), NMP (ΔH = 49 500 J/mol, T₁ = 121.85 °C)  
**Output:** Boiling point in °C and K, reference table across common vacuum pressures

## Other Features

- **Dashboard** — live De-Gas run counter (persisted via localStorage), platform overview
- **Subscription** — Stripe-powered monthly access (£4.99/mo). Test card: `4242 4242 4242 4242`
- **Auth** — Email/password + Google OAuth via NextAuth

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript |
| Styling | Tailwind CSS + CSS custom properties |
| Animation | Framer Motion |
| Auth | NextAuth v5 (Credentials + Google) |
| Database | Prisma 7 + libSQL (Turso) |
| Payments | Stripe (subscriptions + webhooks) |
| Runtime | Node 22 required (Prisma 7 / libsql breaks on Node 18) |

## Getting Started

**Prerequisites:** Node 22+ (`nvm use 22`), `.env.local` populated (see below)

```bash
npm install
npx prisma migrate dev
npm run dev
```

App runs at `http://localhost:3000`.

## Environment Variables

```env
DATABASE_URL=
NEXTAUTH_SECRET=
NEXTAUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
STRIPE_SECRET_KEY=
STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_ID=
```

## Physics Reference

### Rayleigh-Plesset (De-Gas)

$$\ddot{R} = -\frac{1}{R^2}\left[1.5\,R\dot{R}^2 + 4\nu\dot{R} + \frac{2\gamma}{\rho} + \frac{P_\infty R - P_{\rm ref} V_{\rm ref} \big/ \tfrac{4}{3}\pi R^2}{\rho}\right]$$

- Iterations 1–100: RK4, dt = 0.0001 s
- Iterations 101+: quasi-static equilibrium, dt = 0.5 s (max 50 000 steps)
- Bubble rise via Stokes' law; terminates when bubble reaches slurry surface
- Time recording matches UKBIC V4.0 convention (`i × dt`); validated to within 0.5 s

### Clausius-Clapeyron (Boiling Point)

$$\frac{1}{T_2} = \frac{1}{T_1} + \frac{R_{\rm gas}}{\Delta H}\ln\!\left(\frac{P_2}{P_1}\right)$$

R_gas = 8.314 J/(K·mol), P₁ = 101 325 Pa (atmospheric reference)

## Project Structure

```
app/
  page.tsx          # Landing page (UKBIC branding, copper theme)
  login/            # Email + Google auth
  dashboard/        # Overview, live De-Gas run counter
  simulations/      # De-Gas Model + Boiling Point Calculator
  subscription/     # Stripe checkout & plan management
  api/              # Auth, subscription, webhook API routes
components/
  Sidebar.tsx       # Navigation sidebar
  DashboardShell.tsx
prisma/
  schema.prisma     # User + Subscription models
```
