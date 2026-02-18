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
import { BarChart3, IndianRupee } from 'lucide-react';
import { Input } from '@/components/ui/input';
import type { LoanSubmission, FormTemplate, ChartType, Widget } from '@/types';

const WIDGET_TYPES: { value: string; label: string; description: string; icon: typeof BarChart3 }[] = [
  { value: 'tenure-plot', label: 'Tenure Widget', description: 'Plot loan tenure, EMI schedule and balance over time', icon: BarChart3 },
  { value: 'interest-summary', label: 'Interest Widget', description: 'Show total EMI paid across selected loans', icon: IndianRupee },
];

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

export function AddWidgetDrawer({ open, onOpenChange, onAdd, onEdit, editWidget, loans, templateMap }: AddWidgetDrawerProps) {
  const isEditing = !!editWidget;

  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [widgetLabel, setWidgetLabel] = useState('');
  const [loanIds, setLoanIds] = useState<string[]>([]);
  const [chartType, setChartType] = useState<ChartType>('line');

  // Populate form when drawer opens
  useEffect(() => {
    if (!open) return;
    if (editWidget) {
      setSelectedType(editWidget.type);
      setWidgetLabel(editWidget.label || '');
      setLoanIds(editWidget.loanSubmissionIds || []);
      setChartType(editWidget.chartType || 'line');
    } else {
      setSelectedType(null);
      setWidgetLabel('');
      setLoanIds([]);
      setChartType('line');
    }
  }, [open, editWidget]);

  const toggleLoan = (id: string) => {
    setLoanIds((prev) => prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]);
  };

  const canSave = loanIds.length > 0;

  const handleSave = () => {
    if (!canSave) return;
    const payload = {
      type: selectedType as string,
      label: widgetLabel.trim() || undefined,
      loanSubmissionIds: loanIds,
      chartType: selectedType === 'tenure-plot' ? chartType : 'line' as ChartType,
      xAxisField: '',
      dataFields: [] as string[],
      tooltipFields: [] as string[],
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

        {!selectedType ? (
          /* ── Step 1: Widget type selection ───────────────── */
          <div className="flex-1 space-y-4 px-4">
            <div>
              <Label className="text-sm font-medium">Select Widget Type</Label>
              <p className="text-xs text-muted-foreground">Choose the type of widget to add.</p>
            </div>
            <div className="space-y-2">
              {WIDGET_TYPES.map((wt) => (
                <button
                  key={wt.value}
                  onClick={() => setSelectedType(wt.value)}
                  className="w-full flex items-center gap-3 rounded-md border border-border p-3 text-left hover:bg-accent cursor-pointer"
                >
                  <wt.icon className="h-5 w-5 text-muted-foreground shrink-0" />
                  <div>
                    <p className="text-sm font-medium">{wt.label}</p>
                    <p className="text-xs text-muted-foreground">{wt.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* ── Step 2: Widget configuration ───────────────── */
          <>
            <div className="flex-1 space-y-5 px-4">
              {/* Widget Label */}
              <div className="space-y-1">
                <Label className="text-sm font-medium">Label</Label>
                <Input
                  value={widgetLabel}
                  onChange={(e) => setWidgetLabel(e.target.value)}
                  placeholder={WIDGET_TYPES.find((w) => w.value === selectedType)?.label || 'Widget'}
                />
              </div>

              {/* Submissions (multi-select) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Submissions</Label>
                  <button
                    type="button"
                    className="text-xs text-primary hover:underline cursor-pointer"
                    onClick={() => setLoanIds(loanIds.length === loans.length ? [] : loans.map((l) => l._id))}
                  >
                    {loanIds.length === loans.length ? 'Deselect All' : 'Select All'}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground">Select one or more submissions.</p>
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

              {/* Chart type — only for tenure widget */}
              {selectedType === 'tenure-plot' && (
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
              )}
            </div>

            <SheetFooter>
              <Button onClick={handleSave} disabled={!canSave} className="w-full">
                {isEditing ? 'Save Changes' : 'Add Widget'}
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
