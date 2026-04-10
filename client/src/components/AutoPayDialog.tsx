import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
} from '@/components/ui/dialog';
import { useAutoPayPremium } from '@/hooks/useAutoPayPremium';
import { useAllLoans } from '@/hooks/useLoanData';
import { useTemplates } from '@/hooks/useTemplates';
import type { LoanSubmission, FormTemplate } from '@/types';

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

export function AutoPayDialog() {
  const { unpaidLoanIds, checked } = useAutoPayPremium();
  const { loans, loading: loansLoading, payPremium } = useAllLoans();
  const { templates, loading: templatesLoading } = useTemplates();
  const templateMap = new Map(templates.map((t) => [t._id, t]));

  const [open, setOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [paying, setPaying] = useState(false);
  const [toasted, setToasted] = useState(false);

  const loading = loansLoading || templatesLoading;

  // Once check completes and data is loaded, decide what to show
  useEffect(() => {
    if (!checked || loading || toasted) return;

    if (unpaidLoanIds.length === 0) {
      toast.success('All caught up for the month');
      setToasted(true);
    } else {
      setSelectedIds(new Set(unpaidLoanIds));
      setOpen(true);
      setToasted(true);
    }
  }, [checked, loading, unpaidLoanIds, toasted]);

  const unpaidLoans = loans.filter((l) => unpaidLoanIds.includes(l._id));

  const toggle = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handlePay = async () => {
    if (selectedIds.size === 0) return;
    setPaying(true);
    try {
      await payPremium(Array.from(selectedIds), 'system');
      toast.success(`Auto-paid premium for ${selectedIds.size} loan${selectedIds.size > 1 ? 's' : ''}`);
      setOpen(false);
    } catch (err: any) {
      toast.error(err.message || 'Failed to pay premium');
    } finally {
      setPaying(false);
    }
  };

  if (!open) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Premium Pending</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <p className="text-sm text-muted-foreground mb-4">
            The following loans have unpaid premiums for this month. Would you like to pay now?
          </p>
          <div className="space-y-1">
            {unpaidLoans.map((l) => {
              const t = templateMap.get(l.templateId);
              const emiKey = t?.emiMappings?.emi;
              const emiAmount = emiKey ? Number(l.values[emiKey]) || 0 : 0;
              const unpaidKey = t?.emiMappings?.unpaidInstallments;
              const remaining = unpaidKey ? Number(l.values[unpaidKey]) || 0 : 0;
              const label = t ? getLoanLabel(l, t) : l.name;
              return (
                <label key={l._id} className="flex items-center justify-between py-2 px-2 rounded-md hover:bg-muted/50 cursor-pointer">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={selectedIds.has(l._id)}
                      onCheckedChange={() => toggle(l._id)}
                    />
                    <span className="text-sm">{label}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm text-muted-foreground">{formatCurrency(emiAmount)}</span>
                    <span className="text-xs text-muted-foreground ml-2">({remaining} EMIs)</span>
                  </div>
                </label>
              );
            })}
          </div>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Skip
          </Button>
          <Button onClick={handlePay} disabled={selectedIds.size === 0 || paying}>
            {paying ? 'Paying...' : 'Pay Premium'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
