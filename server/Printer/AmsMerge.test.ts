import { describe, expect, it } from 'vitest';
import { parseAmsTrays } from './AmsTray';
import { mergeReport, type RawPrintFields } from './PrinterStatus';

function tray(id: string, fields: Record<string, unknown> = {}): Record<string, unknown> {
  return { id, ...fields };
}

const MATTE_BLACK = { tray_type: 'PLA', tray_sub_brands: 'PLA Matte', tray_color: '000000FF', remain: 40, tray_info_idx: 'GFA01', tray_id_name: 'A01-K1' };
const BASIC_GREEN = { tray_type: 'PLA', tray_sub_brands: 'PLA Basic', tray_color: '00AE42FF', remain: 100 };

function fullReport(): RawPrintFields {
  return mergeReport({}, {
    print: {
      ams: {
        ams: [{ id: '0', humidity: '2', tray: [tray('0', MATTE_BLACK), tray('1', BASIC_GREEN), tray('2'), tray('3')] }],
        tray_exist_bits: '3',
      },
    },
  });
}

describe('mergeReport for AMS deltas', () => {
  it('shouldKeepTraysMissingInDelta', () => {
    const merged = mergeReport(fullReport(), { print: { ams: { ams: [{ id: '0', tray: [tray('1', { remain: 90 })] }] } } });

    const trays = parseAmsTrays(merged);

    expect(trays.map((entry) => entry.slot)).toEqual(['A1', 'A2', 'A3', 'A4']);
    expect(trays[0]?.subBrand).toBe('PLA Matte');
  });

  it('shouldKeepTrayFieldsMissingInDelta', () => {
    const merged = mergeReport(fullReport(), { print: { ams: { ams: [{ id: '0', tray: [tray('1', { remain: 90 })] }] } } });

    const green = parseAmsTrays(merged)[1];

    expect(green).toMatchObject({ material: 'PLA', subBrand: 'PLA Basic', colorHex: '#00AE42', remainPercent: 90 });
  });

  it('shouldEmptyTrayOnBareIdDelta', () => {
    const merged = mergeReport(fullReport(), { print: { ams: { ams: [{ id: '0', tray: [tray('0')] }] } } });

    expect(parseAmsTrays(merged)[0]).toMatchObject({ slot: 'A1', material: null, colorHex: null });
  });

  it('shouldKeepTrayOnStateOnlyDelta', () => {
    const merged = mergeReport(fullReport(), { print: { ams: { ams: [{ id: '0', tray: [tray('0', { state: 11 })] }] } } });

    expect(parseAmsTrays(merged)[0]).toMatchObject({ material: 'PLA', subBrand: 'PLA Matte' });
  });

  it('shouldDropSpoolTagWhenColorChangesWithoutNewTag', () => {
    const merged = mergeReport(fullReport(), {
      print: { ams: { ams: [{ id: '0', tray: [tray('0', { tray_color: 'FFFFFFFF' })] }] } },
    });

    expect(parseAmsTrays(merged)[0]).toMatchObject({ colorHex: '#FFFFFF', trayIdName: null });
  });

  it('shouldKeepUnitsMissingInDelta', () => {
    const twoUnits = mergeReport({}, {
      print: { ams: { ams: [{ id: '0', tray: [tray('0', MATTE_BLACK)] }, { id: '1', tray: [tray('0', BASIC_GREEN)] }] } },
    });

    const merged = mergeReport(twoUnits, { print: { ams: { ams: [{ id: '1', tray: [tray('0', { remain: 80 })] }] } } });

    expect(parseAmsTrays(merged).map((entry) => `${entry.slot}:${entry.subBrand}`)).toEqual(['A1:PLA Matte', 'B1:PLA Basic']);
  });

  it('shouldKeepAmsListWhenDeltaOnlyHasOtherAmsFields', () => {
    const merged = mergeReport(fullReport(), { print: { ams: { tray_now: '1' } } });

    expect(parseAmsTrays(merged)).toHaveLength(4);
  });

  it('shouldMergeExternalSlotById', () => {
    const withExternal = mergeReport({}, { print: { vir_slot: [tray('255', { tray_type: 'PETG', tray_color: 'FF0000FF' })] } });

    const merged = mergeReport(withExternal, { print: { vir_slot: [tray('255', { remain: 50 })] } });

    expect(parseAmsTrays(merged)).toEqual([expect.objectContaining({ slot: 'Extern', material: 'PETG', remainPercent: 50 })]);
  });
});

describe('parseAmsTrays with tray_exist_bits', () => {
  it('shouldTreatSlotWithoutExistBitAsEmpty', () => {
    const merged = mergeReport(fullReport(), { print: { ams: { tray_exist_bits: '2' } } });

    const trays = parseAmsTrays(merged);

    expect(trays[0]).toMatchObject({ slot: 'A1', material: null });
    expect(trays[1]).toMatchObject({ slot: 'A2', material: 'PLA' });
  });

  it.each([
    ['missing', undefined],
    ['invalid', 'xyz'],
  ])('shouldIgnore %s exist bits', (_case, existBits) => {
    const fields = { ams: { ams: [{ id: '0', tray: [tray('0', MATTE_BLACK)] }], tray_exist_bits: existBits } };

    expect(parseAmsTrays(fields)[0]).toMatchObject({ material: 'PLA' });
  });

  it('shouldUseBitsOfSecondUnit', () => {
    const fields = {
      ams: { ams: [{ id: '1', tray: [tray('0', MATTE_BLACK), tray('1', BASIC_GREEN)] }], tray_exist_bits: '20' },
    };

    expect(parseAmsTrays(fields).map((entry) => entry.material)).toEqual([null, 'PLA']);
  });
});
