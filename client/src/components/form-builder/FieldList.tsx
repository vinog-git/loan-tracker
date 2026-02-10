import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { FieldConfigurator } from './FieldConfigurator';
import type { FormField } from '@/types';

interface FieldListProps {
  fields: FormField[];
  onChange: (fields: FormField[]) => void;
}

export function FieldList({ fields, onChange }: FieldListProps) {
  const addField = () => {
    const newField: FormField = {
      fieldName: '',
      fieldKey: '',
      fieldType: 'text',
      defaultValue: null,
      options: [],
      required: false,
      order: fields.length,
    };
    onChange([...fields, newField]);
  };

  const updateField = (index: number, field: FormField) => {
    const next = [...fields];
    next[index] = field;
    onChange(next);
  };

  const removeField = (index: number) => {
    onChange(fields.filter((_, i) => i !== index));
  };

  const moveField = (index: number, direction: -1 | 1) => {
    const next = [...fields];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next.map((f, i) => ({ ...f, order: i })));
  };

  return (
    <div className="space-y-3">
      {fields.map((field, i) => (
        <FieldConfigurator
          key={i}
          field={field}
          onChange={(f) => updateField(i, f)}
          onRemove={() => removeField(i)}
          onMoveUp={() => moveField(i, -1)}
          onMoveDown={() => moveField(i, 1)}
          isFirst={i === 0}
          isLast={i === fields.length - 1}
        />
      ))}
      <Button variant="outline" onClick={addField} className="w-full">
        <Plus className="h-4 w-4 mr-2" />
        Add Field
      </Button>
    </div>
  );
}
