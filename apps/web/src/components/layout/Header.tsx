import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bell, Search } from 'lucide-react';
import { useSettingsStore, formatCurrency } from '@satsight/shared';
import { CurrencyToggle } from '../ui/CurrencyToggle';

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/transactions': 'Transactions',
  '/accounts': 'Accounts',
  '/budgets': 'Budgets',
  '/settings': 'Settings',
};

export function Header() {
  const location = useLocation();
  const { btcPriceUsd, btcPrice24hChange } = useSettingsStore();

  const title = pageTitles[location.pathname] || 'SatSight';
  const priceChangeColor = btcPrice24hChange >= 0 ? 'text-green-500' : 'text-red-500';

  return (
    <header className="h-16 bg-dark-900/50 backdrop-blur-xl border-b border-dark-800 px-6 flex items-center justify-between sticky top-0 z-40">
      {/* Page title */}
      <motion.h1
        key={title}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-xl font-semibold text-white"
      >
        {title}
      </motion.h1>

      {/* Right side */}
      <div className="flex items-center gap-4">
        {/* BTC Price ticker */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-dark-800/50 border border-dark-700">
          <div className="w-5 h-5 bg-bitcoin-500 rounded-full flex items-center justify-center">
            <span className="text-xs font-bold text-white">₿</span>
          </div>
          <span className="text-sm font-medium text-white">
            {formatCurrency(btcPriceUsd * 100, { compact: true })}
          </span>
          <span className={`text-xs font-medium ${priceChangeColor}`}>
            {btcPrice24hChange >= 0 ? '+' : ''}
            {btcPrice24hChange.toFixed(2)}%
          </span>
        </div>

        {/* Currency toggle */}
        <CurrencyToggle />

        {/* Search button */}
        <button className="w-9 h-9 rounded-xl bg-dark-800 border border-dark-700 flex items-center justify-center text-dark-400 hover:text-white hover:bg-dark-700 transition-colors">
          <Search className="w-4 h-4" />
        </button>

        {/* Notifications */}
        <button className="relative w-9 h-9 rounded-xl bg-dark-800 border border-dark-700 flex items-center justify-center text-dark-400 hover:text-white hover:bg-dark-700 transition-colors">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-bitcoin-500 rounded-full" />
        </button>
      </div>
    </header>
  );
}


