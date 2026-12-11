import { useState, useMemo } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/Spinner';
import { MonthsTooltip } from '@/components/MonthsTooltip';
import { useAllLoans } from '@/hooks/useLoanData';
import { useTemplates } from '@/hooks/useTemplates';
import { calculateEMISchedule } from '@/utils/loanCalculations';
import { EMI_DUE_DAY } from '@/utils/loanConfig';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from 'recharts';
import type { LoanSubmission, FormTemplate } from '@/types';

function getLoanColor(loan: LoanSubmission, template: FormTemplate): string {
  const key = template.emiMappings?.color;
  if (key) {
    const val = loan.values[key];
    if (typeof val === 'string' && val.startsWith('#')) return val;
  }
  const colorField = template.fields.find((f) => f.fieldType === 'color');
  if (colorField) {
    const val = loan.values[colorField.fieldKey];
    if (typeof val === 'string' && val.startsWith('#')) return val;
  }
  return '#000000';
}

function getLoanLabel(loan: LoanSubmission, template: FormTemplate): string {
  const key = template.emiMappings?.label;
  if (key) {
    const val = loan.values[key];
    if (val != null && val !== '') return String(val);
  }
  return loan.name;
}

function formatCurrency(n: number) {
  return `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatCompactCurrency(n: number) {
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1_00_00_000) return `${sign}₹${(abs / 1_00_00_000).toFixed(2)}Cr`;
  if (abs >= 1_00_000) return `${sign}₹${(abs / 1_00_000).toFixed(2)}L`;
  if (abs >= 1_000) return `${sign}₹${(abs / 1_000).toFixed(1)}K`;
  return `${sign}₹${abs.toFixed(0)}`;
}

function formatShortMonth(date: Date): string {
  return date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
}

function getEmiStartDate(): Date {
  const now = new Date();
  if (now.getDate() > EMI_DUE_DAY) {
    return new Date(now.getFullYear(), now.getMonth() + 1, EMI_DUE_DAY);
  }
  return new Date(now.getFullYear(), now.getMonth(), EMI_DUE_DAY);
}

interface LoanProjection {
  loanId: string;
  name: string;
  color: string;
  currentPrincipal: number;
  newPrincipal: number;
  currentLastDate: Date;
  projectedLastDate: Date | null;
  emisReduced: number;
  interestSaved: number;
  tenureReductionPct: number;
  currentSchedule: { monthYear: string; balance: number }[];
  projectedSchedule: { monthYear: string; balance: number }[];
  monthlyPayment?: number;
}

function computeProjection(
  loan: LoanSubmission,
  template: FormTemplate,
  amount: number,
  startDate: Date,
  repeat: boolean,
): LoanProjection | null {
  const emi = template.emiMappings;
  if (!emi?.principalOutstanding || !emi?.interestRate || !emi?.unpaidInstallments || !emi?.emi) return null;

  const principalOS = Number(loan.values[emi.principalOutstanding]) || 0;
  const roi = Number(loan.values[emi.interestRate]) || 0;
  const unpaid = Number(loan.values[emi.unpaidInstallments]) || 0;
  const emiAmount = Number(loan.values[emi.emi]) || 0;
  if (!principalOS || !roi || !unpaid || !emiAmount) return null;

  // Current schedule
  const monthlyRate = roi / 100 / 12;
  let balance = principalOS;
  const currentSchedule: { monthYear: string; balance: number }[] = [];
  let totalCurrentInterest = 0;

  for (let i = 0; i < unpaid; i++) {
    const interest = Math.round(balance * monthlyRate * 100) / 100;
    totalCurrentInterest += interest;
    if (balance + interest <= emiAmount) {
      balance = 0;
    } else {
      const principal = Math.round((emiAmount - interest) * 100) / 100;
      balance = Math.round((balance - principal) * 100) / 100;
    }
    const date = new Date(startDate.getFullYear(), startDate.getMonth() + i, EMI_DUE_DAY);
    currentSchedule.push({ monthYear: formatShortMonth(date), balance });
    if (balance === 0) break;
  }

  const currentLastDate = new Date(startDate.getFullYear(), startDate.getMonth() + currentSchedule.length - 1, EMI_DUE_DAY);

  let newPrincipal = principalOS;
  let projectedLastDate: Date | null = null;
  let emisReduced = 0;
  let interestSaved = 0;
  let tenureReductionPct = 0;
  const projectedSchedule: { monthYear: string; balance: number }[] = [];
  let monthlyPayment: number | undefined;

  if (repeat && amount > 0) {
    // Monthly extra payment: pay emi + amount each month
    const effectivePayment = emiAmount + amount;
    monthlyPayment = effectivePayment;
    let bal = principalOS;
    let totalRepeatInterest = 0;
    let months = 0;

    while (bal > 0) {
      const interest = Math.round(bal * monthlyRate * 100) / 100;
      totalRepeatInterest += interest;
      const principalPaid = Math.round((effectivePayment - interest) * 100) / 100;
      if (principalPaid >= bal) {
        bal = 0;
      } else {
        bal = Math.round((bal - principalPaid) * 100) / 100;
      }
      const date = new Date(startDate.getFullYear(), startDate.getMonth() + months, EMI_DUE_DAY);
      projectedSchedule.push({ monthYear: formatShortMonth(date), balance: bal });
      months++;
      if (bal === 0) break;
    }

    projectedLastDate = new Date(startDate.getFullYear(), startDate.getMonth() + months - 1, EMI_DUE_DAY);
    emisReduced = currentSchedule.length - months;
    interestSaved = Math.round((totalCurrentInterest - totalRepeatInterest) * 100) / 100;
    tenureReductionPct = Math.round(((currentSchedule.length - months) / currentSchedule.length) * 100 * 10) / 10;
  } else if (!repeat) {
    // One-time lump sum part payment
    newPrincipal = Math.max(0, principalOS - amount);

    if (newPrincipal > 0 && amount > 0) {
      let newTenure: number;
      if (monthlyRate === 0) {
        newTenure = Math.ceil(newPrincipal / emiAmount);
      } else {
        const x = 1 - (newPrincipal * monthlyRate) / emiAmount;
        if (x <= 0) return null;
        newTenure = Math.ceil(-Math.log(x) / Math.log(1 + monthlyRate));
      }

      const projSchedule = calculateEMISchedule(newPrincipal, roi, newTenure);
      const projTotalInterest = projSchedule.reduce((s, e) => s + e.interest, 0);

      for (let i = 0; i < projSchedule.length; i++) {
        const date = new Date(startDate.getFullYear(), startDate.getMonth() + i, EMI_DUE_DAY);
        projectedSchedule.push({ monthYear: formatShortMonth(date), balance: projSchedule[i].balance });
      }

      projectedLastDate = new Date(startDate.getFullYear(), startDate.getMonth() + newTenure - 1, EMI_DUE_DAY);
      emisReduced = currentSchedule.length - newTenure;
      interestSaved = totalCurrentInterest - projTotalInterest;
      tenureReductionPct = Math.round(((currentSchedule.length - newTenure) / currentSchedule.length) * 100 * 10) / 10;
    } else if (newPrincipal <= 0 && amount > 0) {
      emisReduced = currentSchedule.length;
      interestSaved = totalCurrentInterest;
      tenureReductionPct = 100;
    }
  }

  return {
    loanId: loan._id,
    name: getLoanLabel(loan, template),
    color: getLoanColor(loan, template),
    currentPrincipal: principalOS,
    newPrincipal,
    currentLastDate,
    projectedLastDate,
    emisReduced,
    interestSaved,
    tenureReductionPct,
    currentSchedule,
    projectedSchedule,
    monthlyPayment,
  };
}

export function ProjectionsPage() {
  const { loans, loading: loadingLoans } = useAllLoans();
  const { templates, loading: loadingTemplates } = useTemplates();
  const templateMap = new Map(templates.map((t) => [t._id, t]));

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [projAmount, setProjAmount] = useState('100000');
  const [repeatPartPayment, setRepeatPartPayment] = useState(false);
  const [chartSliderIndex, setChartSliderIndex] = useState(0);
  const [initialized, setInitialized] = useState(false);
  // Auto-select all loans once data loads
  if (!initialized && !loadingLoans && loans.length > 0) {
    setSelectedIds(new Set(loans.map((l) => l._id)));
    setInitialized(true);
  }

  const toggleLoan = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const emiStartDate = useMemo(() => getEmiStartDate(), []);

  const projections = useMemo(() => {
    const amount = Number(projAmount) || 0;
    const selected = loans.filter((l) => selectedIds.has(l._id));
    const results: LoanProjection[] = [];

    selected.forEach((loan, i) => {
      const template = templateMap.get(loan.templateId);
      if (!template) return;
      const proj = computeProjection(loan, template, amount, emiStartDate, repeatPartPayment);
      if (proj) results.push(proj);
    });

    return results;
  }, [loans, selectedIds, projAmount, repeatPartPayment, templateMap, emiStartDate]);

  // Build merged chart data
  const chartData = useMemo(() => {
    if (projections.length === 0) return [];

    const maxLen = Math.max(
      ...projections.flatMap((p) => [p.currentSchedule.length, p.projectedSchedule.length]),
    );
    const rows: Record<string, any>[] = [];

    for (let i = 0; i < maxLen; i++) {
      const date = new Date(emiStartDate.getFullYear(), emiStartDate.getMonth() + i, EMI_DUE_DAY);
      const row: Record<string, any> = { monthYear: formatShortMonth(date) };

      for (const p of projections) {
        if (i < p.currentSchedule.length) row[`current_${p.loanId}`] = p.currentSchedule[i].balance;
        if (i < p.projectedSchedule.length) row[`projected_${p.loanId}`] = p.projectedSchedule[i].balance;
      }

      rows.push(row);
    }

    return rows;
  }, [projections, emiStartDate]);

  // Max principal for slider
  const maxPrincipal = useMemo(() => {
    return Math.max(...projections.map((p) => p.currentPrincipal), 2000000);
  }, [projections]);

  const chartSafeIndex = Math.min(chartSliderIndex, Math.max(0, chartData.length - 1));
  const chartCurrentRow = chartSafeIndex > 0 ? chartData[chartSafeIndex] : null;

  if (loadingLoans || loadingTemplates) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64"><Spinner /></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold mb-6">Projections</h1>

      {/* Loan selection */}
      <div className="flex items-center gap-4 mb-2">
        <button
          type="button"
          className="text-xs text-primary hover:underline cursor-pointer"
          onClick={() => setSelectedIds(selectedIds.size === loans.length ? new Set() : new Set(loans.map((l) => l._id)))}
        >
          {selectedIds.size === loans.length ? 'Deselect All' : 'Select All'}
        </button>
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-2 mb-6">
        {loans.map((l) => {
          const t = templateMap.get(l.templateId);
          return (
          <label key={l._id} className="flex items-center gap-2 cursor-pointer">
            <Checkbox
              checked={selectedIds.has(l._id)}
              onCheckedChange={() => toggleLoan(l._id)}
            />
            <span className="text-sm">{t ? getLoanLabel(l, t) : l.name}</span>
          </label>
          );
        })}
      </div>

      {projections.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <p>Select a submission to view projections.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Part payment input */}
          <div className="rounded-lg border border-border p-4 max-w-sm">
            <label className="flex items-center gap-2 mb-3 cursor-pointer">
              <Checkbox
                checked={repeatPartPayment}
                onCheckedChange={(v) => setRepeatPartPayment(!!v)}
              />
              <span className="text-sm">Repeat</span>
            </label>
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Part Payment Amount</Label>
            <div className="mt-2 relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg font-semibold text-primary">₹</span>
              <Input
                className="pl-8 text-xl font-semibold h-12"
                type="number"
                value={projAmount}
                onChange={(e) => setProjAmount(e.target.value)}
              />
            </div>
            <input
              className="w-full h-1.5 mt-3 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
              type="range"
              min="10000"
              max={maxPrincipal}
              step="10000"
              value={projAmount || 0}
              onChange={(e) => setProjAmount(e.target.value)}
            />
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>₹10K</span>
              <span>{formatCompactCurrency(maxPrincipal)}</span>
            </div>
          </div>

          {/* Insights table */}
          <div className="rounded-lg border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground">
                  <th className="text-left py-2 px-3 font-medium">Loan</th>
                  <th className="text-left py-2 px-3 font-medium">Current Principal</th>
                  <th className="text-left py-2 px-3 font-medium">{repeatPartPayment ? 'Monthly Payment' : 'Post Payment'}</th>
                  <th className="text-left py-2 px-3 font-medium">Total EMIs</th>
                  <th className="text-left py-2 px-3 font-medium">EMIs Reduced</th>
                  <th className="text-left py-2 px-3 font-medium">Tenure Reduction</th>
                  <th className="text-left py-2 px-3 font-medium">Interest Saved</th>
                  <th className="text-left py-2 px-3 font-medium">New End Date</th>
                </tr>
              </thead>
              <tbody>
                {projections.map((p) => (
                  <tr key={p.loanId} className="border-b border-border/50">
                    <td className="py-2 px-3">
                      <div className="flex items-center gap-2">
                        <span className="size-2.5 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
                        <span className="font-medium">{p.name}</span>
                      </div>
                    </td>
                    <td className="py-2 px-3">{formatCompactCurrency(p.currentPrincipal)}</td>
                    <td className="py-2 px-3" style={{ color: p.color }}>
                      {repeatPartPayment ? formatCompactCurrency(p.monthlyPayment ?? 0) : formatCompactCurrency(p.newPrincipal)}
                    </td>
                    <td className="py-2 px-3">
                      <MonthsTooltip months={p.currentSchedule.length}>
                        <span className="text-muted-foreground line-through text-xs">{p.currentSchedule.length}</span>
                      </MonthsTooltip>
                      <span className="text-muted-foreground mx-1">→</span>
                      <span className="font-medium">
                        {p.projectedLastDate ? (
                          <MonthsTooltip months={p.currentSchedule.length - p.emisReduced}>
                            <span>{p.currentSchedule.length - p.emisReduced}</span>
                          </MonthsTooltip>
                        ) : '—'}
                      </span>
                    </td>
                    <td className="py-2 px-3">
                      <MonthsTooltip months={p.emisReduced}>
                        <span>{p.emisReduced} months</span>
                      </MonthsTooltip>
                    </td>
                    <td className="py-2 px-3"><span className="inline-block rounded-full bg-emerald-800 text-white text-xs font-medium px-2 py-0.5">-{p.tenureReductionPct}%</span></td>
                    <td className="py-2 px-3" style={{ color: p.color }}>{formatCompactCurrency(p.interestSaved)}</td>
                    <td className="py-2 px-3">
                      <span className="text-muted-foreground line-through text-xs">{formatShortMonth(p.currentLastDate)}</span>
                      <span className="text-muted-foreground mx-1">→</span>
                      <span className="font-medium">{p.projectedLastDate ? formatShortMonth(p.projectedLastDate) : '—'}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Chart */}
          <div className="rounded-lg border border-border p-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-base font-medium">Debt Reduction Curve</p>
                <p className="text-xs text-muted-foreground">Outstanding principal over time</p>
              </div>
              <div className="flex items-center gap-4 flex-wrap">
                {projections.map((p) => (
                  <div key={p.loanId} className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <span className="w-4 border-t-2 border-dashed" style={{ borderColor: p.color }} />
                      <span className="text-xs text-muted-foreground">{p.name}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-4 border-t-2" style={{ borderColor: p.color, opacity: 0.5 }} />
                      <span className="text-xs text-muted-foreground">Projected</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {chartData.length > 0 && (
              <div className="space-y-3">
                <div className="relative">
                <div className="pointer-events-none h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="monthYear" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
                      <YAxis tick={{ fontSize: 10 }} tickFormatter={(v: number) => formatCompactCurrency(v)} />
                      {projections.map((p) => (
                        <Line
                          key={`current_${p.loanId}`}
                          type="monotone"
                          dataKey={`current_${p.loanId}`}
                          name={p.name}
                          stroke={p.color}
                          strokeWidth={2}
                          strokeDasharray="6 3"
                          dot={false}
                          connectNulls
                          label={({ x, y, index }: any) => {
                            if (index !== 0) return null;
                            return (
                              <text x={x + 4} y={y - 8} fill={p.color} fontSize={11} fontWeight={500}>
                                {p.name}
                              </text>
                            );
                          }}
                        />
                      ))}
                      {Number(projAmount) > 0 && projections.map((p) => (
                        <Line
                          key={`projected_${p.loanId}`}
                          type="monotone"
                          dataKey={`projected_${p.loanId}`}
                          name={`${p.name} (Projected)`}
                          stroke={p.color}
                          strokeWidth={2}
                          strokeOpacity={0.5}
                          dot={false}
                          connectNulls
                        />
                      ))}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                {chartCurrentRow && (
                  <div className="absolute top-2 right-4 rounded-md border border-border bg-popover/90 p-2 text-xs space-y-0.5 pointer-events-none">
                    <p className="font-medium">{chartCurrentRow.monthYear}</p>
                    {projections.map((p) => {
                      const current = chartCurrentRow[`current_${p.loanId}`];
                      const projected = chartCurrentRow[`projected_${p.loanId}`];
                      return (
                        <div key={p.loanId}>
                          {current != null && <p style={{ color: p.color }}>{p.name}: {formatCompactCurrency(current)}</p>}
                          {projected != null && <p style={{ color: p.color, opacity: 0.7 }}>{p.name} (Proj): {formatCompactCurrency(projected)}</p>}
                        </div>
                      );
                    })}
                  </div>
                )}
                </div>
                <input
                  type="range"
                  className="w-full accent-primary cursor-pointer"
                  min={0}
                  max={Math.max(0, chartData.length - 1)}
                  value={chartSafeIndex}
                  onChange={(e) => setChartSliderIndex(Number(e.target.value))}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{chartData[0]?.monthYear}</span>
                  <span className="font-medium">{chartData[chartSafeIndex]?.monthYear}</span>
                  <span>{chartData[chartData.length - 1]?.monthYear}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
