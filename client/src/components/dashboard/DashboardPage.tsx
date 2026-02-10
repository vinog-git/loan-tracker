import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/Spinner';
import { WidgetContainer } from './WidgetContainer';
import { AddWidgetDrawer } from './AddWidgetDrawer';
import { useWidgets } from '@/hooks/useWidgets';
import { useAllLoans } from '@/hooks/useLoanData';
import { useTemplates } from '@/hooks/useTemplates';
import type { Widget } from '@/types';

export function DashboardPage() {
  const { config, loading: loadingWidgets, save } = useWidgets();
  const { loans, loading: loadingLoans } = useAllLoans();
  const { templates, loading: loadingTemplates } = useTemplates();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const widgets = config?.widgets || [];
  const templateMap = new Map(templates.map((t) => [t._id, t]));

  const handleAdd = async (partial: Omit<Widget, 'id' | 'order'>) => {
    const newWidget: Widget = {
      ...partial,
      id: crypto.randomUUID(),
      order: widgets.length,
    };
    await save([...widgets, newWidget]);
  };

  const handleRemove = async (id: string) => {
    await save(widgets.filter((w) => w.id !== id));
  };

  if (loadingWidgets || loadingLoans || loadingTemplates) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <Spinner />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <Button onClick={() => setDrawerOpen(true)}>Add Widget</Button>
      </div>

      {widgets.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <p>No widgets yet. Click "Add Widget" to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {widgets.map((w) => (
            <WidgetContainer
              key={w.id}
              widget={w}
              loans={loans}
              templateMap={templateMap}
              onRemove={() => handleRemove(w.id)}
            />
          ))}
        </div>
      )}

      <AddWidgetDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        onAdd={handleAdd}
        loans={loans}
        templateMap={templateMap}
      />
    </div>
  );
}
