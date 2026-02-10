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
    <div className="rounded-md border border-border p-3">
      {/* Row 1: Name | Type | Actions */}
      <div className="grid grid-cols-[1fr_130px_auto] gap-2 items-center">
        <Input
          placeholder="Field name"
          value={field.fieldName}
          onChange={(e) => handleNameChange(e.target.value)}
        />
        <FieldTypeSelector value={field.fieldType} onChange={handleTypeChange} />
        <div className="flex items-center gap-0.5">
          <Button variant="ghost" size="icon" onClick={onMoveUp} disabled={isFirst} aria-label="Move up">
            <ArrowUp className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={onMoveDown} disabled={isLast} aria-label="Move down">
            <ArrowDown className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={onRemove} aria-label="Remove" className="text-destructive">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Row 2: Default value | Required */}
      <div className="grid grid-cols-[1fr_auto] gap-2 items-center mt-2">
        <Input
          placeholder="Default value"
          value={field.defaultValue ?? ''}
          onChange={(e) => onChange({ ...field, defaultValue: e.target.value })}
        />
        <label className="flex items-center gap-2 text-sm text-muted-foreground whitespace-nowrap cursor-pointer">
          <Checkbox
            checked={field.required}
            onCheckedChange={(checked) =>
              onChange({ ...field, required: checked === true })
            }
          />
          Required
        </label>
      </div>

      {/* Row 3 (conditional): Select options */}
      {field.fieldType === 'select' && (
        <div className="mt-2">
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
        </div>
      )}
    </div>
  );
}
