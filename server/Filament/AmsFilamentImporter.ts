import { toColorName } from '../../shared/ColorHex';
import { findMatchingFilament } from '../../shared/filamentMatch';
import type { AmsTray } from '../Printer/AmsTray';
import type { FilamentCatalog } from './Catalog/BambuCatalog';
import { parseFilamentInput } from './FilamentInput';
import type { Filament, FilamentRepository } from './Repository/FilamentRepository';

/**
 * Übernimmt neu eingelegte AMS-Spulen automatisch in die Bibliothek, wenn es dort noch keine passende gibt.
 *
 * Eine Spule wird erst übernommen, wenn sie bei zwei Prüfungen hintereinander gleich gemeldet wurde.
 * Direkt nach dem Einlegen liest das AMS den RFID-Chip noch und meldet z.B. erst "PLA", dann "PLA Matte".
 * Jede eingelegte Spule wird nur einmal geprüft: Löscht man den Eintrag, solange sie im AMS steckt,
 * kommt er nicht sofort zurück.
 */
export class AmsFilamentImporter {
  private readonly filaments: FilamentRepository;
  private readonly catalog: FilamentCatalog;
  private readonly now: () => Date;
  /** Zuletzt gesehene Spule je Slot, die noch auf Bestätigung wartet */
  private readonly pendingBySlot = new Map<string, string>();
  /** Bereits geprüfte Spule je Slot */
  private readonly handledBySlot = new Map<string, string>();

  constructor(filaments: FilamentRepository, catalog: FilamentCatalog, now: () => Date) {
    this.filaments = filaments;
    this.catalog = catalog;
    this.now = now;
  }

  /** Prüft die aktuellen AMS-Spulen und gibt die neu angelegten Bibliotheks-Einträge zurück */
  sync(trays: readonly AmsTray[]): Filament[] {
    const created: Filament[] = [];

    for (const tray of trays) {
      const fingerprint = toFingerprint(tray);
      if (fingerprint === null) {
        this.pendingBySlot.delete(tray.slot);
        this.handledBySlot.delete(tray.slot);
        continue;
      }
      if (this.handledBySlot.get(tray.slot) === fingerprint) continue;
      if (this.pendingBySlot.get(tray.slot) !== fingerprint) {
        this.pendingBySlot.set(tray.slot, fingerprint);
        continue;
      }

      this.pendingBySlot.delete(tray.slot);
      this.handledBySlot.set(tray.slot, fingerprint);
      const filament = this.importTray(tray);
      if (filament !== null) created.push(filament);
    }

    return created;
  }

  private importTray(tray: AmsTray): Filament | null {
    if (tray.colorHex === null || tray.material === null) return null;
    if (findMatchingFilament(tray, this.filaments.loadAllFilaments()) !== null) return null;

    const catalogEntry = this.catalog.findByTray(tray.trayInfoIdx, tray.trayIdName);
    // Gleiche Prüfung wie bei manuell angelegten Spulen, z.B. für zu lange Produktlinien
    const input = parseFilamentInput({
      name: catalogEntry?.name ?? toColorName(tray.colorHex),
      material: tray.subBrand ?? tray.material,
      colorHex: tray.colorHex,
      isAvailable: true,
    });
    if (!input.isOk) {
      console.warn('Failed to import AMS filament', { slot: tray.slot, reason: input.error });
      return null;
    }

    const id = this.filaments.createFilament(input.value, this.now());
    return this.filaments.loadFilament(id);
  }
}

/** Kennung einer eingelegten Spule; null für leere Slots */
function toFingerprint(tray: AmsTray): string | null {
  if (tray.colorHex === null || tray.material === null) return null;
  return [tray.colorHex, tray.material, tray.subBrand ?? '', tray.trayIdName ?? ''].join('|');
}
