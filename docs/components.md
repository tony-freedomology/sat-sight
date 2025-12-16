# Component Library

SatSight's UI components are designed with a Bitcoin-themed aesthetic, featuring the signature orange color and a modern, Robinhood-inspired minimalist design.

## Design Principles

1. **Minimalist** - Clean layouts with generous whitespace
2. **Bitcoin-First** - Orange accents, sats as primary currency
3. **Responsive** - Works on all screen sizes
4. **Accessible** - Proper ARIA labels, keyboard navigation
5. **Animated** - Subtle transitions for delight

## Web Components (`apps/web/src/components/`)

### UI Components

#### Button

A versatile button component with multiple variants.

```tsx
import { Button } from '@/components/ui/Button';

// Primary (default)
<Button>Sign In</Button>

// Secondary
<Button variant="secondary">Cancel</Button>

// Ghost
<Button variant="ghost">Learn More</Button>

// Danger
<Button variant="danger">Delete</Button>

// With loading state
<Button isLoading>Processing...</Button>

// With icons
<Button leftIcon={<Plus />}>Add Account</Button>

// Sizes
<Button size="sm">Small</Button>
<Button size="md">Medium</Button>
<Button size="lg">Large</Button>
```

**Props**:
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `variant` | `'primary' \| 'secondary' \| 'ghost' \| 'danger'` | `'primary'` | Visual style |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Button size |
| `isLoading` | `boolean` | `false` | Shows loading spinner |
| `leftIcon` | `ReactNode` | - | Icon before text |
| `rightIcon` | `ReactNode` | - | Icon after text |

#### Input

Text input with label and error states.

```tsx
import { Input } from '@/components/ui/Input';

<Input
  label="Email"
  type="email"
  placeholder="you@example.com"
  leftIcon={<Mail />}
  error="Invalid email address"
/>
```

**Props**:
| Prop | Type | Description |
|------|------|-------------|
| `label` | `string` | Label text above input |
| `error` | `string` | Error message below input |
| `leftIcon` | `ReactNode` | Icon inside input (left) |
| `rightIcon` | `ReactNode` | Icon inside input (right) |

#### Card

Container component with various styles.

```tsx
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';

<Card variant="glow">
  <CardHeader>
    <CardTitle>Net Worth</CardTitle>
    <CardDescription>Your total assets minus liabilities</CardDescription>
  </CardHeader>
  <p className="text-3xl font-bold">1,234,567 sats</p>
</Card>
```

**Props**:
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `variant` | `'default' \| 'glass' \| 'glow'` | `'default'` | Visual style |
| `hover` | `boolean` | `false` | Enable hover animation |
| `padding` | `'none' \| 'sm' \| 'md' \| 'lg'` | `'md'` | Internal padding |

#### CurrencyToggle

Toggle between Sats and USD display.

```tsx
import { CurrencyToggle } from '@/components/ui/CurrencyToggle';

<CurrencyToggle />
```

Automatically connects to the settings store.

### Chart Components

#### SpendingChart

Area chart showing spending over time.

```tsx
import { SpendingChart } from '@/components/charts/SpendingChart';

<div className="h-64">
  <SpendingChart />
</div>
```

#### CategoryDonut

Donut chart showing spending by category.

```tsx
import { CategoryDonut } from '@/components/charts/CategoryDonut';

<CategoryDonut data={spendingByCategory} />
```

**Props**:
| Prop | Type | Description |
|------|------|-------------|
| `data` | `SpendingByCategory[]` | Category spending data |

#### NetWorthChart

Line chart showing net worth trend.

```tsx
import { NetWorthChart } from '@/components/charts/NetWorthChart';

<div className="h-64">
  <NetWorthChart />
</div>
```

### Transaction Components

#### TransactionList

List of transactions with category icons.

```tsx
import { TransactionList } from '@/components/transactions/TransactionList';

<TransactionList transactions={transactions} />
```

**Props**:
| Prop | Type | Description |
|------|------|-------------|
| `transactions` | `Transaction[]` | Array of transactions |

### Account Components

#### AccountCard

Card displaying account info and balance.

```tsx
import { AccountCard } from '@/components/accounts/AccountCard';

<AccountCard account={account} />
```

**Props**:
| Prop | Type | Description |
|------|------|-------------|
| `account` | `Account` | Account data |

### Layout Components

#### AppLayout

Main application layout with sidebar and header.

```tsx
import { AppLayout } from '@/components/layout/AppLayout';

// Used as a route wrapper
<Route element={<AppLayout />}>
  <Route path="/" element={<Dashboard />} />
</Route>
```

#### AuthLayout

Authentication pages layout with branding.

```tsx
import { AuthLayout } from '@/components/layout/AuthLayout';

<Route element={<AuthLayout />}>
  <Route path="/login" element={<Login />} />
</Route>
```

#### Sidebar

Navigation sidebar with collapsible state.

#### Header

Top header with BTC price ticker and currency toggle.

---

## Mobile Components (`apps/mobile/src/`)

Mobile components use React Native's `StyleSheet` with a shared theme.

### Theme Usage

```tsx
import { useTheme } from '@/hooks/useTheme';
import { colors, spacing, borderRadius } from '@/constants/theme';

function MyComponent() {
  const { theme, isDark } = useTheme();
  
  return (
    <View style={{ backgroundColor: theme.background }}>
      <Text style={{ color: theme.text.primary }}>Hello</Text>
    </View>
  );
}
```

### Common Patterns

#### Cards

```tsx
<View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
  {/* Content */}
</View>

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    padding: spacing.md,
  },
});
```

#### Section Headers

```tsx
<View style={styles.sectionHeader}>
  <Text style={[styles.sectionTitle, { color: theme.text.primary }]}>
    Recent Transactions
  </Text>
  <TouchableOpacity>
    <Text style={styles.seeAll}>See all</Text>
  </TouchableOpacity>
</View>
```

---

## CSS Classes (Web)

TailwindCSS custom classes defined in `apps/web/src/index.css`:

| Class | Description |
|-------|-------------|
| `.glass-card` | Frosted glass effect card |
| `.gradient-text` | Bitcoin orange gradient text |
| `.bitcoin-glow` | Orange glow shadow effect |
| `.btn-primary` | Primary button styles |
| `.btn-secondary` | Secondary button styles |
| `.skeleton` | Loading skeleton animation |
| `.card` | Basic card container |

---

## Icons

### Web (Lucide React)

```tsx
import { Home, Wallet, PieChart } from 'lucide-react';

<Home className="w-5 h-5" />
```

### Mobile (Expo Vector Icons)

```tsx
import { Ionicons } from '@expo/vector-icons';

<Ionicons name="home" size={24} color={colors.bitcoin[500]} />
```

---

## Animation Guidelines

### Web (Framer Motion)

```tsx
import { motion } from 'framer-motion';

<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.3 }}
>
  Content
</motion.div>
```

### Mobile (Reanimated)

```tsx
import Animated, { FadeIn } from 'react-native-reanimated';

<Animated.View entering={FadeIn.duration(300)}>
  {/* Content */}
</Animated.View>
```


