# State Management

SatSight uses a combination of **Zustand** for global client state and **TanStack Query** for server state management.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        UI Components                         │
├─────────────────────────┬───────────────────────────────────┤
│     Zustand Stores      │        TanStack Query             │
│   (Client State)        │       (Server State)              │
├─────────────────────────┼───────────────────────────────────┤
│ • Auth state            │ • Accounts                        │
│ • User preferences      │ • Transactions                    │
│ • BTC price cache       │ • Budgets                         │
│ • UI state (sidebar)    │ • Profile data                    │
└─────────────────────────┴───────────────────────────────────┘
```

## Zustand Stores

Located in `packages/shared/src/stores/`.

### Auth Store

Manages authentication state and user session.

```typescript
import { useAuthStore } from '@satsight/shared';

// In a component
function Profile() {
  const { user, profile, isAuthenticated, isLoading } = useAuthStore();
  
  if (isLoading) return <Spinner />;
  if (!isAuthenticated) return <Redirect to="/login" />;
  
  return <div>Hello, {profile?.display_name}</div>;
}

// Actions
const { setSession, setProfile, logout } = useAuthStore();

// Set session after login
setSession(session);
setProfile(profile);

// Logout
logout();
```

**State**:
| Property | Type | Description |
|----------|------|-------------|
| `user` | `User \| null` | Supabase user object |
| `session` | `Session \| null` | Supabase session |
| `profile` | `Profile \| null` | User profile data |
| `isLoading` | `boolean` | Initial auth check in progress |
| `isAuthenticated` | `boolean` | Is user logged in |

**Actions**:
| Action | Description |
|--------|-------------|
| `setUser(user)` | Set user object |
| `setSession(session)` | Set session and user |
| `setProfile(profile)` | Set profile data |
| `setLoading(bool)` | Set loading state |
| `logout()` | Clear all auth state |

### Settings Store

Manages user preferences and cached data.

```typescript
import { useSettingsStore, useCurrency, useTheme, useBtcPrice } from '@satsight/shared';

// Full store access
const { theme, currency, btcPriceUsd, toggleCurrency } = useSettingsStore();

// Selector hooks (more efficient)
const currency = useCurrency(); // 'sats' | 'usd'
const theme = useTheme(); // 'dark' | 'light' | 'system'
const { price, change24h } = useBtcPrice();

// Toggle currency
const { toggleCurrency } = useSettingsStore();
toggleCurrency(); // Switches between 'sats' and 'usd'

// Set theme
const { setTheme } = useSettingsStore();
setTheme('dark');

// Update BTC price
const { setBtcPrice } = useSettingsStore();
setBtcPrice(100000, 2.5); // price, 24h change %
```

**State**:
| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `theme` | `'dark' \| 'light' \| 'system'` | `'dark'` | UI theme |
| `currency` | `'sats' \| 'usd'` | `'sats'` | Display currency |
| `btcPriceUsd` | `number` | `0` | Cached BTC price |
| `btcPrice24hChange` | `number` | `0` | 24h price change % |
| `btcPriceLastUpdated` | `string \| null` | `null` | Last update timestamp |
| `sidebarCollapsed` | `boolean` | `false` | Sidebar state (web) |

### Persistence

Both stores use Zustand's `persist` middleware:

```typescript
// Data is persisted to localStorage (web) or AsyncStorage (mobile)
{
  name: 'satsight-settings', // Key in storage
  storage: createJSONStorage(() => localStorage),
  partialize: (state) => ({
    // Only persist these fields
    theme: state.theme,
    currency: state.currency,
  }),
}
```

---

## TanStack Query (React Query)

Used for fetching and caching server data.

### Setup

```typescript
// apps/web/src/main.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60, // 1 minute
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
});

<QueryClientProvider client={queryClient}>
  <App />
</QueryClientProvider>
```

### Custom Hooks (Recommended Pattern)

Create custom hooks for data fetching:

```typescript
// hooks/useAccounts.ts
import { useQuery } from '@tanstack/react-query';
import { getAccounts, useAuthStore } from '@satsight/shared';

export function useAccounts() {
  const { user } = useAuthStore();
  
  return useQuery({
    queryKey: ['accounts', user?.id],
    queryFn: () => getAccounts(user!.id),
    enabled: !!user,
  });
}

// Usage in component
function AccountsList() {
  const { data: accounts, isLoading, error } = useAccounts();
  
  if (isLoading) return <Skeleton />;
  if (error) return <Error />;
  
  return accounts.map(acc => <AccountCard key={acc.id} account={acc} />);
}
```

### Query Keys

Use consistent query key patterns:

```typescript
// Single resource
['profile', userId]
['account', accountId]

// List with filters
['transactions', userId, { limit, offset, category }]
['budgets', userId, month]

// Aggregations
['spending-by-category', userId, startDate, endDate]
['monthly-spending', userId, months]
```

### Mutations

For creating/updating data:

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createBudget } from '@satsight/shared';

function CreateBudgetForm() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  
  const mutation = useMutation({
    mutationFn: (data) => createBudget(user!.id, data),
    onSuccess: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
    },
  });
  
  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      mutation.mutate({
        category: 'food_and_drink',
        amount_cents: 50000,
        period: 'monthly',
      });
    }}>
      {/* form fields */}
      <Button isLoading={mutation.isPending}>Create Budget</Button>
    </form>
  );
}
```

---

## Best Practices

### 1. Separate Client and Server State

- **Client state** (Zustand): UI preferences, auth, temporary state
- **Server state** (React Query): Data from Supabase

### 2. Use Selectors

Instead of subscribing to the entire store:

```typescript
// ❌ Bad - rerenders on any store change
const store = useSettingsStore();

// ✅ Good - only rerenders when currency changes
const currency = useSettingsStore((s) => s.currency);
```

### 3. Colocate State

Keep state as close to where it's used as possible. Not everything needs global state.

### 4. Optimistic Updates

For better UX, update the UI immediately:

```typescript
const mutation = useMutation({
  mutationFn: updateBudget,
  onMutate: async (newBudget) => {
    // Cancel outgoing refetches
    await queryClient.cancelQueries({ queryKey: ['budgets'] });
    
    // Snapshot previous value
    const previous = queryClient.getQueryData(['budgets']);
    
    // Optimistically update
    queryClient.setQueryData(['budgets'], (old) =>
      old.map(b => b.id === newBudget.id ? newBudget : b)
    );
    
    return { previous };
  },
  onError: (err, newBudget, context) => {
    // Rollback on error
    queryClient.setQueryData(['budgets'], context.previous);
  },
});
```


