import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { BudgetSetupWizard } from '../components/budgets/BudgetSetupWizard';
import {
  CATEGORY_LABELS,
  CATEGORY_COLORS,
  type TransactionCategory,
} from '@satsight/shared';
import { useDisplayAmount } from '../hooks/useBtcPrice';
import {
  useBudgetsWithSpending,
  useCreateBudget,
  useUpdateBudget,
  useDeleteBudget,
} from '../hooks/useData';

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

const budgetCategories: TransactionCategory[] = [
  'food_and_drink',
  'shopping',
  'transportation',
  'entertainment',
  'bills_and_utilities',
  'health',
  'travel',
  'education',
  'personal',
  'home',
  'other',
];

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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="animate-pulse">
            <div className="h-24 bg-dark-800 rounded" />
          </Card>
        ))}
      </div>
    </div>
  );
}


interface CreateBudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingCategories: TransactionCategory[];
}

function CreateBudgetModal({ isOpen, onClose, existingCategories }: CreateBudgetModalProps) {
  const [category, setCategory] = useState<TransactionCategory | ''>('');
  const [amount, setAmount] = useState('');
  const createBudget = useCreateBudget();

  const availableCategories = budgetCategories.filter(
    (cat) => !existingCategories.includes(cat)
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!category || !amount) return;

    const amountCents = Math.round(parseFloat(amount) * 100);
    await createBudget.mutateAsync({
      category,
      amount_cents: amountCents,
      period: 'monthly',
    });

    setCategory('');
    setAmount('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-dark-900 rounded-2xl p-6 w-full max-w-md border border-dark-800"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Create Budget</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-dark-800 text-dark-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-dark-300 mb-2">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as TransactionCategory)}
              className="w-full bg-dark-800 border border-dark-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-bitcoin-500"
              required
            >
              <option value="">Select a category</option>
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>
          </div>

          <Input
            type="number"
            label="Monthly Budget (USD)"
            placeholder="500.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            min="0"
            step="0.01"
            required
          />

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              isLoading={createBudget.isPending}
            >
              Create Budget
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export function Budgets() {
  const { formatAmount } = useDisplayAmount();
  const [showAddModal, setShowAddModal] = useState(false);

  const { data: budgets = [], isLoading } = useBudgetsWithSpending();
  const deleteBudget = useDeleteBudget();

  const existingCategories = budgets.map((b) => b.category);

  const totalBudget = budgets.reduce((sum, b) => sum + b.amount_cents, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent_cents, 0);
  const totalRemaining = totalBudget - totalSpent;

  const handleDeleteBudget = async (budgetId: string) => {
    if (confirm('Are you sure you want to delete this budget?')) {
      await deleteBudget.mutateAsync(budgetId);
    }
  };

  if (isLoading) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Budgets</h1>
            <p className="text-dark-400 mt-1">Track your spending against your budgets</p>
          </div>
        </div>
        <LoadingState />
      </motion.div>
    );
  }

  if (budgets.length === 0) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Budgets</h1>
            <p className="text-dark-400 mt-1">Track your spending against your budgets</p>
          </div>
        </div>
        <BudgetSetupWizard
          onComplete={() => {
            // Budgets will be refetched automatically via React Query
          }}
          onSkip={() => setShowAddModal(true)}
        />
        <CreateBudgetModal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          existingCategories={existingCategories}
        />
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
          <h1 className="text-2xl font-bold text-white">Budgets</h1>
          <p className="text-dark-400 mt-1">Track your spending against your budgets</p>
        </div>
        <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => setShowAddModal(true)}>
          Create Budget
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div variants={itemVariants}>
          <Card>
            <p className="text-sm text-dark-400">Total Budget</p>
            <p className="text-2xl font-bold text-white mt-1">
              {formatAmount(totalBudget)}
            </p>
            <p className="text-xs text-dark-500 mt-1">This month</p>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card>
            <p className="text-sm text-dark-400">Total Spent</p>
            <p className="text-2xl font-bold text-bitcoin-500 mt-1">
              {formatAmount(totalSpent)}
            </p>
            <p className="text-xs text-dark-500 mt-1">
              {totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0}% of budget
            </p>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card>
            <p className="text-sm text-dark-400">Remaining</p>
            <p className={`text-2xl font-bold mt-1 ${totalRemaining >= 0 ? 'text-green-500' : 'text-red-400'}`}>
              {formatAmount(Math.abs(totalRemaining))}
            </p>
            <p className="text-xs text-dark-500 mt-1">
              {totalRemaining < 0 ? 'Over budget' : 'Left to spend'}
            </p>
          </Card>
        </motion.div>
      </div>

      {/* Budget cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {budgets.map((budget, index) => {
          const percentage = budget.percentage_used * 100;
          const isOverBudget = percentage > 100;
          const color = CATEGORY_COLORS[budget.category] || CATEGORY_COLORS.other;

          return (
            <motion.div key={budget.id} variants={itemVariants}>
              <Card hover className="group">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: `${color}20`, color }}
                    >
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">
                        {CATEGORY_LABELS[budget.category]}
                      </h3>
                      <p className="text-xs text-dark-500">Monthly budget</p>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-2 rounded-lg hover:bg-dark-700 text-dark-400 hover:text-white transition-colors">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteBudget(budget.id)}
                      className="p-2 rounded-lg hover:bg-red-500/10 text-dark-400 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mb-3">
                  <div className="h-2 bg-dark-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(percentage, 100)}%` }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      className={`h-full rounded-full ${
                        isOverBudget
                          ? 'bg-gradient-to-r from-red-500 to-red-400'
                          : percentage > 80
                          ? 'bg-gradient-to-r from-yellow-500 to-yellow-400'
                          : 'bg-gradient-to-r from-bitcoin-500 to-bitcoin-400'
                      }`}
                    />
                  </div>
                </div>

                {/* Stats */}
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-lg font-bold text-white">
                      {formatAmount(budget.spent_cents)}
                    </span>
                    <span className="text-dark-500 mx-1">/</span>
                    <span className="text-dark-400">
                      {formatAmount(budget.amount_cents)}
                    </span>
                  </div>
                  <span
                    className={`text-sm font-medium ${
                      isOverBudget
                        ? 'text-red-400'
                        : percentage > 80
                        ? 'text-yellow-400'
                        : 'text-green-500'
                    }`}
                  >
                    {Math.round(percentage)}%
                  </span>
                </div>

                {isOverBudget && (
                  <p className="text-xs text-red-400 mt-2">
                    Over by {formatAmount(budget.spent_cents - budget.amount_cents)}
                  </p>
                )}
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Add budget CTA */}
      {existingCategories.length < budgetCategories.length && (
        <motion.div variants={itemVariants}>
          <Card className="border-dashed border-2 border-dark-700 bg-transparent text-center py-8">
            <Plus className="w-10 h-10 mx-auto text-dark-500 mb-3" />
            <h3 className="text-lg font-semibold text-white mb-2">Add More Budgets</h3>
            <p className="text-dark-400 mb-4 max-w-md mx-auto">
              Create budgets for different spending categories to better track your expenses.
            </p>
            <Button variant="secondary" onClick={() => setShowAddModal(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Budget
            </Button>
          </Card>
        </motion.div>
      )}

      {/* Create Budget Modal */}
      <CreateBudgetModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        existingCategories={existingCategories}
      />
    </motion.div>
  );
}

