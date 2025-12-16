# Integrations

SatSight integrates with three external services:
- **Plaid** - Bank account aggregation
- **Stripe** - Subscription billing
- **CoinGecko** - Bitcoin price data

---

## Plaid

Plaid enables users to securely connect their bank accounts, credit cards, and other financial institutions.

### Setup

1. **Create a Plaid Account**
   - Sign up at [dashboard.plaid.com](https://dashboard.plaid.com)
   - Get your `client_id` and `secret` keys

2. **Environment Variables**
   ```env
   # Supabase Edge Functions secrets
   PLAID_CLIENT_ID=your_client_id
   PLAID_SECRET=your_secret
   PLAID_ENV=sandbox  # or 'development' or 'production'
   ```

3. **Deploy Edge Functions**
   ```bash
   supabase functions deploy create-plaid-link-token
   supabase functions deploy exchange-plaid-token
   supabase functions deploy plaid-webhook
   ```

### How It Works

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Client  │────▶│  Edge    │────▶│  Plaid   │────▶│  Bank    │
│   App    │     │ Function │     │   API    │     │          │
└──────────┘     └──────────┘     └──────────┘     └──────────┘
     │                │                │                │
     │ 1. Request     │ 2. Create      │                │
     │   link token   │   link token   │                │
     │───────────────▶│───────────────▶│                │
     │                │◀───────────────│                │
     │◀───────────────│ link_token     │                │
     │                │                │                │
     │ 3. Open Plaid  │                │ 4. User logs   │
     │    Link UI     │                │    into bank   │
     │────────────────────────────────────────────────▶│
     │                │                │◀───────────────│
     │ 5. Receive     │                │                │
     │   public_token │                │                │
     │◀───────────────│                │                │
     │                │                │                │
     │ 6. Exchange    │ 7. Get access  │                │
     │   token        │   token        │                │
     │───────────────▶│───────────────▶│                │
     │                │◀───────────────│                │
     │ 8. Save item   │ access_token   │                │
     │   & accounts   │                │                │
```

### Client Integration

```typescript
// hooks/usePlaid.ts
import { usePlaidLink } from 'react-plaid-link';

export function usePlaid() {
  const [linkToken, setLinkToken] = useState<string | null>(null);
  
  // 1. Get link token from backend
  const createLinkToken = async () => {
    const response = await fetch('/functions/v1/create-plaid-link-token', {
      headers: { Authorization: `Bearer ${session.access_token}` },
    });
    const { link_token } = await response.json();
    setLinkToken(link_token);
  };
  
  // 2. Handle successful link
  const onSuccess = async (publicToken: string, metadata: any) => {
    await fetch('/functions/v1/exchange-plaid-token', {
      method: 'POST',
      body: JSON.stringify({ public_token: publicToken, ...metadata }),
    });
    // Refresh accounts
  };
  
  // 3. Plaid Link hook
  const { open, ready } = usePlaidLink({
    token: linkToken,
    onSuccess,
  });
  
  return { createLinkToken, open, ready };
}
```

### Webhooks

Configure webhook URL in Plaid Dashboard:
```
https://your-project.supabase.co/functions/v1/plaid-webhook
```

Handled events:
- `TRANSACTIONS.SYNC_UPDATES_AVAILABLE` - New transactions
- `ITEM.ERROR` - Item needs re-authentication

### Products Used

| Product | Purpose |
|---------|---------|
| `transactions` | Transaction history and updates |
| `auth` | Account and routing numbers (future) |
| `identity` | Account holder info (future) |

---

## Stripe

Stripe handles subscription billing for premium features.

### Setup

1. **Create a Stripe Account**
   - Sign up at [dashboard.stripe.com](https://dashboard.stripe.com)
   - Get your API keys

2. **Create Products and Prices**
   ```
   Products:
   - SatSight Premium ($9.99/month)
   - SatSight Family ($14.99/month)
   ```

3. **Environment Variables**
   ```env
   # Client
   VITE_STRIPE_PUBLISHABLE_KEY=pk_test_xxxxx
   
   # Edge Functions
   STRIPE_SECRET_KEY=sk_test_xxxxx
   STRIPE_WEBHOOK_SECRET=whsec_xxxxx
   ```

4. **Configure Webhooks**
   ```
   Endpoint: https://your-project.supabase.co/functions/v1/stripe-webhook
   Events:
   - customer.subscription.created
   - customer.subscription.updated
   - customer.subscription.deleted
   - invoice.payment_failed
   ```

### Subscription Tiers

| Tier | Price | Features |
|------|-------|----------|
| Free | $0 | 2 accounts, basic features |
| Premium | $9.99/mo | Unlimited accounts, advanced analytics |
| Family | $14.99/mo | Share with up to 5 members |

### Client Integration

```typescript
// Create checkout session
const response = await fetch('/functions/v1/create-checkout-session', {
  method: 'POST',
  body: JSON.stringify({ priceId: 'price_xxxxx' }),
});
const { url } = await response.json();
window.location.href = url; // Redirect to Stripe Checkout
```

### Customer Portal

Allow users to manage their subscription:

```typescript
const response = await fetch('/functions/v1/create-portal-session');
const { url } = await response.json();
window.location.href = url;
```

---

## CoinGecko

CoinGecko provides free Bitcoin price data.

### API Usage

```typescript
// packages/shared/src/api/bitcoin.ts
const COINGECKO_API = 'https://api.coingecko.com/api/v3';

export async function fetchBitcoinPrice(): Promise<BitcoinPrice> {
  const response = await fetch(
    `${COINGECKO_API}/simple/price?ids=bitcoin&vs_currencies=usd&include_24hr_change=true`
  );
  const data = await response.json();
  
  return {
    usd: data.bitcoin.usd,
    usd_24h_change: data.bitcoin.usd_24hr_change,
    last_updated: new Date().toISOString(),
  };
}
```

### Response Format

```json
{
  "bitcoin": {
    "usd": 100000,
    "usd_24hr_change": 2.5
  }
}
```

### Caching Strategy

- Cache duration: **60 seconds**
- Fallback: Use last known price if API fails
- Global store: `useSettingsStore` holds cached price

```typescript
// Price is fetched on app load and every 60 seconds
useEffect(() => {
  const updatePrice = async () => {
    const price = await fetchBitcoinPrice();
    setBtcPrice(price.usd, price.usd_24h_change);
  };
  
  updatePrice();
  const interval = setInterval(updatePrice, 60000);
  return () => clearInterval(interval);
}, []);
```

### Rate Limits

CoinGecko free tier:
- 10-30 calls/minute (varies)
- No API key required for basic endpoints

For production, consider:
- CoinGecko Pro for higher limits
- Alternative APIs (CoinMarketCap, Kraken)
- WebSocket feeds for real-time

---

## Environment Variables Summary

### Client (Web)

```env
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJxxx
VITE_PLAID_CLIENT_ID=xxx
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
```

### Supabase Edge Functions

```env
PLAID_CLIENT_ID=xxx
PLAID_SECRET=xxx
PLAID_ENV=sandbox
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
```

### Setting Secrets

```bash
# Set secrets for Edge Functions
supabase secrets set PLAID_CLIENT_ID=xxx
supabase secrets set PLAID_SECRET=xxx
supabase secrets set STRIPE_SECRET_KEY=xxx
```


