import type { PrintRequestResponse } from '../../shared/api';
import { toColorLabel } from '../../shared/requestColors';

/** Wandelt Text in eine vergleichbare Form: Kleinschreibung, ohne Akzente und überflüssige Leerzeichen */
function toSearchText(value: string): string {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
}

/**
 * Filtert Wünsche nach Titel, Name der wünschenden Person, Farbe und Notiz.
 * Mehrere Suchbegriffe müssen alle vorkommen, egal in welchem Feld.
 */
export function searchRequests(
requests: readonly PrintRequestResponse[],
query: string,
): readonly PrintRequestResponse[] {
  const terms = toSearchText(query).split(/\s+/).filter((term) => term !== '');
  if (terms.length === 0) return requests;

  return requests.filter((request) => {
    const haystack = toSearchText([request.title, request.requesterName, toColorLabel(request.colors), request.note].join(' '));
    return terms.every((term) => haystack.includes(term));
  });
}
