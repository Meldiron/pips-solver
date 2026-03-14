import { useRef, useCallback } from 'react';
import { useStore } from '../store';
import { cn } from '@/lib/utils';

export function DominoMatrix() {
  const { state, dispatch } = useStore();
  const painting = useRef(false);
  const paintMode = useRef<boolean | null>(null); // true = include, false = exclude

  // Build a lookup: (a,b) -> index in state.dominoes
  const indexMap = useRef<Map<string, number>>(new Map());
  if (indexMap.current.size === 0) {
    state.dominoes.forEach((d, i) => {
      indexMap.current.set(`${d.a},${d.b}`, i);
    });
  }

  const getIdx = (a: number, b: number) => indexMap.current.get(`${a},${b}`) ?? -1;
  const isIncluded = (a: number, b: number) => {
    const idx = getIdx(a, b);
    return idx >= 0 && state.dominoes[idx].included;
  };

  const toggle = useCallback(
    (a: number, b: number) => {
      const idx = getIdx(a, b);
      if (idx < 0) return;
      if (paintMode.current === null) {
        // First cell in drag: set mode to opposite of current state
        paintMode.current = !state.dominoes[idx].included;
      }
      // Only dispatch if the domino needs to change
      if (state.dominoes[idx].included !== paintMode.current) {
        dispatch({ type: 'TOGGLE_DOMINO', index: idx });
      }
    },
    [state.dominoes, dispatch],
  );

  const handlePointerDown = (a: number, b: number) => {
    painting.current = true;
    paintMode.current = null;
    toggle(a, b);
  };

  const handlePointerOver = (a: number, b: number) => {
    if (painting.current) toggle(a, b);
  };

  const stopPainting = () => {
    painting.current = false;
    paintMode.current = null;
  };

  return (
    <div
      className="select-none"
      onPointerUp={stopPainting}
      onPointerLeave={stopPainting}
    >
      {/* Column headers */}
      <div className="mb-0.5 flex">
        <div className="size-8 shrink-0" />
        {Array.from({ length: 7 }, (_, c) => (
          <div
            key={c}
            className="flex size-8 shrink-0 items-center justify-center text-[10px] font-medium text-muted-foreground"
          >
            {c}
          </div>
        ))}
      </div>

      {/* Rows */}
      {Array.from({ length: 7 }, (_, r) => (
        <div key={r} className="flex">
          {/* Row header */}
          <div className="flex size-8 shrink-0 items-center justify-center text-[10px] font-medium text-muted-foreground">
            {r}
          </div>
          {/* Cells */}
          {Array.from({ length: 7 }, (_, c) => {
            if (c < r) {
              return <div key={c} className="size-8 shrink-0" />;
            }
            const included = isIncluded(r, c);
            return (
              <div
                key={c}
                className={cn(
                  'flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md font-mono text-[11px] font-semibold transition-all',
                  included
                    ? 'bg-foreground text-background'
                    : 'bg-muted/40 text-muted-foreground/40 hover:bg-muted/60',
                )}
                onPointerDown={() => handlePointerDown(r, c)}
                onPointerOver={() => handlePointerOver(r, c)}
              >
                {r}{c}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
