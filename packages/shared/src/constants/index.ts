// Bitcoin constants
export const SATS_PER_BTC = 100_000_000;

// Category colors for charts (Bitcoin-themed palette)
export const CATEGORY_COLORS: Record<string, string> = {
  income: '#22C55E', // Green
  transfer: '#6B7280', // Gray
  food_and_drink: '#F7931A', // Bitcoin orange
  shopping: '#8B5CF6', // Purple
  transportation: '#3B82F6', // Blue
  entertainment: '#EC4899', // Pink
  bills_and_utilities: '#EF4444', // Red
  health: '#14B8A6', // Teal
  travel: '#F59E0B', // Amber
  education: '#6366F1', // Indigo
  personal: '#84CC16', // Lime
  home: '#78716C', // Stone
  other: '#9CA3AF', // Gray
};

// Category labels
export const CATEGORY_LABELS: Record<string, string> = {
  income: 'Income',
  transfer: 'Transfers',
  food_and_drink: 'Food & Drink',
  shopping: 'Shopping',
  transportation: 'Transportation',
  entertainment: 'Entertainment',
  bills_and_utilities: 'Bills & Utilities',
  health: 'Health',
  travel: 'Travel',
  education: 'Education',
  personal: 'Personal',
  home: 'Home',
  other: 'Other',
};

// Category icons (using common icon names)
export const CATEGORY_ICONS: Record<string, string> = {
  income: 'trending-up',
  transfer: 'repeat',
  food_and_drink: 'coffee',
  shopping: 'shopping-bag',
  transportation: 'car',
  entertainment: 'film',
  bills_and_utilities: 'zap',
  health: 'heart',
  travel: 'plane',
  education: 'book-open',
  personal: 'user',
  home: 'home',
  other: 'more-horizontal',
};

// Account type icons
export const ACCOUNT_TYPE_ICONS: Record<string, string> = {
  checking: 'credit-card',
  savings: 'piggy-bank',
  credit: 'credit-card',
  investment: 'trending-up',
  loan: 'file-text',
  other: 'wallet',
};

// Design tokens
export const COLORS = {
  // Primary - Bitcoin Orange
  primary: {
    50: '#FFF7ED',
    100: '#FFEDD5',
    200: '#FED7AA',
    300: '#FDBA74',
    400: '#FB923C',
    500: '#F7931A', // Main Bitcoin orange
    600: '#EA580C',
    700: '#C2410C',
    800: '#9A3412',
    900: '#7C2D12',
  },
  // Neutral - For dark/light mode
  neutral: {
    50: '#FAFAFA',
    100: '#F5F5F5',
    200: '#E5E5E5',
    300: '#D4D4D4',
    400: '#A3A3A3',
    500: '#737373',
    600: '#525252',
    700: '#404040',
    800: '#262626',
    900: '#171717',
    950: '#0A0A0A',
  },
  // Semantic colors
  success: '#22C55E',
  error: '#EF4444',
  warning: '#F59E0B',
  info: '#3B82F6',
} as const;

// Animation durations
export const ANIMATION = {
  fast: 150,
  normal: 300,
  slow: 500,
} as const;

// Breakpoints for responsive design
export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
} as const;


