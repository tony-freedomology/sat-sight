import { motion } from 'framer-motion';
import { useSettingsStore } from '@satsight/shared';

export function CurrencyToggle() {
  const { currency, toggleCurrency } = useSettingsStore();

  return (
    <button
      onClick={toggleCurrency}
      className="relative flex items-center gap-1 px-1 py-1 rounded-xl bg-dark-800 border border-dark-700 overflow-hidden"
    >
      {/* Background slider */}
      <motion.div
        className="absolute inset-y-1 w-[calc(50%-2px)] bg-bitcoin-500 rounded-lg"
        initial={false}
        animate={{
          x: currency === 'sats' ? 2 : 'calc(100% + 2px)',
        }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      />

      {/* Sats option */}
      <span
        className={`
          relative z-10 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors
          ${currency === 'sats' ? 'text-white' : 'text-dark-400 hover:text-dark-300'}
        `}
      >
        ₿ sats
      </span>

      {/* USD option */}
      <span
        className={`
          relative z-10 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors
          ${currency === 'usd' ? 'text-white' : 'text-dark-400 hover:text-dark-300'}
        `}
      >
        $ USD
      </span>
    </button>
  );
}


