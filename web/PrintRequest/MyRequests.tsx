import { useState } from 'react';
import { InboxIcon } from 'lucide-react';
import { toast } from 'sonner';
import type { PrintRequestResponse } from '../../shared/api';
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { deletePrintRequest, submitSavedPrintRequest } from '../apiClient';
import { toLiveProgress } from '../Printer/liveProgress';
import { PrinterStatusCard } from '../Printer/PrinterStatusCard';
import { usePrinterStatus } from '../Printer/usePrinterStatus';
import { RequestCard, RequestCardSkeleton, RequestGroup } from './RequestCard';
import { RequestForm } from './RequestForm';
import { usePrintRequests } from './usePrintRequests';

export function MyRequests() {
  const { requests, error, upsert, remove } = usePrintRequests();
  const printer = usePrinterStatus();
  const [withdrawCandidate, setWithdrawCandidate] = useState<PrintRequestResponse | null>(null);

  const savedRequests = requests?.filter((request) => request.status === 'saved') ?? [];
  const submittedRequests = requests?.filter((request) => request.status !== 'saved') ?? null;

  const handleSubmitSaved = async (request: PrintRequestResponse) => {
    try {
      upsert(await submitSavedPrintRequest(request.id));
      toast.success('Wunsch abgeschickt', { description: request.title });
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : 'Abschicken fehlgeschlagen');
    }
  };

  const handleWithdraw = async (request: PrintRequestResponse) => {
    try {
      await deletePrintRequest(request.id);
      remove(request.id);
      toast.success(request.status === 'saved' ? 'Von der Merkliste entfernt' : 'Wunsch zurückgezogen');
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : 'Zurückziehen fehlgeschlagen');
    }
  };

  return (
    <div className="flex flex-col gap-10">
      <PrinterStatusCard isDetailed={false} />

      <Card className="gap-5 py-5">
        <CardHeader className="px-5">
          <CardTitle className="text-[1.25rem] font-bold tracking-[-0.018em]">Neuer Druckwunsch</CardTitle>
          <CardDescription className="text-[0.9375rem]">Link von MakerWorld einfügen, Farbe wählen, fertig.</CardDescription>
        </CardHeader>
        <CardContent className="px-5">
          <RequestForm onCreated={upsert} isSaveAllowed />
        </CardContent>
      </Card>

      {savedRequests.length > 0 && (
        <section className="flex flex-col gap-2">
          <SectionHeader title="Merkliste" count={savedRequests.length} />
          <RequestGroup>
            {savedRequests.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                isRequesterVisible={false}
                actions={
                  <>
                    <Button size="sm" variant="tinted" onClick={() => void handleSubmitSaved(request)}>
                      Jetzt wünschen
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setWithdrawCandidate(request)}>
                      Entfernen
                    </Button>
                  </>
                }
              />
            ))}
          </RequestGroup>
        </section>
      )}

      <section className="flex flex-col gap-2">
        <SectionHeader title="Meine Wünsche" count={submittedRequests?.length ?? 0} />

        {error !== null && <p className="text-sm text-destructive">{error}</p>}
        {requests === null && (
          <RequestGroup>
            <RequestCardSkeleton />
            <RequestCardSkeleton />
          </RequestGroup>
        )}
        {submittedRequests?.length === 0 && (
          <div className="flex flex-col items-center gap-2 rounded-xl bg-card px-6 py-10 text-center shadow-raised">
            <InboxIcon className="size-7 text-muted-foreground" strokeWidth={1.5} />
            <p className="text-[0.9375rem] font-semibold">Noch keine Wünsche</p>
            <p className="max-w-xs text-[0.8125rem] text-muted-foreground">
              Füge oben einen Link von MakerWorld ein. Hier siehst du dann, wann dein Modell gedruckt wird.
            </p>
          </div>
        )}
        {submittedRequests !== null && submittedRequests.length > 0 && (
          <RequestGroup>
            {submittedRequests.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                isRequesterVisible={false}
                liveProgress={toLiveProgress(request, printer)}
                actions={
                  request.status === 'new' ? (
                    <Button variant="ghost" size="sm" className="-ml-3" onClick={() => setWithdrawCandidate(request)}>
                      Zurückziehen
                    </Button>
                  ) : undefined
                }
              />
            ))}
          </RequestGroup>
        )}
      </section>

      <AlertDialog open={withdrawCandidate !== null} onOpenChange={(isOpen) => !isOpen && setWithdrawCandidate(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {withdrawCandidate?.status === 'saved' ? 'Von der Merkliste entfernen?' : 'Wunsch zurückziehen?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              „{withdrawCandidate?.title}“ wird
              {withdrawCandidate?.status === 'saved' ? ' von deiner Merkliste' : ' aus der Warteschlange'} entfernt.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => withdrawCandidate !== null && handleWithdraw(withdrawCandidate)}
            >
              {withdrawCandidate?.status === 'saved' ? 'Entfernen' : 'Zurückziehen'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function SectionHeader({ title, count }: { title: string; count: number }) {
  return (
    <div className="flex items-baseline justify-between px-1 pb-1">
      <h2 className="text-[1.25rem] font-bold tracking-[-0.018em]">{title}</h2>
      {count > 0 && <span className="text-[0.9375rem] text-muted-foreground tabular-nums">{count}</span>}
    </div>
  );
}
