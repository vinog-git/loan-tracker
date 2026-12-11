import { useState } from 'react';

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
import { MonthsTooltip } from '@/components/MonthsTooltip';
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

type FabMode = 'pay' | 'revert';

export function PayPremiumFab() {
  const { loans, loading: loansLoading, payPremium, revertPremium } = useAllLoans();
  const { templates, loading: templatesLoading } = useTemplates();
  const templateMap = new Map(templates.map((t) => [t._id, t]));

  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<FabMode>('pay');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = useState(false);

  const loading = loansLoading || templatesLoading;

  const openDialog = (m: FabMode) => {
    setMode(m);
    setSelectedIds(new Set(loans.map((l) => l._id)));
    setOpen(true);
  };

  const toggle = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSubmit = async () => {
    if (selectedIds.size === 0) return;
    setSubmitting(true);
    try {
      const ids = Array.from(selectedIds);
      if (mode === 'pay') {
        await payPremium(ids);
        toast.success(`Premium paid for ${selectedIds.size} loan${selectedIds.size > 1 ? 's' : ''}`);
      } else {
        await revertPremium(ids);
        toast.success(`Payment reverted for ${selectedIds.size} loan${selectedIds.size > 1 ? 's' : ''}`);
      }
      setOpen(false);
    } catch (err: any) {
      toast.error(err.message || `Failed to ${mode === 'pay' ? 'pay premium' : 'revert payment'}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || loans.length === 0) return null;

  const isPay = mode === 'pay';

  return (
    <>
      <div className="fixed bottom-6 right-6 flex gap-2">
        <Button
          variant="outline"
          className="rounded-full shadow-lg"
          onClick={() => openDialog('revert')}
          aria-label="Revert Payment"
        >
          REVERT
        </Button>
        <Button
          className="rounded-full shadow-lg"
          onClick={() => openDialog('pay')}
          aria-label="Pay Premium"
        >
          PAY
        </Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{isPay ? 'Pay Premium' : 'Revert Payment'}</DialogTitle>
          </DialogHeader>
          <DialogBody>
            <div className="space-y-1">
              {loans.map((l) => {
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
                      <MonthsTooltip months={remaining}>
                        <span className="text-xs text-muted-foreground ml-2">({remaining} EMIs)</span>
                      </MonthsTooltip>
                    </div>
                  </label>
                );
              })}
            </div>
          </DialogBody>
          <DialogFooter>
            <Button onClick={handleSubmit} disabled={selectedIds.size === 0 || submitting}>
              {submitting
                ? (isPay ? 'Paying...' : 'Reverting...')
                : (isPay ? 'Pay Premium' : 'Revert Payment')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
