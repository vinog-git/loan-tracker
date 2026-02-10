import { apiFetch } from './client';
import type { WidgetConfig, Widget } from '@/types';

export function getWidgetConfig(dashboardId: string) {
  return apiFetch<WidgetConfig>(`/widgets/${dashboardId}`);
}

export function saveWidgetConfig(dashboardId: string, widgets: Widget[]) {
  return apiFetch<WidgetConfig>(`/widgets/${dashboardId}`, {
    method: 'PUT',
    body: JSON.stringify({ widgets }),
  });
}
