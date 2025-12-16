import { SATS_PER_BTC } from '../constants';

/**
 * Convert cents (USD) to satoshis
 * @param cents Amount in cents
 * @param btcPriceUsd Current BTC price in USD
 * @returns Amount in satoshis
 */
export function centsToSats(cents: number, btcPriceUsd: number): number {
  if (btcPriceUsd <= 0) return 0;
  const dollars = cents / 100;
  const btc = dollars / btcPriceUsd;
  return Math.round(btc * SATS_PER_BTC);
}

/**
 * Convert satoshis to cents (USD)
 * @param sats Amount in satoshis
 * @param btcPriceUsd Current BTC price in USD
 * @returns Amount in cents
 */
export function satsToCents(sats: number, btcPriceUsd: number): number {
  const btc = sats / SATS_PER_BTC;
  const dollars = btc * btcPriceUsd;
  return Math.round(dollars * 100);
}

/**
 * Convert satoshis to BTC
 * @param sats Amount in satoshis
 * @returns Amount in BTC
 */
export function satsToBtc(sats: number): number {
  return sats / SATS_PER_BTC;
}

/**
 * Convert BTC to satoshis
 * @param btc Amount in BTC
 * @returns Amount in satoshis
 */
export function btcToSats(btc: number): number {
  return Math.round(btc * SATS_PER_BTC);
}

/**
 * Format satoshis with appropriate suffix
 * @param sats Amount in satoshis
 * @param compact Use compact notation for large numbers
 * @returns Formatted string
 */
export function formatSats(sats: number, compact = false): string {
  const absSats = Math.abs(sats);
  const sign = sats < 0 ? '-' : '';

  if (compact) {
    if (absSats >= 1_000_000_000) {
      return `${sign}${(absSats / 1_000_000_000).toFixed(2)}B sats`;
    }
    if (absSats >= 1_000_000) {
      return `${sign}${(absSats / 1_000_000).toFixed(2)}M sats`;
    }
    if (absSats >= 1_000) {
      return `${sign}${(absSats / 1_000).toFixed(1)}K sats`;
    }
  }

  return `${sign}${absSats.toLocaleString()} sats`;
}

/**
 * Format satoshis with the ₿ symbol
 * @param sats Amount in satoshis
 * @returns Formatted string with sat symbol
 */
export function formatSatsWithSymbol(sats: number): string {
  const absSats = Math.abs(sats);
  const sign = sats < 0 ? '-' : '';
  return `${sign}₿${absSats.toLocaleString()}`;
}

/**
 * Parse a sats string back to number
 * @param satsString Formatted sats string
 * @returns Number of satoshis
 */
export function parseSatsString(satsString: string): number {
  const cleaned = satsString.replace(/[^\d.-]/g, '');
  return parseInt(cleaned, 10) || 0;
}

/**
 * Calculate the sats value for display based on user preference
 * @param cents Amount in cents
 * @param btcPriceUsd BTC price in USD
 * @param displayCurrency User's preferred display currency
 * @returns Object with formatted value and raw number
 */
export function getDisplayAmount(
  cents: number,
  btcPriceUsd: number,
  displayCurrency: 'sats' | 'usd'
): { formatted: string; raw: number } {
  if (displayCurrency === 'sats') {
    const sats = centsToSats(cents, btcPriceUsd);
    return {
      formatted: formatSats(sats),
      raw: sats,
    };
  }

  const dollars = cents / 100;
  return {
    formatted: new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(dollars),
    raw: cents,
  };
}


