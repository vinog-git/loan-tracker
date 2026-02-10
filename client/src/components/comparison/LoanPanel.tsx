import { useState, useEffect } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Spinner } from '@/components/Spinner';
import { DynamicForm } from '@/components/form-renderer/DynamicForm';
import { getTemplate } from '@/api/templates';
import type { FormTemplate, LoanSubmission } from '@/types';

interface LoanPanelProps {
  templates: FormTemplate[];
  loans: LoanSubmission[];
  label: string;
}

export function LoanPanel({ templates, loans, label }: LoanPanelProps) {
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [selectedLoanId, setSelectedLoanId] = useState('');
  const [template, setTemplate] = useState<FormTemplate | null>(null);
  const [loadingTemplate, setLoadingTemplate] = useState(false);

  const filteredLoans = loans.filter((l) => l.templateId === selectedTemplateId);
  const selectedLoan = loans.find((l) => l._id === selectedLoanId);

  useEffect(() => {
    if (!selectedTemplateId) {
      setTemplate(null);
      return;
    }
    setLoadingTemplate(true);
    getTemplate(selectedTemplateId)
      .then(setTemplate)
      .finally(() => setLoadingTemplate(false));
  }, [selectedTemplateId]);

  useEffect(() => {
    setSelectedLoanId('');
  }, [selectedTemplateId]);

  return (
    <Card className="bg-card">
      <CardHeader>
        <CardTitle className="text-lg">{label}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1">
          <Label className="text-sm">Template</Label>
          <Select value={selectedTemplateId} onValueChange={setSelectedTemplateId}>
            <SelectTrigger>
              <SelectValue placeholder="Select template..." />
            </SelectTrigger>
            <SelectContent>
              {templates.map((t) => (
                <SelectItem key={t._id} value={t._id}>
                  {t.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {selectedTemplateId && (
          <div className="space-y-1">
            <Label className="text-sm">Saved Submission</Label>
            <Select value={selectedLoanId} onValueChange={setSelectedLoanId}>
              <SelectTrigger>
                <SelectValue placeholder="Select submission..." />
              </SelectTrigger>
              <SelectContent>
                {filteredLoans.map((l) => (
                  <SelectItem key={l._id} value={l._id}>
                    {l.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {loadingTemplate && <Spinner />}

        {template && selectedLoan && (
          <div className="pt-2 border-t border-border">
            <p className="text-sm font-medium text-muted-foreground mb-3">
              {selectedLoan.name}
            </p>
            <DynamicForm
              template={template}
              onSave={async () => {}}
              initialValues={selectedLoan.values}
              initialName={selectedLoan.name}
              readOnly
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
