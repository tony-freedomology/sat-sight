import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  useAuthStore,
  getAccounts,
  getTransactions,
  getBudgets,
  getBudgetsWithSpending,
  getSpendingByCategory,
  getMonthlySpending,
  getRecentTransactions,
  getPlaidItems,
  updateProfile,
  createBudget,
  updateBudget,
  deleteBudget,
  updateTransactionCategory,
  hideAccount,
  type Account,
  type Transaction,
  type Budget,
  type BudgetWithSpending,
  type SpendingByCategory,
  type TransactionCategory,
} from '@satsight/shared';

// Query keys
export const queryKeys = {
  accounts: (userId: string) => ['accounts', userId] as const,
  transactions: (userId: string, filters?: Record<string, unknown>) =>
    ['transactions', userId, filters] as const,
  recentTransactions: (userId: string) => ['recentTransactions', userId] as const,
  budgets: (userId: string) => ['budgets', userId] as const,
  budgetsWithSpending: (userId: string, month: string) =>
    ['budgetsWithSpending', userId, month] as const,
  spendingByCategory: (userId: string, startDate: string, endDate: string) =>
    ['spendingByCategory', userId, startDate, endDate] as const,
  monthlySpending: (userId: string, months: number) =>
    ['monthlySpending', userId, months] as const,
  plaidItems: (userId: string) => ['plaidItems', userId] as const,
  dashboard: (userId: string) => ['dashboard', userId] as const,
};

// ============ Account Hooks ============

export function useAccounts() {
  const { user } = useAuthStore();
  const userId = user?.id;

  return useQuery({
    queryKey: queryKeys.accounts(userId ?? ''),
    queryFn: () => getAccounts(userId!),
    enabled: !!userId,
  });
}

export function useHideAccount() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: (accountId: string) => hideAccount(accountId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts(user?.id ?? '') });
    },
  });
}

// ============ Transaction Hooks ============

export function useTransactions(options?: {
  limit?: number;
  offset?: number;
  accountId?: string;
  category?: TransactionCategory;
  startDate?: string;
  endDate?: string;
}) {
  const { user } = useAuthStore();
  const userId = user?.id;

  return useQuery({
    queryKey: queryKeys.transactions(userId ?? '', options),
    queryFn: () => getTransactions(userId!, options),
    enabled: !!userId,
  });
}

export function useRecentTransactions(limit = 10) {
  const { user } = useAuthStore();
  const userId = user?.id;

  return useQuery({
    queryKey: queryKeys.recentTransactions(userId ?? ''),
    queryFn: () => getRecentTransactions(userId!, limit),
    enabled: !!userId,
  });
}

export function useUpdateTransactionCategory() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: ({ transactionId, category }: { transactionId: string; category: TransactionCategory }) =>
      updateTransactionCategory(transactionId, category),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['recentTransactions'] });
    },
  });
}

// ============ Budget Hooks ============

export function useBudgets() {
  const { user } = useAuthStore();
  const userId = user?.id;

  return useQuery({
    queryKey: queryKeys.budgets(userId ?? ''),
    queryFn: () => getBudgets(userId!),
    enabled: !!userId,
  });
}

export function useBudgetsWithSpending(month?: string) {
  const { user } = useAuthStore();
  const userId = user?.id;
  const currentMonth = month || new Date().toISOString().slice(0, 7);

  return useQuery({
    queryKey: queryKeys.budgetsWithSpending(userId ?? '', currentMonth),
    queryFn: () => getBudgetsWithSpending(userId!, currentMonth),
    enabled: !!userId,
  });
}

export function useCreateBudget() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: (budget: Pick<Budget, 'category' | 'amount_cents' | 'period'>) =>
      createBudget(user!.id, budget),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      queryClient.invalidateQueries({ queryKey: ['budgetsWithSpending'] });
    },
  });
}

export function useUpdateBudget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ budgetId, amount_cents }: { budgetId: string; amount_cents: number }) =>
      updateBudget(budgetId, { amount_cents }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      queryClient.invalidateQueries({ queryKey: ['budgetsWithSpending'] });
    },
  });
}

export function useDeleteBudget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (budgetId: string) => deleteBudget(budgetId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      queryClient.invalidateQueries({ queryKey: ['budgetsWithSpending'] });
    },
  });
}

// ============ Analytics Hooks ============

export function useSpendingByCategory(startDate: string, endDate: string) {
  const { user } = useAuthStore();
  const userId = user?.id;

  return useQuery({
    queryKey: queryKeys.spendingByCategory(userId ?? '', startDate, endDate),
    queryFn: () => getSpendingByCategory(userId!, startDate, endDate),
    enabled: !!userId,
  });
}

export function useMonthlySpending(months = 6) {
  const { user } = useAuthStore();
  const userId = user?.id;

  return useQuery({
    queryKey: queryKeys.monthlySpending(userId ?? '', months),
    queryFn: () => getMonthlySpending(userId!, months),
    enabled: !!userId,
  });
}

// ============ Plaid Hooks ============

export function usePlaidItems() {
  const { user } = useAuthStore();
  const userId = user?.id;

  return useQuery({
    queryKey: queryKeys.plaidItems(userId ?? ''),
    queryFn: () => getPlaidItems(userId!),
    enabled: !!userId,
  });
}

// ============ Dashboard Hook (aggregated data) ============

export function useDashboard() {
  const { user } = useAuthStore();
  const userId = user?.id;

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];

  const accountsQuery = useAccounts();
  const recentTransactionsQuery = useRecentTransactions(5);
  const spendingQuery = useSpendingByCategory(startOfMonth, endOfMonth);
  const monthlySpendingQuery = useMonthlySpending(6);
  const transactionsThisMonthQuery = useTransactions({
    startDate: startOfMonth,
    endDate: endOfMonth,
    limit: 1000,
  });

  const accounts = accountsQuery.data ?? [];
  const recentTransactions = recentTransactionsQuery.data ?? [];
  const spendingByCategory = spendingQuery.data ?? [];
  const monthlySpending = monthlySpendingQuery.data ?? [];
  const transactionsThisMonth = transactionsThisMonthQuery.data ?? [];

  // Calculate totals
  const totalAssets = accounts
    .filter((a) => a.balance_cents > 0)
    .reduce((sum, a) => sum + a.balance_cents, 0);

  const totalLiabilities = accounts
    .filter((a) => a.balance_cents < 0)
    .reduce((sum, a) => sum + Math.abs(a.balance_cents), 0);

  const netWorth = totalAssets - totalLiabilities;

  // Calculate this month's spending and income
  let monthlySpendingTotal = 0;
  let monthlyIncomeTotal = 0;
  transactionsThisMonth.forEach((t) => {
    if (t.amount_cents > 0) {
      monthlySpendingTotal += t.amount_cents;
    } else {
      monthlyIncomeTotal += Math.abs(t.amount_cents);
    }
  });

  const isLoading =
    accountsQuery.isLoading ||
    recentTransactionsQuery.isLoading ||
    spendingQuery.isLoading ||
    transactionsThisMonthQuery.isLoading;

  const hasData = accounts.length > 0 || recentTransactions.length > 0;

  return {
    isLoading,
    hasData,
    netWorth,
    totalAssets,
    totalLiabilities,
    monthlySpending: monthlySpendingTotal,
    monthlyIncome: monthlyIncomeTotal,
    accounts,
    recentTransactions,
    spendingByCategory,
    monthlySpendingData: monthlySpending,
  };
}

// ============ Profile Hooks ============

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const { user, setProfile } = useAuthStore();

  return useMutation({
    mutationFn: (updates: Parameters<typeof updateProfile>[1]) =>
      updateProfile(user!.id, updates),
    onSuccess: (data) => {
      if (data) {
        setProfile(data);
      }
    },
  });
}
