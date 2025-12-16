import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Download, Calendar, Receipt } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { TransactionList } from '../components/transactions/TransactionList';
import { useTransactions } from '../hooks/useData';
import { CATEGORY_LABELS, type TransactionCategory } from '@satsight/shared';

const categories = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({
  value: value as TransactionCategory,
  label,
}));

function LoadingState() {
  return (
    <div className="space-y-6">
      <Card className="animate-pulse">
        <div className="h-12 bg-dark-800 rounded" />
      </Card>
      <Card className="animate-pulse">
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-4">
              <div className="w-10 h-10 bg-dark-800 rounded-full" />
              <div className="flex-1">
                <div className="h-4 bg-dark-800 rounded w-32 mb-2" />
                <div className="h-3 bg-dark-800 rounded w-24" />
              </div>
              <div className="h-5 bg-dark-800 rounded w-20" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <div className="w-16 h-16 rounded-full bg-dark-800 flex items-center justify-center mb-4">
        <Receipt className="w-8 h-8 text-dark-500" />
      </div>
      <h3 className="text-lg font-semibold text-white mb-2">No transactions yet</h3>
      <p className="text-dark-400 text-center max-w-md">
        Once you link a bank account, your transactions will appear here.
        You'll be able to search, filter, and categorize them.
      </p>
    </div>
  );
}

export function Transactions() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<TransactionCategory | 'all'>('all');
  const [limit, setLimit] = useState(50);

  const { data: transactions = [], isLoading } = useTransactions({
    limit,
    category: selectedCategory === 'all' ? undefined : selectedCategory,
  });

  // Client-side search filtering
  const filteredTransactions = transactions.filter((t) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      t.merchant_name?.toLowerCase().includes(query) ||
      t.name.toLowerCase().includes(query)
    );
  });

  if (isLoading) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Transactions</h1>
            <p className="text-dark-400 mt-1">View and manage all your transactions</p>
          </div>
        </div>
        <LoadingState />
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Transactions</h1>
          <p className="text-dark-400 mt-1">View and manage all your transactions</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" leftIcon={<Calendar className="w-4 h-4" />}>
            Date Range
          </Button>
          <Button variant="secondary" size="sm" leftIcon={<Download className="w-4 h-4" />}>
            Export
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card padding="sm">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <Input
              placeholder="Search transactions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="w-5 h-5" />}
            />
          </div>
          <div className="flex gap-2">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as TransactionCategory | 'all')}
              className="bg-dark-800 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-bitcoin-500"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
            <Button variant="secondary" leftIcon={<Filter className="w-4 h-4" />}>
              More Filters
            </Button>
          </div>
        </div>
      </Card>

      {/* Transaction list */}
      <Card>
        {transactions.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-dark-400">
                Showing <span className="text-white font-medium">{filteredTransactions.length}</span> transactions
              </p>
            </div>
            <TransactionList transactions={filteredTransactions} />
            {transactions.length >= limit && (
              <div className="mt-6 text-center">
                <Button
                  variant="secondary"
                  onClick={() => setLimit((prev) => prev + 50)}
                >
                  Load More
                </Button>
              </div>
            )}
          </>
        )}
      </Card>
    </motion.div>
  );
}

