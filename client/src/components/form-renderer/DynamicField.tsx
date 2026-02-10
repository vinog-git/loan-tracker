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
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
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
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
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
      const dateValue = value ? new Date(value) : undefined;
      return (
        <div className="space-y-1">
          {label}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                disabled={readOnly}
                className={cn(
                  'w-full justify-start text-left font-normal',
                  !dateValue && 'text-muted-foreground'
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateValue ? dateValue.toLocaleDateString() : 'Pick a date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={dateValue}
                onSelect={(d) => onChange(d ? d.getTime() : null)}
              />
            </PopoverContent>
          </Popover>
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

    default:
      return null;
  }
}
