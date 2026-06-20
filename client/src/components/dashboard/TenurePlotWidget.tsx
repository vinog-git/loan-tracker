import { useMemo, useState } from 'react';
import {
  LineChart,
  BarChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from 'recharts';
import type { LoanSubmission, FormTemplate, ChartType, WidgetFieldMappings } from '@/types';

interface TenurePlotWidgetProps {
  loans: LoanSubmission[];
  chartType: ChartType;
  xAxisField: string;
  dataFields: string[];
  tooltipFields: string[];
  fieldMappings?: WidgetFieldMappings;
  template: FormTemplate | null | undefined;
}

function getCSSVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function getLoanColor(loan: LoanSubmission, template: FormTemplate | null | undefined): string {
  const key = template?.emiMappings?.color;
  if (key) {
    const val = loan.values[key];
    if (typeof val === 'string' && val.startsWith('#')) return val;
  }
  // Fallback: scan for any color-type field
  if (template) {
    const colorField = template.fields.find((f) => f.fieldType === 'color');
    if (colorField) {
      const val = loan.values[colorField.fieldKey];
      if (typeof val === 'string' && val.startsWith('#')) return val;
    }
  }
  return '#000000';
}

function getLoanLabel(loan: LoanSubmission, template: FormTemplate | null | undefined): string {
  const key = template?.emiMappings?.label;
  if (key) {
    const val = loan.values[key];
    if (val != null && val !== '') return String(val);
  }
  return loan.name;
}

function formatMonth(date: Date): string {
  return date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
}

function formatCurrency(val: number): string {
  return `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Compact Indian notation for Y-axis ticks: 30K, 5L, 1.2Cr */
function formatCompactINR(val: number): string {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  if (abs >= 1_00_00_000) {
    const v = abs / 1_00_00_000;
    return `${sign}${v % 1 === 0 ? v.toFixed(0) : v.toFixed(1)}Cr`;
  }
  if (abs >= 1_00_000) {
    const v = abs / 1_00_000;
    return `${sign}${v % 1 === 0 ? v.toFixed(0) : v.toFixed(1)}L`;
  }
  if (abs >= 1_000) {
    const v = abs / 1_000;
    return `${sign}${v % 1 === 0 ? v.toFixed(0) : v.toFixed(1)}K`;
  }
  return `${sign}${abs.toFixed(0)}`;
}

function monthsBetween(start: Date, end: Date): number {
  return (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
}

interface ScheduleEntry {
  emi: number;
  principalContrib: number;
  interestContrib: number;
  balance: number;
}

function buildSchedule(
  principal: number,
  annualRate: number,
  tenure: number,
  emiOverride?: number,
): ScheduleEntry[] {
  if (principal <= 0 || tenure <= 0) return [];

  const monthlyRate = annualRate / 100 / 12;
  let emi = emiOverride;
  if (!emi || emi <= 0) {
    if (monthlyRate === 0) {
      emi = principal / tenure;
    } else {
      const factor = Math.pow(1 + monthlyRate, tenure);
      emi = (principal * monthlyRate * factor) / (factor - 1);
    }
  }

  const schedule: ScheduleEntry[] = [];
  let balance = principal;

  for (let i = 0; i < tenure; i++) {
    const interestThisMonth = balance * monthlyRate;
    const principalThisMonth = emi - interestThisMonth;
    balance = Math.max(0, balance - principalThisMonth);

    schedule.push({
      emi: Math.round(emi * 100) / 100,
      principalContrib: Math.round(principalThisMonth * 100) / 100,
      interestContrib: Math.round(interestThisMonth * 100) / 100,
      balance: Math.round(balance * 100) / 100,
    });
  }

  return schedule;
}

/** Compute tenure for a loan from field mappings */
function getTenure(values: Record<string, any>, fieldMappings: WidgetFieldMappings): number {
  let tenure = 0;
  if (fieldMappings.unpaidInstallments) {
    tenure = Number(values[fieldMappings.unpaidInstallments]) || 0;
  }
  if (tenure <= 0 && fieldMappings.endDate && values[fieldMappings.endDate]) {
    const endDate = new Date(values[fieldMappings.endDate]);
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(endDate.getFullYear(), endDate.getMonth(), 1);
    tenure = monthsBetween(start, end);
  }
  return tenure;
}

export function TenurePlotWidget({ loans, chartType, xAxisField, dataFields, tooltipFields, fieldMappings: explicitMappings, template }: TenurePlotWidgetProps) {
  const fields = template?.fields || [];

  // Derive fieldMappings from template.emiMappings if not explicitly provided
  const fieldMappings = useMemo(() => {
    if (explicitMappings?.loanAmount) return explicitMappings;
    const emi = template?.emiMappings;
    if (!emi) return explicitMappings;
    return {
      loanAmount: emi.principalOutstanding,
      interestRate: emi.interestRate,
      unpaidInstallments: emi.unpaidInstallments,
      emi: emi.emi,
    } as WidgetFieldMappings;
  }, [explicitMappings, template]);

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
    if (fieldType === 'currency') return formatCurrency(Number(val));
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

  const [sliderIndex, setSliderIndex] = useState(0);

  const hasMappings = !!(
    fieldMappings?.loanAmount &&
    fieldMappings?.interestRate &&
    (fieldMappings?.endDate || fieldMappings?.unpaidInstallments)
  );

  // ── Build chart data ──────────────────────────────────────────────
  let chartData: Record<string, any>[] = [];
  let seriesKeys: { dataKey: string; name: string; color: string }[] = [];
  let isEmiSchedule = false;

  if (hasMappings) {
    isEmiSchedule = true;

    if (chartType === 'stacked-bar') {
      // ── Stacked bar: use first loan only ────────────────────────
      const loan = loans[0];
      const values = loan.values;
      const principal = Number(values[fieldMappings!.loanAmount!]) || 0;
      const rate = Number(values[fieldMappings!.interestRate!]) || 0;
      const emiVal = fieldMappings!.emi ? (Number(values[fieldMappings!.emi]) || undefined) : undefined;
      const tenure = getTenure(values, fieldMappings!);

      if (principal > 0 && tenure > 0) {
        const schedule = buildSchedule(principal, rate, tenure, emiVal);
        const startDate = new Date();
        const start = new Date(startDate.getFullYear(), startDate.getMonth(), 1);

        chartData = schedule.map((entry, i) => {
          const monthDate = new Date(start);
          monthDate.setMonth(monthDate.getMonth() + i);
          return {
            xLabel: formatMonth(monthDate),
            principalContrib: entry.principalContrib,
            interestContrib: entry.interestContrib,
            balance: entry.balance,
            emi: entry.emi,
          };
        });

        const loanColor = getLoanColor(loan, template);
        seriesKeys = [
          { dataKey: 'principalContrib', name: 'Principal Contribution', color: loanColor },
          { dataKey: 'interestContrib', name: 'Interest Contribution', color: '#666666' },
        ];
      }
    } else {
      // ── Line / bar: one series per loan ─────────────────────────
      // Build schedule for each loan
      const schedules: { loan: LoanSubmission; schedule: ScheduleEntry[] }[] = [];
      let maxTenure = 0;

      for (const loan of loans) {
        const values = loan.values;
        const principal = Number(values[fieldMappings!.loanAmount!]) || 0;
        const rate = Number(values[fieldMappings!.interestRate!]) || 0;
        const emiVal = fieldMappings!.emi ? (Number(values[fieldMappings!.emi]) || undefined) : undefined;
        const tenure = getTenure(values, fieldMappings!);

        if (principal > 0 && tenure > 0) {
          const schedule = buildSchedule(principal, rate, tenure, emiVal);
          schedules.push({ loan, schedule });
          if (tenure > maxTenure) maxTenure = tenure;
        }
      }

      if (schedules.length > 0) {
        const startDate = new Date();
        const start = new Date(startDate.getFullYear(), startDate.getMonth(), 1);

        // Build merged chart data: one row per month
        chartData = Array.from({ length: maxTenure }, (_, i) => {
          const monthDate = new Date(start);
          monthDate.setMonth(monthDate.getMonth() + i);
          const row: Record<string, any> = { xLabel: formatMonth(monthDate) };

          for (const { loan, schedule } of schedules) {
            const entry = schedule[i];
            if (entry) {
              row[`balance_${loan._id}`] = entry.balance;
              row[`emi_${loan._id}`] = entry.emi;
              row[`principalContrib_${loan._id}`] = entry.principalContrib;
              row[`interestContrib_${loan._id}`] = entry.interestContrib;
            }
          }

          return row;
        });

        // One series per loan
        seriesKeys = schedules.map(({ loan }, i) => ({
          dataKey: `balance_${loan._id}`,
          name: loans.length > 1 ? `${getLoanLabel(loan, template)}: Balance` : 'Outstanding Balance',
          color: getLoanColor(loan, template),
        }));
      }
    }
  } else {
    // ── Non-mapping modes: use first loan ─────────────────────────
    const loan = loans[0];
    const values = loan.values;

    if (getFieldType(xAxisField) === 'date' && values[xAxisField]) {
      const yValues = Object.fromEntries(dataFields.map((key) => [key, Number(values[key]) || 0]));
      const endDate = new Date(values[xAxisField]);
      const now = new Date();
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      const end = new Date(endDate.getFullYear(), endDate.getMonth(), 1);

      if (end <= start) {
        chartData = [{ xLabel: formatMonth(start), ...yValues }];
      } else {
        const cursor = new Date(start);
        while (cursor <= end) {
          chartData.push({ xLabel: formatMonth(cursor), ...yValues });
          cursor.setMonth(cursor.getMonth() + 1);
        }
      }
    } else {
      chartData = [{
        xLabel: String(values[xAxisField] ?? getFieldLabel(xAxisField)),
        ...Object.fromEntries(dataFields.map((key) => [key, Number(values[key]) || 0])),
      }];
    }

    seriesKeys = dataFields.map((key, i) => ({
      dataKey: key,
      name: getFieldLabel(key),
      color: '#000000',
    }));
  }

  if (chartData.length === 0) {
    return (
      <div className="text-sm text-muted-foreground text-center py-8">
        Could not generate chart. Check field mappings and submission values.
      </div>
    );
  }

  if (!isEmiSchedule && dataFields.length === 0) {
    return (
      <div className="text-sm text-muted-foreground text-center py-8">
        No data fields selected for this widget.
      </div>
    );
  }

  // ── Tooltip ────────────────────────────────────────────────────────
  const tooltipStyle = {
    backgroundColor: colors.tooltipBg,
    border: `1px solid ${colors.tooltipBorder}`,
    borderRadius: '6px',
    color: colors.tooltipText,
  };

  // Tooltip extras from user-selected tooltipFields (shown per loan)
  const tooltipExtrasPerLoan = loans.map((loan) =>
    tooltipFields
      .map((key) => {
        const field = fields.find((f) => f.fieldKey === key);
        if (!field) return null;
        return { label: field.fieldName, value: formatValue(loan.values[key], key) };
      })
      .filter(Boolean) as { label: string; value: string }[]
  );

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    const row = payload[0]?.payload;

    return (
      <div style={tooltipStyle} className="p-2 text-xs space-y-0.5">
        <p className="font-medium">{label}</p>

        {/* Plotted series values */}
        {payload.map((entry: any) => (
          entry.value != null && (
            <p key={entry.dataKey} style={{ color: entry.color }}>
              {entry.name}: {isEmiSchedule ? formatCurrency(entry.value) : formatValue(entry.value, entry.dataKey)}
            </p>
          )
        ))}

        {/* EMI schedule context per loan */}
        {isEmiSchedule && chartType !== 'stacked-bar' && row && loans.length > 1 && (
          <>
            <hr className="border-border my-1" />
            {loans.map((loan) => {
              const emi = row[`emi_${loan._id}`];
              const pc = row[`principalContrib_${loan._id}`];
              const ic = row[`interestContrib_${loan._id}`];
              if (emi == null) return null;
              return (
                <div key={loan._id} className="mt-1">
                  <p className="text-muted-foreground font-medium">{getLoanLabel(loan, template)}</p>
                  <p className="text-muted-foreground">EMI: {formatCurrency(emi)}</p>
                  <p className="text-muted-foreground">Principal: {formatCurrency(pc)}</p>
                  <p className="text-muted-foreground">Interest: {formatCurrency(ic)}</p>
                </div>
              );
            })}
          </>
        )}

        {/* Single loan EMI context */}
        {isEmiSchedule && loans.length === 1 && row && (
          <>
            <hr className="border-border my-1" />
            {chartType === 'stacked-bar' ? (
              <>
                <p className="text-muted-foreground">Outstanding Balance: {formatCurrency(row.balance)}</p>
                <p className="text-muted-foreground">EMI: {formatCurrency(row.emi)}</p>
              </>
            ) : (
              <>
                <p className="text-muted-foreground">EMI: {formatCurrency(row[`emi_${loans[0]._id}`])}</p>
                <p className="text-muted-foreground">Principal: {formatCurrency(row[`principalContrib_${loans[0]._id}`])}</p>
                <p className="text-muted-foreground">Interest: {formatCurrency(row[`interestContrib_${loans[0]._id}`])}</p>
              </>
            )}
          </>
        )}

        {/* User-selected tooltip fields */}
        {tooltipExtrasPerLoan.some((extras) => extras.length > 0) && (
          <>
            <hr className="border-border my-1" />
            {loans.map((loan, i) => {
              const extras = tooltipExtrasPerLoan[i];
              if (extras.length === 0) return null;
              return (
                <div key={loan._id} className="mt-1">
                  {loans.length > 1 && <p className="text-muted-foreground font-medium">{getLoanLabel(loan, template)}</p>}
                  {extras.map((e) => (
                    <p key={e.label} className="text-muted-foreground">{e.label}: {e.value}</p>
                  ))}
                </div>
              );
            })}
          </>
        )}
      </div>
    );
  };

  // ── Render ─────────────────────────────────────────────────────────
  const commonProps = {
    data: chartData,
    margin: { top: 5, right: 20, left: 10, bottom: 5 },
  };

  const renderDataElements = () => {
    if (chartType === 'line') {
      return seriesKeys.map((s, i) => (
        <Line
          key={s.dataKey}
          type="monotone"
          dataKey={s.dataKey}
          name={s.name}
          stroke={s.color}
          strokeWidth={2}
          dot={false}
          connectNulls={false}
          label={
            i === 0 || seriesKeys.length > 1
              ? ({ x, y, index }: any) => {
                  if (index !== 0) return null;
                  return (
                    <text x={x + 4} y={y - 8} fill={s.color} fontSize={11} fontWeight={500}>
                      {s.name}
                    </text>
                  );
                }
              : undefined
          }
        />
      ));
    }

    return seriesKeys.map((s) => (
      <Bar
        key={s.dataKey}
        dataKey={s.dataKey}
        name={s.name}
        fill={s.color}
        stackId={chartType === 'stacked-bar' ? 'stack' : undefined}
      />
    ));
  };

  const ChartComponent = chartType === 'line' ? LineChart : BarChart;
  const safeIndex = Math.min(sliderIndex, Math.max(0, chartData.length - 1));
  const currentRow = safeIndex > 0 ? chartData[safeIndex] : null;

  return (
    <div className="space-y-3">
      <div className="relative">
        <div className="pointer-events-none">
          <ResponsiveContainer width="100%" height={300}>
            <ChartComponent {...commonProps}>
              <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} />
              <XAxis dataKey="xLabel" stroke={colors.axis} fontSize={12} />
              <YAxis stroke={colors.axis} fontSize={12} tickFormatter={formatCompactINR} />
              {renderDataElements()}
            </ChartComponent>
          </ResponsiveContainer>
        </div>
        {currentRow && (
          <div className="absolute top-2 right-4 rounded-md border border-border bg-popover/90 p-2 text-xs space-y-0.5 pointer-events-none">
            <p className="font-medium">{currentRow.xLabel}</p>
            {seriesKeys
              .filter((s) => currentRow[s.dataKey] != null)
              .map((s) => (
                <p key={s.dataKey} style={{ color: s.color }}>
                  {s.name}: {isEmiSchedule ? formatCurrency(currentRow[s.dataKey]) : currentRow[s.dataKey].toLocaleString('en-IN')}
                </p>
              ))}
            {isEmiSchedule && chartType !== 'stacked-bar' && loans.length === 1 && currentRow[`emi_${loans[0]._id}`] != null && (
              <>
                <hr className="border-border my-0.5" />
                <p className="text-muted-foreground">EMI: {formatCurrency(currentRow[`emi_${loans[0]._id}`])}</p>
                <p className="text-muted-foreground">Principal: {formatCurrency(currentRow[`principalContrib_${loans[0]._id}`])}</p>
                <p className="text-muted-foreground">Interest: {formatCurrency(currentRow[`interestContrib_${loans[0]._id}`])}</p>
              </>
            )}
            {isEmiSchedule && chartType === 'stacked-bar' && currentRow.balance != null && (
              <>
                <hr className="border-border my-0.5" />
                <p className="text-muted-foreground">Balance: {formatCurrency(currentRow.balance)}</p>
                <p className="text-muted-foreground">EMI: {formatCurrency(currentRow.emi)}</p>
              </>
            )}
          </div>
        )}
      </div>
      <input
        type="range"
        className="w-full accent-primary cursor-pointer"
        min={0}
        max={Math.max(0, chartData.length - 1)}
        value={safeIndex}
        onChange={(e) => setSliderIndex(Number(e.target.value))}
      />
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{chartData[0]?.xLabel}</span>
        <span className="font-medium">{chartData[safeIndex]?.xLabel}</span>
        <span>{chartData[chartData.length - 1]?.xLabel}</span>
      </div>
    </div>
  );
}
