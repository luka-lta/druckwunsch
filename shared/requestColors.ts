import { COLOR_SEPARATOR } from './api';

/** Anzeigetext für die Farben eines Wunschs; "" bedeutet, dass alle Farben egal sind */
export function toColorLabel(colors: readonly string[]): string {
  if (colors.every((color) => color === '')) return '';
  if (colors.length === 1) return colors[0] ?? '';
  return colors.map((color) => (color === '' ? 'egal' : color)).join(COLOR_SEPARATOR);
}
