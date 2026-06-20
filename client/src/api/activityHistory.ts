import { apiFetch } from './client';

export interface ActivityRecord {
  _id: string;
  userId: string;
  loanId: string;
  type: 'premium' | 'revert';
  actor: string;
  amount: number;
  month: string;
  createdAt: number;
}

export function getActivityHistory(loanId?: string, month?: string) {
  const params = new URLSearchParams();
  if (loanId) params.set('loanId', loanId);
  if (month) params.set('month', month);
  const query = params.toString() ? `?${params}` : '';
  return apiFetch<ActivityRecord[]>(`/activity-history${query}`);
}
