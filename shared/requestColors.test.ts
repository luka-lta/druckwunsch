import { describe, expect, it } from 'vitest';
import { toColorLabel } from './requestColors';

describe('toColorLabel', () => {
  it.each([
    [[''], ''],
    [['', ''], ''],
    [['Schwarz'], 'Schwarz'],
    [['Schwarz', 'Weiß'], 'Schwarz + Weiß'],
    [['Bambusgrün (PLA Basic)', ''], 'Bambusgrün (PLA Basic) + egal'],
    [[], ''],
  ])('shouldFormat %j as %j', (colors, label) => {
    expect(toColorLabel(colors)).toBe(label);
  });
});
