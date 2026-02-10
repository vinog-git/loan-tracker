import { useState } from 'react';
import { Trash2, FileText, Eye, Pencil, Copy, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
} from '@/components/ui/dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Spinner } from '@/components/Spinner';
import { DynamicForm } from '@/components/form-renderer/DynamicForm';
import { useAllLoans } from '@/hooks/useLoanData';
import { useTemplates } from '@/hooks/useTemplates';
import type { LoanSubmission } from '@/types';

export function SubmissionsPage() {
  const { loans, loading: loansLoading, create, update, remove } = useAllLoans();
  const { templates, loading: templatesLoading } = useTemplates();
  const [viewing, setViewing] = useState<LoanSubmission | null>(null);
  const [editing, setEditing] = useState<LoanSubmission | null>(null);
  const [cloning, setCloning] = useState<LoanSubmission | null>(null);

  const loading = loansLoading || templatesLoading;

  const templateMap = new Map(templates.map((t) => [t._id, t]));

  const handleDelete = async (id: string) => {
    if (confirm('Delete this submission?')) {
      await remove(id);
    }
  };

  const handleEditSave = async (name: string, values: Record<string, any>) => {
    if (!editing) return;
    await update(editing._id, { ...editing, name, values });
    setEditing(null);
  };

  const handleClone = (loan: LoanSubmission) => {
    setCloning({ ...loan, name: `Copy of ${loan.name}` });
  };

  const handleCloneSave = async (name: string, values: Record<string, any>) => {
    if (!cloning) return;
    await create({ templateId: cloning.templateId, name, values });
    setCloning(null);
  };

  if (loading) {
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
        <h1 className="text-2xl font-semibold">Submissions</h1>
      </div>

      {loans.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No submissions yet. Fill a template to create one!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {loans.map((loan) => {
            const template = templateMap.get(loan.templateId);
            return (
              <Card key={loan._id} className="bg-card">
                <CardHeader>
                  <div className="flex items-center gap-1">
                    <CardTitle className="text-base font-medium">{loan.name}</CardTitle>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-6 w-6" aria-label="Info">
                          <Info className="h-3.5 w-3.5" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto text-sm p-3">
                        <p className="text-xs text-muted-foreground">Template</p>
                        <p className="text-sm font-medium">{template?.name ?? 'Unknown'}</p>
                      </PopoverContent>
                    </Popover>
                  </div>
                </CardHeader>
                <CardContent className="space-y-1">
                  {template?.cardFields?.length ? (
                    template.cardFields.map((key) => {
                      const field = template.fields.find((f) => f.fieldKey === key);
                      if (!field || loan.values[key] == null) return null;
                      const val = loan.values[key];
                      let display: string;
                      if (field.fieldType === 'boolean') {
                        display = val ? 'Yes' : 'No';
                      } else if (field.fieldType === 'date' && typeof val === 'number') {
                        display = new Date(val).toLocaleDateString();
                      } else if (field.fieldType === 'currency') {
                        display = `₹${Number(val).toLocaleString('en-IN')}`;
                      } else {
                        display = String(val);
                      }
                      return (
                        <p key={key} className="text-xs text-muted-foreground">
                          {field.fieldName}: <span className="text-foreground">{display}</span>
                        </p>
                      );
                    })
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      {Object.keys(loan.values).length} field{Object.keys(loan.values).length !== 1 ? 's' : ''}
                    </p>
                  )}
                </CardContent>
                <CardFooter className="gap-2">
                  <Button variant="outline" size="icon" onClick={() => setViewing(loan)} aria-label="View">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="icon" onClick={() => setEditing(loan)} aria-label="Edit">
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="icon" onClick={() => handleClone(loan)} aria-label="Clone">
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button variant="destructive" size="icon" onClick={() => handleDelete(loan._id)} aria-label="Delete">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      {/* View Dialog */}
      <Dialog open={!!viewing} onOpenChange={(open) => { if (!open) setViewing(null); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{viewing?.name}</DialogTitle>
          </DialogHeader>
          <DialogBody className="py-2">
            {viewing && templateMap.get(viewing.templateId) && (
              <DynamicForm
                template={templateMap.get(viewing.templateId)!}
                initialValues={viewing.values}
                initialName={viewing.name}
                readOnly
              />
            )}
            {viewing && !templateMap.get(viewing.templateId) && (
              <p className="text-sm text-muted-foreground">Template no longer available.</p>
            )}
          </DialogBody>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editing} onOpenChange={(open) => { if (!open) setEditing(null); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Submission</DialogTitle>
          </DialogHeader>
          <DialogBody className="py-2">
            {editing && templateMap.get(editing.templateId) && (
              <DynamicForm
                template={templateMap.get(editing.templateId)!}
                initialValues={editing.values}
                initialName={editing.name}
                onSave={handleEditSave}
              />
            )}
            {editing && !templateMap.get(editing.templateId) && (
              <p className="text-sm text-muted-foreground">Template no longer available.</p>
            )}
          </DialogBody>
        </DialogContent>
      </Dialog>

      {/* Clone Dialog */}
      <Dialog open={!!cloning} onOpenChange={(open) => { if (!open) setCloning(null); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Clone Submission</DialogTitle>
          </DialogHeader>
          <DialogBody className="py-2">
            {cloning && templateMap.get(cloning.templateId) && (
              <DynamicForm
                template={templateMap.get(cloning.templateId)!}
                initialValues={cloning.values}
                initialName={cloning.name}
                onSave={handleCloneSave}
              />
            )}
            {cloning && !templateMap.get(cloning.templateId) && (
              <p className="text-sm text-muted-foreground">Template no longer available.</p>
            )}
          </DialogBody>
        </DialogContent>
      </Dialog>
    </div>
  );
}
