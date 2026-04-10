import { useState, useEffect, useCallback } from 'react';
import type { LoanSubmission } from '@/types';
import * as api from '@/api/loans';

const LOANS_CHANGED = 'loans:changed';

function notifyLoansChanged() {
  window.dispatchEvent(new Event(LOANS_CHANGED));
}

export function useLoanData(templateId?: string) {
  const [loans, setLoans] = useState<LoanSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getLoans(templateId);
      setLoans(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [templateId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Listen for changes from other hook instances
  useEffect(() => {
    const handler = () => refresh();
    window.addEventListener(LOANS_CHANGED, handler);
    return () => window.removeEventListener(LOANS_CHANGED, handler);
  }, [refresh]);

  const create = async (data: Partial<LoanSubmission>) => {
    const result = await api.createLoan(data);
    notifyLoansChanged();
    return result;
  };

  const update = async (id: string, data: Partial<LoanSubmission>) => {
    const result = await api.updateLoan(id, data);
    notifyLoansChanged();
    return result;
  };

  const remove = async (id: string) => {
    await api.deleteLoan(id);
    notifyLoansChanged();
  };

  const payPremium = async (loanIds: string[], actor?: string) => {
    const result = await api.payPremium(loanIds, actor);
    notifyLoansChanged();
    return result;
  };

  const revertPremium = async (loanIds: string[], actor?: string) => {
    const result = await api.revertPremium(loanIds, actor);
    notifyLoansChanged();
    return result;
  };

  return { loans, loading, error, refresh, create, update, remove, payPremium, revertPremium };
}

export function useAllLoans() {
  return useLoanData(undefined);
}
