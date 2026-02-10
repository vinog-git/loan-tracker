import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { calculateEMISchedule } from '@/utils/loanCalculations';
import type { LoanSubmission } from '@/types';

interface TenurePlotWidgetProps {
  loan: LoanSubmission;
}

function findNumericValue(values: Record<string, any>, ...keys: string[]): number {
  for (const key of keys) {
    for (const [k, v] of Object.entries(values)) {
      if (k.toLowerCase().includes(key.toLowerCase()) && typeof v === 'number' && v > 0) {
        return v;
      }
    }
  }
  return 0;
}

function getCSSVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export function TenurePlotWidget({ loan }: TenurePlotWidgetProps) {
  const values = loan.values;
  const principal = findNumericValue(values, 'amount', 'principal', 'loan');
  const rate = findNumericValue(values, 'rate', 'interest');
  const tenure = findNumericValue(values, 'tenure', 'months', 'term', 'period');

  const colors = useMemo(() => ({
    grid: getCSSVar('--chart-grid'),
    axis: getCSSVar('--chart-axis'),
    tooltipBg: getCSSVar('--chart-tooltip-bg'),
    tooltipBorder: getCSSVar('--chart-tooltip-border'),
    tooltipText: getCSSVar('--chart-tooltip-text'),
    emi: getCSSVar('--chart-1'),
    interest: getCSSVar('--chart-3'),
  }), [document.documentElement.className]);

  if (!principal || !tenure) {
    return (
      <div className="text-sm text-muted-foreground text-center py-8">
        Loan data must include amount and tenure fields to generate chart.
      </div>
    );
  }

  const schedule = calculateEMISchedule(principal, rate, tenure);

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={schedule} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} />
        <XAxis dataKey="month" stroke={colors.axis} fontSize={12} label={{ value: 'Month', position: 'insideBottom', offset: -2 }} />
        <YAxis stroke={colors.axis} fontSize={12} />
        <Tooltip
          contentStyle={{
            backgroundColor: colors.tooltipBg,
            border: `1px solid ${colors.tooltipBorder}`,
            borderRadius: '6px',
            color: colors.tooltipText,
          }}
          labelStyle={{ color: colors.tooltipText }}
          formatter={(value: number, name: string) => [
            `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            name,
          ]}
          labelFormatter={(label) => `Month ${label}`}
        />
        <Legend />
        <Line type="monotone" dataKey="emi" name="Total EMI" stroke={colors.emi} strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="principal" name="Principal" stroke="#4caf50" strokeWidth={1.5} dot={false} />
        <Line type="monotone" dataKey="interest" name="Interest" stroke={colors.interest} strokeWidth={1.5} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
