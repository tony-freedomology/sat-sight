# Database Schema

SatSight uses PostgreSQL via Supabase. This document describes all tables, relationships, and policies.

## Entity Relationship Diagram

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│   profiles  │       │ plaid_items │       │  accounts   │
├─────────────┤       ├─────────────┤       ├─────────────┤
│ id (PK)     │◀──┐   │ id (PK)     │◀──┐   │ id (PK)     │
│ display_name│   │   │ user_id(FK) │───┘   │ user_id(FK) │───┐
│ pref_curr   │   │   │ access_token│       │ plaid_item  │───┤
│ theme       │   │   │ institution │       │ name        │   │
│ created_at  │   │   │ last_synced │       │ type        │   │
└─────────────┘   │   └─────────────┘       │ balance     │   │
       ▲          │                         └─────────────┘   │
       │          │                                ▲          │
       │          │                                │          │
       │          │   ┌─────────────┐       ┌──────┴──────┐   │
       │          │   │   budgets   │       │transactions │   │
       │          │   ├─────────────┤       ├─────────────┤   │
       │          └───│ user_id(FK) │       │ user_id(FK) │───┘
       │              │ category    │       │ account_id  │
       │              │ amount_cents│       │ amount_cents│
       │              │ period      │       │ merchant    │
       │              └─────────────┘       │ category    │
       │                                    │ date        │
       │          ┌─────────────┐           └─────────────┘
       │          │subscriptions│
       │          ├─────────────┤
       └──────────│ user_id(FK) │
                  │ stripe_id   │
                  │ tier        │
                  │ status      │
                  └─────────────┘
```

## Tables

### profiles

Extends Supabase `auth.users` with application-specific data.

| Column | Type | Default | Description |
|--------|------|---------|-------------|
| `id` | UUID | - | Primary key, references `auth.users` |
| `display_name` | TEXT | NULL | User's display name |
| `preferred_currency` | TEXT | 'sats' | 'sats' or 'usd' |
| `theme` | TEXT | 'dark' | 'dark', 'light', or 'system' |
| `created_at` | TIMESTAMPTZ | NOW() | Account creation time |

```sql
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  display_name TEXT,
  preferred_currency TEXT DEFAULT 'sats' CHECK (preferred_currency IN ('sats', 'usd')),
  theme TEXT DEFAULT 'dark' CHECK (theme IN ('dark', 'light', 'system')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### plaid_items

Stores Plaid Item connections (one per linked institution).

| Column | Type | Default | Description |
|--------|------|---------|-------------|
| `id` | UUID | gen_random_uuid() | Primary key |
| `user_id` | UUID | - | References `profiles.id` |
| `access_token` | TEXT | - | Plaid access token (encrypted) |
| `item_id` | TEXT | - | Plaid's item identifier |
| `institution_id` | TEXT | NULL | Plaid institution ID |
| `institution_name` | TEXT | NULL | Human-readable bank name |
| `cursor` | TEXT | NULL | Transaction sync cursor |
| `last_synced_at` | TIMESTAMPTZ | NULL | Last successful sync |
| `created_at` | TIMESTAMPTZ | NOW() | When linked |

### accounts

Individual financial accounts (checking, savings, credit, etc.).

| Column | Type | Default | Description |
|--------|------|---------|-------------|
| `id` | UUID | gen_random_uuid() | Primary key |
| `user_id` | UUID | - | References `profiles.id` |
| `plaid_item_id` | UUID | NULL | References `plaid_items.id` |
| `plaid_account_id` | TEXT | NULL | Plaid's account identifier |
| `name` | TEXT | - | Account name |
| `official_name` | TEXT | NULL | Official account name from bank |
| `type` | TEXT | - | Account type (see enum) |
| `subtype` | TEXT | NULL | More specific type |
| `balance_cents` | BIGINT | 0 | Current balance in cents |
| `available_balance_cents` | BIGINT | NULL | Available balance |
| `currency` | TEXT | 'USD' | Currency code |
| `mask` | TEXT | NULL | Last 4 digits |
| `is_hidden` | BOOLEAN | FALSE | User hid this account |
| `created_at` | TIMESTAMPTZ | NOW() | When added |
| `updated_at` | TIMESTAMPTZ | NOW() | Last modified |

**Account Types**: `checking`, `savings`, `credit`, `investment`, `loan`, `other`

### transactions

Individual financial transactions.

| Column | Type | Default | Description |
|--------|------|---------|-------------|
| `id` | UUID | gen_random_uuid() | Primary key |
| `user_id` | UUID | - | References `profiles.id` |
| `account_id` | UUID | - | References `accounts.id` |
| `plaid_transaction_id` | TEXT | NULL | Plaid's transaction ID (unique) |
| `amount_cents` | BIGINT | - | Amount in cents (+ = expense, - = income) |
| `merchant_name` | TEXT | NULL | Clean merchant name |
| `name` | TEXT | - | Transaction description |
| `category` | TEXT | 'other' | Category (see enum) |
| `subcategory` | TEXT | NULL | More specific category |
| `date` | DATE | - | Transaction date |
| `pending` | BOOLEAN | FALSE | Is pending? |
| `logo_url` | TEXT | NULL | Merchant logo URL |
| `created_at` | TIMESTAMPTZ | NOW() | When imported |

**Categories**: `income`, `transfer`, `food_and_drink`, `shopping`, `transportation`, `entertainment`, `bills_and_utilities`, `health`, `travel`, `education`, `personal`, `home`, `other`

### budgets

User-defined spending budgets by category.

| Column | Type | Default | Description |
|--------|------|---------|-------------|
| `id` | UUID | gen_random_uuid() | Primary key |
| `user_id` | UUID | - | References `profiles.id` |
| `category` | TEXT | - | Budget category |
| `amount_cents` | BIGINT | - | Budget limit in cents |
| `period` | TEXT | 'monthly' | 'weekly', 'monthly', 'yearly' |
| `created_at` | TIMESTAMPTZ | NOW() | When created |

**Unique Constraint**: One budget per user per category per period.

### subscriptions

User subscription status for premium features.

| Column | Type | Default | Description |
|--------|------|---------|-------------|
| `id` | UUID | gen_random_uuid() | Primary key |
| `user_id` | UUID | - | References `profiles.id` (unique) |
| `stripe_customer_id` | TEXT | NULL | Stripe customer ID |
| `stripe_subscription_id` | TEXT | NULL | Stripe subscription ID |
| `tier` | TEXT | 'free' | 'free', 'premium', 'family' |
| `status` | TEXT | 'active' | 'active', 'canceled', 'past_due', 'trialing' |
| `current_period_start` | TIMESTAMPTZ | NULL | Billing period start |
| `current_period_end` | TIMESTAMPTZ | NULL | Billing period end |
| `created_at` | TIMESTAMPTZ | NOW() | When created |

## Indexes

```sql
CREATE INDEX idx_accounts_user_id ON accounts(user_id);
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_account_id ON transactions(account_id);
CREATE INDEX idx_transactions_date ON transactions(date DESC);
CREATE INDEX idx_transactions_category ON transactions(category);
CREATE INDEX idx_budgets_user_id ON budgets(user_id);
CREATE INDEX idx_plaid_items_user_id ON plaid_items(user_id);
```

## Row Level Security Policies

All tables have RLS enabled. Example policies:

```sql
-- Users can only view their own data
CREATE POLICY "Users can view own transactions"
ON transactions FOR SELECT
USING (auth.uid() = user_id);

-- Users can only update their own data
CREATE POLICY "Users can update own transactions"
ON transactions FOR UPDATE
USING (auth.uid() = user_id);
```

## Triggers

### Auto-create profile on signup

```sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.email));
  
  INSERT INTO public.subscriptions (user_id)
  VALUES (NEW.id);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

### Auto-update `updated_at`

```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_accounts_updated_at
  BEFORE UPDATE ON accounts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

## Migrations

Migrations are stored in `supabase/migrations/` and should be run in order:

1. `00001_initial_schema.sql` - Creates all tables, indexes, and policies

To apply migrations:

```bash
# Using Supabase CLI
supabase db push

# Or manually in Supabase SQL Editor
# Copy and paste the migration file contents
```


