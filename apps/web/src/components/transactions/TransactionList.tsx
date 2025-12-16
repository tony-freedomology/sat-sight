import { motion } from 'framer-motion';
import {
  Coffee,
  ShoppingBag,
  Car,
  Film,
  Zap,
  Heart,
  Plane,
  BookOpen,
  User,
  Home,
  MoreHorizontal,
  TrendingUp,
  Repeat,
} from 'lucide-react';
import { CATEGORY_COLORS, type TransactionCategory } from '@satsight/shared';
import { useDisplayAmount } from '../../hooks/useBtcPrice';
import { formatDate } from '@satsight/shared';

const categoryIcons: Record<TransactionCategory, React.ReactNode> = {
  income: <TrendingUp className="w-4 h-4" />,
  transfer: <Repeat className="w-4 h-4" />,
  food_and_drink: <Coffee className="w-4 h-4" />,
  shopping: <ShoppingBag className="w-4 h-4" />,
  transportation: <Car className="w-4 h-4" />,
  entertainment: <Film className="w-4 h-4" />,
  bills_and_utilities: <Zap className="w-4 h-4" />,
  health: <Heart className="w-4 h-4" />,
  travel: <Plane className="w-4 h-4" />,
  education: <BookOpen className="w-4 h-4" />,
  personal: <User className="w-4 h-4" />,
  home: <Home className="w-4 h-4" />,
  other: <MoreHorizontal className="w-4 h-4" />,
};

interface Transaction {
  id: string;
  merchant_name: string | null;
  name: string;
  amount_cents: number;
  category: TransactionCategory;
  date: string;
}

interface TransactionListProps {
  transactions: Transaction[];
}

export function TransactionList({ transactions }: TransactionListProps) {
  const { formatAmount } = useDisplayAmount();

  return (
    <div className="space-y-2">
      {transactions.map((transaction, index) => {
        const isIncome = transaction.amount_cents < 0;
        const color = CATEGORY_COLORS[transaction.category] || CATEGORY_COLORS.other;
        const icon = categoryIcons[transaction.category] || categoryIcons.other;

        return (
          <motion.div
            key={transaction.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="flex items-center gap-4 p-3 rounded-xl hover:bg-dark-800/50 transition-colors cursor-pointer group"
          >
            {/* Icon */}
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: `${color}20`, color }}
            >
              {icon}
            </div>

            {/* Details */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {transaction.merchant_name || transaction.name}
              </p>
              <p className="text-xs text-dark-500">
                {formatDate(transaction.date, 'relative')}
              </p>
            </div>

            {/* Amount */}
            <div className="text-right">
              <p
                className={`text-sm font-semibold ${
                  isIncome ? 'text-green-500' : 'text-white'
                }`}
              >
                {isIncome ? '+' : '-'}
                {formatAmount(Math.abs(transaction.amount_cents))}
              </p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}


