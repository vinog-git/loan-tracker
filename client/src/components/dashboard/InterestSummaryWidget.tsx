import { useState, useMemo } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import type { LoanSubmission, FormTemplate } from '@/types';

interface InterestSummaryWidgetProps {
  loans: LoanSubmission[];
  template: FormTemplate | null | undefined;
}

function formatCurrency(val: number): string {
  return `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

interface LoanSummary {
  name: string;
  emi: number;
  principal: number;
  rate: number;
  unpaid: number;
  totalInterest: number;
  totalPayable: number;
}

function computeTotalInterest(principal: number, rate: number, unpaid: number, emi: number): number {
  if (principal <= 0 || unpaid <= 0 || emi <= 0) return 0;
  const monthlyRate = rate / 100 / 12;
  let balance = principal;
  let totalInterest = 0;

  for (let i = 0; i < unpaid; i++) {
    const interest = Math.round(balance * monthlyRate * 100) / 100;
    if (balance + interest <= emi) {
      totalInterest += interest;
      break;
    }
    totalInterest += interest;
    const principalPart = emi - interest;
    balance = Math.round((balance - principalPart) * 100) / 100;
    if (balance <= 0) break;
  }

  return Math.round(totalInterest * 100) / 100;
}

export function InterestSummaryWidget({ loans, template }: InterestSummaryWidgetProps) {
  const emi = template?.emiMappings;
  const [checkedIds, setCheckedIds] = useState<Set<string>>(() => new Set(loans.map((l) => l._id)));

  const toggleChecked = (id: string) => {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const summaries = useMemo(() => {
    if (!emi?.principalOutstanding || !emi?.interestRate || !emi?.unpaidInstallments) return [];

    return loans.map((loan): LoanSummary & { id: string } => {
      const principal = Number(loan.values[emi.principalOutstanding!]) || 0;
      const rate = Number(loan.values[emi.interestRate!]) || 0;
      const unpaid = Number(loan.values[emi.unpaidInstallments!]) || 0;
      const emiAmount = emi.emi ? (Number(loan.values[emi.emi]) || 0) : 0;
      const totalInterest = computeTotalInterest(principal, rate, unpaid, emiAmount);

      const labelKey = template?.emiMappings?.label;
      const label = labelKey && loan.values[labelKey] != null && loan.values[labelKey] !== '' ? String(loan.values[labelKey]) : loan.name;

      return {
        id: loan._id,
        name: label,
        emi: emiAmount,
        principal,
        rate,
        unpaid,
        totalInterest,
        totalPayable: Math.round((principal + totalInterest) * 100) / 100,
      };
    });
  }, [loans, emi]);

  if (!emi?.principalOutstanding || !emi?.interestRate || !emi?.unpaidInstallments) {
    return (
      <div className="text-sm text-muted-foreground text-center py-8">
        EMI mappings not configured on the template.
      </div>
    );
  }

  if (summaries.length === 0) {
    return (
      <div className="text-sm text-muted-foreground text-center py-8">
        No submissions selected.
      </div>
    );
  }

  const checked = summaries.filter((s) => checkedIds.has(s.id));
  const totalEMI = checked.reduce((sum, s) => sum + s.emi, 0);
  const totalInterest = checked.reduce((sum, s) => sum + s.totalInterest, 0);
  const totalPrincipal = checked.reduce((sum, s) => sum + s.principal, 0);
  const totalPayable = checked.reduce((sum, s) => sum + s.totalPayable, 0);

  return (
    <div className="space-y-4">
      {/* Totals row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-md border border-border p-3">
          <p className="text-xs text-muted-foreground">Monthly EMI</p>
          <p className="text-base font-medium">{formatCurrency(totalEMI)}</p>
        </div>
        <div className="rounded-md border border-border p-3">
          <p className="text-xs text-muted-foreground">Outstanding Principal</p>
          <p className="text-base font-medium">{formatCurrency(totalPrincipal)}</p>
        </div>
        <div className="rounded-md border border-border p-3">
          <p className="text-xs text-muted-foreground">Remaining Interest</p>
          <p className="text-base font-medium">{formatCurrency(totalInterest)}</p>
        </div>
        <div className="rounded-md border border-border p-3">
          <p className="text-xs text-muted-foreground">Total Payable</p>
          <p className="text-base font-medium">{formatCurrency(totalPayable)}</p>
        </div>
      </div>

      {/* Per-loan breakdown */}
      <div className="overflow-x-auto">
      <table className="w-full text-sm min-w-[480px]">
        <thead>
          <tr className="border-b border-border text-xs text-muted-foreground">
            <th className="w-8 py-2">
              <Checkbox
                checked={checkedIds.size === summaries.length}
                onCheckedChange={() => {
                  if (checkedIds.size === summaries.length) setCheckedIds(new Set());
                  else setCheckedIds(new Set(summaries.map((s) => s.id)));
                }}
              />
            </th>
            <th className="text-left py-2 font-medium">Loan</th>
            <th className="text-left py-2 font-medium">EMI</th>
            <th className="text-left py-2 font-medium">Principal</th>
            <th className="text-left py-2 font-medium">Interest</th>
            <th className="text-left py-2 font-medium">Payable</th>
          </tr>
        </thead>
        <tbody>
          {summaries.map((s) => (
            <tr key={s.id} className="border-b border-border/50">
              <td className="py-2">
                <Checkbox
                  checked={checkedIds.has(s.id)}
                  onCheckedChange={() => toggleChecked(s.id)}
                />
              </td>
              <td className="py-2">{s.name}</td>
              <td className="text-left py-2">{formatCurrency(s.emi)}</td>
              <td className="text-left py-2">{formatCurrency(s.principal)}</td>
              <td className="text-left py-2">{formatCurrency(s.totalInterest)}</td>
              <td className="text-left py-2">{formatCurrency(s.totalPayable)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}
