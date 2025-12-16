# Styling Guide

SatSight uses a Bitcoin-themed design system with support for dark and light modes.

## Design Philosophy

- **Bitcoin-First**: Orange (`#F7931A`) is the primary accent color
- **Modern Minimalism**: Clean layouts inspired by Robinhood and Monarch
- **Dark Mode Default**: Optimized for dark interfaces
- **Smooth Animations**: Subtle transitions for premium feel

## Color Palette

### Primary Colors

| Name | Hex | Usage |
|------|-----|-------|
| Bitcoin Orange | `#F7931A` | Primary actions, accents, highlights |
| Orange Light | `#FB923C` | Hover states |
| Orange Dark | `#EA580C` | Active states |

### Neutral Colors (Dark Mode)

| Name | Hex | Usage |
|------|-----|-------|
| Background | `#0A0A0A` | App background |
| Card | `#171717` | Card backgrounds |
| Card Border | `#262626` | Borders, dividers |
| Text Primary | `#FFFFFF` | Headings, important text |
| Text Secondary | `#A3A3A3` | Body text |
| Text Tertiary | `#737373` | Muted text, labels |

### Neutral Colors (Light Mode)

| Name | Hex | Usage |
|------|-----|-------|
| Background | `#FAFAFA` | App background |
| Card | `#FFFFFF` | Card backgrounds |
| Card Border | `#E5E5E5` | Borders |
| Text Primary | `#171717` | Headings |
| Text Secondary | `#525252` | Body text |

### Semantic Colors

| Name | Hex | Usage |
|------|-----|-------|
| Success | `#22C55E` | Positive values, income |
| Error | `#EF4444` | Negative values, errors |
| Warning | `#F59E0B` | Alerts, over budget |
| Info | `#3B82F6` | Information, checking |

### Category Colors

```typescript
export const CATEGORY_COLORS = {
  income: '#22C55E',
  transfer: '#6B7280',
  food_and_drink: '#F7931A',
  shopping: '#8B5CF6',
  transportation: '#3B82F6',
  entertainment: '#EC4899',
  bills_and_utilities: '#EF4444',
  health: '#14B8A6',
  travel: '#F59E0B',
  education: '#6366F1',
  personal: '#84CC16',
  home: '#78716C',
  other: '#9CA3AF',
};
```

---

## Web Styling (TailwindCSS)

### Configuration

See `apps/web/tailwind.config.js` for full configuration.

```javascript
// Custom colors
colors: {
  bitcoin: {
    500: '#F7931A',
    // ... full palette
  },
  dark: {
    950: '#0A0A0A',
    // ... full palette
  },
}
```

### Custom Classes

Defined in `apps/web/src/index.css`:

```css
/* Glass card effect */
.glass-card {
  @apply bg-dark-900/50 backdrop-blur-xl border border-dark-700/50 rounded-2xl;
}

/* Bitcoin glow effect */
.bitcoin-glow {
  box-shadow: 0 0 20px rgba(247, 147, 26, 0.2),
              0 0 40px rgba(247, 147, 26, 0.1);
}

/* Gradient text */
.gradient-text {
  @apply bg-gradient-to-r from-bitcoin-400 to-bitcoin-600 bg-clip-text text-transparent;
}

/* Skeleton loading */
.skeleton {
  @apply bg-gradient-to-r from-dark-800 via-dark-700 to-dark-800 
         bg-[length:200%_100%] animate-shimmer rounded;
}
```

### Common Patterns

#### Cards

```tsx
// Default card
<div className="bg-dark-900 border border-dark-800 rounded-2xl p-6">

// Glowing card (featured)
<div className="bg-dark-900 border border-bitcoin-500/20 rounded-2xl p-6 shadow-glow">

// Glass card
<div className="glass-card p-6">
```

#### Buttons

```tsx
// Primary
<button className="bg-bitcoin-500 hover:bg-bitcoin-600 text-white px-6 py-3 rounded-xl font-semibold transition-all hover:shadow-glow">

// Secondary
<button className="bg-dark-800 hover:bg-dark-700 border border-dark-700 text-white px-6 py-3 rounded-xl">

// Ghost
<button className="text-dark-400 hover:text-white hover:bg-dark-800 px-4 py-2 rounded-lg">
```

#### Inputs

```tsx
<input className="w-full bg-dark-900 border border-dark-700 rounded-xl px-4 py-3 text-white placeholder:text-dark-500 focus:border-bitcoin-500 focus:ring-1 focus:ring-bitcoin-500/50" />
```

---

## Mobile Styling (React Native)

### Theme Hook

```typescript
import { useTheme } from '@/hooks/useTheme';

function MyComponent() {
  const { theme, isDark } = useTheme();
  
  return (
    <View style={{ backgroundColor: theme.background }}>
      <Text style={{ color: theme.text.primary }}>Hello</Text>
    </View>
  );
}
```

### Theme Objects

```typescript
// Dark theme
export const darkTheme = {
  background: '#0A0A0A',
  card: '#171717',
  cardBorder: '#262626',
  text: {
    primary: '#FFFFFF',
    secondary: '#A3A3A3',
    tertiary: '#737373',
  },
  primary: '#F7931A',
  primaryMuted: 'rgba(247, 147, 26, 0.2)',
};

// Light theme
export const lightTheme = {
  background: '#FAFAFA',
  card: '#FFFFFF',
  cardBorder: '#E5E5E5',
  text: {
    primary: '#171717',
    secondary: '#525252',
    tertiary: '#737373',
  },
  primary: '#F7931A',
  primaryMuted: 'rgba(247, 147, 26, 0.15)',
};
```

### Spacing & Border Radius

```typescript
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
```

### StyleSheet Pattern

```typescript
const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.dark[900],
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.dark[800],
    padding: spacing.md,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
  },
});

// Usage with theme
<View style={[styles.card, { backgroundColor: theme.card }]}>
```

---

## Typography

### Web

```css
/* Font family */
font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;

/* Scale */
text-2xs: 0.625rem  /* 10px */
text-xs:  0.75rem   /* 12px */
text-sm:  0.875rem  /* 14px */
text-base: 1rem     /* 16px */
text-lg:  1.125rem  /* 18px */
text-xl:  1.25rem   /* 20px */
text-2xl: 1.5rem    /* 24px */
text-3xl: 1.875rem  /* 30px */
```

### Mobile

```typescript
export const typography = {
  h1: { fontSize: 32, fontWeight: '700', lineHeight: 40 },
  h2: { fontSize: 24, fontWeight: '700', lineHeight: 32 },
  h3: { fontSize: 20, fontWeight: '600', lineHeight: 28 },
  body: { fontSize: 16, fontWeight: '400', lineHeight: 24 },
  caption: { fontSize: 14, fontWeight: '400', lineHeight: 20 },
  small: { fontSize: 12, fontWeight: '400', lineHeight: 16 },
};
```

---

## Animations

### Web (Framer Motion)

```tsx
// Fade in
<motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  transition={{ duration: 0.3 }}
/>

// Slide up
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
/>

// Staggered children
const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

<motion.div variants={container} initial="hidden" animate="show">
  {items.map(i => <motion.div key={i} variants={item} />)}
</motion.div>
```

### Tailwind Animations

```css
/* Custom animations in tailwind.config.js */
animation: {
  'fade-in': 'fadeIn 0.3s ease-out',
  'slide-up': 'slideUp 0.3s ease-out',
  'scale-in': 'scaleIn 0.2s ease-out',
  'shimmer': 'shimmer 2s infinite',
}
```

### Mobile (Reanimated)

```tsx
import Animated, { FadeIn, SlideInRight } from 'react-native-reanimated';

<Animated.View entering={FadeIn.duration(300)}>
  {/* Content */}
</Animated.View>

<Animated.View entering={SlideInRight.delay(100)}>
  {/* Content */}
</Animated.View>
```

---

## Dark/Light Mode

### Web Implementation

```tsx
// Apply theme class to document
useEffect(() => {
  const root = document.documentElement;
  root.classList.remove('light', 'dark');
  
  if (theme === 'system') {
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark' : 'light';
    root.classList.add(systemTheme);
  } else {
    root.classList.add(theme);
  }
}, [theme]);
```

### CSS Variables (Optional)

```css
:root {
  --color-background: #0A0A0A;
  --color-card: #171717;
}

.light {
  --color-background: #FAFAFA;
  --color-card: #FFFFFF;
}
```

### Mobile Implementation

```tsx
const { theme, isDark } = useTheme();

<View style={{ backgroundColor: theme.background }}>
  <Text style={{ color: theme.text.primary }}>
    Content
  </Text>
</View>
```


