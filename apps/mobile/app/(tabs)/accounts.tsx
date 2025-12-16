import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSettingsStore, centsToSats, formatSats, formatCurrency } from '@satsight/shared';
import { colors, spacing, borderRadius, typography } from '../../src/constants/theme';
import { useTheme } from '../../src/hooks/useTheme';

const mockAccounts = {
  checking: [
    { id: '1', name: 'Chase Checking', balance: 850000, mask: '4521' },
    { id: '2', name: 'Bank of America', balance: 125000, mask: '9876' },
  ],
  savings: [
    { id: '3', name: 'Ally Savings', balance: 1200000, mask: '8832' },
  ],
  credit: [
    { id: '4', name: 'Amex Platinum', balance: -45000, mask: '1004' },
  ],
};

export default function AccountsScreen() {
  const { theme, isDark } = useTheme();
  const { currency, btcPriceUsd } = useSettingsStore();

  const formatAmount = (cents: number) => {
    if (currency === 'sats') {
      return formatSats(centsToSats(Math.abs(cents), btcPriceUsd), true);
    }
    return formatCurrency(Math.abs(cents), { compact: true });
  };

  const totalAssets = [...mockAccounts.checking, ...mockAccounts.savings].reduce(
    (sum, acc) => sum + acc.balance,
    0
  );
  const totalLiabilities = mockAccounts.credit.reduce((sum, acc) => sum + Math.abs(acc.balance), 0);
  const netWorth = totalAssets - totalLiabilities;

  const renderAccountGroup = (title: string, accounts: typeof mockAccounts.checking, icon: string, color: string) => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: theme.text.secondary }]}>{title}</Text>
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
        {accounts.map((account, index) => (
          <TouchableOpacity
            key={account.id}
            style={[
              styles.accountItem,
              index < accounts.length - 1 && { borderBottomColor: theme.cardBorder, borderBottomWidth: 1 },
            ]}
          >
            <View style={[styles.accountIcon, { backgroundColor: `${color}15` }]}>
              <Ionicons name={icon as any} size={20} color={color} />
            </View>
            <View style={styles.accountInfo}>
              <Text style={[styles.accountName, { color: theme.text.primary }]}>{account.name}</Text>
              <Text style={[styles.accountMask, { color: theme.text.tertiary }]}>••••{account.mask}</Text>
            </View>
            <Text style={[styles.accountBalance, { color: account.balance < 0 ? colors.error : theme.text.primary }]}>
              {account.balance < 0 ? '-' : ''}{formatAmount(account.balance)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text.primary }]}>Accounts</Text>
          <TouchableOpacity style={styles.addButton}>
            <Ionicons name="add" size={24} color={colors.bitcoin[500]} />
          </TouchableOpacity>
        </View>

        {/* Summary Cards */}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, styles.summaryCardPrimary]}>
            <Text style={styles.summaryLabel}>Net Worth</Text>
            <Text style={styles.summaryValue}>{formatAmount(netWorth)}</Text>
          </View>
        </View>
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { backgroundColor: theme.card, borderColor: theme.cardBorder, borderWidth: 1 }]}>
            <View style={styles.summaryHeader}>
              <Ionicons name="trending-up" size={16} color={colors.success} />
              <Text style={[styles.summaryLabel, { color: theme.text.secondary }]}>Assets</Text>
            </View>
            <Text style={[styles.summaryValueSmall, { color: colors.success }]}>{formatAmount(totalAssets)}</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: theme.card, borderColor: theme.cardBorder, borderWidth: 1 }]}>
            <View style={styles.summaryHeader}>
              <Ionicons name="trending-down" size={16} color={colors.error} />
              <Text style={[styles.summaryLabel, { color: theme.text.secondary }]}>Liabilities</Text>
            </View>
            <Text style={[styles.summaryValueSmall, { color: colors.error }]}>{formatAmount(totalLiabilities)}</Text>
          </View>
        </View>

        {/* Account Groups */}
        {renderAccountGroup('Checking', mockAccounts.checking, 'card', colors.info)}
        {renderAccountGroup('Savings', mockAccounts.savings, 'wallet', colors.success)}
        {renderAccountGroup('Credit Cards', mockAccounts.credit, 'card', colors.bitcoin[500])}

        {/* Link Account CTA */}
        <View style={styles.section}>
          <TouchableOpacity style={[styles.linkCard, { borderColor: theme.cardBorder }]}>
            <Ionicons name="link" size={32} color={theme.text.tertiary} />
            <Text style={[styles.linkTitle, { color: theme.text.primary }]}>Connect More Accounts</Text>
            <Text style={[styles.linkSubtitle, { color: theme.text.tertiary }]}>
              Link bank accounts, credit cards, and investments
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  title: {
    ...typography.h2,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    backgroundColor: `${colors.bitcoin[500]}15`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  summaryRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  summaryCard: {
    flex: 1,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
  },
  summaryCardPrimary: {
    backgroundColor: colors.dark[900],
    borderWidth: 1,
    borderColor: `${colors.bitcoin[500]}30`,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  summaryLabel: {
    color: colors.dark[400],
    fontSize: 13,
  },
  summaryValue: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '700',
  },
  summaryValueSmall: {
    fontSize: 20,
    fontWeight: '700',
  },
  section: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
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
  accountItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.md,
  },
  accountIcon: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  accountInfo: {
    flex: 1,
  },
  accountName: {
    fontWeight: '600',
    marginBottom: 2,
  },
  accountMask: {
    fontSize: 12,
  },
  accountBalance: {
    fontWeight: '700',
    fontSize: 15,
  },
  linkCard: {
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderStyle: 'dashed',
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  linkTitle: {
    fontWeight: '600',
    fontSize: 16,
  },
  linkSubtitle: {
    fontSize: 13,
    textAlign: 'center',
  },
});


