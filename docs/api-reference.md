# API Reference

SatSight uses Supabase for its backend, providing:
- Direct database access via the Supabase client
- Edge Functions for sensitive operations

## Supabase Client

### Initialization

```typescript
import { initSupabase, getSupabase } from '@satsight/shared';

// Initialize once at app startup
initSupabase(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

// Get the client anywhere
const supabase = getSupabase();
```

### Authentication

#### Sign Up

```typescript
const { data, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'securepassword',
  options: {
    data: {
      display_name: 'John Doe',
    },
  },
});
```

#### Sign In

```typescript
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'securepassword',
});
```

#### Sign Out

```typescript
const { error } = await supabase.auth.signOut();
```

#### Get Session

```typescript
const { data: { session } } = await supabase.auth.getSession();
```

#### OAuth (Google)

```typescript
const { data, error } = await supabase.auth.signInWithOAuth({
  provider: 'google',
  options: {
    redirectTo: window.location.origin,
  },
});
```

### Database Queries

All queries are type-safe via the shared package.

#### Get Profile

```typescript
import { getProfile } from '@satsight/shared';

const profile = await getProfile(userId);
// Returns: Profile | null
```

#### Get Accounts

```typescript
import { getAccounts } from '@satsight/shared';

const accounts = await getAccounts(userId);
// Returns: Account[]
```

#### Get Transactions

```typescript
import { getTransactions } from '@satsight/shared';

const transactions = await getTransactions(userId, {
  limit: 50,
  offset: 0,
  accountId: 'optional-account-id',
  category: 'food_and_drink',
  startDate: '2024-01-01',
  endDate: '2024-12-31',
});
// Returns: Transaction[]
```

#### Get Budgets with Spending

```typescript
import { getBudgetsWithSpending } from '@satsight/shared';

const budgets = await getBudgetsWithSpending(userId, '2024-12');
// Returns: BudgetWithSpending[]
// Includes: spent_cents, remaining_cents, percentage_used
```

#### Create Budget

```typescript
import { createBudget } from '@satsight/shared';

const budget = await createBudget(userId, {
  category: 'food_and_drink',
  amount_cents: 50000, // $500
  period: 'monthly',
});
```

#### Update Transaction Category

```typescript
import { updateTransactionCategory } from '@satsight/shared';

await updateTransactionCategory(transactionId, 'entertainment');
```

---

## Edge Functions

Edge Functions handle sensitive operations that require server-side secrets.

### Create Plaid Link Token

Creates a Plaid Link token for initiating the bank linking flow.

**Endpoint**: `POST /functions/v1/create-plaid-link-token`

**Headers**:
```
Authorization: Bearer <supabase_access_token>
Content-Type: application/json
```

**Response**:
```json
{
  "link_token": "link-sandbox-xxxxxxxx"
}
```

**Usage**:
```typescript
const response = await fetch(
  `${SUPABASE_URL}/functions/v1/create-plaid-link-token`,
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`,
    },
  }
);
const { link_token } = await response.json();
```

### Exchange Plaid Token

Exchanges a Plaid public token for an access token and stores it.

**Endpoint**: `POST /functions/v1/exchange-plaid-token`

**Headers**:
```
Authorization: Bearer <supabase_access_token>
Content-Type: application/json
```

**Body**:
```json
{
  "public_token": "public-sandbox-xxxxxxxx",
  "institution": {
    "institution_id": "ins_123",
    "name": "Chase"
  },
  "accounts": [...]
}
```

**Response**:
```json
{
  "success": true,
  "item_id": "uuid",
  "accounts": [...]
}
```

### Plaid Webhook

Receives webhooks from Plaid for transaction updates.

**Endpoint**: `POST /functions/v1/plaid-webhook`

**Plaid Webhook Types Handled**:
- `TRANSACTIONS.SYNC_UPDATES_AVAILABLE` - New transactions to sync
- `ITEM.ERROR` - Item needs re-authentication

### Stripe Webhook

Receives webhooks from Stripe for subscription events.

**Endpoint**: `POST /functions/v1/stripe-webhook`

**Headers**:
```
Stripe-Signature: <webhook_signature>
```

**Events Handled**:
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.payment_failed`

---

## Bitcoin Price API

Uses CoinGecko's free API for BTC/USD prices.

### Fetch Price

```typescript
import { fetchBitcoinPrice } from '@satsight/shared';

const price = await fetchBitcoinPrice();
// Returns: {
//   usd: 100000,
//   usd_24h_change: 2.5,
//   last_updated: "2024-12-16T..."
// }
```

**Caching**: Results are cached for 60 seconds to minimize API calls.

### Force Refresh

```typescript
import { refreshBitcoinPrice } from '@satsight/shared';

const price = await refreshBitcoinPrice();
```

---

## Error Handling

All API functions return `null` on error and log to console:

```typescript
const profile = await getProfile(userId);
if (!profile) {
  // Handle error - check console for details
}
```

For Edge Functions, check the response status:

```typescript
const response = await fetch(url, options);
if (!response.ok) {
  const { error } = await response.json();
  throw new Error(error);
}
```


