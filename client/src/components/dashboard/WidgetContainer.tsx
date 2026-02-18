import { Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TenurePlotWidget } from './TenurePlotWidget';
import { InterestSummaryWidget } from './InterestSummaryWidget';
import type { Widget, LoanSubmission, FormTemplate } from '@/types';

interface WidgetContainerProps {
  widget: Widget;
  loans: LoanSubmission[];
  templateMap: Map<string, FormTemplate>;
  onRemove: () => void;
  onEdit: () => void;
}

const WIDGET_LABELS: Record<string, string> = {
  'tenure-plot': 'Tenure Plot',
  'interest-summary': 'Interest Summary',
};

export function WidgetContainer({ widget, loans, templateMap, onRemove, onEdit }: WidgetContainerProps) {
  const selectedLoans = loans.filter((l) => widget.loanSubmissionIds.includes(l._id));
  const firstLoan = selectedLoans[0];
  const template = firstLoan ? templateMap.get(firstLoan.templateId) : null;

  const renderWidget = () => {
    if (selectedLoans.length === 0) {
      return (
        <p className="text-sm text-muted-foreground text-center py-8">
          Submission not found.
        </p>
      );
    }

    switch (widget.type) {
      case 'tenure-plot':
        return (
          <TenurePlotWidget
            loans={selectedLoans}
            chartType={widget.chartType || 'line'}
            xAxisField={widget.xAxisField || 'month'}
            dataFields={widget.dataFields || ['emi', 'principal', 'interest']}
            tooltipFields={widget.tooltipFields || []}
            fieldMappings={widget.fieldMappings}
            template={template}
          />
        );
      case 'interest-summary':
        return (
          <InterestSummaryWidget
            loans={selectedLoans}
            template={template}
          />
        );
      default:
        return <p className="text-muted-foreground">Unknown widget type</p>;
    }
  };

  return (
    <Card className="bg-card">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div>
          <CardTitle className="text-sm font-medium">
            {widget.label || WIDGET_LABELS[widget.type] || widget.type}
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            {WIDGET_LABELS[widget.type] || widget.type}
            {selectedLoans.length > 0 && (
              <> · {selectedLoans.map((l) => {
                const key = template?.emiMappings?.label;
                return key && l.values[key] != null && l.values[key] !== '' ? String(l.values[key]) : l.name;
              }).join(', ')}</>
            )}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" className="h-7 w-7" onClick={onEdit} aria-label="Edit">
            <Pencil className="h-4 w-4" />
          </Button>
          <Button variant="destructive" size="icon" className="h-7 w-7" onClick={onRemove} aria-label="Delete">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {renderWidget()}
      </CardContent>
    </Card>
  );
}
