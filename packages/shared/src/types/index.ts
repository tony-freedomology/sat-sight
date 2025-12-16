export interface Profile {
  id: string;
  display_name: string | null;
  preferred_currency: 'sats' | 'usd';
  theme: 'dark' | 'light' | 'system';
  created_at: string;
}

export interface PlaidItem {
  id: string;
  user_id: string;
  institution_name: string;
  last_synced_at: string | null;
}

export interface Account {
  id: string;
  user_id: string;
  plaid_item_id: string | null;
  plaid_account_id: string | null;
  name: string;
  official_name: string | null;
  type: AccountType;
  subtype: string | null;
  balance_cents: number;
  available_balance_cents: number | null;
  currency: string;
  mask: string | null;
  is_hidden: boolean;
  created_at: string;
  updated_at: string;
}

export type AccountType = 
  | 'checking' 
  | 'savings' 
  | 'credit' 
  | 'investment' 
  | 'loan' 
  | 'other';

export interface Transaction {
  id: string;
  user_id: string;
  account_id: string;
  plaid_transaction_id: string | null;
  amount_cents: number;
  merchant_name: string | null;
  name: string;
  category: TransactionCategory;
  subcategory: string | null;
  date: string;
  pending: boolean;
  logo_url: string | null;
  created_at: string;
}

export type TransactionCategory =
  | 'income'
  | 'transfer'
  | 'food_and_drink'
  | 'shopping'
  | 'transportation'
  | 'entertainment'
  | 'bills_and_utilities'
  | 'health'
  | 'travel'
  | 'education'
  | 'personal'
  | 'home'
  | 'other';

export interface Budget {
  id: string;
  user_id: string;
  category: TransactionCategory;
  amount_cents: number;
  period: 'weekly' | 'monthly' | 'yearly';
  created_at: string;
}

export interface BudgetWithSpending extends Budget {
  spent_cents: number;
  remaining_cents: number;
  percentage_used: number;
}

export interface NetWorthSnapshot {
  date: string;
  assets_cents: number;
  liabilities_cents: number;
  net_worth_cents: number;
}

export interface SpendingByCategory {
  category: TransactionCategory;
  amount_cents: number;
  percentage: number;
  transaction_count: number;
}

export interface BitcoinPrice {
  usd: number;
  usd_24h_change: number;
  last_updated: string;
}

export interface SubscriptionTier {
  id: string;
  name: 'free' | 'premium' | 'family';
  price_cents: number;
  features: string[];
}

export interface UserSubscription {
  id: string;
  user_id: string;
  tier: SubscriptionTier['name'];
  stripe_subscription_id: string | null;
  status: 'active' | 'canceled' | 'past_due' | 'trialing';
  current_period_end: string;
}

// API Response types
export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
}

// Dashboard summary
export interface DashboardSummary {
  net_worth_cents: number;
  total_assets_cents: number;
  total_liabilities_cents: number;
  net_worth_change_cents: number;
  net_worth_change_percentage: number;
  spending_this_month_cents: number;
  income_this_month_cents: number;
  accounts: Account[];
  recent_transactions: Transaction[];
  spending_by_category: SpendingByCategory[];
}


