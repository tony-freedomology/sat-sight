import type { BitcoinPrice } from '../types';

const COINGECKO_API = 'https://api.coingecko.com/api/v3';
const CACHE_DURATION_MS = 60_000; // 1 minute

let cachedPrice: BitcoinPrice | null = null;
let lastFetchTime = 0;

/**
 * Fetch current Bitcoin price from CoinGecko
 * Results are cached for 60 seconds
 */
export async function fetchBitcoinPrice(): Promise<BitcoinPrice> {
  const now = Date.now();

  // Return cached price if still valid
  if (cachedPrice && now - lastFetchTime < CACHE_DURATION_MS) {
    return cachedPrice;
  }

  try {
    const response = await fetch(
      `${COINGECKO_API}/simple/price?ids=bitcoin&vs_currencies=usd&include_24hr_change=true`
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    cachedPrice = {
      usd: data.bitcoin.usd,
      usd_24h_change: data.bitcoin.usd_24hr_change || 0,
      last_updated: new Date().toISOString(),
    };
    lastFetchTime = now;

    return cachedPrice;
  } catch (error) {
    console.error('Error fetching Bitcoin price:', error);

    // Return last cached price or fallback
    if (cachedPrice) {
      return cachedPrice;
    }

    // Fallback price (should be updated)
    return {
      usd: 100000,
      usd_24h_change: 0,
      last_updated: new Date().toISOString(),
    };
  }
}

/**
 * Get cached Bitcoin price without fetching
 */
export function getCachedBitcoinPrice(): BitcoinPrice | null {
  return cachedPrice;
}

/**
 * Force refresh Bitcoin price (bypass cache)
 */
export async function refreshBitcoinPrice(): Promise<BitcoinPrice> {
  lastFetchTime = 0;
  return fetchBitcoinPrice();
}


