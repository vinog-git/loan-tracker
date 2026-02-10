import { useState, useEffect } from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { LoanSubmission, FormTemplate, ChartType, Widget, WidgetFieldMappings } from '@/types';

interface AddWidgetDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (widget: Omit<Widget, 'id' | 'order'>) => void;
  onEdit?: (widget: Widget) => void;
  editWidget?: Widget | null;
  loans: LoanSubmission[];
  templateMap: Map<string, FormTemplate>;
}

const CHART_TYPES: { value: ChartType; label: string }[] = [
  { value: 'line', label: 'Line' },
  { value: 'bar', label: 'Bar' },
  { value: 'stacked-bar', label: 'Stacked Bar' },
];

const MAPPING_DEFS: { key: keyof WidgetFieldMappings; label: string; types: string[]; required?: boolean }[] = [
  { key: 'loanAmount', label: 'Principal OS', types: ['currency', 'number'], required: true },
  { key: 'interestRate', label: 'Interest Rate (%)', types: ['number'], required: true },
  { key: 'emi', label: 'EMI', types: ['currency', 'number'] },
  { key: 'endDate', label: 'Loan End Date', types: ['date'] },
  { key: 'unpaidInstallments', label: 'Unpaid Installments', types: ['number'] },
];

export function AddWidgetDrawer({ open, onOpenChange, onAdd, onEdit, editWidget, loans, templateMap }: AddWidgetDrawerProps) {
  const isEditing = !!editWidget;

  const [loanIds, setLoanIds] = useState<string[]>([]);
  const [chartType, setChartType] = useState<ChartType>('line');
  const [xAxisField, setXAxisField] = useState('');
  const [dataFields, setDataFields] = useState<string[]>([]);
  const [tooltipFields, setTooltipFields] = useState<string[]>([]);
  const [mappings, setMappings] = useState<WidgetFieldMappings>({});

  // Use the first selected loan's template for field config
  const firstLoan = loans.find((l) => loanIds.includes(l._id));
  const template = firstLoan ? templateMap.get(firstLoan.templateId) : null;
  const fields = template?.fields || [];

  // Populate form when drawer opens
  useEffect(() => {
    if (!open) return;
    if (editWidget) {
      setLoanIds(editWidget.loanSubmissionIds || []);
      setChartType(editWidget.chartType || 'line');
      setXAxisField(editWidget.xAxisField || '');
      setDataFields(editWidget.dataFields || []);
      setTooltipFields(editWidget.tooltipFields || []);
      setMappings(editWidget.fieldMappings || {});
    } else {
      setLoanIds([]);
      setChartType('line');
      setXAxisField('');
      setDataFields([]);
      setTooltipFields([]);
      setMappings({});
    }
  }, [open, editWidget]);

  const toggleLoan = (id: string) => {
    setLoanIds((prev) => prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]);
  };

  const setMapping = (key: keyof WidgetFieldMappings, value: string) => {
    setMappings((prev) => ({ ...prev, [key]: value || undefined }));
  };

  const toggleField = (key: string, list: string[], setter: (v: string[]) => void) => {
    setter(list.includes(key) ? list.filter((k) => k !== key) : [...list, key]);
  };

  // Check if enough mappings are provided for EMI schedule mode
  const hasMappings = !!(
    mappings.loanAmount &&
    mappings.interestRate &&
    (mappings.endDate || mappings.unpaidInstallments)
  );

  // Y-axis options: all fields except the one picked for x-axis
  const yAxisOptions = fields.filter((f) => f.fieldKey !== xAxisField);
  // Tooltip options: all fields not already in x or y
  const tooltipOptions = fields.filter(
    (f) => f.fieldKey !== xAxisField && !dataFields.includes(f.fieldKey)
  );

  const canSave = hasMappings
    ? loanIds.length > 0
    : !!(loanIds.length > 0 && xAxisField && dataFields.length > 0);

  const handleSave = () => {
    if (!canSave) return;
    const payload = {
      type: 'tenure-plot' as const,
      loanSubmissionIds: loanIds,
      chartType,
      xAxisField: hasMappings ? (mappings.endDate || '') : xAxisField,
      dataFields: hasMappings ? ['balance'] : dataFields,
      tooltipFields,
      fieldMappings: hasMappings ? mappings : undefined,
    };

    if (isEditing && onEdit) {
      onEdit({ ...editWidget!, ...payload });
    } else {
      onAdd(payload);
    }
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{isEditing ? 'Edit Widget' : 'Add Widget'}</SheetTitle>
        </SheetHeader>

        <div className="flex-1 space-y-5 px-4">
          {/* Submissions (multi-select) */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Submissions</Label>
            <p className="text-xs text-muted-foreground">Select one or more submissions to plot.</p>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {loans.map((l) => (
                <div key={l._id} className="flex items-center gap-2">
                  <Checkbox
                    checked={loanIds.includes(l._id)}
                    onCheckedChange={() => toggleLoan(l._id)}
                  />
                  <span className="text-sm">{l.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Show config only after at least one submission is selected */}
          {firstLoan && fields.length > 0 && (
            <>
              {/* ── Loan Field Mappings ───────────────────────── */}
              <div className="space-y-3">
                <div>
                  <Label className="text-sm font-medium">Loan Field Mappings</Label>
                  <p className="text-xs text-muted-foreground">
                    Map submission fields for EMI schedule calculation.
                  </p>
                </div>
                {MAPPING_DEFS.map((def) => {
                  const options = fields.filter((f) => def.types.includes(f.fieldType));
                  if (options.length === 0) return null;
                  return (
                    <div key={def.key} className="space-y-1">
                      <Label className="text-xs">
                        {def.label}
                        {def.required && <span className="text-destructive ml-1">*</span>}
                      </Label>
                      <Select
                        value={mappings[def.key] || ''}
                        onValueChange={(v) => setMapping(def.key, v)}
                      >
                        <SelectTrigger className="w-full h-8 text-xs">
                          <SelectValue placeholder="Select field..." />
                        </SelectTrigger>
                        <SelectContent>
                          {options.map((f) => (
                            <SelectItem key={f.fieldKey} value={f.fieldKey}>{f.fieldName}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  );
                })}
                {!mappings.endDate && !mappings.unpaidInstallments && mappings.loanAmount && mappings.interestRate && (
                  <p className="text-xs text-destructive">
                    Select at least End Date or Unpaid Installments.
                  </p>
                )}
              </div>

              {/* Chart type */}
              <div className="space-y-1">
                <Label className="text-sm font-medium">Chart Type</Label>
                <Select value={chartType} onValueChange={(v) => setChartType(v as ChartType)}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CHART_TYPES.map((ct) => (
                      <SelectItem key={ct.value} value={ct.value}>{ct.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* X-axis / Y-axis — only when mappings are incomplete */}
              {!hasMappings && (
                <>
                  {/* X-axis */}
                  <div className="space-y-1">
                    <Label className="text-sm font-medium">X-Axis</Label>
                    <Select value={xAxisField} onValueChange={(v) => {
                      setXAxisField(v);
                      setDataFields((prev) => prev.filter((k) => k !== v));
                      setTooltipFields((prev) => prev.filter((k) => k !== v));
                    }}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select field..." />
                      </SelectTrigger>
                      <SelectContent>
                        {fields.map((f) => (
                          <SelectItem key={f.fieldKey} value={f.fieldKey}>{f.fieldName}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Y-axis */}
                  {xAxisField && (
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Y-Axis (Data Series)</Label>
                      <div className="space-y-2">
                        {yAxisOptions.map((f) => (
                          <div key={f.fieldKey} className="flex items-center gap-2">
                            <Checkbox
                              checked={dataFields.includes(f.fieldKey)}
                              onCheckedChange={() => toggleField(f.fieldKey, dataFields, setDataFields)}
                            />
                            <span className="text-sm">{f.fieldName}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Tooltip */}
              {(hasMappings || tooltipOptions.length > 0) && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Tooltip Values</Label>
                  <p className="text-xs text-muted-foreground">Additional values shown on hover.</p>
                  <div className="space-y-2">
                    {(hasMappings ? fields : tooltipOptions).map((f) => (
                      <div key={f.fieldKey} className="flex items-center gap-2">
                        <Checkbox
                          checked={tooltipFields.includes(f.fieldKey)}
                          onCheckedChange={() => toggleField(f.fieldKey, tooltipFields, setTooltipFields)}
                        />
                        <span className="text-sm">{f.fieldName}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <SheetFooter>
          <Button onClick={handleSave} disabled={!canSave} className="w-full">
            {isEditing ? 'Save Changes' : 'Add Widget'}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
