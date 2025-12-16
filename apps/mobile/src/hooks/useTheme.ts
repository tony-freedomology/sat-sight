import { useColorScheme } from 'react-native';
import { useSettingsStore } from '@satsight/shared';
import { darkTheme, lightTheme } from '../constants/theme';

export function useTheme() {
  const systemColorScheme = useColorScheme();
  const { theme: userTheme } = useSettingsStore();

  const effectiveTheme =
    userTheme === 'system'
      ? systemColorScheme || 'dark'
      : userTheme;

  return {
    theme: effectiveTheme === 'dark' ? darkTheme : lightTheme,
    isDark: effectiveTheme === 'dark',
  };
}


