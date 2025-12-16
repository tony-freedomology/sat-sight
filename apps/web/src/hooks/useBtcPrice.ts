import { useCallback } from 'react';
import { useSettingsStore, centsToSats, formatSats, formatCurrency } from '@satsight/shared';

/**
 * Hook for getting formatted amounts in the user's preferred currency
 */
export function useDisplayAmount() {
  const { currency, btcPriceUsd } = useSettingsStore();

  const formatAmount = useCallback(
    (cents: number, options?: { compact?: boolean; showSign?: boolean }) => {
      if (currency === 'sats') {
        const sats = centsToSats(cents, btcPriceUsd);
        return formatSats(sats, options?.compact);
      }
      return formatCurrency(cents, options);
    },
    [currency, btcPriceUsd]
  );

  const toSats = useCallback(
    (cents: number) => centsToSats(cents, btcPriceUsd),
    [btcPriceUsd]
  );

  return {
    formatAmount,
    toSats,
    currency,
    btcPriceUsd,
  };
}


