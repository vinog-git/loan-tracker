import { useState, useEffect, useCallback } from 'react';
import type { LoanSubmission } from '@/types';
import * as api from '@/api/loans';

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

  const create = async (data: Partial<LoanSubmission>) => {
    const result = await api.createLoan(data);
    await refresh();
    return result;
  };

  const update = async (id: string, data: Partial<LoanSubmission>) => {
    const result = await api.updateLoan(id, data);
    await refresh();
    return result;
  };

  const remove = async (id: string) => {
    await api.deleteLoan(id);
    await refresh();
  };

  const payPremium = async (loanIds: string[]) => {
    const result = await api.payPremium(loanIds);
    await refresh();
    return result;
  };

  return { loans, loading, error, refresh, create, update, remove, payPremium };
}

export function useAllLoans() {
  return useLoanData(undefined);
}
