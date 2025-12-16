import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useSettingsStore, centsToSats, formatSats, formatCurrency } from '@satsight/shared';

const data = [
  { month: 'Jan', netWorth: 1800000 },
  { month: 'Feb', netWorth: 1950000 },
  { month: 'Mar', netWorth: 1900000 },
  { month: 'Apr', netWorth: 2100000 },
  { month: 'May', netWorth: 2200000 },
  { month: 'Jun', netWorth: 2150000 },
  { month: 'Jul', netWorth: 2300000 },
  { month: 'Aug', netWorth: 2250000 },
  { month: 'Sep', netWorth: 2400000 },
  { month: 'Oct', netWorth: 2350000 },
  { month: 'Nov', netWorth: 2450000 },
  { month: 'Dec', netWorth: 2500000 },
];

export function NetWorthChart() {
  const { currency, btcPriceUsd } = useSettingsStore();

  const formatValue = (value: number) => {
    if (currency === 'sats') {
      return formatSats(centsToSats(value, btcPriceUsd), true);
    }
    return formatCurrency(value, { compact: true });
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="netWorthGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#F7931A" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#F7931A" stopOpacity={0} />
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
          formatter={(value: number) => [formatValue(value), 'Net Worth']}
        />
        <Line
          type="monotone"
          dataKey="netWorth"
          stroke="#F7931A"
          strokeWidth={3}
          dot={false}
          activeDot={{ r: 6, fill: '#F7931A', stroke: '#171717', strokeWidth: 2 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}


