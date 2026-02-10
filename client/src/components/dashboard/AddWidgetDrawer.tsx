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
import type { LoanSubmission, FormTemplate, ChartType, Widget } from '@/types';

interface AddWidgetDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (widget: Omit<Widget, 'id' | 'order'>) => void;
  loans: LoanSubmission[];
  templateMap: Map<string, FormTemplate>;
}

const CHART_TYPES: { value: ChartType; label: string }[] = [
  { value: 'line', label: 'Line' },
  { value: 'bar', label: 'Bar' },
  { value: 'stacked-bar', label: 'Stacked Bar' },
];

export function AddWidgetDrawer({ open, onOpenChange, onAdd, loans, templateMap }: AddWidgetDrawerProps) {
  const [loanId, setLoanId] = useState('');
  const [chartType, setChartType] = useState<ChartType>('bar');
  const [xAxisField, setXAxisField] = useState('');
  const [dataFields, setDataFields] = useState<string[]>([]);
  const [tooltipFields, setTooltipFields] = useState<string[]>([]);

  const selectedLoan = loans.find((l) => l._id === loanId);
  const template = selectedLoan ? templateMap.get(selectedLoan.templateId) : null;
  const fields = template?.fields || [];

  // Reset form when drawer opens
  useEffect(() => {
    if (open) {
      setLoanId('');
      setChartType('bar');
      setXAxisField('');
      setDataFields([]);
      setTooltipFields([]);
    }
  }, [open]);

  // Reset selections when loan changes
  useEffect(() => {
    setXAxisField('');
    setDataFields([]);
    setTooltipFields([]);
  }, [loanId]);

  const toggleField = (key: string, list: string[], setter: (v: string[]) => void) => {
    setter(list.includes(key) ? list.filter((k) => k !== key) : [...list, key]);
  };

  // Y-axis options: all fields except the one picked for x-axis
  const yAxisOptions = fields.filter((f) => f.fieldKey !== xAxisField);
  // Tooltip options: all fields not already in x or y
  const tooltipOptions = fields.filter(
    (f) => f.fieldKey !== xAxisField && !dataFields.includes(f.fieldKey)
  );

  const canAdd = loanId && xAxisField && dataFields.length > 0;

  const handleAdd = () => {
    if (!canAdd) return;
    onAdd({
      type: 'tenure-plot',
      loanSubmissionId: loanId,
      chartType,
      xAxisField,
      dataFields,
      tooltipFields,
    });
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Add Widget</SheetTitle>
        </SheetHeader>

        <div className="flex-1 space-y-5 px-4">
          {/* Submission */}
          <div className="space-y-1">
            <Label className="text-sm font-medium">Submission</Label>
            <Select value={loanId} onValueChange={setLoanId}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a submission..." />
              </SelectTrigger>
              <SelectContent>
                {loans.map((l) => (
                  <SelectItem key={l._id} value={l._id}>{l.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Show config only after submission is selected */}
          {selectedLoan && fields.length > 0 && (
            <>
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

              {/* Tooltip */}
              {tooltipOptions.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Tooltip Values</Label>
                  <p className="text-xs text-muted-foreground">Additional values shown on hover.</p>
                  <div className="space-y-2">
                    {tooltipOptions.map((f) => (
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
          <Button onClick={handleAdd} disabled={!canAdd} className="w-full">
            Add Widget
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
