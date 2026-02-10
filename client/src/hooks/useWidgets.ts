import { useState, useEffect, useCallback } from 'react';
import type { Widget, WidgetConfig } from '@/types';
import * as api from '@/api/widgets';

export function useWidgets(dashboardId = 'default') {
  const [config, setConfig] = useState<WidgetConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getWidgetConfig(dashboardId);
      setConfig(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [dashboardId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const save = async (widgets: Widget[]) => {
    const result = await api.saveWidgetConfig(dashboardId, widgets);
    setConfig(result);
    return result;
  };

  return { config, loading, error, refresh, save };
}
