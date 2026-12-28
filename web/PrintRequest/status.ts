import type { PrintRequestStatus } from '../../shared/api';

export const STATUS_LABELS: Record<PrintRequestStatus, string> = {
  saved: 'Gemerkt',
  new: 'Neu',
  accepted: 'Angenommen',
  printing: 'Druckt',
  done: 'Fertig',
  collected: 'Abgeholt',
  rejected: 'Abgelehnt',
};

/** Kurze Erklärung für die Familie, was der Status bedeutet */
export const STATUS_DESCRIPTIONS: Record<PrintRequestStatus, string> = {
  saved: 'Auf deiner Merkliste, noch nicht gewünscht',
  new: 'Wartet darauf, angeschaut zu werden',
  accepted: 'Ist eingeplant',
  printing: 'Liegt gerade auf dem Drucker',
  done: 'Fertig und abholbereit',
  collected: 'Abgeholt',
  rejected: 'Wird nicht gedruckt',
};

/** Farbe des Status-Punkts; die Farben kommen aus den Design-Tokens und passen sich dem Farbmodus an */
export const STATUS_DOT_CLASSES: Record<PrintRequestStatus, string> = {
  saved: 'bg-status-collected',
  new: 'bg-status-new',
  accepted: 'bg-status-accepted',
  printing: 'bg-status-printing',
  done: 'bg-status-done',
  collected: 'bg-status-collected',
  rejected: 'bg-status-rejected',
};

/** Nächster Schritt im Ablauf und die Beschriftung des passenden Buttons */
export const NEXT_STEP: Partial<Record<PrintRequestStatus, { status: PrintRequestStatus; label: string }>> = {
  new: { status: 'accepted', label: 'Annehmen' },
  accepted: { status: 'printing', label: 'Druck starten' },
  printing: { status: 'done', label: 'Fertig' },
  done: { status: 'collected', label: 'Abgeholt' },
};

/** Status, die auf dem Board als eigene Spalte erscheinen */
export const BOARD_COLUMNS: readonly PrintRequestStatus[] = ['new', 'accepted', 'printing', 'done'];

/** Abgeschlossene Status, die im Archiv landen */
export const ARCHIVE_STATUSES: readonly PrintRequestStatus[] = ['collected', 'rejected'];
