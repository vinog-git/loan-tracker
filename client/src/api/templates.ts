import { apiFetch } from './client';
import type { FormTemplate } from '@/types';

export function getTemplates() {
  return apiFetch<FormTemplate[]>('/templates');
}

export function getTemplate(id: string) {
  return apiFetch<FormTemplate>(`/templates/${id}`);
}

export function createTemplate(data: Partial<FormTemplate>) {
  return apiFetch<FormTemplate>('/templates', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateTemplate(id: string, data: Partial<FormTemplate>) {
  return apiFetch<FormTemplate>(`/templates/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export function deleteTemplate(id: string) {
  return apiFetch<{ message: string }>(`/templates/${id}`, {
    method: 'DELETE',
  });
}

export function cloneTemplate(id: string) {
  return apiFetch<FormTemplate>(`/templates/${id}/clone`, {
    method: 'POST',
  });
}
