import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TenurePlotWidget } from './TenurePlotWidget';
import type { Widget, LoanSubmission } from '@/types';

interface WidgetContainerProps {
  widget: Widget;
  loans: LoanSubmission[];
  onLoanChange: (loanId: string) => void;
  onRemove: () => void;
}

const WIDGET_LABELS: Record<string, string> = {
  'tenure-plot': 'Tenure Plot (EMI Breakdown)',
};

export function WidgetContainer({ widget, loans, onLoanChange, onRemove }: WidgetContainerProps) {
  const selectedLoan = loans.find((l) => l._id === widget.loanSubmissionId);

  const renderWidget = () => {
    if (!selectedLoan) {
      return (
        <p className="text-sm text-muted-foreground text-center py-8">
          Select a loan account above to view this widget.
        </p>
      );
    }

    switch (widget.type) {
      case 'tenure-plot':
        return <TenurePlotWidget loan={selectedLoan} />;
      default:
        return <p className="text-muted-foreground">Unknown widget type</p>;
    }
  };

  return (
    <Card className="bg-card">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">
          {WIDGET_LABELS[widget.type] || widget.type}
        </CardTitle>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onRemove}>
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        <Select value={widget.loanSubmissionId || ''} onValueChange={onLoanChange}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select loan account..." />
          </SelectTrigger>
          <SelectContent>
            {loans.map((l) => (
              <SelectItem key={l._id} value={l._id}>
                {l.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {renderWidget()}
      </CardContent>
    </Card>
  );
}
