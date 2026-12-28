import { useState, type ReactNode } from 'react';
import { CheckIcon, FlameIcon, PlusIcon, RefreshCwIcon, SearchIcon } from 'lucide-react';
import { toast } from 'sonner';
import type { PrintRequestResponse, PrintRequestStatus } from '../../shared/api';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { deletePrintRequest, updatePrintRequest, updatePrintRequestOrder, updatePrintRequestStatus } from '../apiClient';
import { findLoadedOption } from '../Filament/colorMatch';
import { FilamentPanel } from '../Filament/FilamentPanel';
import { toFilamentOptions, type FilamentOption } from '../Filament/filamentOptions';
import { useFilaments } from '../Filament/useFilaments';
import { toLiveProgress } from '../Printer/liveProgress';
import { PrinterStatusCard } from '../Printer/PrinterStatusCard';
import { usePrinterStatus } from '../Printer/usePrinterStatus';
import { StatisticsPanel } from '../Statistics/StatisticsPanel';
import { AdminActions } from './AdminActions';
import { toBatchGroups, type BatchGroup } from './batchGroups';
import { BatchSuggestion } from './BatchSuggestion';
import { RequestCard, RequestCardSkeleton, RequestGroup } from './RequestCard';
import { RequestForm } from './RequestForm';
import { searchRequests } from './searchRequests';
import { StatusDot } from './StatusBadge';
import { ARCHIVE_STATUSES, BOARD_COLUMNS, STATUS_LABELS } from './status';
import { usePrintRequests } from './usePrintRequests';

export function AdminBoard() {
  const { requests, error, upsert, remove, reload } = usePrintRequests();
  const printer = usePrinterStatus();
  const { filaments } = useFilaments();
  const filamentOptions = printer?.isEnabled ? toFilamentOptions(printer.amsTrays, filaments ?? []) : null;
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteCandidate, setDeleteCandidate] = useState<PrintRequestResponse | null>(null);
  const [query, setQuery] = useState('');
  /** Gewählte Spalte auf schmalen Bildschirmen; null = automatisch die erste mit Inhalt */
  const [selectedColumn, setSelectedColumn] = useState<PrintRequestStatus | null>(null);
  const [tab, setTab] = useState<BoardTab>('board');

  const changeStatus = async (request: PrintRequestResponse, status: PrintRequestStatus) => {
    try {
      upsert(await updatePrintRequestStatus(request.id, status));
      toast.success(`${request.title} → ${STATUS_LABELS[status]}`);
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : 'Status ändern fehlgeschlagen');
    }
  };

  const toggleUrgent = async (request: PrintRequestResponse) => {
    try {
      await updatePrintRequest(request.id, { isUrgent: !request.isUrgent });
      await reload();
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : 'Ändern fehlgeschlagen');
    }
  };

  const moveWithinColumn = async (column: readonly PrintRequestResponse[], index: number, offset: -1 | 1) => {
    const ids = column.map((request) => request.id);
    const [moved] = ids.splice(index, 1);
    if (moved === undefined) return;
    ids.splice(index + offset, 0, moved);
    try {
      await updatePrintRequestOrder(ids);
      await reload();
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : 'Verschieben fehlgeschlagen');
    }
  };

  const printBatch = async (group: BatchGroup) => {
    try {
      for (const request of group.requests) await updatePrintRequestStatus(request.id, 'printing');
      toast.success(`${group.requests.length} Wünsche auf „Druckt“ gesetzt`, {
        description: 'Sie werden mit dem nächsten Druck verknüpft und danach gemeinsam fertig gemeldet.',
      });
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : 'Sammeldruck fehlgeschlagen');
    } finally {
      await reload();
    }
  };

  const removeRequest = async (request: PrintRequestResponse) => {
    try {
      await deletePrintRequest(request.id);
      remove(request.id);
      toast.success('Wunsch gelöscht');
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : 'Löschen fehlgeschlagen');
    }
  };

  const all = requests ?? [];
  const archived = all.filter((request) => ARCHIVE_STATUSES.includes(request.status));
  const openCount = all.filter((request) => BOARD_COLUMNS.includes(request.status)).length;
  const isSearching = query.trim() !== '';
  const visible = searchRequests(all, query);
  const toColumn = (status: PrintRequestStatus) => visible.filter((request) => request.status === status);
  // Ohne eigene Auswahl die erste Spalte mit Inhalt zeigen, damit man nicht auf eine leere Spalte schaut
  const activeColumn = selectedColumn
    ?? BOARD_COLUMNS.find((status) => toColumn(status).length > 0)
    ?? 'new';

  // Verschieben nur innerhalb gleicher Dringlichkeit, weil dringende Wünsche immer oben stehen
  const toMoveHandler = (column: readonly PrintRequestResponse[], index: number, offset: -1 | 1) => {
    const request = column[index];
    const neighbor = column[index + offset];
    if (request === undefined || neighbor === undefined || neighbor.isUrgent !== request.isUrgent) return null;
    return () => void moveWithinColumn(column, index, offset);
  };

  const renderCard = (request: PrintRequestResponse, isCompact: boolean, column: readonly PrintRequestResponse[] = []) => {
    const index = column.indexOf(request);
    return (
      <RequestCard
        key={request.id}
        request={request}
        isRequesterVisible
        isCompact={isCompact}
        liveProgress={toLiveProgress(request, printer)}
        badges={toBadges(request, toColorMatch(request, filamentOptions))}
        actions={
          <AdminActions
            request={request}
            onChangeStatus={(status) => changeStatus(request, status)}
            onDelete={() => setDeleteCandidate(request)}
            onToggleUrgent={() => void toggleUrgent(request)}
            onMoveUp={index === -1 ? null : toMoveHandler(column, index, -1)}
            onMoveDown={index === -1 ? null : toMoveHandler(column, index, 1)}
          />
        }
      />
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          {/* Der große Titel benennt immer den gerade gewählten Bereich */}
          <h1 className="text-[1.75rem] leading-tight font-bold tracking-[-0.022em] sm:text-[2rem]">{TAB_TITLES[tab]}</h1>
          <p className="mt-0.5 text-[0.9375rem] text-muted-foreground">
            {toTabSubtitle(tab, openCount, archived.length)}
          </p>
        </div>
        <Button onClick={() => setIsFormOpen(true)}>
          <PlusIcon /> Neuer Wunsch
        </Button>
      </div>

      <PrinterStatusCard isDetailed />

      {error !== null && <p className="text-sm text-destructive">{error}</p>}

      <Tabs value={tab} onValueChange={(value) => setTab(value as BoardTab)}>
        <TabsList className="w-full sm:w-fit sm:self-start">
          <TabsTrigger value="board">Board</TabsTrigger>
          <TabsTrigger value="archive">
            Archiv <span className="text-muted-foreground tabular-nums">{archived.length}</span>
          </TabsTrigger>
          <TabsTrigger value="filament">Filament</TabsTrigger>
          <TabsTrigger value="statistics">Statistik</TabsTrigger>
        </TabsList>

        <TabsContent value="board" className="mt-4 flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative sm:w-72">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                aria-label="Wünsche durchsuchen"
                placeholder="Titel, Name, Farbe …"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="bg-[color-mix(in_oklab,var(--foreground)_7%,transparent)] pl-9 focus-visible:bg-card dark:bg-[color-mix(in_oklab,var(--foreground)_12%,transparent)]"
              />
            </div>

            {/* Unterhalb von xl passt nur eine Spalte sinnvoll nebeneinander, daher umschaltbar */}
            <div
              role="tablist"
              aria-label="Spalte wählen"
              className="flex w-full overflow-x-auto rounded-[0.5625rem] bg-[color-mix(in_oklab,var(--foreground)_7%,transparent)] p-0.5 sm:w-fit xl:hidden dark:bg-[color-mix(in_oklab,var(--foreground)_12%,transparent)]"
            >
              {BOARD_COLUMNS.map((status) => (
                <button
                  key={status}
                  type="button"
                  role="tab"
                  aria-selected={status === activeColumn}
                  onClick={() => setSelectedColumn(status)}
                  className={cn(
                    'inline-flex h-8 flex-1 shrink-0 items-center justify-center gap-1.5 rounded-[0.4375rem] px-3 text-[0.8125rem] font-medium transition-[background-color,color,box-shadow] duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring/40',
                    status === activeColumn
                      ? 'bg-card text-foreground shadow-[0_1px_3px_rgb(0_0_0/0.1),0_1px_1px_rgb(0_0_0/0.04)] dark:bg-[#636366]'
                      : 'text-foreground/70 hover:text-foreground dark:text-muted-foreground',
                  )}
                >
                  {STATUS_LABELS[status]}
                  <span className="text-muted-foreground tabular-nums dark:text-foreground/70">{toColumn(status).length}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 xl:grid-cols-4">
            {BOARD_COLUMNS.map((status) => {
              const columnRequests = toColumn(status);
              return (
                <section
                  key={status}
                  aria-label={STATUS_LABELS[status]}
                  className={cn(
                    'min-w-0 flex-col xl:flex xl:max-h-[calc(100svh-7rem)]',
                    status === activeColumn ? 'flex' : 'hidden',
                  )}
                >
                  <h2 className="hidden items-center gap-2 px-1 pb-2.5 text-[0.9375rem] font-semibold xl:flex">
                    <StatusDot status={status} />
                    {STATUS_LABELS[status]}
                    <span className="font-normal text-muted-foreground tabular-nums">{columnRequests.length}</span>
                  </h2>
                  <div className="-mx-1 flex flex-col gap-2 px-1 pb-2 xl:overflow-y-auto [&>*]:shrink-0">
                    {requests !== null && columnRequests.length === 0 && (
                      <p className="rounded-xl border border-dashed border-input px-4 py-8 text-center text-[0.8125rem] text-muted-foreground">
                        {isSearching ? 'Keine Treffer' : 'Keine Wünsche'}
                      </p>
                    )}
                    {status === 'accepted' && !isSearching && toBatchGroups(columnRequests).map((group) => (
                      <BatchSuggestion key={group.key} group={group} onPrintAll={printBatch} />
                    ))}
                    {(requests === null || columnRequests.length > 0) && (
                      <RequestGroup>
                        {requests === null && <RequestCardSkeleton />}
                        {columnRequests.map((request) => renderCard(request, true, columnRequests))}
                      </RequestGroup>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="archive" className="mt-4">
          {archived.length === 0 && (
            <p className="py-10 text-center text-[0.9375rem] text-muted-foreground">
              Abgeholte und abgelehnte Wünsche landen hier.
            </p>
          )}
          {archived.length > 0 && <RequestGroup>{archived.map((request) => renderCard(request, false))}</RequestGroup>}
        </TabsContent>

        <TabsContent value="filament" className="mt-4">
          <FilamentPanel />
        </TabsContent>

        <TabsContent value="statistics" className="mt-4">
          <StatisticsPanel />
        </TabsContent>
      </Tabs>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Neuer Druckwunsch</DialogTitle>
            <DialogDescription>Ein Modell, das du selbst drucken möchtest.</DialogDescription>
          </DialogHeader>
          <RequestForm
            onCreated={(request) => {
              upsert(request);
              setIsFormOpen(false);
            }}
          />
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteCandidate !== null} onOpenChange={(isOpen) => !isOpen && setDeleteCandidate(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Wunsch endgültig löschen?</AlertDialogTitle>
            <AlertDialogDescription>
              „{deleteCandidate?.title}“ von {deleteCandidate?.requesterName} wird gelöscht. Das lässt sich nicht
              rückgängig machen.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => deleteCandidate !== null && removeRequest(deleteCandidate)}
            >
              Löschen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

type BoardTab = 'board' | 'archive' | 'filament' | 'statistics';

const TAB_TITLES: Record<BoardTab, string> = {
  board: 'Warteschlange',
  archive: 'Archiv',
  filament: 'Filament',
  statistics: 'Statistik',
};

function toTabSubtitle(tab: BoardTab, openCount: number, archivedCount: number): string {
  if (tab === 'board') return openCount === 1 ? '1 offener Wunsch' : `${openCount} offene Wünsche`;
  if (tab === 'archive') return archivedCount === 1 ? '1 erledigter Wunsch' : `${archivedCount} erledigte Wünsche`;
  if (tab === 'filament') return 'Spulen im Drucker und in der Bibliothek';
  return 'Wünsche, Drucke und Verbrauch';
}

/** Status, bei denen die Farbe noch eine Rolle spielt */
const COLOR_RELEVANT_STATUSES = new Set(['new', 'accepted', 'printing']);

type ColorMatch = { kind: 'loaded'; slot: string | null } | { kind: 'swap' } | null;

/**
 * Stecken alle gewünschten Farben gerade im AMS? Ohne Drucker oder wenn alles "egal" ist, keine Aussage (null).
 * Bei mehrfarbigen Wünschen muss jede festgelegte Farbe geladen sein.
 */
function toColorMatch(request: PrintRequestResponse, options: FilamentOption[] | null): ColorMatch {
  const colors = request.colors.filter((color) => color !== '');
  if (options === null || colors.length === 0 || !COLOR_RELEVANT_STATUSES.has(request.status)) return null;

  const loaded = colors.map((color) => findLoadedOption(color, options));
  if (loaded.some((option) => option === null)) return { kind: 'swap' };
  const slots = loaded.flatMap((option) => (option?.slot === null || option === null ? [] : [option.slot]));
  return { kind: 'loaded', slot: slots.length === 0 ? null : slots.join(', ') };
}

function toBadges(request: PrintRequestResponse, colorMatch: ColorMatch): ReactNode {
  if (!request.isUrgent && colorMatch === null) return undefined;
  return (
    <>
      {request.isUrgent && (
        <Badge variant="destructive">
          <FlameIcon data-icon="inline-start" /> Dringend
        </Badge>
      )}
      {colorMatch?.kind === 'loaded' && (
        <Badge className="bg-success/10 text-success">
          <CheckIcon data-icon="inline-start" /> Im AMS{colorMatch.slot !== null && ` · ${colorMatch.slot}`}
        </Badge>
      )}
      {colorMatch?.kind === 'swap' && (
        <Badge className="bg-warning/10 text-warning">
          <RefreshCwIcon data-icon="inline-start" /> Spule wechseln
        </Badge>
      )}
    </>
  );
}
