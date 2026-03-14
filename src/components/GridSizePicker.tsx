import { useState } from 'react';
import { useStore } from '../store';
import { cn } from '@/lib/utils';

const MAX = 8;

export function GridSizePicker() {
  const { state, dispatch } = useStore();
  const [hover, setHover] = useState<[number, number] | null>(null);

  const activeRows = hover ? hover[0] : state.rows;
  const activeCols = hover ? hover[1] : state.cols;

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="font-mono text-xs text-foreground">
          {activeRows} &times; {activeCols}
        </span>
        <span className="text-[10px] text-muted-foreground">
          {activeRows * activeCols} cells
        </span>
      </div>
      <div
        className="inline-grid gap-[3px]"
        style={{ gridTemplateColumns: `repeat(${MAX}, 1fr)` }}
        onPointerLeave={() => setHover(null)}
      >
        {Array.from({ length: MAX }, (_, r) =>
          Array.from({ length: MAX }, (_, c) => {
            const row = r + 1;
            const col = c + 1;
            const inSelection = row <= activeRows && col <= activeCols;
            const isCurrent = !hover && row <= state.rows && col <= state.cols;

            return (
              <div
                key={`${r},${c}`}
                className={cn(
                  'size-[26px] cursor-pointer rounded-[3px] transition-all duration-75',
                  inSelection
                    ? 'bg-foreground/80'
                    : 'bg-muted/40 hover:bg-muted/60',
                  isCurrent && !hover && inSelection && 'bg-foreground',
                )}
                onPointerEnter={() => setHover([row, col])}
                onClick={() => {
                  dispatch({ type: 'RESIZE', rows: row, cols: col });
                  setHover(null);
                }}
              />
            );
          }),
        )}
      </div>
    </div>
  );
}
