import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/Spinner';
import { WidgetContainer } from './WidgetContainer';
import { AddWidgetModal } from './AddWidgetModal';
import { useWidgets } from '@/hooks/useWidgets';
import { useAllLoans } from '@/hooks/useLoanData';
import type { Widget } from '@/types';

export function DashboardPage() {
  const { config, loading: loadingWidgets, save } = useWidgets();
  const { loans, loading: loadingLoans } = useAllLoans();
  const [addOpen, setAddOpen] = useState(false);

  const widgets = config?.widgets || [];

  const handleAdd = async (type: string) => {
    const newWidget: Widget = {
      id: crypto.randomUUID(),
      type,
      loanSubmissionId: '',
      order: widgets.length,
    };
    await save([...widgets, newWidget]);
  };

  const handleRemove = async (id: string) => {
    await save(widgets.filter((w) => w.id !== id));
  };

  const handleLoanChange = async (widgetId: string, loanId: string) => {
    await save(
      widgets.map((w) => (w.id === widgetId ? { ...w, loanSubmissionId: loanId } : w))
    );
  };

  if (loadingWidgets || loadingLoans) {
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
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Widget
        </Button>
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
              onLoanChange={(loanId) => handleLoanChange(w.id, loanId)}
              onRemove={() => handleRemove(w.id)}
            />
          ))}
        </div>
      )}

      <AddWidgetModal open={addOpen} onOpenChange={setAddOpen} onAdd={handleAdd} />
    </div>
  );
}
