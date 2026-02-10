import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { FieldList } from './FieldList';
import type { FormTemplate, FormField } from '@/types';

interface FormBuilderModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: Partial<FormTemplate>) => Promise<void>;
  template: FormTemplate | null;
}

export function FormBuilderModal({ open, onOpenChange, onSave, template }: FormBuilderModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [fields, setFields] = useState<FormField[]>([]);
  const [cardFields, setCardFields] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (template) {
      setName(template.name);
      setDescription(template.description);
      setFields([...template.fields]);
      setCardFields([...(template.cardFields || [])]);
    } else {
      setName('');
      setDescription('');
      setFields([]);
      setCardFields([]);
    }
    setError(null);
  }, [template, open]);

  const handleSave = async () => {
    if (!name.trim()) {
      setError('Template name is required');
      return;
    }
    if (fields.length === 0) {
      setError('Add at least one field');
      return;
    }
    for (const f of fields) {
      if (!f.fieldName.trim()) {
        setError('All fields must have a name');
        return;
      }
    }

    setSaving(true);
    setError(null);
    try {
      const validFieldKeys = new Set(fields.map((f) => f.fieldKey));
      await onSave({
        name: name.trim(),
        description: description.trim(),
        fields: fields.map((f, i) => ({ ...f, order: i })),
        cardFields: cardFields.filter((k) => validFieldKeys.has(k)),
      });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{template ? 'Edit Template' : 'New Template'}</DialogTitle>
        </DialogHeader>

        <DialogBody className="space-y-4 py-2">
          <div className="space-y-2">
            <Label>Template Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Home Loan Template" />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Optional description" />
          </div>

          <div className="space-y-2">
            <Label>Fields</Label>
            <FieldList fields={fields} onChange={setFields} />
          </div>

          {fields.length > 0 && (
            <div className="space-y-2">
              <Label>Card Display Fields</Label>
              <p className="text-xs text-muted-foreground">Select fields to show on submission cards.</p>
              <div className="space-y-2">
                {fields.filter((f) => f.fieldKey).map((f) => {
                  const checked = cardFields.includes(f.fieldKey);
                  return (
                    <div key={f.fieldKey} className="flex items-center gap-2">
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(c) => {
                          if (c) {
                            setCardFields((prev) => [...prev, f.fieldKey]);
                          } else {
                            setCardFields((prev) => prev.filter((k) => k !== f.fieldKey));
                          }
                        }}
                      />
                      <span className="text-sm">{f.fieldName || f.fieldKey}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {error && <p className="text-sm text-destructive">{error}</p>}
        </DialogBody>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save Template'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
