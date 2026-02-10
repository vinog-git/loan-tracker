import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Trash2, FileText, Eye } from 'lucide-react';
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
import { useTemplates } from '@/hooks/useTemplates';
import type { FormTemplate } from '@/types';

export function TemplatesPage() {
  const { templates, loading, create, update, remove } = useTemplates();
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
    if (editing) {
      await update(editing._id, data);
    } else {
      await create(data);
    }
    setModalOpen(false);
    setEditing(null);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this template?')) {
      await remove(id);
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {templates.map((t) => (
            <Card key={t._id} className="bg-card">
              <CardHeader>
                <CardTitle className="text-base font-medium">{t.name}</CardTitle>
                <CardDescription>{t.description || 'No description'}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">
                  {t.fields.length} field{t.fields.length !== 1 ? 's' : ''} &middot;{' '}
                  {new Date(t.createdAt).toLocaleDateString()}
                </p>
              </CardContent>
              <CardFooter className="gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link to={`/templates/${t._id}`}>Use</Link>
                </Button>
                <Button variant="outline" size="icon" onClick={() => setPreviewing(t)} aria-label="Preview">
                  <Eye className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" onClick={() => handleEdit(t)} aria-label="Edit">
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="destructive" size="icon" onClick={() => handleDelete(t._id)} aria-label="Delete">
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
