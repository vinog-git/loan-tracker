import type { ReactNode } from 'react';
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { formatMonthsAsYearsMonths } from '@/utils/formatDuration';

interface MonthsTooltipProps {
  months?: number;
  children: ReactNode;
}

/** Wraps a month/EMI count and shows it as years + months on hover. Renders children unchanged when months is undefined. */
export function MonthsTooltip({ months, children }: MonthsTooltipProps) {
  if (months == null) return <>{children}</>;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent>{formatMonthsAsYearsMonths(months)}</TooltipContent>
    </Tooltip>
  );
}
