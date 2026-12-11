import { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/Spinner';
import { Breadcrumb } from '@/components/Breadcrumb';
import { MonthsTooltip } from '@/components/MonthsTooltip';
import { getTemplate } from '@/api/templates';
import { getLoan, updateLoan } from '@/api/loans';
import { calculateEMISchedule } from '@/utils/loanCalculations';
import { EMI_DUE_DAY } from '@/utils/loanConfig';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { FormTemplate, LoanSubmission } from '@/types';

function formatValue(value: any, fieldType: string) {
  if (value == null || value === '') return '—';
  switch (fieldType) {
    case 'currency':
      return `₹${Number(value).toLocaleString('en-IN')}`;
    case 'boolean':
      return value ? 'Yes' : 'No';
    case 'date':
      return new Date(value).toLocaleDateString('en-GB');
    default:
      return String(value);
  }
}

function getLoanColor(loan: LoanSubmission, template: FormTemplate | null): string | undefined {
  const key = template?.emiMappings?.color;
  if (key) {
    const val = loan.values[key];
    if (typeof val === 'string' && val.startsWith('#')) return val;
  }
  if (template) {
    const colorField = template.fields.find((f) => f.fieldType === 'color');
    if (colorField) {
      const val = loan.values[colorField.fieldKey];
      if (typeof val === 'string' && val.startsWith('#')) return val;
    }
  }
  return undefined;
}

function formatCurrency(n: number) {
  return `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function getEmiStartDate(): Date {
  const now = new Date();
  if (now.getDate() > EMI_DUE_DAY) {
    return new Date(now.getFullYear(), now.getMonth() + 1, EMI_DUE_DAY);
  }
  return new Date(now.getFullYear(), now.getMonth(), EMI_DUE_DAY);
}

function formatMonthYear(date: Date): string {
  return date.toLocaleDateString('en-GB');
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

export function LoanPage() {
  const { templateId, loanId } = useParams<{ templateId: string; loanId: string }>();
  const [template, setTemplate] = useState<FormTemplate | null>(null);
  const [loan, setLoan] = useState<LoanSubmission | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Pay EMI dialog
  const [payEmiOpen, setPayEmiOpen] = useState(false);
  const [payEmiAmount, setPayEmiAmount] = useState('');
  const [payEmiMonths, setPayEmiMonths] = useState('1');

  // Part Payment dialog
  const [partPayOpen, setPartPayOpen] = useState(false);
  const [partPayAmount, setPartPayAmount] = useState('');

  // Projection dialog
  const [projOpen, setProjOpen] = useState(false);
  const [projAmount, setProjAmount] = useState('');

  useEffect(() => {
    if (!templateId || !loanId) return;
    setLoading(true);
    Promise.all([getTemplate(templateId), getLoan(loanId)])
      .then(([t, l]) => {
        setTemplate(t);
        setLoan(l);
      })
      .finally(() => setLoading(false));
  }, [templateId, loanId]);

  const mappings = template?.emiMappings;
  const hasMappings = mappings?.principalOutstanding
    && mappings?.interestRate
    && mappings?.unpaidInstallments
    && mappings?.emi;

  const emiStartDate = useMemo(() => getEmiStartDate(), []);

  const scheduleData = useMemo(() => {
    if (!hasMappings || !loan || !mappings) return null;
    const principalOS = Number(loan.values[mappings.principalOutstanding!]);
    const roi = Number(loan.values[mappings.interestRate!]);
    const unpaid = Number(loan.values[mappings.unpaidInstallments!]);
    const emiAmount = Number(loan.values[mappings.emi!]);
    if (!principalOS || !roi || !unpaid || !emiAmount) return null;

    const monthlyRate = roi / 100 / 12;
    let balance = principalOS;
    const rows: { month: number; monthYear: string; emi: number; principal: number; interest: number; balance: number }[] = [];

    for (let i = 0; i < unpaid; i++) {
      const isLast = i === unpaid - 1;
      const interest = Math.round(balance * monthlyRate * 100) / 100;
      let emi: number;
      let principal: number;

      if (isLast || balance + interest <= emiAmount) {
        // Final payment: pay off remaining balance + interest
        emi = Math.round((balance + interest) * 100) / 100;
        principal = Math.round(balance * 100) / 100;
        balance = 0;
      } else {
        emi = emiAmount;
        principal = Math.round((emi - interest) * 100) / 100;
        balance = Math.round((balance - principal) * 100) / 100;
      }

      const date = new Date(emiStartDate.getFullYear(), emiStartDate.getMonth() + i, EMI_DUE_DAY);
      rows.push({
        month: i + 1,
        monthYear: formatMonthYear(date),
        emi,
        principal,
        interest,
        balance,
      });

      if (balance === 0) break;
    }

    return { rows, principalOS, roi, unpaid, emiAmount };
  }, [hasMappings, loan, mappings, emiStartDate]);

  const projectionResult = useMemo(() => {
    if (!scheduleData) return null;
    const amount = Number(projAmount);
    const { principalOS, roi, emiAmount, rows: currentRows } = scheduleData;

    const currentTotalInterest = currentRows.reduce((s, r) => s + r.interest, 0);
    const currentLastDate = new Date(emiStartDate.getFullYear(), emiStartDate.getMonth() + currentRows.length - 1, EMI_DUE_DAY);

    const base = {
      currentPrincipal: principalOS,
      newPrincipal: principalOS,
      currentLastDate,
      projectedLastDate: null as Date | null,
      emisReduced: 0,
      interestSaved: 0,
      tenureReductionPct: 0,
      chartData: currentRows.map((r) => ({
        monthYear: r.monthYear,
        current: r.balance,
        projected: undefined as number | undefined,
      })),
      breakdown: [] as { monthYear: string; oldBalance: number; newBalance: number; interestSaved: number }[],
    };

    if (!amount || amount <= 0) return base;

    const newPrincipal = Math.max(0, principalOS - amount);
    if (newPrincipal <= 0) {
      return { ...base, newPrincipal: 0, emisReduced: currentRows.length, interestSaved: currentTotalInterest, tenureReductionPct: 100 };
    }

    const monthlyRate = roi / 100 / 12;
    let newTenure: number;
    if (monthlyRate === 0) {
      newTenure = Math.ceil(newPrincipal / emiAmount);
    } else {
      const x = 1 - (newPrincipal * monthlyRate) / emiAmount;
      if (x <= 0) return base;
      newTenure = Math.ceil(-Math.log(x) / Math.log(1 + monthlyRate));
    }

    const projSchedule = calculateEMISchedule(newPrincipal, roi, newTenure);
    const projTotalInterest = projSchedule.reduce((s, e) => s + e.interest, 0);
    const projectedLastDate = new Date(emiStartDate.getFullYear(), emiStartDate.getMonth() + newTenure - 1, EMI_DUE_DAY);

    const maxLen = Math.max(currentRows.length, projSchedule.length);
    const merged: { monthYear: string; current?: number; projected?: number }[] = [];
    const breakdown: { monthYear: string; oldBalance: number; newBalance: number; interestSaved: number }[] = [];

    for (let i = 0; i < maxLen; i++) {
      const date = new Date(emiStartDate.getFullYear(), emiStartDate.getMonth() + i, EMI_DUE_DAY);
      const my = formatMonthYear(date);
      const oldBal = i < currentRows.length ? currentRows[i].balance : 0;
      const newBal = i < projSchedule.length ? projSchedule[i].balance : 0;
      const oldInt = i < currentRows.length ? currentRows[i].interest : 0;
      const newInt = i < projSchedule.length ? projSchedule[i].interest : 0;

      merged.push({ monthYear: my, current: i < currentRows.length ? oldBal : undefined, projected: i < projSchedule.length ? newBal : undefined });

      if (i < 6) {
        breakdown.push({ monthYear: formatShortMonth(date), oldBalance: oldBal, newBalance: newBal, interestSaved: oldInt - newInt });
      }
    }

    return {
      currentPrincipal: principalOS,
      newPrincipal,
      currentLastDate,
      projectedLastDate,
      emisReduced: currentRows.length - newTenure,
      interestSaved: currentTotalInterest - projTotalInterest,
      tenureReductionPct: Math.round(((currentRows.length - newTenure) / currentRows.length) * 100 * 10) / 10,
      chartData: merged,
      breakdown,
    };
  }, [scheduleData, projAmount, emiStartDate]);

  const handleOpenPayEmi = () => {
    if (scheduleData) {
      setPayEmiAmount(String(scheduleData.emiAmount));
      setPayEmiMonths('1');
    }
    setPayEmiOpen(true);
  };

  const handlePayEmi = async () => {
    if (!loan || !scheduleData || !mappings) return;
    const emi = Number(payEmiAmount);
    const months = Math.floor(Number(payEmiMonths));
    if (!emi || emi <= 0 || !months || months < 1) return;

    setSubmitting(true);
    try {
      const { principalOS, roi, unpaid } = scheduleData;
      const monthlyRate = roi / 100 / 12;
      let balance = principalOS;
      for (let i = 0; i < months; i++) {
        const interest = balance * monthlyRate;
        const principalPart = emi - interest;
        balance = Math.max(0, balance - principalPart);
      }
      const newPrincipal = Math.round(balance * 100) / 100;
      const newUnpaid = Math.max(0, unpaid - months);

      const updated = await updateLoan(loan._id, {
        ...loan,
        values: {
          ...loan.values,
          [mappings.principalOutstanding!]: newPrincipal,
          [mappings.unpaidInstallments!]: newUnpaid,
        },
      });
      setLoan(updated);
      setPayEmiOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenPartPay = () => {
    setPartPayAmount('');
    setPartPayOpen(true);
  };

  const handlePartPayment = async () => {
    if (!loan || !scheduleData || !mappings) return;
    const amount = Number(partPayAmount);
    if (!amount || amount <= 0) return;

    setSubmitting(true);
    try {
      const { principalOS, roi, emiAmount } = scheduleData;
      const newPrincipal = Math.round((principalOS - amount) * 100) / 100;

      if (newPrincipal <= 0) {
        const updated = await updateLoan(loan._id, {
          ...loan,
          values: {
            ...loan.values,
            [mappings.principalOutstanding!]: 0,
            [mappings.unpaidInstallments!]: 0,
          },
        });
        setLoan(updated);
        setPartPayOpen(false);
        return;
      }

      const monthlyRate = roi / 100 / 12;
      let newTenure: number;
      if (monthlyRate === 0) {
        newTenure = Math.ceil(newPrincipal / emiAmount);
      } else {
        const x = 1 - (newPrincipal * monthlyRate) / emiAmount;
        if (x <= 0) return;
        newTenure = Math.ceil(-Math.log(x) / Math.log(1 + monthlyRate));
      }

      const updated = await updateLoan(loan._id, {
        ...loan,
        values: {
          ...loan.values,
          [mappings.principalOutstanding!]: newPrincipal,
          [mappings.unpaidInstallments!]: newTenure,
        },
      });
      setLoan(updated);
      setPartPayOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <Spinner />
        </div>
      </div>
    );
  }

  if (!template || !loan) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8 text-center">
        <p className="text-muted-foreground">Loan not found.</p>
        <Button asChild variant="outline" className="mt-4">
          <Link to="/submissions">Back to Submissions</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <Breadcrumb items={[
        { label: 'Submissions', to: '/submissions' },
        { label: loan.name },
      ]} />

      <h1 className="text-2xl font-semibold mb-6">{loan.name}</h1>

      {/* Loan Details */}
      <Card className="bg-card mb-8">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Loan Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-x-8 gap-y-4">
            {template.fields
              .slice()
              .sort((a, b) => a.order - b.order)
              .map((field) => (
                <div key={field.fieldKey}>
                  <p className="text-xs text-muted-foreground">{field.fieldName}</p>
                  {field.fieldType === 'color' && loan.values[field.fieldKey] ? (
                    <div className="flex items-center gap-2">
                      <span className="inline-block size-4 rounded border border-border" style={{ backgroundColor: loan.values[field.fieldKey] }} />
                      <span className="text-sm font-mono">{loan.values[field.fieldKey]}</span>
                    </div>
                  ) : (
                    <MonthsTooltip months={field.fieldKey === mappings?.unpaidInstallments && loan.values[field.fieldKey] != null ? Number(loan.values[field.fieldKey]) : undefined}>
                      <p className="text-sm">{formatValue(loan.values[field.fieldKey], field.fieldType)}</p>
                    </MonthsTooltip>
                  )}
                </div>
              ))}
          </div>
        </CardContent>
      </Card>

      {/* Remaining EMI */}
      <h2 className="text-lg font-semibold mb-4">Remaining EMI</h2>

      {!scheduleData ? (
        <p className="text-sm text-muted-foreground">
          EMI field mappings are not configured for this template.
        </p>
      ) : scheduleData.unpaid === 0 ? (
        <p className="text-sm text-muted-foreground">All EMIs have been paid.</p>
      ) : (
        <>
          <div className="flex gap-2 mb-4">
            <Button onClick={handleOpenPayEmi}>Pay EMI</Button>
            <Button variant="outline" onClick={handleOpenPartPay}>Pay Part Payment</Button>
            <Button variant="outline" onClick={() => { setProjAmount('100000'); setProjOpen(true); }}>Projection</Button>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Month</TableHead>
                <TableHead>EMI Amount</TableHead>
                <TableHead>Principal</TableHead>
                <TableHead>Interest</TableHead>
                <TableHead>Remaining Principal</TableHead>
                <TableHead>Interest %</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {scheduleData.rows.map((row) => (
                <TableRow key={row.month}>
                  <TableCell>{row.month} — {row.monthYear}</TableCell>
                  <TableCell>{formatCurrency(row.emi)}</TableCell>
                  <TableCell>{formatCurrency(row.principal)}</TableCell>
                  <TableCell>{formatCurrency(row.interest)}</TableCell>
                  <TableCell>{formatCurrency(row.balance)}</TableCell>
                  <TableCell>{row.emi > 0 ? ((row.interest / row.emi) * 100).toFixed(1) : '0.0'}%</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </>
      )}

      {/* Pay EMI Dialog */}
      <Dialog open={payEmiOpen} onOpenChange={setPayEmiOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Pay EMI</DialogTitle>
          </DialogHeader>
          <DialogBody className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>EMI Amount</Label>
              <Input
                type="number"
                value={payEmiAmount}
                onChange={(e) => setPayEmiAmount(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Number of Months</Label>
              <Input
                type="number"
                min="1"
                value={payEmiMonths}
                onChange={(e) => setPayEmiMonths(e.target.value)}
              />
            </div>
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPayEmiOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handlePayEmi} disabled={submitting}>
              {submitting ? 'Paying...' : 'Confirm'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Part Payment Dialog */}
      <Dialog open={partPayOpen} onOpenChange={setPartPayOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Pay Part Payment</DialogTitle>
          </DialogHeader>
          <DialogBody className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Payment Amount</Label>
              <Input
                type="number"
                value={partPayAmount}
                onChange={(e) => setPartPayAmount(e.target.value)}
              />
            </div>
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPartPayOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handlePartPayment} disabled={submitting}>
              {submitting ? 'Paying...' : 'Confirm'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Projection Dialog */}
      <Dialog open={projOpen} onOpenChange={setProjOpen}>
        <DialogContent className="w-[90vw] sm:max-w-[90vw]">
          <DialogHeader>
            <DialogTitle>Part Payment Projection</DialogTitle>
          </DialogHeader>
          <DialogBody className="py-2">
            <div className="grid grid-cols-12 gap-6">
              {/* Left: Controls & Metrics */}
              <div className="col-span-12 lg:col-span-3 flex flex-col gap-4">
                {/* Input */}
                <div className="rounded-lg border border-border p-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Part Payment Amount</span>
                  <div className="mt-2 relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg font-semibold text-primary">₹</span>
                    <input
                      className="w-full pl-8 pr-3 py-3 bg-muted border border-primary/20 focus:border-primary rounded-lg text-xl font-semibold outline-none transition-colors cursor-text"
                      type="number"
                      value={projAmount}
                      onChange={(e) => setProjAmount(e.target.value)}
                    />
                  </div>
                  <input
                    className="w-full h-1.5 mt-4 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
                    type="range"
                    min="10000"
                    max={scheduleData ? scheduleData.principalOS : 2000000}
                    step="10000"
                    value={projAmount || 0}
                    onChange={(e) => setProjAmount(e.target.value)}
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>₹10K</span>
                    <span>{scheduleData ? formatCompactCurrency(scheduleData.principalOS) : '₹20L'}</span>
                  </div>
                </div>

                {/* Interest Saved */}
                <div className="bg-primary text-primary-foreground rounded-lg p-4 relative overflow-hidden">
                  <p className="text-xs font-medium opacity-80">Total Interest Saved</p>
                  <p className="text-2xl font-semibold mt-1">{formatCompactCurrency(projectionResult?.interestSaved ?? 0)}</p>
                </div>

                {/* EMIs Reduced */}
                <div className="rounded-lg border border-border p-4 flex items-center gap-3">
                  <div className="size-10 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">EMIs Reduced</p>
                    <MonthsTooltip months={projectionResult?.emisReduced ?? 0}>
                      <p className="text-lg font-semibold">{projectionResult?.emisReduced ?? 0} Months</p>
                    </MonthsTooltip>
                  </div>
                </div>

                {/* New End Date */}
                <div className="rounded-lg border border-border p-4 flex items-center gap-3">
                  <div className="size-10 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">New End Date</p>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground line-through">
                        {projectionResult?.currentLastDate ? formatShortMonth(projectionResult.currentLastDate) : '—'}
                      </span>
                      <span className="text-muted-foreground">→</span>
                      <span className="text-lg font-semibold">
                        {projectionResult?.projectedLastDate ? formatShortMonth(projectionResult.projectedLastDate) : '—'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Chart & Table */}
              <div className="col-span-12 lg:col-span-9 flex flex-col gap-4">
                {/* Chart */}
                <div className="rounded-lg border border-border p-4 flex-1 flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-base font-semibold">Debt Reduction Curve</p>
                      <p className="text-xs text-muted-foreground">Outstanding principal over time</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1.5">
                        <span className="size-2.5 rounded-full bg-[#e65100]" />
                        <span className="text-xs text-muted-foreground">Current</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="size-2.5 rounded-full bg-[#4caf50]" />
                        <span className="text-xs text-muted-foreground">After Part Payment</span>
                      </div>
                    </div>
                  </div>
                  {projectionResult && projectionResult.chartData.length > 0 && (
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={projectionResult.chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                          <XAxis dataKey="monthYear" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
                          <YAxis tick={{ fontSize: 10 }} tickFormatter={(v: number) => `₹${(v / 100000).toFixed(1)}L`} />
                          <Tooltip
                            formatter={(value: number) => formatCurrency(value)}
                            contentStyle={{ backgroundColor: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 6 }}
                            isAnimationActive={false}
                            position={{ y: 0 }}
                          />
                          <Line type="monotone" dataKey="current" name="Current" stroke="#e65100" strokeWidth={2} dot={false} connectNulls strokeDasharray="6 3" />
                          {Number(projAmount) > 0 && (
                            <Line type="monotone" dataKey="projected" name="After Part Payment" stroke="#4caf50" strokeWidth={2.5} dot={false} connectNulls />
                          )}
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  {/* Summary Stats */}
                  <div className="grid grid-cols-3 gap-4 pt-4 mt-4 border-t border-border">
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground font-semibold uppercase">Current Principal</p>
                      <p className="text-base font-semibold mt-1">{formatCompactCurrency(projectionResult?.currentPrincipal ?? 0)}</p>
                    </div>
                    <div className="text-center border-x border-border">
                      <p className="text-xs text-muted-foreground font-semibold uppercase">Post Payment</p>
                      <p className="text-base font-semibold text-primary mt-1">{formatCompactCurrency(projectionResult?.newPrincipal ?? 0)}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground font-semibold uppercase">Tenure Reduction</p>
                      <p className="text-base font-semibold text-emerald-500 mt-1">-{projectionResult?.tenureReductionPct ?? 0}%</p>
                    </div>
                  </div>
                </div>

                {/* Breakdown Table */}
                {projectionResult && projectionResult.breakdown.length > 0 && (
                  <div className="rounded-lg border border-border overflow-hidden">
                    <div className="px-4 py-3 border-b border-border">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Impact Breakdown (Next 6 Months)</p>
                    </div>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-xs">Month</TableHead>
                          <TableHead className="text-xs">Old Balance</TableHead>
                          <TableHead className="text-xs">New Balance</TableHead>
                          <TableHead className="text-xs">Interest Saved</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {projectionResult.breakdown.map((row, i) => (
                          <TableRow key={i}>
                            <TableCell className="text-xs">{row.monthYear}</TableCell>
                            <TableCell className="text-xs text-muted-foreground">{formatCurrency(row.oldBalance)}</TableCell>
                            <TableCell className="text-xs font-medium text-primary">{formatCurrency(row.newBalance)}</TableCell>
                            <TableCell className="text-xs text-emerald-500">+{formatCurrency(row.interestSaved)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </div>
            </div>
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" onClick={() => setProjOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
