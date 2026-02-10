import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FIELD_TYPES } from '@/utils/fieldTypes';
import type { FieldType } from '@/types';

interface FieldTypeSelectorProps {
  value: FieldType;
  onChange: (value: FieldType) => void;
}

export function FieldTypeSelector({ value, onChange }: FieldTypeSelectorProps) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as FieldType)}>
      <SelectTrigger className="w-[130px]">
        <SelectValue placeholder="Type" />
      </SelectTrigger>
      <SelectContent>
        {FIELD_TYPES.map((ft) => (
          <SelectItem key={ft.value} value={ft.value}>
            {ft.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
