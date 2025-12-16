import { Redirect } from 'expo-router';
import { useAuthStore } from '@satsight/shared';
import { View, ActivityIndicator } from 'react-native';
import { colors } from '../src/constants/theme';

export default function Index() {
  const { isAuthenticated, isLoading } = useAuthStore();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.dark[950] }}>
        <ActivityIndicator size="large" color={colors.bitcoin[500]} />
      </View>
    );
  }

  if (isAuthenticated) {
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/(auth)/login" />;
}


