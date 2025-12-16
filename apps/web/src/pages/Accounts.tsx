import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Link2, RefreshCw, TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { AccountCard } from '../components/accounts/AccountCard';
import { useDisplayAmount } from '../hooks/useBtcPrice';
import { useAccounts, usePlaidItems } from '../hooks/useData';
import type { Account } from '@satsight/shared';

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

function LoadingState() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <div className="h-4 bg-dark-800 rounded w-24 mb-2" />
            <div className="h-8 bg-dark-800 rounded w-32" />
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[1, 2].map((i) => (
          <Card key={i} className="animate-pulse">
            <div className="h-6 bg-dark-800 rounded w-40 mb-4" />
            <div className="space-y-3">
              {[1, 2].map((j) => (
                <div key={j} className="h-16 bg-dark-800 rounded" />
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function EmptyState({ onLinkAccount }: { onLinkAccount: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16"
    >
      <div className="w-20 h-20 rounded-full bg-bitcoin-500/10 flex items-center justify-center mb-6">
        <Wallet className="w-10 h-10 text-bitcoin-500" />
      </div>
      <h2 className="text-2xl font-bold text-white mb-2">No Accounts Linked</h2>
      <p className="text-dark-400 text-center max-w-md mb-8">
        Connect your bank accounts, credit cards, and investment accounts to get a complete picture of your finances in satoshis.
      </p>
      <Button onClick={onLinkAccount} leftIcon={<Link2 className="w-4 h-4" />}>
        Link Your First Account
      </Button>
    </motion.div>
  );
}

// Group accounts by type
function groupAccountsByType(accounts: Account[]) {
  const groups: Record<string, Account[]> = {
    checking: [],
    savings: [],
    credit: [],
    investment: [],
    loan: [],
    other: [],
  };

  accounts.forEach((account) => {
    if (groups[account.type]) {
      groups[account.type].push(account);
    } else {
      groups.other.push(account);
    }
  });

  return groups;
}

const accountTypeLabels: Record<string, string> = {
  checking: 'Checking Accounts',
  savings: 'Savings Accounts',
  credit: 'Credit Cards',
  investment: 'Investments',
  loan: 'Loans',
  other: 'Other Accounts',
};

export function Accounts() {
  const { formatAmount } = useDisplayAmount();
  const [isLinking, setIsLinking] = useState(false);

  const { data: accounts = [], isLoading } = useAccounts();
  const { data: plaidItems = [] } = usePlaidItems();

  const groupedAccounts = groupAccountsByType(accounts);

  // Calculate totals
  const totalAssets = accounts
    .filter((a) => a.balance_cents > 0)
    .reduce((sum, acc) => sum + acc.balance_cents, 0);

  const totalLiabilities = accounts
    .filter((a) => a.balance_cents < 0)
    .reduce((sum, acc) => sum + Math.abs(acc.balance_cents), 0);

  const netWorth = totalAssets - totalLiabilities;

  const handleLinkAccount = () => {
    setIsLinking(true);
    // In production, this would open Plaid Link
    // For now, just show a loading state briefly
    setTimeout(() => {
      setIsLinking(false);
      alert('Plaid integration requires API keys. Set up your Plaid developer account to enable this feature.');
    }, 1000);
  };

  if (isLoading) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Accounts</h1>
            <p className="text-dark-400 mt-1">Manage your connected financial accounts</p>
          </div>
        </div>
        <LoadingState />
      </motion.div>
    );
  }

  if (accounts.length === 0) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Accounts</h1>
            <p className="text-dark-400 mt-1">Manage your connected financial accounts</p>
          </div>
        </div>
        <EmptyState onLinkAccount={handleLinkAccount} />
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Accounts</h1>
          <p className="text-dark-400 mt-1">Manage your connected financial accounts</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" leftIcon={<RefreshCw className="w-4 h-4" />}>
            Refresh All
          </Button>
          <Button
            size="sm"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={handleLinkAccount}
            isLoading={isLinking}
          >
            Link Account
          </Button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div variants={itemVariants}>
          <Card variant="glow">
            <p className="text-sm text-dark-400">Net Worth</p>
            <p className="text-2xl font-bold text-white mt-1">
              {formatAmount(netWorth)}
            </p>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-green-500" />
              <p className="text-sm text-dark-400">Total Assets</p>
            </div>
            <p className="text-2xl font-bold text-green-500 mt-1">
              {formatAmount(totalAssets)}
            </p>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card>
            <div className="flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-red-400" />
              <p className="text-sm text-dark-400">Total Liabilities</p>
            </div>
            <p className="text-2xl font-bold text-red-400 mt-1">
              {formatAmount(totalLiabilities)}
            </p>
          </Card>
        </motion.div>
      </div>

      {/* Account sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {Object.entries(groupedAccounts).map(([type, typeAccounts]) => {
          if (typeAccounts.length === 0) return null;

          return (
            <motion.div key={type} variants={itemVariants}>
              <Card>
                <CardHeader>
                  <CardTitle>{accountTypeLabels[type]}</CardTitle>
                </CardHeader>
                <div className="space-y-3">
                  {typeAccounts.map((account) => (
                    <AccountCard key={account.id} account={account} />
                  ))}
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Connected Institutions */}
      {plaidItems.length > 0 && (
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader>
              <CardTitle>Connected Institutions</CardTitle>
            </CardHeader>
            <div className="space-y-3">
              {plaidItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 bg-dark-800/50 rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-dark-700 flex items-center justify-center">
                      <Link2 className="w-5 h-5 text-dark-400" />
                    </div>
                    <div>
                      <p className="font-medium text-white">{item.institution_name}</p>
                      <p className="text-xs text-dark-500">
                        Last synced: {item.last_synced_at
                          ? new Date(item.last_synced_at).toLocaleDateString()
                          : 'Never'}
                      </p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">
                    Manage
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      )}

      {/* Link account CTA */}
      <motion.div variants={itemVariants}>
        <Card className="border-dashed border-2 border-dark-700 bg-transparent text-center py-12">
          <Link2 className="w-12 h-12 mx-auto text-dark-500 mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">Connect More Accounts</h3>
          <p className="text-dark-400 mb-6 max-w-md mx-auto">
            Link your bank accounts, credit cards, and investment accounts to get a complete picture of your finances.
          </p>
          <Button onClick={handleLinkAccount} isLoading={isLinking}>
            <Plus className="w-4 h-4 mr-2" />
            Link Account with Plaid
          </Button>
        </Card>
      </motion.div>
    </motion.div>
  );
}

