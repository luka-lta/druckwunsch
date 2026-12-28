import type { ReactNode } from 'react';
import { ExternalLinkIcon } from 'lucide-react';
import type { PrintRequestResponse } from '../../shared/api';
import { toColorLabel } from '../../shared/requestColors';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { ModelThumbnail } from './ModelThumbnail';
import { StatusBadge } from './StatusBadge';

const DATE_FORMAT = new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
const SHORT_DATE_FORMAT = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'short' });

interface Props {
  request: PrintRequestResponse;
  isRequesterVisible: boolean;
  /** Kompakte Darstellung mit kleinem Vorschaubild, damit viele Wünsche in eine Board-Spalte passen */
  isCompact?: boolean;
  actions?: ReactNode;
  /** Zusätzliche Hinweise unter den Metadaten, z.B. ob die Farbe im AMS steckt */
  badges?: ReactNode;
  /** Live-Fortschritt, wenn der Wunsch gerade auf dem Drucker liegt */
  liveProgress?: LiveProgress | null;
}

export interface LiveProgress {
  readonly percent: number;
  readonly remainingMinutes: number | null;
}

/**
 * Ein Wunsch als Zeile einer gruppierten Liste. Steht immer in einer RequestGroup, die Fläche und
 * Rundung liefert; zwischen den Zeilen liegt eine Haarlinie, die erst hinter dem Vorschaubild beginnt.
 */
export function RequestCard({ request, isRequesterVisible, isCompact = false, actions, badges, liveProgress }: Props) {
  const colorLabel = toColorLabel(request.colors);
  const meta = [
    isRequesterVisible ? request.requesterName : null,
    `${request.quantity} Stück`,
    (isCompact ? SHORT_DATE_FORMAT : DATE_FORMAT).format(new Date(request.createdAt)),
  ].filter((part): part is string => part !== null);
  const details = [
    request.printJobName !== null && request.status === 'printing' ? request.printJobName : null,
    request.filamentGrams !== null ? `≈ ${request.filamentGrams} g Filament` : null,
  ].filter((part): part is string => part !== null);

  return (
    <div
      className={cn(
        'relative flex items-start before:absolute before:top-0 before:right-0 before:h-px before:bg-border first:before:hidden',
        isCompact ? 'gap-3 p-3 before:left-18' : 'gap-4 px-4 py-3.5 before:left-26',
      )}
    >
      <a
        href={request.url}
        target="_blank"
        rel="noreferrer noopener"
        tabIndex={-1}
        aria-hidden
        className={cn('shrink-0', isCompact ? 'size-12' : 'size-18')}
      >
        <ModelThumbnail imageUrl={request.imageUrl} sizes={isCompact ? '48px' : '72px'} className="size-full" />
      </a>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-3">
          <a
            href={request.url}
            target="_blank"
            rel="noreferrer noopener"
            className="group/title inline-flex min-w-0 items-start gap-1 rounded-sm text-[0.9375rem] leading-snug font-semibold tracking-[-0.01em] outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/40"
          >
            <span className="line-clamp-2 break-words">{request.title}</span>
            <ExternalLinkIcon className="mt-1 size-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/title:opacity-100 group-focus-visible/title:opacity-100" />
          </a>
          {/* Im Board steht der Status schon im Spaltenkopf */}
          {!isCompact && <StatusBadge status={request.status} className="mt-0.5" />}
        </div>

        <p className="text-[0.8125rem] text-muted-foreground">{meta.join(' · ')}</p>
        <p className="line-clamp-2 text-[0.8125rem] break-words text-muted-foreground">
          {colorLabel === '' ? 'Farbe egal' : colorLabel}
        </p>
        {details.length > 0 && <p className="truncate text-[0.8125rem] text-muted-foreground">{details.join(' · ')}</p>}

        {liveProgress !== undefined && liveProgress !== null && (
          <div className="mt-1.5 flex flex-col gap-1.5">
            <Progress value={liveProgress.percent} />
            <span className="text-[0.8125rem] text-muted-foreground tabular-nums">
              {liveProgress.percent} %
              {liveProgress.remainingMinutes !== null && ` · noch ${formatMinutes(liveProgress.remainingMinutes)}`}
            </span>
          </div>
        )}

        {badges !== undefined && <div className="mt-1 flex flex-wrap gap-1.5">{badges}</div>}

        {request.note !== '' && (
          <p
            title={isCompact ? request.note : undefined}
            className={cn('mt-1 text-[0.8125rem] break-words text-foreground/80', isCompact && 'line-clamp-2')}
          >
            „{request.note}“
          </p>
        )}

        {actions !== undefined && <div className="mt-2 flex flex-wrap items-center gap-1.5">{actions}</div>}
      </div>
    </div>
  );
}

/** Minuten pro Stunde, für die Restzeit-Anzeige */
const MINUTES_PER_HOUR = 60;

function formatMinutes(minutes: number): string {
  if (minutes < MINUTES_PER_HOUR) return `${minutes} min`;
  const rest = minutes % MINUTES_PER_HOUR;
  const hours = Math.floor(minutes / MINUTES_PER_HOUR);
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

/** Gruppierte Fläche für mehrere Wünsche, wie eine Inset-Liste in iOS */
export function RequestGroup({ children, className }: { children: ReactNode; className?: string }) {
  return <Card className={cn('gap-0 py-0', className)}>{children}</Card>;
}

export function RequestCardSkeleton() {
  return (
    <div className="flex items-start gap-3 p-3">
      <Skeleton className="size-12 shrink-0 rounded-lg" />
      <div className="flex flex-1 flex-col gap-2 pt-0.5">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-3 w-1/3" />
      </div>
    </div>
  );
}
