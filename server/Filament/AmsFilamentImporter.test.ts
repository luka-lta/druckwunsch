import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import type { ColorHex } from '../../shared/ColorHex';
import { openDatabase } from '../Database';
import type { AmsTray } from '../Printer/AmsTray';
import { AmsFilamentImporter } from './AmsFilamentImporter';
import { BambuCatalog } from './Catalog/BambuCatalog';
import { FilamentRepository } from './Repository/FilamentRepository';

const NOW = new Date('2026-12-18T10:00:00Z');

function tray(slot: string, fields: Partial<AmsTray> = {}): AmsTray {
  return {
    slot,
    colorHex: '#000000' as ColorHex,
    material: 'PLA',
    subBrand: 'PLA Matte',
    remainPercent: 100,
    trayInfoIdx: 'GFA01',
    trayIdName: 'A01-K1',
    weightGrams: 1000,
    ...fields,
  };
}

const EMPTY_TRAY = tray('A1', { colorHex: null, material: null, subBrand: null, trayInfoIdx: null, trayIdName: null });

describe('AmsFilamentImporter', () => {
  let filaments: FilamentRepository;
  let importer: AmsFilamentImporter;

  beforeEach(() => {
    const database = openDatabase(join(mkdtempSync(join(tmpdir(), 'druckwunsch-')), 'test.sqlite'));
    filaments = new FilamentRepository(database);
    const catalog = new BambuCatalog('');
    catalog.replaceEntries([
      { code: '11101', filamentId: 'GFA01', colorCode: 'K1', productLine: 'PLA Matte', name: 'Kohlschwarz', colors: ['#000000' as ColorHex] },
    ]);
    importer = new AmsFilamentImporter(filaments, catalog, () => NOW);
  });

  it('shouldWaitForSecondIdenticalReportBeforeImport', () => {
    const created = importer.sync([tray('A1')]);

    expect(created).toEqual([]);
    expect(filaments.loadAllFilaments()).toEqual([]);
  });

  it('shouldImportNewSpoolWithCatalogName', () => {
    importer.sync([tray('A1')]);

    const created = importer.sync([tray('A1')]);

    expect(created).toEqual([expect.objectContaining({ name: 'Kohlschwarz', material: 'PLA Matte', colorHex: '#000000' })]);
  });

  it('shouldUseColorNameForSpoolWithoutRfid', () => {
    const unknown = tray('A2', { colorHex: '#0B8EE0' as ColorHex, subBrand: null, trayInfoIdx: null, trayIdName: null });
    importer.sync([unknown]);

    const created = importer.sync([unknown]);

    expect(created).toEqual([expect.objectContaining({ name: 'Blau', material: 'PLA' })]);
  });

  it('shouldSkipSpoolAlreadyInLibrary', () => {
    filaments.createFilament({ name: 'Mein Schwarz', material: 'PLA', colorHex: '#000000' as ColorHex, isAvailable: true }, NOW);
    importer.sync([tray('A1')]);

    const created = importer.sync([tray('A1')]);

    expect(created).toEqual([]);
    expect(filaments.loadAllFilaments()).toHaveLength(1);
  });

  it('shouldNotImportWhileRfidIsStillBeingRead', () => {
    importer.sync([tray('A1', { subBrand: null, trayIdName: null })]);

    const created = importer.sync([tray('A1')]);

    expect(created).toEqual([]);
  });

  it('shouldImportSameSpoolOnlyOnce', () => {
    importer.sync([tray('A1')]);
    importer.sync([tray('A1')]);
    const [imported] = filaments.loadAllFilaments();
    if (imported !== undefined) filaments.deleteFilament(imported.id);

    importer.sync([tray('A1')]);
    const created = importer.sync([tray('A1')]);

    expect(created).toEqual([]);
  });

  it('shouldCheckSpoolAgainAfterSlotWasEmptied', () => {
    importer.sync([tray('A1')]);
    importer.sync([tray('A1')]);
    const [imported] = filaments.loadAllFilaments();
    if (imported !== undefined) filaments.deleteFilament(imported.id);

    importer.sync([EMPTY_TRAY]);
    importer.sync([tray('A1')]);
    const created = importer.sync([tray('A1')]);

    expect(created).toHaveLength(1);
  });

  it('shouldImportSameColorInTwoSlotsOnlyOnce', () => {
    importer.sync([tray('A1'), tray('A2')]);

    const created = importer.sync([tray('A1'), tray('A2')]);

    expect(created).toHaveLength(1);
  });

  it('shouldIgnoreEmptySlots', () => {
    importer.sync([EMPTY_TRAY]);

    expect(importer.sync([EMPTY_TRAY])).toEqual([]);
  });
});
