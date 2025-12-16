# Deployment Guide

This guide covers deploying SatSight to production.

## Overview

| Component | Platform | URL |
|-----------|----------|-----|
| Web App | Vercel / Netlify | satsight.app |
| Backend | Supabase Cloud | *.supabase.co |
| Mobile (iOS) | App Store | - |
| Mobile (Android) | Play Store | - |

---

## Web App Deployment

### Vercel (Recommended)

1. **Connect Repository**
   ```bash
   # Install Vercel CLI
   npm i -g vercel
   
   # Login and link
   vercel login
   vercel link
   ```

2. **Configure Project**
   
   Create `vercel.json` in project root:
   ```json
   {
     "buildCommand": "pnpm build:web",
     "outputDirectory": "apps/web/dist",
     "installCommand": "pnpm install",
     "framework": "vite"
   }
   ```

3. **Set Environment Variables**
   
   In Vercel Dashboard → Settings → Environment Variables:
   ```
   VITE_SUPABASE_URL=https://xxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJxxx
   VITE_PLAID_CLIENT_ID=xxx
   VITE_STRIPE_PUBLISHABLE_KEY=pk_live_xxx
   ```

4. **Deploy**
   ```bash
   vercel --prod
   ```

### Netlify

1. **Build Settings**
   ```
   Build command: pnpm build:web
   Publish directory: apps/web/dist
   ```

2. **Environment Variables**
   
   Same as Vercel, set in Netlify Dashboard.

3. **Deploy**
   ```bash
   netlify deploy --prod
   ```

---

## Supabase Production

### Create Production Project

1. Go to [supabase.com](https://supabase.com)
2. Create a new project (choose region closest to users)
3. Wait for project to initialize

### Apply Migrations

```bash
# Link to production project
supabase link --project-ref your-project-ref

# Push migrations
supabase db push
```

### Deploy Edge Functions

```bash
# Deploy all functions
supabase functions deploy

# Or deploy individually
supabase functions deploy create-plaid-link-token
supabase functions deploy exchange-plaid-token
supabase functions deploy plaid-webhook
supabase functions deploy stripe-webhook
```

### Set Secrets

```bash
supabase secrets set PLAID_CLIENT_ID=xxx
supabase secrets set PLAID_SECRET=xxx  # Production secret
supabase secrets set PLAID_ENV=production
supabase secrets set STRIPE_SECRET_KEY=sk_live_xxx
supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_xxx
```

### Configure Auth

1. **Allowed Redirect URLs**
   ```
   https://satsight.app
   https://satsight.app/**
   satsight://  (for mobile)
   ```

2. **Email Templates**
   
   Customize in Authentication → Email Templates

3. **OAuth Providers**
   
   Configure Google OAuth with production credentials

---

## Mobile Deployment

### Prerequisites

1. **Apple Developer Account** ($99/year)
2. **Google Play Developer Account** ($25 one-time)
3. **EAS CLI**: `npm install -g eas-cli`

### Configure EAS

```bash
# Login
eas login

# Configure
eas build:configure
```

### EAS Build Configuration

Create `eas.json`:
```json
{
  "cli": {
    "version": ">= 5.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal"
    },
    "production": {
      "ios": {
        "resourceClass": "m1-medium"
      }
    }
  },
  "submit": {
    "production": {
      "ios": {
        "appleId": "your@email.com",
        "ascAppId": "1234567890",
        "appleTeamId": "XXXXXXXXXX"
      },
      "android": {
        "serviceAccountKeyPath": "./google-services.json",
        "track": "production"
      }
    }
  }
}
```

### iOS Deployment

1. **Build**
   ```bash
   eas build --platform ios --profile production
   ```

2. **Submit to App Store**
   ```bash
   eas submit --platform ios
   ```

3. **App Store Connect**
   - Complete app metadata
   - Add screenshots
   - Submit for review

### Android Deployment

1. **Build**
   ```bash
   eas build --platform android --profile production
   ```

2. **Submit to Play Store**
   ```bash
   eas submit --platform android
   ```

3. **Google Play Console**
   - Complete store listing
   - Add screenshots
   - Submit for review

---

## Production Checklist

### Security

- [ ] Remove all test/sandbox API keys
- [ ] Enable Row Level Security on all tables
- [ ] Configure CORS for production domain only
- [ ] Set up rate limiting
- [ ] Enable Supabase Auth security features

### Plaid

- [ ] Apply for production access (if not already approved)
- [ ] Use production `client_id` and `secret`
- [ ] Set `PLAID_ENV=production`
- [ ] Configure production webhook URL

### Stripe

- [ ] Switch to live API keys
- [ ] Configure production webhook endpoint
- [ ] Set up fraud prevention rules
- [ ] Test subscription flows in live mode

### Monitoring

- [ ] Set up error tracking (Sentry)
- [ ] Configure analytics (Mixpanel, Amplitude)
- [ ] Enable Supabase logging
- [ ] Set up uptime monitoring

### Performance

- [ ] Enable Supabase connection pooling
- [ ] Configure CDN for static assets
- [ ] Optimize images
- [ ] Enable gzip compression

---

## Environment Variables Reference

### Web (Production)

```env
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJxxx
VITE_PLAID_CLIENT_ID=xxx
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_xxx
```

### Supabase Edge Functions (Production)

```env
PLAID_CLIENT_ID=xxx
PLAID_SECRET=xxx_production_secret
PLAID_ENV=production
STRIPE_SECRET_KEY=sk_live_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
```

### Mobile (Production)

Set in `eas.json` or EAS Secrets:
```bash
eas secret:create --name SUPABASE_URL --value https://xxx.supabase.co
eas secret:create --name SUPABASE_ANON_KEY --value eyJxxx
```

---

## Rollback Procedures

### Web App

```bash
# Vercel
vercel rollback

# Or redeploy previous commit
git checkout <previous-commit>
vercel --prod
```

### Database

```bash
# Create backup before changes
supabase db dump -f backup.sql

# Restore if needed
psql $DATABASE_URL < backup.sql
```

### Edge Functions

```bash
# Redeploy previous version
git checkout <previous-commit> -- supabase/functions/
supabase functions deploy
```


