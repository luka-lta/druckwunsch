import { useState } from 'react';
import { cn } from '@/lib/utils';
import { FilamentColorPicker } from './FilamentColorPicker';

interface Props {
  id: string;
  /** Eine Farbe pro Slot; "" bedeutet "egal" */
  colors: readonly string[];
  /** Farben des Designers als "#RRGGBB", gleiche Reihenfolge wie die Slots */
  designColors: readonly string[];
  onChange: (colors: string[]) => void;
}

/**
 * Farbauswahl für mehrfarbige Modelle: Oben die Slots, darunter die Auswahl für den aktiven Slot.
 * So bleibt das Formular auch bei vielen Farben kompakt.
 */
export function MultiColorPicker({ id, colors, designColors, onChange }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const selectedIndex = Math.min(activeIndex, colors.length - 1);

  const handleChange = (value: string) => {
    onChange(colors.map((color, index) => (index === selectedIndex ? value : color)));
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Farbe auswählen für">
        {colors.map((color, index) => (
          <button
            // Slots haben keine eigene Identität, ihre Position ist der Schlüssel
            key={index}
            type="button"
            onClick={() => setActiveIndex(index)}
            aria-pressed={index === selectedIndex}
            aria-controls={id}
            className={cn(
              'inline-flex h-9 max-w-full items-center gap-1.5 rounded-[0.625rem] bg-muted px-3 text-[0.8125rem] transition-[background-color,box-shadow] duration-150 outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/40',
              index === selectedIndex && 'bg-card ring-2 ring-primary hover:bg-card',
            )}
          >
            {designColors[index] !== undefined && (
              <span
                className="size-3 shrink-0 rounded-full border border-black/15 dark:border-white/20"
                style={{ background: designColors[index] }}
                title="Farbe im Original"
              />
            )}
            <span className="font-medium">Farbe {index + 1}</span>
            <span className="truncate text-muted-foreground">{color === '' ? 'egal' : color}</span>
          </button>
        ))}
      </div>

      <FilamentColorPicker id={id} value={colors[selectedIndex] ?? ''} onChange={handleChange} />
    </div>
  );
}
