import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, Plus, Wallet, Link2 } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useDisplayAmount } from '../hooks/useBtcPrice';
import { useDashboard } from '../hooks/useData';
import { SpendingChart } from '../components/charts/SpendingChart';
import { CategoryDonut } from '../components/charts/CategoryDonut';
import { NetWorthChart } from '../components/charts/NetWorthChart';
import { TransactionList } from '../components/transactions/TransactionList';
import { AccountCard } from '../components/accounts/AccountCard';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16"
    >
      <div className="w-20 h-20 rounded-full bg-bitcoin-500/10 flex items-center justify-center mb-6">
        <Wallet className="w-10 h-10 text-bitcoin-500" />
      </div>
      <h2 className="text-2xl font-bold text-white mb-2">Welcome to SatSight</h2>
      <p className="text-dark-400 text-center max-w-md mb-8">
        Connect your first bank account to start tracking your finances through the Bitcoin lens.
        See your net worth in sats and take control of your financial future.
      </p>
      <div className="flex gap-4">
        <Button leftIcon={<Link2 className="w-4 h-4" />}>
          Link Bank Account
        </Button>
        <Link to="/accounts">
          <Button variant="secondary">
            View Accounts
          </Button>
        </Link>
      </div>
    </motion.div>
  );
}

function LoadingState() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <div className="h-4 bg-dark-800 rounded w-24 mb-3" />
            <div className="h-8 bg-dark-800 rounded w-32" />
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 animate-pulse">
          <div className="h-64 bg-dark-800 rounded" />
        </Card>
        <Card className="animate-pulse">
          <div className="h-64 bg-dark-800 rounded" />
        </Card>
      </div>
    </div>
  );
}

export function Dashboard() {
  const { formatAmount } = useDisplayAmount();
  const {
    isLoading,
    hasData,
    netWorth,
    monthlySpending,
    monthlyIncome,
    accounts,
    recentTransactions,
    spendingByCategory,
  } = useDashboard();

  if (isLoading) {
    return <LoadingState />;
  }

  if (!hasData) {
    return <EmptyState />;
  }

  // Calculate change percentage (would need historical data for real calculation)
  const netWorthChange = monthlyIncome > 0 ? ((monthlyIncome - monthlySpending) / monthlyIncome) * 100 : 0;
  const isPositiveChange = netWorthChange >= 0;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Top stats row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Net Worth Card */}
        <motion.div variants={itemVariants}>
          <Card variant="glow" className="relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-bitcoin-500/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
            <p className="text-sm text-dark-400 font-medium">Net Worth</p>
            <p className="text-3xl font-bold text-white mt-1">
              {formatAmount(netWorth)}
            </p>
            {monthlyIncome > 0 && (
              <div className={`flex items-center gap-1 mt-2 ${isPositiveChange ? 'text-green-500' : 'text-red-500'}`}>
                {isPositiveChange ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                <span className="text-sm font-medium">
                  {isPositiveChange ? '+' : ''}{netWorthChange.toFixed(1)}% savings rate
                </span>
              </div>
            )}
          </Card>
        </motion.div>

        {/* Monthly Spending */}
        <motion.div variants={itemVariants}>
          <Card>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-dark-400 font-medium">Monthly Spending</p>
                <p className="text-2xl font-bold text-white mt-1">
                  {formatAmount(monthlySpending)}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                <ArrowUpRight className="w-5 h-5 text-red-500" />
              </div>
            </div>
            {monthlyIncome > 0 && (
              <>
                <div className="mt-4 h-1 bg-dark-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-red-500 to-red-400 rounded-full"
                    style={{ width: `${Math.min((monthlySpending / monthlyIncome) * 100, 100)}%` }}
                  />
                </div>
                <p className="text-xs text-dark-500 mt-2">
                  {Math.round((monthlySpending / monthlyIncome) * 100)}% of income
                </p>
              </>
            )}
          </Card>
        </motion.div>

        {/* Monthly Income */}
        <motion.div variants={itemVariants}>
          <Card>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-dark-400 font-medium">Monthly Income</p>
                <p className="text-2xl font-bold text-white mt-1">
                  {formatAmount(monthlyIncome)}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                <ArrowDownRight className="w-5 h-5 text-green-500" />
              </div>
            </div>
            <p className="text-sm text-dark-500 mt-4">
              Savings: <span className="text-green-500 font-medium">
                {formatAmount(Math.max(monthlyIncome - monthlySpending, 0))}
              </span>
            </p>
          </Card>
        </motion.div>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Spending over time - larger chart */}
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <Card>
            <CardHeader className="flex items-center justify-between">
              <CardTitle>Spending Over Time</CardTitle>
              <select className="bg-dark-800 border border-dark-700 rounded-lg px-3 py-1.5 text-sm text-dark-300">
                <option>Last 6 months</option>
                <option>Last 12 months</option>
                <option>This year</option>
              </select>
            </CardHeader>
            <div className="h-64">
              <SpendingChart />
            </div>
          </Card>
        </motion.div>

        {/* Category breakdown */}
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader>
              <CardTitle>Spending by Category</CardTitle>
            </CardHeader>
            {spendingByCategory.length > 0 ? (
              <CategoryDonut data={spendingByCategory} />
            ) : (
              <div className="h-48 flex items-center justify-center text-dark-500">
                No spending data yet
              </div>
            )}
          </Card>
        </motion.div>
      </div>

      {/* Bottom row - Accounts and Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Accounts */}
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader className="flex items-center justify-between">
              <CardTitle>Accounts</CardTitle>
              <Link to="/accounts">
                <Button variant="ghost" size="sm" leftIcon={<Plus className="w-4 h-4" />}>
                  Link Account
                </Button>
              </Link>
            </CardHeader>
            {accounts.length > 0 ? (
              <div className="space-y-3">
                {accounts.slice(0, 4).map((account) => (
                  <AccountCard key={account.id} account={account} />
                ))}
                {accounts.length > 4 && (
                  <Link to="/accounts" className="block">
                    <p className="text-sm text-bitcoin-500 hover:text-bitcoin-400 text-center py-2">
                      View all {accounts.length} accounts
                    </p>
                  </Link>
                )}
              </div>
            ) : (
              <div className="py-8 text-center">
                <p className="text-dark-500 mb-4">No accounts linked yet</p>
                <Button size="sm" leftIcon={<Link2 className="w-4 h-4" />}>
                  Link Your First Account
                </Button>
              </div>
            )}
          </Card>
        </motion.div>

        {/* Recent Transactions */}
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader className="flex items-center justify-between">
              <CardTitle>Recent Transactions</CardTitle>
              <Link to="/transactions">
                <Button variant="ghost" size="sm">
                  View All
                </Button>
              </Link>
            </CardHeader>
            {recentTransactions.length > 0 ? (
              <TransactionList transactions={recentTransactions} />
            ) : (
              <div className="py-8 text-center">
                <p className="text-dark-500">No transactions yet</p>
                <p className="text-dark-600 text-sm mt-1">
                  Link an account to see your transactions
                </p>
              </div>
            )}
          </Card>
        </motion.div>
      </div>

      {/* Net Worth History */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle>Net Worth History</CardTitle>
          </CardHeader>
          <div className="h-64">
            <NetWorthChart />
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}

