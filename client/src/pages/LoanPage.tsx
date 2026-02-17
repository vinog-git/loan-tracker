import { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Dialog, DialogContent, DialogHeader, DialogBody, DialogFooter,
  DialogTitle, DialogDescription,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/Spinner';
import { Breadcrumb } from '@/components/Breadcrumb';
import { getTemplate } from '@/api/templates';
import { getLoan, updateLoan } from '@/api/loans';
import { calculateEMISchedule } from '@/utils/loanCalculations';
import type { FormTemplate, LoanSubmission, FormField } from '@/types';

function detectEMIFields(fields: FormField[]) {
  let loanAmount: string | null = null;
  let interestRate: string | null = null;
  let tenure: string | null = null;

  for (const f of fields) {
    const key = f.fieldKey.toLowerCase();
    const name = f.fieldName.toLowerCase();

    if (!loanAmount) {
      if (f.fieldType === 'currency') {
        loanAmount = f.fieldKey;
      } else if (
        f.fieldType === 'number' &&
        (key.includes('loan') || key.includes('principal') || key.includes('amount') ||
         name.includes('loan') || name.includes('principal') || name.includes('amount'))
      ) {
        loanAmount = f.fieldKey;
      }
    }

    if (!interestRate && f.fieldType === 'number') {
      if (key.includes('rate') || key.includes('interest') ||
          name.includes('rate') || name.includes('interest')) {
        interestRate = f.fieldKey;
      }
    }

    if (!tenure && f.fieldType === 'number') {
      if (key.includes('tenure') || key.includes('month') || key.includes('period') ||
          name.includes('tenure') || name.includes('month') || name.includes('period')) {
        tenure = f.fieldKey;
      }
    }
  }

  return { loanAmount, interestRate, tenure };
}

function formatValue(value: any, fieldType: string) {
  if (value == null || value === '') return '—';
  switch (fieldType) {
    case 'currency':
      return `₹${Number(value).toLocaleString('en-IN')}`;
    case 'boolean':
      return value ? 'Yes' : 'No';
    case 'date':
      return new Date(value).toLocaleDateString();
    default:
      return String(value);
  }
}

function formatCurrency(n: number) {
  return `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function LoanPage() {
  const { templateId, loanId } = useParams<{ templateId: string; loanId: string }>();
  const [template, setTemplate] = useState<FormTemplate | null>(null);
  const [loan, setLoan] = useState<LoanSubmission | null>(null);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [payMonths, setPayMonths] = useState(1);
  const [payEmi, setPayEmi] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!templateId || !loanId) return;
    setLoading(true);
    Promise.all([getTemplate(templateId), getLoan(loanId)])
      .then(([t, l]) => { setTemplate(t); setLoan(l); })
      .finally(() => setLoading(false));
  }, [templateId, loanId]);

  const emiFields = useMemo(
    () => template ? detectEMIFields(template.fields) : null,
    [template]
  );

  const schedule = useMemo(() => {
    if (!emiFields || !loan) return null;
    const { loanAmount, interestRate, tenure } = emiFields;
    if (!loanAmount || !interestRate || !tenure) return null;
    const p = Number(loan.values[loanAmount]);
    const r = Number(loan.values[interestRate]);
    const t = Number(loan.values[tenure]);
    if (!p || !r || !t) return null;
    return calculateEMISchedule(p, r, t);
  }, [emiFields, loan]);

  const paidMonths: number = loan?.values?._paidMonths ?? 0;

  const calculatedEmi = schedule?.[0]?.emi ?? 0;

  const remainingMonths = schedule ? schedule.length - paidMonths : 0;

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
          <Link to="/templates">Back to Templates</Link>
        </Button>
      </div>
    );
  }

  const handleOpenPayDialog = () => {
    setPayEmi(calculatedEmi);
    setPayMonths(1);
    setDialogOpen(true);
  };

  const handlePayPremium = async () => {
    if (!loan || !loanId) return;
    setSaving(true);
    const newPaidMonths = paidMonths + payMonths;
    const updated = await updateLoan(loanId, {
      ...loan,
      values: { ...loan.values, _paidMonths: newPaidMonths },
    });
    setLoan(updated);
    setSaving(false);
    setDialogOpen(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <Breadcrumb items={[
        { label: 'Templates', to: '/templates' },
        { label: template.name, to: `/templates/${template._id}` },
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

      {/* EMI Payment History */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">EMI Payment History</h2>
        {schedule && remainingMonths > 0 && (
          <Button onClick={handleOpenPayDialog}>Pay Premium</Button>
        )}
      </div>

      {!schedule ? (
        <p className="text-sm text-muted-foreground">
          Could not detect loan amount, interest rate, or tenure fields to generate an EMI schedule.
        </p>
      ) : (
        <Card className="bg-card">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Month</TableHead>
                  <TableHead className="text-right">EMI</TableHead>
                  <TableHead className="text-right">Principal</TableHead>
                  <TableHead className="text-right">Interest</TableHead>
                  <TableHead className="text-right">Balance</TableHead>
                  <TableHead className="text-right w-24">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {schedule.map((row) => {
                  const isPaid = row.month <= paidMonths;
                  return (
                    <TableRow key={row.month} className={isPaid ? 'opacity-50' : ''}>
                      <TableCell>{row.month}</TableCell>
                      <TableCell className="text-right">{formatCurrency(row.emi)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(row.principal)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(row.interest)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(row.balance)}</TableCell>
                      <TableCell className="text-right">
                        {isPaid ? (
                          <span className="text-green-500 text-sm">Paid</span>
                        ) : (
                          <span className="text-muted-foreground text-sm">Pending</span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Pay Premium Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Pay Premium</DialogTitle>
            <DialogDescription>Mark EMI installments as paid.</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <div className="space-y-4">
              <div>
                <Label>EMI Amount</Label>
                <Input
                  type="number"
                  value={payEmi}
                  onChange={(e) => setPayEmi(Number(e.target.value))}
                />
              </div>
              <div>
                <Label>Number of Months</Label>
                <Input
                  type="number"
                  min={1}
                  max={remainingMonths}
                  value={payMonths}
                  onChange={(e) => setPayMonths(Math.min(Number(e.target.value), remainingMonths))}
                />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Amount</p>
                <p className="text-sm font-semibold">{formatCurrency(payEmi * payMonths)}</p>
              </div>
            </div>
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handlePayPremium} disabled={saving || payMonths < 1}>
              {saving ? 'Saving...' : 'Confirm'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
