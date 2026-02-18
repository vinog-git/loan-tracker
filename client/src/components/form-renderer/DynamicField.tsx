import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { FormField } from '@/types';

interface DynamicFieldProps {
  field: FormField;
  value: any;
  onChange: (value: any) => void;
  readOnly?: boolean;
}

export function DynamicField({ field, value, onChange, readOnly }: DynamicFieldProps) {
  const label = (
    <Label className="text-sm font-medium">
      {field.fieldName}
      {field.required && <span className="text-destructive ml-1">*</span>}
    </Label>
  );

  switch (field.fieldType) {
    case 'text':
      return (
        <div className="space-y-1">
          {label}
          <Input
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value)}
            disabled={readOnly}
            placeholder={field.fieldName}
          />
        </div>
      );

    case 'number':
      return (
        <div className="space-y-1">
          {label}
          <Input
            type="number"
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
            disabled={readOnly}
            placeholder="0"
          />
        </div>
      );

    case 'currency':
      return (
        <div className="space-y-1">
          {label}
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₹</span>
            <Input
              type="number"
              className="pl-7"
              value={value ?? ''}
              onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
              disabled={readOnly}
              placeholder="0.00"
            />
          </div>
        </div>
      );

    case 'boolean':
      return (
        <div className="flex items-center gap-2 py-2">
          <Checkbox
            checked={value === true}
            onCheckedChange={(checked) => onChange(checked === true)}
            disabled={readOnly}
          />
          {label}
        </div>
      );

    case 'date': {
      const dateStr = value
        ? (() => {
            const d = new Date(value);
            return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
          })()
        : '';
      return (
        <div className="space-y-1">
          {label}
          <Input
            type="date"
            value={dateStr}
            onChange={(e) => {
              const val = e.target.value;
              if (!val) { onChange(null); return; }
              const [y, m, d] = val.split('-').map(Number);
              onChange(new Date(y, m - 1, d).getTime());
            }}
            disabled={readOnly}
          />
        </div>
      );
    }

    case 'select':
      return (
        <div className="space-y-1">
          {label}
          <Select value={value ?? ''} onValueChange={onChange} disabled={readOnly}>
            <SelectTrigger>
              <SelectValue placeholder="Select..." />
            </SelectTrigger>
            <SelectContent>
              {field.options.map((opt) => (
                <SelectItem key={opt} value={opt}>
                  {opt}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      );

    case 'color':
      return (
        <div className="space-y-1">
          {label}
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={value || '#e65100'}
              onChange={(e) => onChange(e.target.value)}
              disabled={readOnly}
              className="h-9 w-12 rounded border border-border cursor-pointer disabled:cursor-not-allowed"
            />
            <Input
              value={value || ''}
              onChange={(e) => onChange(e.target.value)}
              disabled={readOnly}
              placeholder="#e65100"
              className="font-mono"
            />
          </div>
        </div>
      );

    default:
      return null;
  }
}
