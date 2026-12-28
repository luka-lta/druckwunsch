/** Host des MakerWorld-CDNs, das Bilder per Query-Parameter skalieren kann (Alibaba OSS) */
const MAKERWORLD_CDN_HOST = 'makerworld.bblmw.com';

/** Breiten in Pixeln, die dem Browser per srcset zur Auswahl angeboten werden */
export const THUMBNAIL_WIDTHS = [160, 320, 640] as const;

export type ThumbnailWidth = (typeof THUMBNAIL_WIDTHS)[number];

/**
 * Liefert eine verkleinerte WebP-Variante des Vorschaubilds.
 * Die Originale sind mehrere hundert KB groß; skaliert sind es meist nur wenige KB.
 * Fremde Hosts bleiben unverändert, da sie den Parameter nicht verstehen.
 */
export function toThumbnailUrl(imageUrl: string, width: ThumbnailWidth): string {
  let url: URL;
  try {
    url = new URL(imageUrl);
  } catch {
    return imageUrl;
  }
  if (url.hostname !== MAKERWORLD_CDN_HOST) return imageUrl;

  url.searchParams.set('x-oss-process', `image/resize,w_${width}/format,webp`);
  return url.toString();
}

/** Baut das srcset mit allen angebotenen Breiten, oder null für Hosts ohne Skalierung */
export function toThumbnailSrcSet(imageUrl: string): string | null {
  const candidates = THUMBNAIL_WIDTHS.map((width) => ({ width, url: toThumbnailUrl(imageUrl, width) }));
  if (candidates.every((candidate) => candidate.url === imageUrl)) return null;
  return candidates.map((candidate) => `${candidate.url} ${candidate.width}w`).join(', ');
}
