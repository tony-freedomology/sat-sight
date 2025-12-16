# Mobile Development

The SatSight mobile app is built with React Native and Expo.

## Tech Stack

| Library | Purpose |
|---------|---------|
| Expo 50 | Development framework |
| Expo Router 3 | File-based routing |
| React Native 0.73 | Core framework |
| Reanimated 3 | Animations |
| Victory Native | Charts |
| Expo Secure Store | Secure token storage |

## Project Structure

```
apps/mobile/
├── app/                    # Expo Router pages
│   ├── _layout.tsx         # Root layout
│   ├── index.tsx           # Entry point (redirect)
│   ├── (auth)/             # Auth screens
│   │   ├── _layout.tsx
│   │   ├── login.tsx
│   │   └── signup.tsx
│   └── (tabs)/             # Main app tabs
│       ├── _layout.tsx
│       ├── index.tsx       # Dashboard
│       ├── transactions.tsx
│       ├── accounts.tsx
│       ├── budgets.tsx
│       └── settings.tsx
├── src/
│   ├── constants/
│   │   └── theme.ts        # Colors, spacing, typography
│   └── hooks/
│       └── useTheme.ts     # Theme hook
├── assets/                 # Images, fonts
├── app.json                # Expo config
└── package.json
```

## Getting Started

### Prerequisites

```bash
# Install Expo CLI
npm install -g expo-cli

# Install dependencies
cd apps/mobile
pnpm install
```

### Run Development Server

```bash
# From root
pnpm dev:mobile

# Or from apps/mobile
npx expo start
```

### Running on Devices

| Platform | Command |
|----------|---------|
| iOS Simulator | Press `i` in terminal |
| Android Emulator | Press `a` in terminal |
| Physical Device | Scan QR with Expo Go |

## Expo Router

SatSight uses file-based routing with Expo Router.

### Route Structure

```
app/
├── _layout.tsx        → Root layout (providers)
├── index.tsx          → / (redirects based on auth)
├── (auth)/
│   ├── _layout.tsx    → Auth group layout
│   ├── login.tsx      → /login
│   └── signup.tsx     → /signup
└── (tabs)/
    ├── _layout.tsx    → Tab navigator
    ├── index.tsx      → / (Dashboard tab)
    ├── transactions.tsx → /transactions
    └── settings.tsx   → /settings
```

### Navigation

```typescript
import { router, Link } from 'expo-router';

// Programmatic navigation
router.push('/transactions');
router.replace('/(tabs)');  // Replace in stack
router.back();              // Go back

// Link component
<Link href="/login" asChild>
  <TouchableOpacity>
    <Text>Sign In</Text>
  </TouchableOpacity>
</Link>
```

### Layouts

```typescript
// app/_layout.tsx (Root)
export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(tabs)" />
          </Stack>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

// app/(tabs)/_layout.tsx (Tab Navigator)
export default function TabLayout() {
  return (
    <Tabs>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="transactions" options={{ title: 'Transactions' }} />
    </Tabs>
  );
}
```

## Theming

### Theme Constants

```typescript
// src/constants/theme.ts
export const colors = {
  bitcoin: { 500: '#F7931A', ... },
  dark: { 950: '#0A0A0A', ... },
  success: '#22C55E',
  error: '#EF4444',
};

export const spacing = {
  xs: 4, sm: 8, md: 16, lg: 24, xl: 32,
};

export const borderRadius = {
  sm: 8, md: 12, lg: 16, xl: 20,
};
```

### Using Theme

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

### StyleSheet Pattern

```typescript
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  card: {
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
  },
});

// Dynamic styles with theme
<View style={[styles.card, { 
  backgroundColor: theme.card, 
  borderColor: theme.cardBorder 
}]}>
```

## State Management

Mobile uses the same shared stores as web.

```typescript
import { useAuthStore, useSettingsStore } from '@satsight/shared';

function App() {
  const { isAuthenticated } = useAuthStore();
  const { currency, toggleCurrency } = useSettingsStore();
  
  // ...
}
```

## Secure Storage

Use Expo Secure Store for sensitive data:

```typescript
import * as SecureStore from 'expo-secure-store';

// Save
await SecureStore.setItemAsync('token', accessToken);

// Retrieve
const token = await SecureStore.getItemAsync('token');

// Delete
await SecureStore.deleteItemAsync('token');
```

## Platform-Specific Code

```typescript
import { Platform } from 'react-native';

// Conditional styling
const styles = StyleSheet.create({
  container: {
    paddingTop: Platform.OS === 'ios' ? 20 : 0,
  },
});

// Platform-specific components
{Platform.OS === 'ios' ? (
  <BlurView />
) : (
  <View style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} />
)}
```

## Charts (Victory Native)

```typescript
import { VictoryChart, VictoryLine, VictoryArea } from 'victory-native';

<VictoryChart>
  <VictoryArea
    data={data}
    style={{
      data: {
        fill: colors.bitcoin[500],
        fillOpacity: 0.2,
        stroke: colors.bitcoin[500],
      },
    }}
  />
</VictoryChart>
```

## Animations (Reanimated)

```typescript
import Animated, { 
  FadeIn, 
  SlideInRight,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

// Entering animations
<Animated.View entering={FadeIn.duration(300)}>

// Custom animated styles
const animatedStyle = useAnimatedStyle(() => ({
  transform: [{ scale: withSpring(isPressed ? 0.95 : 1) }],
}));
```

## Building for Production

### iOS

```bash
# Build for iOS
eas build --platform ios

# Submit to App Store
eas submit --platform ios
```

### Android

```bash
# Build for Android
eas build --platform android

# Submit to Play Store
eas submit --platform android
```

### EAS Build Configuration

```json
// eas.json
{
  "build": {
    "production": {
      "ios": {
        "resourceClass": "m1-medium"
      },
      "android": {
        "buildType": "apk"
      }
    }
  }
}
```

## Environment Variables

Use `expo-constants` for runtime config:

```typescript
// app.config.js
export default {
  expo: {
    extra: {
      supabaseUrl: process.env.SUPABASE_URL,
      supabaseAnonKey: process.env.SUPABASE_ANON_KEY,
    },
  },
};

// Access in code
import Constants from 'expo-constants';
const { supabaseUrl } = Constants.expoConfig.extra;
```


