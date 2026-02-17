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
      return new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    default:
      return String(value);
  }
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
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function LoanPage() {
  const { id } = useParams<{ id: string }>();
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
    if (!id) return;
    setLoading(true);
    getLoan(id)
      .then((l) => {
        setLoan(l);
        return getTemplate(l.templateId);
      })
      .then(setTemplate)
      .finally(() => setLoading(false));
  }, [id]);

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
    const { principalOS, roi, emiAmount } = scheduleData;

    // Current schedule line
    const currentLine = scheduleData.rows.map((r) => ({
      monthYear: r.monthYear,
      current: r.balance,
      projected: undefined as number | undefined,
    }));

    // Current last EMI date
    const currentLastDate = new Date(emiStartDate.getFullYear(), emiStartDate.getMonth() + scheduleData.rows.length - 1, EMI_DUE_DAY);

    if (!amount || amount <= 0) return { chartData: currentLine, projectedLastDate: null, currentLastDate, emisReduced: 0 };

    // Projected schedule after part payment
    const newPrincipal = Math.max(0, principalOS - amount);
    if (newPrincipal <= 0) {
      return {
        chartData: [{ monthYear: currentLine[0]?.monthYear ?? '', current: principalOS, projected: 0 }],
        projectedLastDate: null,
        currentLastDate,
        emisReduced: scheduleData.unpaid,
      };
    }

    const monthlyRate = roi / 100 / 12;
    let newTenure: number;
    if (monthlyRate === 0) {
      newTenure = Math.ceil(newPrincipal / emiAmount);
    } else {
      const x = 1 - (newPrincipal * monthlyRate) / emiAmount;
      if (x <= 0) return { chartData: currentLine, projectedLastDate: null, currentLastDate, emisReduced: 0 };
      newTenure = Math.ceil(-Math.log(x) / Math.log(1 + monthlyRate));
    }

    const projSchedule = calculateEMISchedule(newPrincipal, roi, newTenure);
    const projectedLastDate = new Date(emiStartDate.getFullYear(), emiStartDate.getMonth() + newTenure - 1, EMI_DUE_DAY);
    const maxLen = Math.max(currentLine.length, projSchedule.length);
    const merged: { monthYear: string; current?: number; projected?: number }[] = [];

    for (let i = 0; i < maxLen; i++) {
      const date = new Date(emiStartDate.getFullYear(), emiStartDate.getMonth() + i, EMI_DUE_DAY);
      merged.push({
        monthYear: formatMonthYear(date),
        current: i < scheduleData.rows.length ? scheduleData.rows[i].balance : undefined,
        projected: i < projSchedule.length ? projSchedule[i].balance : undefined,
      });
    }

    const emisReduced = scheduleData.unpaid - newTenure;
    return { chartData: merged, projectedLastDate, currentLastDate, emisReduced };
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
                  <p className="text-sm">{formatValue(loan.values[field.fieldKey], field.fieldType)}</p>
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
        <DialogContent className="max-w-[90vw] w-[900px]">
          <DialogHeader>
            <DialogTitle>Part Payment Projection</DialogTitle>
          </DialogHeader>
          <DialogBody className="space-y-4 py-2">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Part Payment Amount</Label>
                <Input
                  type="number"
                  value={projAmount}
                  onChange={(e) => setProjAmount(e.target.value)}
                  placeholder="Enter amount to project"
                />
              </div>
              <div className="space-y-2">
                <Label>Projected Last EMI Date</Label>
                <p className="text-sm h-9 flex items-center">
                  {projectionResult?.projectedLastDate
                    ? formatMonthYear(projectionResult.projectedLastDate)
                    : projectionResult?.currentLastDate
                      ? formatMonthYear(projectionResult.currentLastDate)
                      : '—'}
                </p>
              </div>
              <div className="space-y-2">
                <Label>EMIs Reduced</Label>
                <p className="text-sm h-9 flex items-center">
                  {projectionResult ? projectionResult.emisReduced : 0}
                </p>
              </div>
            </div>
            {projectionResult && projectionResult.chartData.length > 0 && (
              <div className="h-96">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={projectionResult.chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis
                      dataKey="monthYear"
                      tick={{ fontSize: 11 }}
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      tick={{ fontSize: 11 }}
                      tickFormatter={(v: number) => `₹${(v / 100000).toFixed(1)}L`}
                    />
                    <Tooltip
                      formatter={(value: number) => formatCurrency(value)}
                      contentStyle={{ backgroundColor: '#2d2d2d', border: '1px solid #444' }}
                      isAnimationActive={false}
                      position={{ x: undefined, y: 0 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="current"
                      name="Current"
                      stroke="#e65100"
                      strokeWidth={2}
                      dot={false}
                      connectNulls
                      label={({ x, y, index }: any) => {
                        if (index !== 0) return null;
                        return <text x={x + 4} y={y - 8} fill="#e65100" fontSize={11} fontWeight={500}>Current</text>;
                      }}
                    />
                    {Number(projAmount) > 0 && (
                      <Line
                        type="monotone"
                        dataKey="projected"
                        name="After Part Payment"
                        stroke="#4caf50"
                        strokeWidth={2}
                        dot={false}
                        connectNulls
                        label={({ x, y, index }: any) => {
                          if (index !== 0) return null;
                          return <text x={x + 4} y={y + 16} fill="#4caf50" fontSize={11} fontWeight={500}>After Part Payment</text>;
                        }}
                      />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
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
