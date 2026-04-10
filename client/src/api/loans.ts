import { apiFetch } from './client';
import type { LoanSubmission } from '@/types';

export function getLoans(templateId?: string) {
  const query = templateId ? `?templateId=${templateId}` : '';
  return apiFetch<LoanSubmission[]>(`/loans${query}`);
}

export function getLoan(id: string) {
  return apiFetch<LoanSubmission>(`/loans/${id}`);
}

export function createLoan(data: Partial<LoanSubmission>) {
  return apiFetch<LoanSubmission>('/loans', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateLoan(id: string, data: Partial<LoanSubmission>) {
  return apiFetch<LoanSubmission>(`/loans/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export function deleteLoan(id: string) {
  return apiFetch<{ message: string }>(`/loans/${id}`, {
    method: 'DELETE',
  });
}

export function payPremium(loanIds: string[], actor?: string) {
  return apiFetch<LoanSubmission[]>('/loans/pay-premium', {
    method: 'POST',
    body: JSON.stringify({ loanIds, actor }),
  });
}

export function revertPremium(loanIds: string[], actor?: string) {
  return apiFetch<LoanSubmission[]>('/loans/revert-premium', {
    method: 'POST',
    body: JSON.stringify({ loanIds, actor }),
  });
}
