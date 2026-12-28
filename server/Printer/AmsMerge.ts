// Bambu-Drucker schicken AMS-Änderungen als Delta: nur die geänderten Einheiten, Spulen und Felder.
// Ein flaches Überschreiben würde dabei Spulen und Felder wie "tray_sub_brands" verlieren.
// Deshalb werden Einheiten und Spulen anhand ihrer "id" zusammengeführt (wie in ha-bambulab).

type RawRecord = Readonly<Record<string, unknown>>;

/** Felder, die eine Spulenmeldung ohne Filament-Daten enthalten darf */
const METADATA_ONLY_KEYS = new Set(['id', 'state']);

/** Führt das Feld "ams" einer neuen Meldung in den bisherigen Stand ein */
export function mergeAms(previous: unknown, next: unknown): unknown {
  const nextRecord = asRecord(next);
  if (nextRecord === null) return next;
  const previousRecord = asRecord(previous) ?? {};

  const merged: Record<string, unknown> = { ...previousRecord, ...nextRecord };
  if (Array.isArray(nextRecord.ams)) merged.ams = mergeById(previousRecord.ams, nextRecord.ams, mergeUnit);
  return merged;
}

/** Führt das Feld "vir_slot" (externe Spulenhalter) einer neuen Meldung ein */
export function mergeVirtualSlots(previous: unknown, next: unknown): unknown {
  if (!Array.isArray(next)) return next;
  return mergeById(previous, next, mergeTray);
}

/** Führt das Feld "vt_tray" (externer Spulenhalter älterer Firmware) einer neuen Meldung ein */
export function mergeExternalTray(previous: unknown, next: unknown): unknown {
  const nextRecord = asRecord(next);
  if (nextRecord === null) return next;
  return mergeTray(asRecord(previous) ?? {}, nextRecord);
}

function mergeUnit(previous: RawRecord, next: RawRecord): RawRecord {
  const merged: Record<string, unknown> = { ...previous, ...next };
  if (Array.isArray(next.tray)) merged.tray = mergeById(previous.tray, next.tray, mergeTray);
  return merged;
}

function mergeTray(previous: RawRecord, next: RawRecord): RawRecord {
  // Ein nacktes {"id": n} meldet einen geleerten Slot; die alten Filament-Daten dürfen nicht bleiben
  const isMetadataOnly = Object.keys(next).every((key) => METADATA_ONLY_KEYS.has(key));
  if (isMetadataOnly && !('state' in next)) return next;

  const merged: Record<string, unknown> = { ...previous, ...next };
  // Die Spulenkennung gehört zur alten Farbe; ohne neue Kennung würde der Katalog die falsche Farbe liefern
  const isColorChanged = 'tray_color' in next && next.tray_color !== previous.tray_color;
  if (isColorChanged && !('tray_id_name' in next)) delete merged.tray_id_name;
  return merged;
}

/** Ersetzt Einträge mit gleicher "id" durch ihre zusammengeführte Fassung; unbekannte werden angehängt */
function mergeById(
previous: unknown,
next: readonly unknown[],
merge: (previous: RawRecord, next: RawRecord) => RawRecord,
): unknown[] {
  const result: unknown[] = Array.isArray(previous) ? [...previous] : [];

  for (const entry of next) {
    const nextRecord = asRecord(entry);
    if (nextRecord === null) continue;
    const index = result.findIndex((existing) => String(asRecord(existing)?.id) === String(nextRecord.id));
    if (index === -1) {
      result.push(nextRecord);
      continue;
    }
    result[index] = merge(asRecord(result[index]) ?? {}, nextRecord);
  }

  return result;
}

function asRecord(value: unknown): RawRecord | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  return value as RawRecord;
}
