import { BoxIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toThumbnailSrcSet, toThumbnailUrl } from './thumbnailUrl';

interface Props {
  imageUrl: string | null;
  /** Angezeigte Breite für den Browser, damit er die passende Bildgröße aus dem srcset wählt */
  sizes: string;
  className?: string;
}

/** Vorschaubild eines Modells, mit Platzhalter falls MakerWorld kein Bild geliefert hat */
export function ModelThumbnail({ imageUrl, sizes, className }: Props) {
  if (imageUrl === null) {
    return (
      <div className={cn('flex items-center justify-center rounded-lg bg-muted text-muted-foreground', className)}>
        <BoxIcon className="size-2/5 max-h-8 max-w-8 opacity-50" strokeWidth={1.5} />
      </div>
    );
  }

  return (
    <img
      src={toThumbnailUrl(imageUrl, 320)}
      srcSet={toThumbnailSrcSet(imageUrl) ?? undefined}
      sizes={sizes}
      alt=""
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      className={cn('rounded-lg bg-muted object-cover outline outline-1 -outline-offset-1 outline-black/5 dark:outline-white/10', className)}
    />
  );
}
