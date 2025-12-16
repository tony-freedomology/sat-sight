# SatSight Documentation

Welcome to the SatSight documentation. This guide covers everything you need to know to develop, deploy, and maintain the SatSight personal finance application.

## Table of Contents

1. [Getting Started](./getting-started.md) - Installation and setup
2. [Architecture](./architecture.md) - System design and tech stack
3. [Database Schema](./database.md) - Supabase tables and relationships
4. [API Reference](./api-reference.md) - Backend endpoints and Edge Functions
5. [Components](./components.md) - UI component library
6. [State Management](./state-management.md) - Zustand stores and React Query
7. [Styling Guide](./styling.md) - Design system and theming
8. [Mobile Development](./mobile.md) - React Native / Expo specifics
9. [Integrations](./integrations.md) - Plaid, Stripe, and CoinGecko
10. [Deployment](./deployment.md) - Production deployment guide
11. [Contributing](./contributing.md) - How to contribute

## Quick Links

- **Web App**: `apps/web/` - React + Vite + TailwindCSS
- **Mobile App**: `apps/mobile/` - React Native + Expo
- **Shared Code**: `packages/shared/` - Types, utilities, stores
- **Backend**: `supabase/` - Migrations and Edge Functions

## Key Concepts

### Bitcoin Standard Philosophy

SatSight is designed for users who want to view their financial life through a Bitcoin lens. The core principle is that **Satoshis are the default unit of account**, with USD available as a secondary view.

### Sats Conversion

All monetary values are stored in **cents (USD)** in the database for accuracy and compatibility with Plaid. Conversion to Satoshis happens at display time using the current BTC/USD exchange rate from CoinGecko.

```
sats = (cents / 100) / btcPriceUsd * 100,000,000
```

### Real-Time Price Updates

Bitcoin price is fetched every 60 seconds and cached globally. This ensures consistent conversions across the app while minimizing API calls.


