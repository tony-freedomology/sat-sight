import { getSupabase } from './supabase';
import type {
  Profile,
  Account,
  Transaction,
  Budget,
  BudgetWithSpending,
  SpendingByCategory,
  TransactionCategory,
  PlaidItem,
} from '../types';

// ============ Profile Queries ============

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await getSupabase()
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) {
    console.error('Error fetching profile:', error);
    return null;
  }
  return data;
}

export async function updateProfile(
  userId: string,
  updates: Partial<Pick<Profile, 'display_name' | 'preferred_currency' | 'theme'>>
): Promise<Profile | null> {
  const { data, error } = await getSupabase()
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();

  if (error) {
    console.error('Error updating profile:', error);
    return null;
  }
  return data;
}

// ============ Account Queries ============

export async function getAccounts(userId: string): Promise<Account[]> {
  const { data, error } = await getSupabase()
    .from('accounts')
    .select('*')
    .eq('user_id', userId)
    .eq('is_hidden', false)
    .order('type', { ascending: true })
    .order('name', { ascending: true });

  if (error) {
    console.error('Error fetching accounts:', error);
    return [];
  }
  return data ?? [];
}

export async function getAccountById(accountId: string): Promise<Account | null> {
  const { data, error } = await getSupabase()
    .from('accounts')
    .select('*')
    .eq('id', accountId)
    .single();

  if (error) {
    console.error('Error fetching account:', error);
    return null;
  }
  return data;
}

export async function hideAccount(accountId: string): Promise<boolean> {
  const { error } = await getSupabase()
    .from('accounts')
    .update({ is_hidden: true })
    .eq('id', accountId);

  if (error) {
    console.error('Error hiding account:', error);
    return false;
  }
  return true;
}

// ============ Transaction Queries ============

export async function getTransactions(
  userId: string,
  options: {
    limit?: number;
    offset?: number;
    accountId?: string;
    category?: TransactionCategory;
    startDate?: string;
    endDate?: string;
  } = {}
): Promise<Transaction[]> {
  const { limit = 50, offset = 0, accountId, category, startDate, endDate } = options;

  let query = getSupabase()
    .from('transactions')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: false })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (accountId) {
    query = query.eq('account_id', accountId);
  }
  if (category) {
    query = query.eq('category', category);
  }
  if (startDate) {
    query = query.gte('date', startDate);
  }
  if (endDate) {
    query = query.lte('date', endDate);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching transactions:', error);
    return [];
  }
  return data ?? [];
}

export async function getRecentTransactions(
  userId: string,
  limit = 10
): Promise<Transaction[]> {
  return getTransactions(userId, { limit });
}

export async function updateTransactionCategory(
  transactionId: string,
  category: TransactionCategory
): Promise<boolean> {
  const { error } = await getSupabase()
    .from('transactions')
    .update({ category })
    .eq('id', transactionId);

  if (error) {
    console.error('Error updating transaction:', error);
    return false;
  }
  return true;
}

// ============ Budget Queries ============

export async function getBudgets(userId: string): Promise<Budget[]> {
  const { data, error } = await getSupabase()
    .from('budgets')
    .select('*')
    .eq('user_id', userId)
    .order('category', { ascending: true });

  if (error) {
    console.error('Error fetching budgets:', error);
    return [];
  }
  return data ?? [];
}

export async function getBudgetsWithSpending(
  userId: string,
  month: string // Format: 'YYYY-MM'
): Promise<BudgetWithSpending[]> {
  const budgets = await getBudgets(userId);
  
  // Get start and end of month
  const startDate = `${month}-01`;
  const endDate = new Date(parseInt(month.split('-')[0]), parseInt(month.split('-')[1]), 0)
    .toISOString()
    .split('T')[0];

  // Get spending per category for the month
  const transactions = await getTransactions(userId, { startDate, endDate, limit: 1000 });

  const spendingByCategory: Record<string, number> = {};
  transactions.forEach((t) => {
    if (t.amount_cents > 0) {
      // Only count expenses (positive = money out)
      spendingByCategory[t.category] = (spendingByCategory[t.category] || 0) + t.amount_cents;
    }
  });

  return budgets.map((budget) => {
    const spent_cents = spendingByCategory[budget.category] || 0;
    const remaining_cents = budget.amount_cents - spent_cents;
    const percentage_used = budget.amount_cents > 0 ? spent_cents / budget.amount_cents : 0;

    return {
      ...budget,
      spent_cents,
      remaining_cents,
      percentage_used,
    };
  });
}

export async function createBudget(
  userId: string,
  budget: Pick<Budget, 'category' | 'amount_cents' | 'period'>
): Promise<Budget | null> {
  const { data, error } = await getSupabase()
    .from('budgets')
    .insert({
      user_id: userId,
      ...budget,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating budget:', error);
    return null;
  }
  return data;
}

export async function updateBudget(
  budgetId: string,
  updates: Pick<Budget, 'amount_cents'>
): Promise<Budget | null> {
  const { data, error } = await getSupabase()
    .from('budgets')
    .update(updates)
    .eq('id', budgetId)
    .select()
    .single();

  if (error) {
    console.error('Error updating budget:', error);
    return null;
  }
  return data;
}

export async function deleteBudget(budgetId: string): Promise<boolean> {
  const { error } = await getSupabase()
    .from('budgets')
    .delete()
    .eq('id', budgetId);

  if (error) {
    console.error('Error deleting budget:', error);
    return false;
  }
  return true;
}

// ============ Analytics Queries ============

export async function getSpendingByCategory(
  userId: string,
  startDate: string,
  endDate: string
): Promise<SpendingByCategory[]> {
  const transactions = await getTransactions(userId, { startDate, endDate, limit: 1000 });

  const categoryTotals: Record<string, { amount: number; count: number }> = {};
  let totalSpending = 0;

  transactions.forEach((t) => {
    if (t.amount_cents > 0 && t.category !== 'income' && t.category !== 'transfer') {
      if (!categoryTotals[t.category]) {
        categoryTotals[t.category] = { amount: 0, count: 0 };
      }
      categoryTotals[t.category].amount += t.amount_cents;
      categoryTotals[t.category].count += 1;
      totalSpending += t.amount_cents;
    }
  });

  return Object.entries(categoryTotals)
    .map(([category, data]) => ({
      category: category as TransactionCategory,
      amount_cents: data.amount,
      percentage: totalSpending > 0 ? data.amount / totalSpending : 0,
      transaction_count: data.count,
    }))
    .sort((a, b) => b.amount_cents - a.amount_cents);
}

export async function getMonthlySpending(
  userId: string,
  months: number = 6
): Promise<{ month: string; spending_cents: number; income_cents: number }[]> {
  const results: { month: string; spending_cents: number; income_cents: number }[] = [];
  const now = new Date();

  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const startDate = date.toISOString().split('T')[0];
    const endDate = new Date(date.getFullYear(), date.getMonth() + 1, 0)
      .toISOString()
      .split('T')[0];
    const monthLabel = date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });

    const transactions = await getTransactions(userId, { startDate, endDate, limit: 1000 });

    let spending_cents = 0;
    let income_cents = 0;

    transactions.forEach((t) => {
      if (t.amount_cents > 0) {
        spending_cents += t.amount_cents;
      } else {
        income_cents += Math.abs(t.amount_cents);
      }
    });

    results.push({ month: monthLabel, spending_cents, income_cents });
  }

  return results;
}

// ============ Plaid Item Queries ============

export async function getPlaidItems(userId: string): Promise<PlaidItem[]> {
  const { data, error } = await getSupabase()
    .from('plaid_items')
    .select('*')
    .eq('user_id', userId);

  if (error) {
    console.error('Error fetching plaid items:', error);
    return [];
  }
  return data ?? [];
}

export async function deletePlaidItem(plaidItemId: string): Promise<boolean> {
  const { error } = await getSupabase()
    .from('plaid_items')
    .delete()
    .eq('id', plaidItemId);

  if (error) {
    console.error('Error deleting plaid item:', error);
    return false;
  }
  return true;
}


