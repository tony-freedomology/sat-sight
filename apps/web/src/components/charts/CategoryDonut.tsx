import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { CATEGORY_COLORS, CATEGORY_LABELS, type SpendingByCategory } from '@satsight/shared';
import { useDisplayAmount } from '../../hooks/useBtcPrice';

interface CategoryDonutProps {
  data: SpendingByCategory[];
}

export function CategoryDonut({ data }: CategoryDonutProps) {
  const { formatAmount } = useDisplayAmount();

  const chartData = data.map((item) => ({
    name: CATEGORY_LABELS[item.category] || item.category,
    value: item.amount_cents,
    color: CATEGORY_COLORS[item.category] || CATEGORY_COLORS.other,
    percentage: item.percentage,
  }));

  return (
    <div className="flex flex-col">
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={80}
              paddingAngle={2}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#171717',
                border: '1px solid #262626',
                borderRadius: '12px',
                padding: '12px',
              }}
              formatter={(value: number) => [formatAmount(value), 'Amount']}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="space-y-2 mt-4">
        {chartData.slice(0, 5).map((item, index) => (
          <div key={index} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-sm text-dark-300">{item.name}</span>
            </div>
            <span className="text-sm font-medium text-white">
              {Math.round(item.percentage * 100)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}


