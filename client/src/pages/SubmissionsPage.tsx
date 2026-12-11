import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, FileText, Eye, Pencil, Copy, Info, LayoutList, LayoutGrid } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
} from '@/components/ui/dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Spinner } from '@/components/Spinner';
import { MonthsTooltip } from '@/components/MonthsTooltip';
import { DynamicForm } from '@/components/form-renderer/DynamicForm';
import { useAllLoans } from '@/hooks/useLoanData';
import { useTemplates } from '@/hooks/useTemplates';
import type { LoanSubmission } from '@/types';

export function SubmissionsPage() {
  const { loans, loading: loansLoading, create, update, remove } = useAllLoans();
  const { templates, loading: templatesLoading } = useTemplates();
  const [editing, setEditing] = useState<LoanSubmission | null>(null);
  const [cloning, setCloning] = useState<LoanSubmission | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'card'>('list');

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

  const formatFieldValue = (field: { fieldType: string }, val: any): ReactNode => {
    if (field.fieldType === 'boolean') return val ? 'Yes' : 'No';
    if (field.fieldType === 'date' && typeof val === 'number') return new Date(val).toLocaleDateString('en-GB');
    if (field.fieldType === 'currency') return `₹${Number(val).toLocaleString('en-IN')}`;
    if (field.fieldType === 'color') return (
      <span className="inline-flex items-center gap-1.5">
        <span className="inline-block size-3 rounded border border-border" style={{ backgroundColor: String(val) }} />
        <span className="font-mono">{String(val)}</span>
      </span>
    );
    return String(val);
  };

  const getAllCardFieldColumns = () => {
    const seen = new Set<string>();
    const columns: { fieldKey: string; fieldName: string }[] = [];
    for (const template of templates) {
      for (const key of template.cardFields ?? []) {
        if (seen.has(key)) continue;
        seen.add(key);
        const field = template.fields.find((f) => f.fieldKey === key);
        if (field) columns.push({ fieldKey: key, fieldName: field.fieldName });
      }
    }
    return columns;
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
        <h1 className="text-2xl font-semibold">Loans</h1>
        <div className="flex gap-1">
          <Button
            variant={viewMode === 'list' ? 'default' : 'ghost'}
            size="icon"
            aria-label="List view"
            onClick={() => setViewMode('list')}
          >
            <LayoutList className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'card' ? 'default' : 'ghost'}
            size="icon"
            aria-label="Card view"
            onClick={() => setViewMode('card')}
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {loans.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No submissions yet. Fill a template to create one!</p>
        </div>
      ) : viewMode === 'list' ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              {getAllCardFieldColumns().map((col) => (
                <TableHead key={col.fieldKey}>{col.fieldName}</TableHead>
              ))}
              <TableHead>Unpaid EMIs</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loans.map((loan) => {
              const template = templateMap.get(loan.templateId);
              const columns = getAllCardFieldColumns();
              return (
                <TableRow key={loan._id}>
                  <TableCell className="font-medium">{loan.name}</TableCell>
                  {columns.map((col) => {
                    const field = template?.fields.find((f) => f.fieldKey === col.fieldKey);
                    const val = loan.values[col.fieldKey];
                    if (!field || val == null) return <TableCell key={col.fieldKey}>—</TableCell>;
                    return (
                      <TableCell key={col.fieldKey}>{formatFieldValue(field, val)}</TableCell>
                    );
                  })}
                  <TableCell>
                    {(() => {
                      const unpaidKey = template?.emiMappings?.unpaidInstallments;
                      const val = unpaidKey ? Number(loan.values[unpaidKey]) : null;
                      return val != null ? <MonthsTooltip months={val}><span>{val}</span></MonthsTooltip> : '—';
                    })()}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button asChild variant="ghost" size="icon" aria-label="View">
                        <Link to={`/templates/${loan.templateId}/loans/${loan._id}`}>
                          <Eye className="h-4 w-4" />
                        </Link>
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setEditing(loan)} aria-label="Edit">
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleClone(loan)} aria-label="Clone">
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(loan._id)} aria-label="Delete">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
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
                      if (field.fieldType === 'color') {
                        return (
                          <p key={key} className="text-xs text-muted-foreground flex items-center gap-1.5">
                            {field.fieldName}:
                            <span className="inline-block size-3 rounded border border-border" style={{ backgroundColor: String(val) }} />
                            <span className="text-foreground font-mono">{String(val)}</span>
                          </p>
                        );
                      }
                      return (
                        <p key={key} className="text-xs text-muted-foreground">
                          {field.fieldName}: <span className="text-foreground">{formatFieldValue(field, val)}</span>
                        </p>
                      );
                    })
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      {Object.keys(loan.values).length} field{Object.keys(loan.values).length !== 1 ? 's' : ''}
                    </p>
                  )}
                  {(() => {
                    const unpaidKey = template?.emiMappings?.unpaidInstallments;
                    const val = unpaidKey ? Number(loan.values[unpaidKey]) : null;
                    if (val == null) return null;
                    return (
                      <p className="text-xs text-muted-foreground">
                        Unpaid EMIs: <MonthsTooltip months={val}><span className="text-foreground">{val}</span></MonthsTooltip>
                      </p>
                    );
                  })()}
                </CardContent>
                <CardFooter className="gap-2">
                  <Button asChild variant="outline" size="icon" aria-label="View">
                    <Link to={`/templates/${loan.templateId}/loans/${loan._id}`}>
                      <Eye className="h-4 w-4" />
                    </Link>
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
