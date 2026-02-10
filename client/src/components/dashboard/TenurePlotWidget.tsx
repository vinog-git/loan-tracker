import { useMemo } from 'react';
import {
  LineChart,
  BarChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { LoanSubmission, FormTemplate, ChartType } from '@/types';

interface TenurePlotWidgetProps {
  loan: LoanSubmission;
  chartType: ChartType;
  xAxisField: string;
  dataFields: string[];
  tooltipFields: string[];
  template: FormTemplate | null | undefined;
}

function getCSSVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

const COLORS = ['#e65100', '#4caf50', '#d32f2f', '#2196f3', '#ff9800', '#9c27b0', '#00bcd4', '#795548'];

export function TenurePlotWidget({ loan, chartType, xAxisField, dataFields, tooltipFields, template }: TenurePlotWidgetProps) {
  const fields = template?.fields || [];

  const getFieldLabel = (key: string) => {
    const field = fields.find((f) => f.fieldKey === key);
    return field?.fieldName || key;
  };

  const getFieldType = (key: string) => {
    const field = fields.find((f) => f.fieldKey === key);
    return field?.fieldType;
  };

  const formatValue = (val: any, key: string) => {
    const fieldType = getFieldType(key);
    if (val == null) return '—';
    if (fieldType === 'currency') return `₹${Number(val).toLocaleString('en-IN')}`;
    if (fieldType === 'boolean') return val ? 'Yes' : 'No';
    if (typeof val === 'number') return val.toLocaleString('en-IN');
    return String(val);
  };

  const colors = useMemo(() => ({
    grid: getCSSVar('--chart-grid'),
    axis: getCSSVar('--chart-axis'),
    tooltipBg: getCSSVar('--chart-tooltip-bg'),
    tooltipBorder: getCSSVar('--chart-tooltip-border'),
    tooltipText: getCSSVar('--chart-tooltip-text'),
  }), []);

  const values = loan.values;

  if (dataFields.length === 0) {
    return (
      <div className="text-sm text-muted-foreground text-center py-8">
        No data fields selected for this widget.
      </div>
    );
  }

  // Build chart data: one entry with the x-axis value and all data field values
  const chartData = [{
    xLabel: String(values[xAxisField] ?? getFieldLabel(xAxisField)),
    ...Object.fromEntries(dataFields.map((key) => [key, Number(values[key]) || 0])),
  }];

  // Tooltip extras from tooltipFields
  const tooltipExtras = tooltipFields
    .map((key) => {
      const field = fields.find((f) => f.fieldKey === key);
      if (!field) return null;
      return { label: field.fieldName, value: formatValue(values[key], key) };
    })
    .filter(Boolean) as { label: string; value: string }[];

  const tooltipStyle = {
    backgroundColor: colors.tooltipBg,
    border: `1px solid ${colors.tooltipBorder}`,
    borderRadius: '6px',
    color: colors.tooltipText,
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={tooltipStyle} className="p-2 text-xs space-y-0.5">
        <p className="font-medium">{label}</p>
        {payload.map((entry: any) => (
          <p key={entry.dataKey} style={{ color: entry.color }}>
            {getFieldLabel(entry.dataKey)}: {formatValue(entry.value, entry.dataKey)}
          </p>
        ))}
        {tooltipExtras.length > 0 && (
          <>
            <hr className="border-border my-1" />
            {tooltipExtras.map((e) => (
              <p key={e.label} className="text-muted-foreground">{e.label}: {e.value}</p>
            ))}
          </>
        )}
      </div>
    );
  };

  const commonProps = {
    data: chartData,
    margin: { top: 5, right: 20, left: 10, bottom: 5 },
  };

  const renderDataElements = () => {
    if (chartType === 'line') {
      return dataFields.map((key, i) => (
        <Line
          key={key}
          type="monotone"
          dataKey={key}
          name={getFieldLabel(key)}
          stroke={COLORS[i % COLORS.length]}
          strokeWidth={2}
          dot
        />
      ));
    }

    return dataFields.map((key, i) => (
      <Bar
        key={key}
        dataKey={key}
        name={getFieldLabel(key)}
        fill={COLORS[i % COLORS.length]}
        stackId={chartType === 'stacked-bar' ? 'stack' : undefined}
      />
    ));
  };

  const ChartComponent = chartType === 'line' ? LineChart : BarChart;

  return (
    <ResponsiveContainer width="100%" height={300}>
      <ChartComponent {...commonProps}>
        <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} />
        <XAxis dataKey="xLabel" stroke={colors.axis} fontSize={12} label={{ value: getFieldLabel(xAxisField), position: 'insideBottom', offset: -2 }} />
        <YAxis stroke={colors.axis} fontSize={12} />
        <Tooltip content={<CustomTooltip />} />
        <Legend />
        {renderDataElements()}
      </ChartComponent>
    </ResponsiveContainer>
  );
}
