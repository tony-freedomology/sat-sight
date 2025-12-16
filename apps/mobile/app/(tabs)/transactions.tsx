import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSettingsStore, centsToSats, formatSats, formatCurrency, CATEGORY_COLORS } from '@satsight/shared';
import { colors, spacing, borderRadius, typography } from '../../src/constants/theme';
import { useTheme } from '../../src/hooks/useTheme';

const mockTransactions = [
  { id: '1', name: 'Whole Foods', amount: 12500, category: 'food_and_drink', date: '2024-12-15' },
  { id: '2', name: 'Netflix', amount: 1599, category: 'entertainment', date: '2024-12-14' },
  { id: '3', name: 'Shell Gas', amount: 5800, category: 'transportation', date: '2024-12-14' },
  { id: '4', name: 'Amazon', amount: 8999, category: 'shopping', date: '2024-12-13' },
  { id: '5', name: 'Paycheck', amount: -250000, category: 'income', date: '2024-12-01' },
  { id: '6', name: 'Uber', amount: 2450, category: 'transportation', date: '2024-12-12' },
  { id: '7', name: 'Starbucks', amount: 650, category: 'food_and_drink', date: '2024-12-12' },
  { id: '8', name: 'Electric Bill', amount: 15000, category: 'bills_and_utilities', date: '2024-12-10' },
];

export default function TransactionsScreen() {
  const { theme, isDark } = useTheme();
  const { currency, btcPriceUsd } = useSettingsStore();

  const formatAmount = (cents: number) => {
    if (currency === 'sats') {
      return formatSats(centsToSats(Math.abs(cents), btcPriceUsd), true);
    }
    return formatCurrency(Math.abs(cents), { compact: false });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text.primary }]}>Transactions</Text>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <View style={[styles.searchInput, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <Ionicons name="search" size={20} color={theme.text.tertiary} />
          <TextInput
            style={[styles.searchText, { color: theme.text.primary }]}
            placeholder="Search transactions..."
            placeholderTextColor={theme.text.tertiary}
          />
        </View>
        <TouchableOpacity style={[styles.filterButton, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <Ionicons name="filter" size={20} color={theme.text.secondary} />
        </TouchableOpacity>
      </View>

      {/* Transactions List */}
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[styles.listCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          {mockTransactions.map((transaction, index) => {
            const isIncome = transaction.amount < 0;
            return (
              <TouchableOpacity
                key={transaction.id}
                style={[
                  styles.transactionItem,
                  index < mockTransactions.length - 1 && { borderBottomColor: theme.cardBorder, borderBottomWidth: 1 },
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
                <Text
                  style={[
                    styles.transactionAmount,
                    { color: isIncome ? colors.success : theme.text.primary },
                  ]}
                >
                  {isIncome ? '+' : '-'}{formatAmount(transaction.amount)}
                </Text>
              </TouchableOpacity>
            );
          })}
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
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  title: {
    ...typography.h2,
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  searchInput: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    height: 48,
    gap: spacing.sm,
  },
  searchText: {
    flex: 1,
    fontSize: 16,
  },
  filterButton: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listCard: {
    marginHorizontal: spacing.lg,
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
  transactionIcon: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  transactionDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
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
    fontWeight: '700',
    fontSize: 15,
  },
});


