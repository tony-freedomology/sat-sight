import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSettingsStore, useAuthStore, getSupabase, isSupabaseInitialized } from '@satsight/shared';
import { colors, spacing, borderRadius, typography } from '../../src/constants/theme';
import { useTheme } from '../../src/hooks/useTheme';

export default function SettingsScreen() {
  const { theme, isDark } = useTheme();
  const { theme: themePreference, setTheme, currency, setCurrency } = useSettingsStore();
  const { profile, logout } = useAuthStore();

  const handleSignOut = async () => {
    if (isSupabaseInitialized()) {
      await getSupabase().auth.signOut();
    }
    logout();
    router.replace('/(auth)/login');
  };

  const SettingItem = ({
    icon,
    label,
    value,
    onPress,
    isDestructive = false,
  }: {
    icon: string;
    label: string;
    value?: string;
    onPress?: () => void;
    isDestructive?: boolean;
  }) => (
    <TouchableOpacity
      style={styles.settingItem}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={[styles.settingIcon, { backgroundColor: isDestructive ? `${colors.error}15` : theme.primaryMuted }]}>
        <Ionicons
          name={icon as any}
          size={20}
          color={isDestructive ? colors.error : colors.bitcoin[500]}
        />
      </View>
      <Text style={[styles.settingLabel, { color: isDestructive ? colors.error : theme.text.primary }]}>
        {label}
      </Text>
      {value && <Text style={[styles.settingValue, { color: theme.text.tertiary }]}>{value}</Text>}
      {onPress && !value && (
        <Ionicons name="chevron-forward" size={20} color={theme.text.tertiary} />
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text.primary }]}>Settings</Text>
        </View>

        {/* Profile Card */}
        <View style={styles.section}>
          <View style={[styles.profileCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
            <View style={styles.profileAvatar}>
              <Text style={styles.profileInitial}>
                {profile?.display_name?.[0]?.toUpperCase() || 'U'}
              </Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={[styles.profileName, { color: theme.text.primary }]}>
                {profile?.display_name || 'User'}
              </Text>
              <Text style={[styles.profilePlan, { color: theme.text.tertiary }]}>Free Plan</Text>
            </View>
            <TouchableOpacity>
              <Ionicons name="chevron-forward" size={20} color={theme.text.tertiary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Appearance */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text.secondary }]}>Appearance</Text>
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
            <View style={styles.settingItem}>
              <View style={[styles.settingIcon, { backgroundColor: theme.primaryMuted }]}>
                <Ionicons name={isDark ? 'moon' : 'sunny'} size={20} color={colors.bitcoin[500]} />
              </View>
              <Text style={[styles.settingLabel, { color: theme.text.primary }]}>Dark Mode</Text>
              <Switch
                value={themePreference === 'dark'}
                onValueChange={(value) => setTheme(value ? 'dark' : 'light')}
                trackColor={{ false: colors.dark[700], true: colors.bitcoin[500] }}
                thumbColor="#fff"
              />
            </View>
            <View style={[styles.divider, { backgroundColor: theme.cardBorder }]} />
            <View style={styles.settingItem}>
              <View style={[styles.settingIcon, { backgroundColor: theme.primaryMuted }]}>
                <Ionicons name="logo-bitcoin" size={20} color={colors.bitcoin[500]} />
              </View>
              <Text style={[styles.settingLabel, { color: theme.text.primary }]}>Default Currency</Text>
              <TouchableOpacity
                style={[styles.currencyToggle, { backgroundColor: isDark ? colors.dark[800] : colors.dark[200] }]}
                onPress={() => setCurrency(currency === 'sats' ? 'usd' : 'sats')}
              >
                <Text style={[styles.currencyText, { color: theme.text.primary }]}>
                  {currency === 'sats' ? '₿ Sats' : '$ USD'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Account */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text.secondary }]}>Account</Text>
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
            <SettingItem icon="person-outline" label="Edit Profile" onPress={() => {}} />
            <View style={[styles.divider, { backgroundColor: theme.cardBorder }]} />
            <SettingItem icon="shield-outline" label="Security" onPress={() => {}} />
            <View style={[styles.divider, { backgroundColor: theme.cardBorder }]} />
            <SettingItem icon="notifications-outline" label="Notifications" onPress={() => {}} />
          </View>
        </View>

        {/* Subscription */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text.secondary }]}>Subscription</Text>
          <TouchableOpacity style={[styles.upgradeCard, { borderColor: colors.bitcoin[500] }]}>
            <View style={styles.upgradeContent}>
              <Ionicons name="diamond" size={24} color={colors.bitcoin[500]} />
              <View style={styles.upgradeText}>
                <Text style={[styles.upgradeTitle, { color: theme.text.primary }]}>Upgrade to Premium</Text>
                <Text style={[styles.upgradeSubtitle, { color: theme.text.tertiary }]}>
                  Unlimited accounts, advanced analytics
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.bitcoin[500]} />
          </TouchableOpacity>
        </View>

        {/* Support */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text.secondary }]}>Support</Text>
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
            <SettingItem icon="help-circle-outline" label="Help Center" onPress={() => {}} />
            <View style={[styles.divider, { backgroundColor: theme.cardBorder }]} />
            <SettingItem icon="chatbubble-outline" label="Contact Us" onPress={() => {}} />
          </View>
        </View>

        {/* Danger Zone */}
        <View style={styles.section}>
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
            <SettingItem icon="log-out-outline" label="Sign Out" onPress={handleSignOut} isDestructive />
          </View>
        </View>

        <View style={{ height: spacing['2xl'] }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  title: {
    ...typography.h2,
  },
  section: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  card: {
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.md,
  },
  profileAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.bitcoin[500],
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInitial: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '700',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontWeight: '600',
    fontSize: 17,
    marginBottom: 2,
  },
  profilePlan: {
    fontSize: 13,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.md,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingLabel: {
    flex: 1,
    fontWeight: '500',
  },
  settingValue: {
    fontSize: 14,
  },
  divider: {
    height: 1,
    marginLeft: 64,
  },
  currencyToggle: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: borderRadius.sm,
  },
  currencyText: {
    fontWeight: '600',
    fontSize: 13,
  },
  upgradeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: borderRadius.lg,
    borderWidth: 1.5,
    padding: spacing.md,
    backgroundColor: `${colors.bitcoin[500]}08`,
  },
  upgradeContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  upgradeText: {
    flex: 1,
  },
  upgradeTitle: {
    fontWeight: '600',
    marginBottom: 2,
  },
  upgradeSubtitle: {
    fontSize: 13,
  },
});


