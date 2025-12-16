/**
 * Format cents as USD currency
 * @param cents Amount in cents
 * @param options Formatting options
 * @returns Formatted currency string
 */
export function formatCurrency(
  cents: number,
  options: {
    showSign?: boolean;
    compact?: boolean;
  } = {}
): string {
  const { showSign = false, compact = false } = options;
  const dollars = cents / 100;
  const absValue = Math.abs(dollars);

  let formatted: string;

  if (compact && absValue >= 1_000_000) {
    formatted = `$${(absValue / 1_000_000).toFixed(2)}M`;
  } else if (compact && absValue >= 1_000) {
    formatted = `$${(absValue / 1_000).toFixed(1)}K`;
  } else {
    formatted = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(absValue);
  }

  if (showSign && cents > 0) {
    return `+${formatted}`;
  }
  if (cents < 0) {
    return `-${formatted}`;
  }

  return formatted;
}

/**
 * Format a percentage value
 * @param value Percentage as decimal (0.15 = 15%)
 * @param options Formatting options
 * @returns Formatted percentage string
 */
export function formatPercentage(
  value: number,
  options: {
    showSign?: boolean;
    decimals?: number;
  } = {}
): string {
  const { showSign = false, decimals = 1 } = options;
  const percentage = value * 100;
  const absValue = Math.abs(percentage);
  const formatted = `${absValue.toFixed(decimals)}%`;

  if (showSign && percentage > 0) {
    return `+${formatted}`;
  }
  if (percentage < 0) {
    return `-${formatted}`;
  }

  return formatted;
}

/**
 * Format a date for display
 * @param dateString ISO date string
 * @param format Format type
 * @returns Formatted date string
 */
export function formatDate(
  dateString: string,
  format: 'short' | 'medium' | 'long' | 'relative' = 'medium'
): string {
  const date = new Date(dateString);

  if (format === 'relative') {
    return formatRelativeDate(date);
  }

  const options: Intl.DateTimeFormatOptions = {
    short: { month: 'numeric', day: 'numeric' },
    medium: { month: 'short', day: 'numeric' },
    long: { month: 'long', day: 'numeric', year: 'numeric' },
  }[format];

  return date.toLocaleDateString('en-US', options);
}

/**
 * Format a date relative to now (e.g., "Today", "Yesterday", "3 days ago")
 * @param date Date to format
 * @returns Relative date string
 */
export function formatRelativeDate(date: Date): string {
  const now = new Date();
  const diffTime = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return 'Today';
  }
  if (diffDays === 1) {
    return 'Yesterday';
  }
  if (diffDays < 7) {
    return `${diffDays} days ago`;
  }
  if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`;
  }
  if (diffDays < 365) {
    const months = Math.floor(diffDays / 30);
    return `${months} ${months === 1 ? 'month' : 'months'} ago`;
  }

  const years = Math.floor(diffDays / 365);
  return `${years} ${years === 1 ? 'year' : 'years'} ago`;
}

/**
 * Get month name from date
 * @param dateString ISO date string
 * @param format Format type
 * @returns Month name
 */
export function getMonthName(
  dateString: string,
  format: 'short' | 'long' = 'long'
): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: format });
}

/**
 * Truncate text with ellipsis
 * @param text Text to truncate
 * @param maxLength Maximum length
 * @returns Truncated text
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  return `${text.slice(0, maxLength - 3)}...`;
}

/**
 * Format account mask (last 4 digits)
 * @param mask Account mask
 * @returns Formatted mask string
 */
export function formatAccountMask(mask: string | null): string {
  if (!mask) return '••••';
  return `••••${mask}`;
}

/**
 * Capitalize first letter of each word
 * @param text Text to capitalize
 * @returns Capitalized text
 */
export function titleCase(text: string): string {
  return text
    .toLowerCase()
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Format a number with thousand separators
 * @param num Number to format
 * @returns Formatted number string
 */
export function formatNumber(num: number): string {
  return num.toLocaleString('en-US');
}


