export const colors = {
  // Primary - Bitcoin Orange
  bitcoin: {
    50: '#FFF7ED',
    100: '#FFEDD5',
    200: '#FED7AA',
    300: '#FDBA74',
    400: '#FB923C',
    500: '#F7931A',
    600: '#EA580C',
    700: '#C2410C',
    800: '#9A3412',
    900: '#7C2D12',
  },
  // Neutral
  dark: {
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
  // Semantic
  success: '#22C55E',
  error: '#EF4444',
  warning: '#F59E0B',
  info: '#3B82F6',
};

export const darkTheme = {
  background: colors.dark[950],
  card: colors.dark[900],
  cardBorder: colors.dark[800],
  text: {
    primary: '#FFFFFF',
    secondary: colors.dark[400],
    tertiary: colors.dark[500],
  },
  primary: colors.bitcoin[500],
  primaryMuted: `${colors.bitcoin[500]}20`,
};

export const lightTheme = {
  background: colors.dark[50],
  card: '#FFFFFF',
  cardBorder: colors.dark[200],
  text: {
    primary: colors.dark[900],
    secondary: colors.dark[600],
    tertiary: colors.dark[500],
  },
  primary: colors.bitcoin[500],
  primaryMuted: `${colors.bitcoin[500]}15`,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
};

export const typography = {
  h1: {
    fontSize: 32,
    fontWeight: '700' as const,
    lineHeight: 40,
  },
  h2: {
    fontSize: 24,
    fontWeight: '700' as const,
    lineHeight: 32,
  },
  h3: {
    fontSize: 20,
    fontWeight: '600' as const,
    lineHeight: 28,
  },
  body: {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 24,
  },
  bodyBold: {
    fontSize: 16,
    fontWeight: '600' as const,
    lineHeight: 24,
  },
  caption: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
  },
  small: {
    fontSize: 12,
    fontWeight: '400' as const,
    lineHeight: 16,
  },
};


