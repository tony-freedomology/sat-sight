import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSettingsStore, centsToSats, formatSats, formatCurrency, CATEGORY_COLORS, CATEGORY_LABELS } from '@satsight/shared';
import { colors, spacing, borderRadius, typography } from '../../src/constants/theme';
import { useTheme } from '../../src/hooks/useTheme';

const { width } = Dimensions.get('window');

// Mock data
const mockData = {
  netWorth: 2500000,
  netWorthChange: 5.2,
  monthlySpending: 350000,
  monthlyIncome: 750000,
  recentTransactions: [
    { id: '1', name: 'Whole Foods', amount: 12500, category: 'food_and_drink', date: 'Today' },
    { id: '2', name: 'Netflix', amount: 1599, category: 'entertainment', date: 'Yesterday' },
    { id: '3', name: 'Shell Gas', amount: 5800, category: 'transportation', date: 'Yesterday' },
    { id: '4', name: 'Amazon', amount: 8999, category: 'shopping', date: '2 days ago' },
  ],
  accounts: [
    { id: '1', name: 'Chase Checking', balance: 850000, type: 'checking' },
    { id: '2', name: 'Ally Savings', balance: 1200000, type: 'savings' },
  ],
};

export default function HomeScreen() {
  const { theme, isDark } = useTheme();
  const { currency, btcPriceUsd, toggleCurrency } = useSettingsStore();

  const formatAmount = (cents: number) => {
    if (currency === 'sats') {
      return formatSats(centsToSats(cents, btcPriceUsd), true);
    }
    return formatCurrency(cents, { compact: true });
  };

  const isPositive = mockData.netWorthChange >= 0;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: theme.text.secondary }]}>Good morning</Text>
            <Text style={[styles.title, { color: theme.text.primary }]}>Dashboard</Text>
          </View>
          <View style={styles.headerActions}>
            {/* Currency toggle */}
            <TouchableOpacity style={styles.currencyToggle} onPress={toggleCurrency}>
              <Text style={styles.currencyText}>
                {currency === 'sats' ? '₿ sats' : '$ USD'}
              </Text>
              <Ionicons name="swap-horizontal" size={16} color={colors.bitcoin[500]} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Net Worth Card */}
        <View style={styles.netWorthCard}>
          <View style={styles.netWorthGlow} />
          <Text style={styles.netWorthLabel}>Net Worth</Text>
          <Text style={styles.netWorthValue}>{formatAmount(mockData.netWorth)}</Text>
          <View style={styles.netWorthChange}>
            <Ionicons
              name={isPositive ? 'trending-up' : 'trending-down'}
              size={16}
              color={isPositive ? colors.success : colors.error}
            />
            <Text style={[styles.changeText, { color: isPositive ? colors.success : colors.error }]}>
              {isPositive ? '+' : ''}{mockData.netWorthChange}% this month
            </Text>
          </View>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
            <View style={styles.statHeader}>
              <Ionicons name="arrow-up" size={16} color={colors.error} />
              <Text style={[styles.statLabel, { color: theme.text.secondary }]}>Spending</Text>
            </View>
            <Text style={[styles.statValue, { color: theme.text.primary }]}>
              {formatAmount(mockData.monthlySpending)}
            </Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
            <View style={styles.statHeader}>
              <Ionicons name="arrow-down" size={16} color={colors.success} />
              <Text style={[styles.statLabel, { color: theme.text.secondary }]}>Income</Text>
            </View>
            <Text style={[styles.statValue, { color: theme.text.primary }]}>
              {formatAmount(mockData.monthlyIncome)}
            </Text>
          </View>
        </View>

        {/* Recent Transactions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text.primary }]}>Recent Transactions</Text>
            <TouchableOpacity>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
            {mockData.recentTransactions.map((transaction, index) => (
              <View
                key={transaction.id}
                style={[
                  styles.transactionItem,
                  index < mockData.recentTransactions.length - 1 && styles.transactionBorder,
                ]}
              >
                <View
                  style={[
                    styles.transactionIcon,
                    { backgroundColor: `${CATEGORY_COLORS[transaction.category]}20` },
                  ]}
                >
                  <View
                    style={[
                      styles.transactionDot,
                      { backgroundColor: CATEGORY_COLORS[transaction.category] },
                    ]}
                  />
                </View>
                <View style={styles.transactionInfo}>
                  <Text style={[styles.transactionName, { color: theme.text.primary }]}>
                    {transaction.name}
                  </Text>
                  <Text style={[styles.transactionDate, { color: theme.text.tertiary }]}>
                    {transaction.date}
                  </Text>
                </View>
                <Text style={[styles.transactionAmount, { color: theme.text.primary }]}>
                  -{formatAmount(transaction.amount)}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Accounts */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text.primary }]}>Accounts</Text>
            <TouchableOpacity>
              <Text style={styles.seeAll}>Manage</Text>
            </TouchableOpacity>
          </View>
          {mockData.accounts.map((account) => (
            <View
              key={account.id}
              style={[styles.accountCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}
            >
              <View style={styles.accountIcon}>
                <Ionicons
                  name={account.type === 'checking' ? 'card' : 'wallet'}
                  size={20}
                  color={account.type === 'checking' ? colors.info : colors.success}
                />
              </View>
              <View style={styles.accountInfo}>
                <Text style={[styles.accountName, { color: theme.text.primary }]}>{account.name}</Text>
                <Text style={[styles.accountType, { color: theme.text.tertiary }]}>
                  {account.type.charAt(0).toUpperCase() + account.type.slice(1)}
                </Text>
              </View>
              <Text style={[styles.accountBalance, { color: theme.text.primary }]}>
                {formatAmount(account.balance)}
              </Text>
            </View>
          ))}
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
    alignItems: 'flex-start',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  greeting: {
    fontSize: 14,
    marginBottom: 4,
  },
  title: {
    ...typography.h2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  currencyToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: `${colors.bitcoin[500]}15`,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: borderRadius.md,
  },
  currencyText: {
    color: colors.bitcoin[500],
    fontWeight: '600',
    fontSize: 14,
  },
  netWorthCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    backgroundColor: colors.dark[900],
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: `${colors.bitcoin[500]}30`,
    overflow: 'hidden',
  },
  netWorthGlow: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 150,
    height: 150,
    backgroundColor: colors.bitcoin[500],
    opacity: 0.1,
    borderRadius: 75,
  },
  netWorthLabel: {
    color: colors.dark[400],
    fontSize: 14,
    marginBottom: 4,
  },
  netWorthValue: {
    color: '#fff',
    fontSize: 36,
    fontWeight: '700',
    marginBottom: 8,
  },
  netWorthChange: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  changeText: {
    fontSize: 14,
    fontWeight: '500',
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  statCard: {
    flex: 1,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 13,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  section: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.h3,
  },
  seeAll: {
    color: colors.bitcoin[500],
    fontWeight: '600',
    fontSize: 14,
  },
  card: {
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.md,
  },
  transactionBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.dark[800],
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  transactionDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionName: {
    fontWeight: '600',
    marginBottom: 2,
  },
  transactionDate: {
    fontSize: 12,
  },
  transactionAmount: {
    fontWeight: '600',
  },
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    marginBottom: spacing.sm,
    gap: spacing.md,
  },
  accountIcon: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    backgroundColor: `${colors.info}15`,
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
  accountType: {
    fontSize: 12,
  },
  accountBalance: {
    fontWeight: '700',
    fontSize: 16,
  },
});


