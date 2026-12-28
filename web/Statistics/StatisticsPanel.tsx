import { useEffect, useState } from 'react';
import type { StatisticsResponse } from '../../shared/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { loadStatistics } from '../apiClient';
import { ANY_COLOR_SWATCH } from '../Filament/FilamentColorPicker';
import { HorizontalBarList } from './HorizontalBarList';
import { MonthlyColumnChart } from './MonthlyColumnChart';

/** Bis zu dieser Dauer wird die Wartezeit in Stunden angezeigt, darüber in Tagen */
const MAX_HOURS_DISPLAY = 48;

const HOURS_PER_DAY = 24;

const DECIMAL_FORMAT = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 });

export function StatisticsPanel() {
  const [statistics, setStatistics] = useState<StatisticsResponse | null>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    loadStatistics()
      .then(setStatistics)
      .catch(() => setHasError(true));
  }, []);

  if (hasError) return <p className="text-sm text-destructive">Statistik konnte nicht geladen werden.</p>;
  if (statistics === null) return <StatisticsSkeleton />;

  return (
    <div className="flex flex-col gap-6">
      {/* Eine gruppierte Zelle statt einzelner Kacheln: auf dem Handy als Liste, ab lg als Zeile */}
      <Card className="gap-0 py-0">
        <dl className="flex flex-col divide-y lg:flex-row lg:divide-x lg:divide-y-0">
          <StatTile label="Wünsche insgesamt" value={String(statistics.totalRequests)} />
          <StatTile label="Gedruckte Teile" value={String(statistics.printedPieces)} />
          <StatTile label="Gerade offen" value={String(statistics.openRequests)} />
          <StatTile label="Filament verbraucht" value={formatGrams(statistics.filamentGrams)} />
          <StatTile
            label="Ø Wartezeit bis fertig"
            value={statistics.averageWaitHours === null ? '–' : formatWait(statistics.averageWaitHours)}
          />
        </dl>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Wünsche pro Monat</CardTitle>
          <CardDescription>Die letzten 12 Monate</CardDescription>
        </CardHeader>
        <CardContent>
          <MonthlyColumnChart months={statistics.requestsPerMonth} />
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Wer wünscht am meisten</CardTitle>
            <CardDescription>Anzahl Wünsche pro Person</CardDescription>
          </CardHeader>
          <CardContent>
            <HorizontalBarList
              emptyText="Noch keine Wünsche."
              items={statistics.topRequesters.map((requester) => ({
                key: requester.name,
                label: requester.name,
                value: requester.requestCount,
                detail: `${requester.printedPieces} ${requester.printedPieces === 1 ? 'Teil' : 'Teile'} gedruckt`,
              }))}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Beliebteste Farben</CardTitle>
            <CardDescription>Anzahl Wünsche pro Farbe</CardDescription>
          </CardHeader>
          <CardContent>
            <HorizontalBarList
              emptyText="Noch keine Wünsche."
              items={statistics.topColors.map((color) => ({
                key: color.name,
                label: color.name,
                value: color.count,
                swatch: toStatisticsSwatch(color.name, color.colorHex),
              }))}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 px-4 py-3 lg:flex-1 lg:flex-col-reverse lg:justify-end lg:gap-0.5 lg:py-4">
      <dt className="text-[0.9375rem] text-muted-foreground lg:text-[0.8125rem]">{label}</dt>
      <dd className="text-[1.0625rem] font-semibold tabular-nums lg:text-[1.75rem] lg:leading-tight lg:font-bold lg:tracking-[-0.02em]">
        {value}
      </dd>
    </div>
  );
}

function StatisticsSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-24 rounded-xl" />
      <Skeleton className="h-64 rounded-xl" />
    </div>
  );
}

/** Gramm pro Kilogramm, ab dieser Menge wird in kg angezeigt */
const GRAMS_PER_KILOGRAM = 1000;

function formatGrams(grams: number): string {
  if (grams < GRAMS_PER_KILOGRAM) return `${grams} g`;
  return `${DECIMAL_FORMAT.format(grams / GRAMS_PER_KILOGRAM)} kg`;
}

function formatWait(hours: number): string {
  if (hours < 1) return '< 1 Std.';
  if (hours <= MAX_HOURS_DISPLAY) return `${DECIMAL_FORMAT.format(hours)} Std.`;
  return `${DECIMAL_FORMAT.format(hours / HOURS_PER_DAY)} Tage`;
}

/** Name der Sammelzeilen, wie sie der Server liefert */
const ANY_COLOR_NAME = 'Egal';
const OTHER_COLORS_NAME = 'Andere';

// "Egal" bekommt denselben Regenbogen wie im Formular, "Andere" einen leeren Punkt, damit beide nicht wie Weiß aussehen
function toStatisticsSwatch(name: string, colorHex: string | null): string | null {
  if (name === ANY_COLOR_NAME) return ANY_COLOR_SWATCH;
  if (name === OTHER_COLORS_NAME) return 'transparent';
  return colorHex;
}
