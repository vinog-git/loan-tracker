import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TenurePlotWidget } from './TenurePlotWidget';
import type { Widget, LoanSubmission, FormTemplate } from '@/types';

interface WidgetContainerProps {
  widget: Widget;
  loans: LoanSubmission[];
  templateMap: Map<string, FormTemplate>;
  onRemove: () => void;
}

const WIDGET_LABELS: Record<string, string> = {
  'tenure-plot': 'Tenure Plot',
};

export function WidgetContainer({ widget, loans, templateMap, onRemove }: WidgetContainerProps) {
  const selectedLoan = loans.find((l) => l._id === widget.loanSubmissionId);
  const template = selectedLoan ? templateMap.get(selectedLoan.templateId) : null;

  const renderWidget = () => {
    if (!selectedLoan) {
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
            loan={selectedLoan}
            chartType={widget.chartType || 'line'}
            xAxisField={widget.xAxisField || 'month'}
            dataFields={widget.dataFields || ['emi', 'principal', 'interest']}
            tooltipFields={widget.tooltipFields || []}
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
            {WIDGET_LABELS[widget.type] || widget.type}
          </CardTitle>
          {selectedLoan && (
            <p className="text-xs text-muted-foreground">{selectedLoan.name}</p>
          )}
        </div>
        <Button variant="destructive" size="icon" className="h-7 w-7" onClick={onRemove} aria-label="Delete">
          <Trash2 className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        {renderWidget()}
      </CardContent>
    </Card>
  );
}
