import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Spinner } from '@/components/Spinner';
import { DynamicForm } from '@/components/form-renderer/DynamicForm';
import { getTemplate } from '@/api/templates';
import { useLoanData } from '@/hooks/useLoanData';
import type { FormTemplate } from '@/types';

export function FormPage() {
  const { templateId } = useParams<{ templateId: string }>();
  const [template, setTemplate] = useState<FormTemplate | null>(null);
  const [loadingTemplate, setLoadingTemplate] = useState(true);
  const { loans, loading: loadingLoans, create, remove } = useLoanData(templateId);

  useEffect(() => {
    if (!templateId) return;
    setLoadingTemplate(true);
    getTemplate(templateId)
      .then(setTemplate)
      .finally(() => setLoadingTemplate(false));
  }, [templateId]);

  if (loadingTemplate) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner />
      </div>
    );
  }

  if (!template) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 text-center">
        <p className="text-muted-foreground">Template not found.</p>
        <Button asChild variant="outline" className="mt-4">
          <Link to="/">Back to Templates</Link>
        </Button>
      </div>
    );
  }

  const handleSave = async (name: string, values: Record<string, any>) => {
    await create({ templateId: template._id, name, values });
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <Button asChild variant="ghost" className="mb-4">
        <Link to="/">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Link>
      </Button>

      <h1 className="text-2xl font-bold mb-2">{template.name}</h1>
      {template.description && (
        <p className="text-muted-foreground mb-6">{template.description}</p>
      )}

      <Card className="bg-card mb-8">
        <CardHeader>
          <CardTitle className="text-lg">New Submission</CardTitle>
        </CardHeader>
        <CardContent>
          <DynamicForm template={template} onSave={handleSave} />
        </CardContent>
      </Card>

      <h2 className="text-xl font-semibold mb-4">Saved Submissions</h2>
      {loadingLoans ? (
        <Spinner />
      ) : loans.length === 0 ? (
        <p className="text-muted-foreground">No submissions yet.</p>
      ) : (
        <div className="space-y-3">
          {loans.map((loan) => (
            <Card key={loan._id} className="bg-card">
              <CardContent className="flex items-center justify-between py-4">
                <div>
                  <p className="font-medium">{loan.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(loan.createdAt).toLocaleString()}
                  </p>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    if (confirm('Delete this submission?')) remove(loan._id);
                  }}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
