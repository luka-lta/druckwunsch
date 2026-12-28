import { COLOR_SEPARATOR, type PrintRequestResponse } from '../../shared/api';
import { toColorLabel } from '../../shared/requestColors';
import { toColorKey } from '../Filament/colorMatch';

/** Ab dieser Anzahl gleichfarbiger Wünsche wird ein Sammeldruck vorgeschlagen */
const MIN_BATCH_SIZE = 2;

export interface BatchGroup {
  readonly key: string;
  /** Farben, wie sie im ersten Wunsch der Gruppe stehen */
  readonly colorLabel: string;
  readonly requests: readonly PrintRequestResponse[];
}

/**
 * Gruppiert angenommene Wünsche nach Farbe. Mehrfarbige Wünsche gehören nur mit derselben
 * Farbkombination zusammen; "egal" bildet keine eigene Gruppe.
 */
export function toBatchGroups(requests: readonly PrintRequestResponse[]): BatchGroup[] {
  const byColor = new Map<string, PrintRequestResponse[]>();
  for (const request of requests) {
    if (request.status !== 'accepted') continue;
    const keys = request.colors.map(toColorKey);
    if (keys.every((key) => key === '')) continue;
    const key = keys.join(COLOR_SEPARATOR);
    byColor.set(key, [...(byColor.get(key) ?? []), request]);
  }

  return [...byColor.entries()]
    .filter(([, group]) => group.length >= MIN_BATCH_SIZE)
    .map(([key, group]) => ({ key, colorLabel: toColorLabel(group[0]?.colors ?? []) || key, requests: group }));
}
