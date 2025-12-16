# Architecture

This document describes the high-level architecture of SatSight.

## Overview

SatSight is a monorepo containing three main packages:

1. **Web App** (`apps/web`) - React SPA for desktop/tablet browsers
2. **Mobile App** (`apps/mobile`) - React Native app for iOS/Android
3. **Shared Package** (`packages/shared`) - Common code shared between platforms

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENTS                               │
├─────────────────────────┬───────────────────────────────────┤
│     React Web App       │      React Native Mobile App      │
│   (Vite + TailwindCSS)  │         (Expo Router)             │
└───────────┬─────────────┴───────────────┬───────────────────┘
            │                             │
            └──────────────┬──────────────┘
                           │
            ┌──────────────▼──────────────┐
            │      @satsight/shared       │
            │  Types, Utils, Stores, API  │
            └──────────────┬──────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                       SUPABASE                               │
├─────────────┬─────────────┬─────────────┬───────────────────┤
│    Auth     │  PostgreSQL │  Realtime   │  Edge Functions   │
└─────────────┴─────────────┴─────────────┴───────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                   EXTERNAL SERVICES                          │
├─────────────────┬─────────────────┬─────────────────────────┤
│      Plaid      │     Stripe      │       CoinGecko         │
│  (Bank Linking) │   (Payments)    │     (BTC Price)         │
└─────────────────┴─────────────────┴─────────────────────────┘
```

## Technology Stack

### Frontend

| Layer | Web | Mobile |
|-------|-----|--------|
| Framework | React 18 | React Native 0.73 |
| Build Tool | Vite 5 | Expo 50 |
| Routing | React Router 6 | Expo Router 3 |
| Styling | TailwindCSS 3 | StyleSheet + Theme |
| Charts | Recharts | Victory Native |
| Animations | Framer Motion | Reanimated 3 |
| Icons | Lucide React | Expo Vector Icons |

### State Management

| Purpose | Library |
|---------|---------|
| Global State | Zustand 4 |
| Server State | TanStack Query 5 |
| Form State | React Hook Form (planned) |

### Backend (Supabase)

| Service | Purpose |
|---------|---------|
| PostgreSQL | Primary database |
| Auth | User authentication (email, OAuth) |
| Realtime | Live subscriptions (future) |
| Edge Functions | Serverless API (Deno) |
| Storage | File uploads (future) |

## Data Flow

### Authentication Flow

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  User    │────▶│  Client  │────▶│ Supabase │────▶│ Database │
│  Input   │     │   App    │     │   Auth   │     │ profiles │
└──────────┘     └──────────┘     └──────────┘     └──────────┘
     │                │                │                │
     │  email/pass    │   signIn()     │   JWT token    │
     │───────────────▶│───────────────▶│───────────────▶│
     │                │                │                │
     │                │◀───────────────│◀───────────────│
     │                │   session      │   user data    │
```

### Transaction Sync Flow

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Plaid   │────▶│  Edge    │────▶│ Database │────▶│  Client  │
│ Webhook  │     │ Function │     │          │     │   App    │
└──────────┘     └──────────┘     └──────────┘     └──────────┘
     │                │                │                │
     │  SYNC_UPDATE   │ /transactions  │   INSERT       │
     │───────────────▶│   /sync        │   txns         │
     │                │───────────────▶│───────────────▶│
     │                │                │                │
     │                │                │   useQuery     │
     │                │                │◀───────────────│
```

### Sats Conversion Flow

```
┌──────────┐     ┌──────────┐     ┌──────────┐
│ Database │────▶│  Shared  │────▶│    UI    │
│  (cents) │     │  Utils   │     │  (sats)  │
└──────────┘     └──────────┘     └──────────┘
     │                │                │
     │  amount_cents  │  centsToSats() │  "125,000 sats"
     │   = 5000       │  + btcPrice    │
     │───────────────▶│───────────────▶│
```

## Key Design Decisions

### 1. Monorepo with pnpm Workspaces

**Why**: Code sharing between web and mobile, consistent tooling, atomic commits.

**Structure**:
- `apps/*` - Deployable applications
- `packages/*` - Shared libraries

### 2. Cents Storage, Sats Display

**Why**: 
- Plaid returns amounts in USD
- Cents avoid floating point issues
- Sats conversion is a display concern

**Implementation**:
- Database stores `amount_cents BIGINT`
- `centsToSats()` converts at render time
- BTC price cached in Zustand store

### 3. Supabase for Backend

**Why**:
- Integrated auth, database, and functions
- Row Level Security for data isolation
- Real-time subscriptions (future)
- Cost-effective for startups

### 4. Edge Functions for Sensitive Operations

**Why**:
- Plaid access tokens stay server-side
- Stripe webhook verification
- No exposed API keys

### 5. Zustand over Redux

**Why**:
- Simpler API, less boilerplate
- Built-in persistence
- Works well with React Query
- Small bundle size

## Security Considerations

### Row Level Security (RLS)

All tables have RLS policies ensuring users can only access their own data:

```sql
CREATE POLICY "Users can view own transactions"
ON transactions FOR SELECT
USING (auth.uid() = user_id);
```

### Sensitive Data

| Data | Storage | Access |
|------|---------|--------|
| Plaid Access Tokens | Encrypted in DB | Edge Functions only |
| User Passwords | Supabase Auth (hashed) | Never exposed |
| Stripe Keys | Environment variables | Server-side only |
| Session Tokens | HTTP-only cookies | Auto-managed |

### API Security

- All Supabase requests require valid JWT
- Edge Functions verify auth before processing
- CORS configured for production domains
- Rate limiting via Supabase


