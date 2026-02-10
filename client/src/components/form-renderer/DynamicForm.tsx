import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DynamicField } from './DynamicField';
import type { FormTemplate } from '@/types';

interface DynamicFormProps {
  template: FormTemplate;
  onSave?: (name: string, values: Record<string, any>) => Promise<void>;
  initialValues?: Record<string, any>;
  initialName?: string;
  readOnly?: boolean;
  preview?: boolean;
}

export function DynamicForm({ template, onSave, initialValues, initialName, readOnly, preview }: DynamicFormProps) {
  const [name, setName] = useState(initialName || '');
  const [values, setValues] = useState<Record<string, any>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const defaults: Record<string, any> = {};
    template.fields.forEach((f) => {
      defaults[f.fieldKey] = initialValues?.[f.fieldKey] ?? f.defaultValue ?? null;
    });
    setValues(defaults);
    setName(initialName || '');
  }, [template, initialValues, initialName]);

  const handleChange = (key: string, value: any) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async () => {
    if (!name.trim() || !onSave) return;
    setSaving(true);
    try {
      await onSave(name.trim(), values);
    } finally {
      setSaving(false);
    }
  };

  const sortedFields = [...template.fields].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-4">
      {!readOnly && !preview && (
        <div className="space-y-1">
          <Label className="text-sm font-medium">Submission Name</Label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. My Home Loan Scenario A"
          />
        </div>
      )}

      {sortedFields.map((field) => (
        <DynamicField
          key={field.fieldKey}
          field={field}
          value={values[field.fieldKey]}
          onChange={(v) => handleChange(field.fieldKey, v)}
          readOnly={readOnly}
        />
      ))}

      {!readOnly && !preview && (
        <Button onClick={handleSubmit} disabled={saving || !name.trim()} className="w-full">
          {saving ? 'Saving...' : 'Save Submission'}
        </Button>
      )}
    </div>
  );
}
