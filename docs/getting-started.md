# Getting Started

This guide will help you set up SatSight for local development.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18.x or later
- **pnpm** 8.x or later (`npm install -g pnpm`)
- **Git**
- **Expo CLI** (for mobile development): `npm install -g expo-cli`
- **Supabase CLI** (optional): `npm install -g supabase`

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/your-org/satsight.git
cd satsight
```

### 2. Install Dependencies

```bash
pnpm install
```

This installs dependencies for all workspaces (web, mobile, shared).

### 3. Set Up Environment Variables

#### Web App (`apps/web/.env`)

Create a `.env` file in `apps/web/`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_PLAID_CLIENT_ID=your-plaid-client-id
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_xxxxx
```

#### Mobile App (`apps/mobile/app.config.js`)

For Expo, you can use environment variables via `expo-constants`. Create an `app.config.js`:

```javascript
export default {
  expo: {
    // ... existing config
    extra: {
      supabaseUrl: process.env.SUPABASE_URL,
      supabaseAnonKey: process.env.SUPABASE_ANON_KEY,
    },
  },
};
```

### 4. Set Up Supabase

#### Option A: Use Supabase Cloud (Recommended)

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor**
3. Run the migration from `supabase/migrations/00001_initial_schema.sql`
4. Copy your project URL and anon key to your `.env` file

#### Option B: Local Development with Supabase CLI

```bash
# Start local Supabase
supabase start

# Apply migrations
supabase db push
```

### 5. Run the Development Servers

#### Web App

```bash
pnpm dev:web
```

Opens at [http://localhost:3000](http://localhost:3000)

#### Mobile App

```bash
pnpm dev:mobile
```

Scan the QR code with Expo Go (iOS/Android)

## Project Structure

```
satsight/
├── apps/
│   ├── mobile/              # React Native (Expo) app
│   │   ├── app/             # Expo Router pages
│   │   ├── src/             # Components, hooks, constants
│   │   └── assets/          # Images, fonts
│   └── web/                 # React + Vite web app
│       ├── src/
│       │   ├── components/  # UI components
│       │   ├── pages/       # Route pages
│       │   ├── hooks/       # Custom hooks
│       │   └── index.css    # Global styles
│       └── public/          # Static assets
├── packages/
│   └── shared/              # Shared code
│       ├── src/
│       │   ├── api/         # Supabase client, queries
│       │   ├── stores/      # Zustand stores
│       │   ├── types/       # TypeScript types
│       │   └── utils/       # Helpers (sats conversion, etc.)
│       └── package.json
├── supabase/
│   ├── migrations/          # Database migrations
│   └── functions/           # Edge Functions
├── docs/                    # Documentation
├── package.json             # Root package.json
└── pnpm-workspace.yaml      # Workspace configuration
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev:web` | Start web development server |
| `pnpm dev:mobile` | Start Expo development server |
| `pnpm build:web` | Build web app for production |
| `pnpm lint` | Run ESLint across all packages |
| `pnpm typecheck` | Run TypeScript type checking |
| `pnpm clean` | Remove build artifacts |

## Next Steps

- Read the [Architecture Guide](./architecture.md) to understand the system design
- Set up [Plaid Integration](./integrations.md#plaid) for bank account linking
- Configure [Stripe](./integrations.md#stripe) for subscription billing
- Review the [Component Library](./components.md)


