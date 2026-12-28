import { parseColorHex } from './ColorHex';

/** Minimale Sicht auf eine AMS-Spule, gemeinsam für Server und Frontend */
export interface MatchableTray {
  readonly colorHex: string | null;
  readonly material: string | null;
  readonly subBrand: string | null;
}

/** Minimale Sicht auf eine Bibliotheks-Spule, gemeinsam für Server und Frontend */
export interface MatchableFilament {
  readonly colorHex: string;
  readonly material: string;
}

/**
 * Sucht die Bibliotheks-Spule zu einer AMS-Spule: gleiche Farbe und gleiches Material.
 * Als Material zählt der Typ ("PLA") oder die Produktlinie ("PLA Matte").
 */
export function findMatchingFilament<T extends MatchableFilament>(tray: MatchableTray, filaments: readonly T[]): T | null {
  const colorHex = parseColorHex(tray.colorHex);
  if (colorHex === null || tray.material === null) return null;

  const trayMaterials = [tray.material, tray.subBrand]
    .filter((material): material is string => material !== null)
    .map(toMaterialKey);
  const match = filaments.find(
    (filament) => parseColorHex(filament.colorHex) === colorHex
      && trayMaterials.includes(toMaterialKey(filament.material)),
  );
  return match ?? null;
}

function toMaterialKey(material: string): string {
  return material.trim().toLocaleLowerCase('de-DE');
}
