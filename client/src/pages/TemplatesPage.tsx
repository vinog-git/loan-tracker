import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Pencil, Trash2, FileText, Eye, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/Spinner';
import { FormBuilderModal } from '@/components/form-builder/FormBuilderModal';
import { DynamicForm } from '@/components/form-renderer/DynamicForm';
import { Badge } from '@/components/ui/badge';
import { useTemplates } from '@/hooks/useTemplates';
import type { FormTemplate } from '@/types';

export function TemplatesPage() {
  const { templates, loading, create, update, remove, clone } = useTemplates();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<FormTemplate | null>(null);
  const [previewing, setPreviewing] = useState<FormTemplate | null>(null);

  const handleNew = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const handleEdit = (t: FormTemplate) => {
    setEditing(t);
    setModalOpen(true);
  };

  const handleSave = async (data: Partial<FormTemplate>) => {
    try {
      if (editing) {
        await update(editing._id, data);
      } else {
        await create(data);
      }
      setModalOpen(false);
      setEditing(null);
    } catch (err: any) {
      toast.error(err.message || 'Failed to save template');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this template?')) return;
    try {
      await remove(id);
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete template');
    }
  };

  const handleClone = async (id: string) => {
    try {
      await clone(id);
    } catch (err: any) {
      toast.error(err.message || 'Failed to clone template');
    }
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
        <h1 className="text-2xl font-semibold">Templates</h1>
        <Button onClick={handleNew}>New Template</Button>
      </div>

      {templates.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No templates yet. Create your first one!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {templates.map((t) => (
            <Card key={t._id} className="bg-card">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <CardTitle className="text-base font-medium">{t.name}</CardTitle>
                  {t.isSystem && <Badge variant="secondary">System</Badge>}
                </div>
                <CardDescription>{t.description || 'No description'}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">
                  {t.fields.length} field{t.fields.length !== 1 ? 's' : ''} &middot;{' '}
                  {new Date(t.createdAt).toLocaleDateString('en-GB')}
                </p>
              </CardContent>
              <CardFooter className="gap-2 flex-wrap">
                <Button asChild variant="outline" size="sm">
                  <Link to={`/templates/${t._id}`}>Add New Loan</Link>
                </Button>
                <Button variant="outline" size="icon" onClick={() => setPreviewing(t)} aria-label="Preview">
                  <Eye className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" onClick={() => handleClone(t._id)} aria-label="Clone">
                  <Copy className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" disabled={t.isSystem} onClick={() => handleEdit(t)} aria-label="Edit">
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="destructive" size="icon" disabled={t.isSystem} onClick={() => handleDelete(t._id)} aria-label="Delete">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <FormBuilderModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSave={handleSave}
        template={editing}
      />

      <Dialog open={!!previewing} onOpenChange={(open) => { if (!open) setPreviewing(null); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{previewing?.name}</DialogTitle>
          </DialogHeader>
          <DialogBody className="py-2">
            {previewing && <DynamicForm template={previewing} preview />}
          </DialogBody>
        </DialogContent>
      </Dialog>
    </div>
  );
}
