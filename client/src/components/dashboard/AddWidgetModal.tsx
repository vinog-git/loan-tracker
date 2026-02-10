import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { BarChart3 } from 'lucide-react';

interface AddWidgetModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (type: string) => void;
}

const WIDGET_TYPES = [
  {
    type: 'tenure-plot',
    label: 'Tenure Plot',
    description: 'Line chart showing EMI, principal, and interest over loan tenure',
    icon: BarChart3,
  },
];

export function AddWidgetModal({ open, onOpenChange, onAdd }: AddWidgetModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add Widget</DialogTitle>
        </DialogHeader>
        <div className="space-y-2 py-2">
          {WIDGET_TYPES.map((wt) => (
            <Button
              key={wt.type}
              variant="outline"
              className="w-full justify-start h-auto py-3"
              onClick={() => {
                onAdd(wt.type);
                onOpenChange(false);
              }}
            >
              <wt.icon className="h-5 w-5 mr-3 text-primary" />
              <div className="text-left">
                <p className="font-medium">{wt.label}</p>
                <p className="text-xs text-muted-foreground">{wt.description}</p>
              </div>
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
