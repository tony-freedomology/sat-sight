import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSettingsStore, centsToSats, formatSats, formatCurrency, CATEGORY_COLORS, CATEGORY_LABELS } from '@satsight/shared';
import { colors, spacing, borderRadius, typography } from '../../src/constants/theme';
import { useTheme } from '../../src/hooks/useTheme';

const mockBudgets = [
  { id: '1', category: 'food_and_drink', amount: 80000, spent: 65000 },
  { id: '2', category: 'transportation', amount: 50000, spent: 35000 },
  { id: '3', category: 'entertainment', amount: 30000, spent: 28000 },
  { id: '4', category: 'shopping', amount: 40000, spent: 55000 },
  { id: '5', category: 'bills_and_utilities', amount: 150000, spent: 145000 },
];

export default function BudgetsScreen() {
  const { theme, isDark } = useTheme();
  const { currency, btcPriceUsd } = useSettingsStore();

  const formatAmount = (cents: number) => {
    if (currency === 'sats') {
      return formatSats(centsToSats(cents, btcPriceUsd), true);
    }
    return formatCurrency(cents, { compact: true });
  };

  const totalBudget = mockBudgets.reduce((sum, b) => sum + b.amount, 0);
  const totalSpent = mockBudgets.reduce((sum, b) => sum + b.spent, 0);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text.primary }]}>Budgets</Text>
          <TouchableOpacity style={styles.addButton}>
            <Ionicons name="add" size={24} color={colors.bitcoin[500]} />
          </TouchableOpacity>
        </View>

        {/* Summary */}
        <View style={styles.summaryContainer}>
          <View style={[styles.summaryCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
            <View style={styles.summaryRow}>
              <View>
                <Text style={[styles.summaryLabel, { color: theme.text.secondary }]}>Spent this month</Text>
                <Text style={[styles.summaryValue, { color: colors.bitcoin[500] }]}>{formatAmount(totalSpent)}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[styles.summaryLabel, { color: theme.text.secondary }]}>Budget</Text>
                <Text style={[styles.summaryValue, { color: theme.text.primary }]}>{formatAmount(totalBudget)}</Text>
              </View>
            </View>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.min((totalSpent / totalBudget) * 100, 100)}%`,
                    backgroundColor: totalSpent > totalBudget ? colors.error : colors.bitcoin[500],
                  },
                ]}
              />
            </View>
            <Text style={[styles.progressText, { color: theme.text.tertiary }]}>
              {Math.round((totalSpent / totalBudget) * 100)}% of monthly budget used
            </Text>
          </View>
        </View>

        {/* Budget Items */}
        <View style={styles.budgetsContainer}>
          {mockBudgets.map((budget) => {
            const percentage = (budget.spent / budget.amount) * 100;
            const isOver = percentage > 100;
            const color = CATEGORY_COLORS[budget.category] || colors.dark[500];

            return (
              <TouchableOpacity
                key={budget.id}
                style={[styles.budgetCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}
              >
                <View style={styles.budgetHeader}>
                  <View style={[styles.budgetIcon, { backgroundColor: `${color}20` }]}>
                    <View style={[styles.budgetDot, { backgroundColor: color }]} />
                  </View>
                  <View style={styles.budgetInfo}>
                    <Text style={[styles.budgetName, { color: theme.text.primary }]}>
                      {CATEGORY_LABELS[budget.category]}
                    </Text>
                    <Text style={[styles.budgetPeriod, { color: theme.text.tertiary }]}>Monthly</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[styles.budgetAmount, { color: theme.text.primary }]}>
                      {formatAmount(budget.spent)}
                    </Text>
                    <Text style={[styles.budgetLimit, { color: theme.text.tertiary }]}>
                      / {formatAmount(budget.amount)}
                    </Text>
                  </View>
                </View>

                <View style={[styles.budgetProgress, { backgroundColor: isDark ? colors.dark[800] : colors.dark[200] }]}>
                  <View
                    style={[
                      styles.budgetProgressFill,
                      {
                        width: `${Math.min(percentage, 100)}%`,
                        backgroundColor: isOver ? colors.error : percentage > 80 ? colors.warning : color,
                      },
                    ]}
                  />
                </View>

                <View style={styles.budgetFooter}>
                  <Text
                    style={[
                      styles.budgetPercentage,
                      { color: isOver ? colors.error : percentage > 80 ? colors.warning : colors.success },
                    ]}
                  >
                    {Math.round(percentage)}% used
                  </Text>
                  {isOver && (
                    <Text style={styles.overBudget}>
                      Over by {formatAmount(budget.spent - budget.amount)}
                    </Text>
                  )}
                </View>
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
  summaryContainer: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  summaryCard: {
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    padding: spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  summaryLabel: {
    fontSize: 13,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  progressBar: {
    height: 8,
    backgroundColor: colors.dark[800],
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    textAlign: 'center',
  },
  budgetsContainer: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  budgetCard: {
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    padding: spacing.md,
  },
  budgetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  budgetIcon: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  budgetDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  budgetInfo: {
    flex: 1,
  },
  budgetName: {
    fontWeight: '600',
    marginBottom: 2,
  },
  budgetPeriod: {
    fontSize: 12,
  },
  budgetAmount: {
    fontWeight: '700',
    fontSize: 16,
  },
  budgetLimit: {
    fontSize: 12,
  },
  budgetProgress: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  budgetProgressFill: {
    height: '100%',
    borderRadius: 3,
  },
  budgetFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  budgetPercentage: {
    fontSize: 13,
    fontWeight: '600',
  },
  overBudget: {
    fontSize: 12,
    color: colors.error,
  },
});


