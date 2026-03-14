import { useCallback, useRef } from 'react';
import { useStore } from '../store';
import { cn } from '@/lib/utils';
import type { Placement } from '../types';

const PIP_PATTERNS: Record<number, number[]> = {
  0: [],
  1: [4],
  2: [2, 6],
  3: [2, 4, 6],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function PipDisplay({ value }: { value: number }) {
  const active = new Set(PIP_PATTERNS[value] ?? []);
  return (
    <div className="grid size-9 grid-cols-3 grid-rows-3 gap-px">
      {Array.from({ length: 9 }, (_, i) => (
        <span
          key={i}
          className={cn(
            'size-2 self-center justify-self-center rounded-full',
            active.has(i) ? 'bg-white' : 'invisible',
          )}
        />
      ))}
    </div>
  );
}

function buildSolutionMap(solution: Placement[] | null) {
  const map: Record<string, { value: number; dir: string }> = {};
  if (!solution) return map;
  for (const pl of solution) {
    const [[r1, c1], [r2, c2]] = pl.cells;
    const [v1, v2] = pl.values;
    if (r1 === r2) {
      map[`${r1},${c1}`] = { value: v1, dir: 'left' };
      map[`${r2},${c2}`] = { value: v2, dir: 'right' };
    } else {
      map[`${r1},${c1}`] = { value: v1, dir: 'top' };
      map[`${r2},${c2}`] = { value: v2, dir: 'bottom' };
    }
  }
  return map;
}

const CELL_SIZE = 56;

export function PuzzleGrid() {
  const { state, dispatch } = useStore();
  const painting = useRef(false);

  const regionColor = useCallback(
    (id: number) => state.regionDefs.find(r => r.id === id)?.color ?? 'transparent',
    [state.regionDefs],
  );

  const regionIndex = useCallback(
    (id: number) => {
      const idx = state.regionDefs.findIndex(r => r.id === id);
      return idx >= 0 ? idx + 1 : null;
    },
    [state.regionDefs],
  );

  const handleInteract = useCallback(
    (r: number, c: number) => {
      if (state.mode === 'grid') dispatch({ type: 'TOGGLE_CELL', r, c });
      else if (state.mode === 'paint') dispatch({ type: 'PAINT_CELL', r, c });
    },
    [state.mode, dispatch],
  );

  const solMap = buildSolutionMap(state.solution);

  return (
    <div
      className="flex flex-1 items-center justify-center overflow-auto bg-background p-8"
      onPointerUp={() => (painting.current = false)}
    >
      <div
        className="inline-grid gap-0.5"
        style={{
          gridTemplateColumns: `repeat(${state.cols}, ${CELL_SIZE}px)`,
        }}
      >
        {Array.from({ length: state.rows }, (_, r) =>
          Array.from({ length: state.cols }, (_, c) => {
            const isActive = state.grid[r][c];
            const regId = state.regions[r][c];
            const sol = solMap[`${r},${c}`];
            const rIdx = regId >= 0 ? regionIndex(regId) : null;
            const color = isActive && regId >= 0 ? regionColor(regId) : undefined;

            return (
              <div
                key={`${r},${c}`}
                className={cn(
                  'relative flex cursor-pointer select-none items-center justify-center transition-all duration-100',
                  !isActive && 'rounded-md bg-muted/30 opacity-30',
                  isActive && !color && 'rounded-md border border-dashed border-border bg-muted/50',
                  isActive && color && 'rounded-md hover:brightness-110',
                  sol?.dir === 'top' && 'rounded-b-none',
                  sol?.dir === 'bottom' && 'rounded-t-none',
                  sol?.dir === 'left' && 'rounded-r-none',
                  sol?.dir === 'right' && 'rounded-l-none',
                  sol && 'ring-1 ring-inset ring-white/25',
                )}
                style={{
                  width: CELL_SIZE,
                  height: CELL_SIZE,
                  backgroundColor: color,
                }}
                onPointerDown={() => {
                  painting.current = true;
                  handleInteract(r, c);
                }}
                onPointerOver={() => {
                  if (painting.current) handleInteract(r, c);
                }}
              >
                {isActive && rIdx !== null && !sol && (
                  <span className="absolute top-0.5 left-1 text-[10px] font-bold text-white/50">
                    R{rIdx}
                  </span>
                )}
                {sol && <PipDisplay value={sol.value} />}
              </div>
            );
          }),
        )}
      </div>
    </div>
  );
}
