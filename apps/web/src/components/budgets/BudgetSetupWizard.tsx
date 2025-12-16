import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ArrowLeft,
  Check,
  DollarSign,
  Utensils,
  Car,
  Film,
  Zap,
  ShoppingBag,
  Heart,
  Plane,
  GraduationCap,
  User,
  Home,
  MoreHorizontal,
  Sparkles,
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useCreateBudget } from '../../hooks/useData';
import { useDisplayAmount } from '../../hooks/useBtcPrice';
import { CATEGORY_LABELS, CATEGORY_COLORS, type TransactionCategory } from '@satsight/shared';

interface BudgetSetupWizardProps {
  onComplete: () => void;
  onSkip: () => void;
}

interface CategoryOption {
  id: TransactionCategory;
  label: string;
  icon: React.ReactNode;
  color: string;
  suggestedPercentage: number;
  description: string;
}

const categoryOptions: CategoryOption[] = [
  {
    id: 'food_and_drink',
    label: 'Food & Drink',
    icon: <Utensils className="w-5 h-5" />,
    color: CATEGORY_COLORS.food_and_drink,
    suggestedPercentage: 15,
    description: 'Groceries, restaurants, coffee',
  },
  {
    id: 'transportation',
    label: 'Transportation',
    icon: <Car className="w-5 h-5" />,
    color: CATEGORY_COLORS.transportation,
    suggestedPercentage: 10,
    description: 'Gas, public transit, rideshares',
  },
  {
    id: 'bills_and_utilities',
    label: 'Bills & Utilities',
    icon: <Zap className="w-5 h-5" />,
    color: CATEGORY_COLORS.bills_and_utilities,
    suggestedPercentage: 25,
    description: 'Rent, electric, phone, internet',
  },
  {
    id: 'entertainment',
    label: 'Entertainment',
    icon: <Film className="w-5 h-5" />,
    color: CATEGORY_COLORS.entertainment,
    suggestedPercentage: 5,
    description: 'Streaming, games, events',
  },
  {
    id: 'shopping',
    label: 'Shopping',
    icon: <ShoppingBag className="w-5 h-5" />,
    color: CATEGORY_COLORS.shopping,
    suggestedPercentage: 10,
    description: 'Clothes, electronics, household',
  },
  {
    id: 'health',
    label: 'Health',
    icon: <Heart className="w-5 h-5" />,
    color: CATEGORY_COLORS.health,
    suggestedPercentage: 5,
    description: 'Gym, medications, doctors',
  },
  {
    id: 'travel',
    label: 'Travel',
    icon: <Plane className="w-5 h-5" />,
    color: CATEGORY_COLORS.travel,
    suggestedPercentage: 5,
    description: 'Flights, hotels, vacations',
  },
  {
    id: 'personal',
    label: 'Personal',
    icon: <User className="w-5 h-5" />,
    color: CATEGORY_COLORS.personal,
    suggestedPercentage: 5,
    description: 'Haircuts, hobbies, gifts',
  },
  {
    id: 'home',
    label: 'Home',
    icon: <Home className="w-5 h-5" />,
    color: CATEGORY_COLORS.home,
    suggestedPercentage: 5,
    description: 'Furniture, repairs, decor',
  },
  {
    id: 'education',
    label: 'Education',
    icon: <GraduationCap className="w-5 h-5" />,
    color: CATEGORY_COLORS.education,
    suggestedPercentage: 5,
    description: 'Courses, books, learning',
  },
];

type Step = 'welcome' | 'income' | 'categories' | 'amounts' | 'complete';

export function BudgetSetupWizard({ onComplete, onSkip }: BudgetSetupWizardProps) {
  const [step, setStep] = useState<Step>('welcome');
  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<TransactionCategory[]>([]);
  const [budgetAmounts, setBudgetAmounts] = useState<Record<TransactionCategory, string>>({} as Record<TransactionCategory, string>);
  const [isCreating, setIsCreating] = useState(false);

  const createBudget = useCreateBudget();
  const { formatAmount } = useDisplayAmount();

  const incomeValue = parseFloat(monthlyIncome) || 0;
  const savingsTarget = incomeValue * 0.2; // 20% savings target

  const toggleCategory = (categoryId: TransactionCategory) => {
    setSelectedCategories((prev) => {
      if (prev.includes(categoryId)) {
        return prev.filter((c) => c !== categoryId);
      }
      return [...prev, categoryId];
    });
  };

  const getSuggestedAmount = (category: CategoryOption) => {
    return Math.round((incomeValue * category.suggestedPercentage) / 100);
  };

  const initializeBudgetAmounts = () => {
    const amounts: Record<string, string> = {};
    selectedCategories.forEach((catId) => {
      const category = categoryOptions.find((c) => c.id === catId);
      if (category) {
        amounts[catId] = getSuggestedAmount(category).toString();
      }
    });
    setBudgetAmounts(amounts as Record<TransactionCategory, string>);
  };

  const getTotalBudgeted = () => {
    return Object.values(budgetAmounts).reduce((sum, val) => sum + (parseFloat(val) || 0), 0);
  };

  const handleCreateBudgets = async () => {
    setIsCreating(true);
    try {
      for (const categoryId of selectedCategories) {
        const amount = parseFloat(budgetAmounts[categoryId]) || 0;
        if (amount > 0) {
          await createBudget.mutateAsync({
            category: categoryId,
            amount_cents: Math.round(amount * 100),
            period: 'monthly',
          });
        }
      }
      setStep('complete');
    } catch (error) {
      console.error('Error creating budgets:', error);
    } finally {
      setIsCreating(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 'welcome':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="text-center"
          >
            <div className="w-20 h-20 rounded-full bg-bitcoin-500/10 flex items-center justify-center mx-auto mb-6">
              <Sparkles className="w-10 h-10 text-bitcoin-500" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">
              Let's Set Up Your Budgets
            </h2>
            <p className="text-dark-400 mb-8 max-w-md mx-auto">
              We'll walk you through creating a personalized budget in just a few steps.
              This helps you track spending and reach your financial goals.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button onClick={() => setStep('income')} rightIcon={<ArrowRight className="w-4 h-4" />}>
                Get Started
              </Button>
              <Button variant="ghost" onClick={onSkip}>
                Skip for now
              </Button>
            </div>
          </motion.div>
        );

      case 'income':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
                <DollarSign className="w-8 h-8 text-green-500" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">
                What's your monthly income?
              </h2>
              <p className="text-dark-400 text-sm">
                This helps us suggest realistic budget amounts for each category.
              </p>
            </div>

            <div className="max-w-xs mx-auto mb-8">
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400 text-lg">$</span>
                <input
                  type="number"
                  value={monthlyIncome}
                  onChange={(e) => setMonthlyIncome(e.target.value)}
                  placeholder="5,000"
                  className="w-full bg-dark-800 border border-dark-700 rounded-xl pl-8 pr-4 py-4 text-2xl font-bold text-white text-center focus:outline-none focus:border-bitcoin-500"
                />
              </div>
              <p className="text-dark-500 text-xs text-center mt-2">
                After taxes / take-home pay
              </p>
            </div>

            {incomeValue > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-dark-800/50 rounded-xl p-4 mb-8"
              >
                <p className="text-dark-400 text-sm mb-2">Recommended savings (20%)</p>
                <p className="text-green-500 text-xl font-bold">
                  {formatAmount(savingsTarget * 100)}/month
                </p>
                <p className="text-dark-500 text-xs mt-1">
                  We'll help you budget the remaining {formatAmount((incomeValue - savingsTarget) * 100)}
                </p>
              </motion.div>
            )}

            <div className="flex gap-3 justify-center">
              <Button variant="secondary" onClick={() => setStep('welcome')} leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
              <Button
                onClick={() => setStep('categories')}
                disabled={!incomeValue}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Continue
              </Button>
            </div>
          </motion.div>
        );

      case 'categories':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <div className="text-center mb-6">
              <h2 className="text-xl font-bold text-white mb-2">
                What do you spend money on?
              </h2>
              <p className="text-dark-400 text-sm">
                Select the categories you want to track. You can always add more later.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-8">
              {categoryOptions.map((category) => {
                const isSelected = selectedCategories.includes(category.id);
                return (
                  <button
                    key={category.id}
                    onClick={() => toggleCategory(category.id)}
                    className={`
                      p-4 rounded-xl border-2 text-left transition-all
                      ${isSelected
                        ? 'border-bitcoin-500 bg-bitcoin-500/10'
                        : 'border-dark-700 bg-dark-800/50 hover:border-dark-600'
                      }
                    `}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: `${category.color}20`, color: category.color }}
                      >
                        {category.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className={`font-medium ${isSelected ? 'text-white' : 'text-dark-300'}`}>
                            {category.label}
                          </p>
                          {isSelected && (
                            <div className="w-5 h-5 rounded-full bg-bitcoin-500 flex items-center justify-center">
                              <Check className="w-3 h-3 text-white" />
                            </div>
                          )}
                        </div>
                        <p className="text-dark-500 text-xs mt-0.5 truncate">
                          {category.description}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex gap-3 justify-center">
              <Button variant="secondary" onClick={() => setStep('income')} leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
              <Button
                onClick={() => {
                  initializeBudgetAmounts();
                  setStep('amounts');
                }}
                disabled={selectedCategories.length === 0}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Continue ({selectedCategories.length} selected)
              </Button>
            </div>
          </motion.div>
        );

      case 'amounts':
        const totalBudgeted = getTotalBudgeted();
        const remaining = incomeValue - savingsTarget - totalBudgeted;

        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <div className="text-center mb-6">
              <h2 className="text-xl font-bold text-white mb-2">
                Set your budget amounts
              </h2>
              <p className="text-dark-400 text-sm">
                We've suggested amounts based on your income. Adjust as needed.
              </p>
            </div>

            {/* Summary bar */}
            <div className="bg-dark-800/50 rounded-xl p-4 mb-6">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-dark-400">Monthly Income</span>
                <span className="text-white font-medium">${incomeValue.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-dark-400">Savings (20%)</span>
                <span className="text-green-500 font-medium">-${savingsTarget.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-dark-400">Total Budgeted</span>
                <span className="text-bitcoin-500 font-medium">-${totalBudgeted.toLocaleString()}</span>
              </div>
              <div className="h-px bg-dark-700 my-2" />
              <div className="flex justify-between text-sm">
                <span className="text-dark-400">Unallocated</span>
                <span className={`font-medium ${remaining >= 0 ? 'text-dark-300' : 'text-red-400'}`}>
                  ${Math.abs(remaining).toLocaleString()} {remaining < 0 && '(over)'}
                </span>
              </div>
            </div>

            <div className="space-y-3 mb-8 max-h-64 overflow-y-auto">
              {selectedCategories.map((categoryId) => {
                const category = categoryOptions.find((c) => c.id === categoryId)!;
                return (
                  <div
                    key={categoryId}
                    className="flex items-center gap-3 bg-dark-800/50 rounded-xl p-3"
                  >
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: `${category.color}20`, color: category.color }}
                    >
                      {category.icon}
                    </div>
                    <div className="flex-1">
                      <p className="text-white font-medium text-sm">{category.label}</p>
                      <p className="text-dark-500 text-xs">
                        Suggested: ${getSuggestedAmount(category).toLocaleString()}
                      </p>
                    </div>
                    <div className="relative w-28">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400">$</span>
                      <input
                        type="number"
                        value={budgetAmounts[categoryId] || ''}
                        onChange={(e) =>
                          setBudgetAmounts((prev) => ({
                            ...prev,
                            [categoryId]: e.target.value,
                          }))
                        }
                        className="w-full bg-dark-900 border border-dark-700 rounded-lg pl-7 pr-2 py-2 text-white text-right focus:outline-none focus:border-bitcoin-500"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex gap-3 justify-center">
              <Button variant="secondary" onClick={() => setStep('categories')} leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
              <Button
                onClick={handleCreateBudgets}
                isLoading={isCreating}
                rightIcon={<Check className="w-4 h-4" />}
              >
                Create Budgets
              </Button>
            </div>
          </motion.div>
        );

      case 'complete':
        return (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-6">
              <Check className="w-10 h-10 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">
              You're All Set!
            </h2>
            <p className="text-dark-400 mb-8 max-w-md mx-auto">
              Your budgets are ready. As you link accounts and transactions flow in,
              we'll track your spending against these budgets automatically.
            </p>
            <Button onClick={onComplete}>
              View My Budgets
            </Button>
          </motion.div>
        );
    }
  };

  // Progress indicator
  const steps: Step[] = ['welcome', 'income', 'categories', 'amounts', 'complete'];
  const currentStepIndex = steps.indexOf(step);

  return (
    <Card className="max-w-2xl mx-auto">
      {/* Progress dots */}
      {step !== 'welcome' && step !== 'complete' && (
        <div className="flex justify-center gap-2 mb-8">
          {['income', 'categories', 'amounts'].map((s, i) => (
            <div
              key={s}
              className={`w-2 h-2 rounded-full transition-colors ${
                steps.indexOf(step) >= steps.indexOf(s as Step)
                  ? 'bg-bitcoin-500'
                  : 'bg-dark-700'
              }`}
            />
          ))}
        </div>
      )}

      <AnimatePresence mode="wait">
        {renderStep()}
      </AnimatePresence>
    </Card>
  );
}
