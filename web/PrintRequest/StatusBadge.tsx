import type { PrintRequestStatus } from '../../shared/api';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { STATUS_DESCRIPTIONS, STATUS_DOT_CLASSES, STATUS_LABELS } from './status';

/** Status als farbiger Punkt mit Text; die Farbe allein trägt nie die Bedeutung */
export function StatusBadge({ status, className }: { status: PrintRequestStatus; className?: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          tabIndex={0}
          className={cn(
            'inline-flex shrink-0 items-center gap-1.5 rounded-md text-xs font-medium text-muted-foreground outline-none',
            'focus-visible:ring-3 focus-visible:ring-ring/40',
            className,
          )}
        >
          <StatusDot status={status} />
          {STATUS_LABELS[status]}
        </span>
      </TooltipTrigger>
      <TooltipContent>{STATUS_DESCRIPTIONS[status]}</TooltipContent>
    </Tooltip>
  );
}

export function StatusDot({ status, className }: { status: PrintRequestStatus; className?: string }) {
  return <span aria-hidden className={cn('size-2 shrink-0 rounded-full', STATUS_DOT_CLASSES[status], className)} />;
}
