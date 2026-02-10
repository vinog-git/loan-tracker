import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { ArrowUp, ArrowDown, Trash2 } from 'lucide-react';
import { FieldTypeSelector } from './FieldTypeSelector';
import { slugify } from '@/utils/fieldTypes';
import type { FormField, FieldType } from '@/types';

interface FieldConfiguratorProps {
  field: FormField;
  onChange: (field: FormField) => void;
  onRemove: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  isFirst: boolean;
  isLast: boolean;
}

export function FieldConfigurator({
  field,
  onChange,
  onRemove,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast,
}: FieldConfiguratorProps) {
  const handleNameChange = (fieldName: string) => {
    onChange({ ...field, fieldName, fieldKey: slugify(fieldName) });
  };

  const handleTypeChange = (fieldType: FieldType) => {
    onChange({ ...field, fieldType, defaultValue: null, options: [] });
  };

  return (
    <div className="flex items-start gap-2 p-3 rounded-md bg-secondary/50 border border-border">
      <div className="flex-1 space-y-2">
        <div className="flex gap-2">
          <Input
            placeholder="Field name"
            value={field.fieldName}
            onChange={(e) => handleNameChange(e.target.value)}
            className="flex-1"
          />
          <FieldTypeSelector value={field.fieldType} onChange={handleTypeChange} />
        </div>

        <div className="flex items-center gap-4">
          <Input
            placeholder="Default value"
            value={field.defaultValue ?? ''}
            onChange={(e) => onChange({ ...field, defaultValue: e.target.value })}
            className="flex-1"
          />
          <label className="flex items-center gap-2 text-sm text-muted-foreground whitespace-nowrap">
            <Checkbox
              checked={field.required}
              onCheckedChange={(checked) =>
                onChange({ ...field, required: checked === true })
              }
            />
            Required
          </label>
        </div>

        {field.fieldType === 'select' && (
          <Input
            placeholder="Options (comma-separated)"
            value={field.options.join(', ')}
            onChange={(e) =>
              onChange({
                ...field,
                options: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
              })
            }
          />
        )}
      </div>

      <div className="flex flex-col gap-1">
        <Button variant="ghost" size="icon" onClick={onMoveUp} disabled={isFirst} className="h-7 w-7">
          <ArrowUp className="h-3 w-3" />
        </Button>
        <Button variant="ghost" size="icon" onClick={onMoveDown} disabled={isLast} className="h-7 w-7">
          <ArrowDown className="h-3 w-3" />
        </Button>
        <Button variant="ghost" size="icon" onClick={onRemove} className="h-7 w-7 text-destructive">
          <Trash2 className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );
}
