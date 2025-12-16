import { motion } from 'framer-motion';
import { CreditCard, PiggyBank, TrendingUp, FileText, Wallet } from 'lucide-react';
import { type AccountType } from '@satsight/shared';
import { useDisplayAmount } from '../../hooks/useBtcPrice';

const accountIcons: Record<AccountType, React.ReactNode> = {
  checking: <CreditCard className="w-5 h-5" />,
  savings: <PiggyBank className="w-5 h-5" />,
  credit: <CreditCard className="w-5 h-5" />,
  investment: <TrendingUp className="w-5 h-5" />,
  loan: <FileText className="w-5 h-5" />,
  other: <Wallet className="w-5 h-5" />,
};

const accountColors: Record<AccountType, string> = {
  checking: '#3B82F6', // Blue
  savings: '#22C55E', // Green
  credit: '#8B5CF6', // Purple
  investment: '#F59E0B', // Amber
  loan: '#EF4444', // Red
  other: '#6B7280', // Gray
};

interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance_cents: number;
  mask?: string;
}

interface AccountCardProps {
  account: Account;
}

export function AccountCard({ account }: AccountCardProps) {
  const { formatAmount } = useDisplayAmount();
  const icon = accountIcons[account.type] || accountIcons.other;
  const color = accountColors[account.type] || accountColors.other;
  const isNegative = account.balance_cents < 0;

  return (
    <motion.div
      whileHover={{ scale: 1.01 }}
      className="flex items-center gap-4 p-4 rounded-xl bg-dark-800/50 border border-dark-700/50 hover:border-dark-600 transition-all cursor-pointer"
    >
      {/* Icon */}
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: `${color}15`, color }}
      >
        {icon}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-white truncate">{account.name}</p>
        {account.mask && (
          <p className="text-xs text-dark-500">••••{account.mask}</p>
        )}
      </div>

      {/* Balance */}
      <div className="text-right">
        <p className={`text-sm font-semibold ${isNegative ? 'text-red-400' : 'text-white'}`}>
          {formatAmount(account.balance_cents)}
        </p>
        <p className="text-xs text-dark-500 capitalize">{account.type}</p>
      </div>
    </motion.div>
  );
}


