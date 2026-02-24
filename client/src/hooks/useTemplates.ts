import { useState, useEffect, useCallback } from 'react';
import type { FormTemplate } from '@/types';
import * as api from '@/api/templates';

export function useTemplates() {
  const [templates, setTemplates] = useState<FormTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getTemplates();
      setTemplates(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const create = async (data: Partial<FormTemplate>) => {
    const result = await api.createTemplate(data);
    await refresh();
    return result;
  };

  const update = async (id: string, data: Partial<FormTemplate>) => {
    const result = await api.updateTemplate(id, data);
    await refresh();
    return result;
  };

  const remove = async (id: string) => {
    await api.deleteTemplate(id);
    await refresh();
  };

  const clone = async (id: string) => {
    const result = await api.cloneTemplate(id);
    await refresh();
    return result;
  };

  return { templates, loading, error, refresh, create, update, remove, clone };
}
