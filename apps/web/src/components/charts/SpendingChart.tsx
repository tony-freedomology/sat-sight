import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useSettingsStore, centsToSats, formatSats, formatCurrency } from '@satsight/shared';

const data = [
  { month: 'Jul', spending: 320000, income: 750000 },
  { month: 'Aug', spending: 380000, income: 750000 },
  { month: 'Sep', spending: 290000, income: 780000 },
  { month: 'Oct', spending: 420000, income: 750000 },
  { month: 'Nov', spending: 360000, income: 750000 },
  { month: 'Dec', spending: 350000, income: 750000 },
];

export function SpendingChart() {
  const { currency, btcPriceUsd } = useSettingsStore();

  const formatValue = (value: number) => {
    if (currency === 'sats') {
      return formatSats(centsToSats(value, btcPriceUsd), true);
    }
    return formatCurrency(value, { compact: true });
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="spendingGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#F7931A" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#F7931A" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#22C55E" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
        <XAxis
          dataKey="month"
          axisLine={false}
          tickLine={false}
          tick={{ fill: '#737373', fontSize: 12 }}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fill: '#737373', fontSize: 12 }}
          tickFormatter={formatValue}
          width={80}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#171717',
            border: '1px solid #262626',
            borderRadius: '12px',
            padding: '12px',
          }}
          labelStyle={{ color: '#fff', marginBottom: '8px' }}
          formatter={(value: number, name: string) => [
            formatValue(value),
            name === 'spending' ? 'Spending' : 'Income',
          ]}
        />
        <Area
          type="monotone"
          dataKey="income"
          stroke="#22C55E"
          strokeWidth={2}
          fill="url(#incomeGradient)"
        />
        <Area
          type="monotone"
          dataKey="spending"
          stroke="#F7931A"
          strokeWidth={2}
          fill="url(#spendingGradient)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}


