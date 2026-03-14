import { useCallback, useRef } from 'react';
import { useStore, exportBoard, parseImport } from '../store';
import { CONSTRAINT_TYPES } from '../types';
import type { ConstraintType } from '../types';
import { solve } from '../solver';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import {
  Plus,
  Download,
  Upload,
  Copy,
  ClipboardPaste,
  Sparkles,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { DominoMatrix } from './DominoMatrix';
import { GridSizePicker } from './GridSizePicker';

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-2 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
      {children}
    </p>
  );
}

export function Panel() {
  const { state, dispatch } = useStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeCellCount = state.grid.flat().filter(Boolean).length;
  const dominoCount = state.dominoes.filter(d => d.included).length;
  const cellsMatch = dominoCount * 2 === activeCellCount;

  const handleSolve = useCallback(() => {
    const activeCells: [number, number][] = [];
    for (let r = 0; r < state.rows; r++)
      for (let c = 0; c < state.cols; c++)
        if (state.grid[r][c]) activeCells.push([r, c]);

    const selectedDominoes: [number, number][] = state.dominoes
      .filter(d => d.included)
      .map(d => [d.a, d.b]);

    if (selectedDominoes.length * 2 !== activeCells.length) {
      dispatch({
        type: 'SET_STATUS',
        status: `${selectedDominoes.length} dominoes cover ${selectedDominoes.length * 2} cells, but grid has ${activeCells.length}.`,
      });
      return;
    }

    dispatch({ type: 'SET_STATUS', status: 'Solving...' });
    dispatch({ type: 'SET_SOLUTION', solution: null });

    setTimeout(() => {
      const t0 = performance.now();
      const result = solve(activeCells, selectedDominoes, state.regions, state.regionDefs);
      const elapsed = ((performance.now() - t0) / 1000).toFixed(2);
      if (result) {
        dispatch({ type: 'SET_SOLUTION', solution: result });
        dispatch({ type: 'SET_STATUS', status: `Solved in ${elapsed}s` });
      } else {
        dispatch({ type: 'SET_STATUS', status: `No solution found (${elapsed}s)` });
      }
    }, 50);
  }, [state, dispatch]);

  const handleExport = useCallback(() => {
    const json = JSON.stringify(exportBoard(state), null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pips-board.json';
    a.click();
    URL.revokeObjectURL(url);
  }, [state]);

  const handleImportFile = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = parseImport(reader.result as string);
          dispatch({ type: 'IMPORT_STATE', data });
        } catch {
          dispatch({ type: 'SET_STATUS', status: 'Invalid board file.' });
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    },
    [dispatch],
  );

  const handleCopyJson = useCallback(() => {
    const json = JSON.stringify(exportBoard(state), null, 2);
    navigator.clipboard.writeText(json).then(
      () => dispatch({ type: 'SET_STATUS', status: 'Copied to clipboard.' }),
      () => dispatch({ type: 'SET_STATUS', status: 'Failed to copy.' }),
    );
  }, [state, dispatch]);

  const handlePasteJson = useCallback(() => {
    navigator.clipboard.readText().then(
      text => {
        try {
          const data = parseImport(text);
          dispatch({ type: 'IMPORT_STATE', data });
        } catch {
          dispatch({ type: 'SET_STATUS', status: 'Invalid JSON in clipboard.' });
        }
      },
      () => dispatch({ type: 'SET_STATUS', status: 'Failed to read clipboard.' }),
    );
  }, [dispatch]);

  return (
    <aside className="flex w-80 min-w-80 flex-col gap-0 overflow-y-auto border-r border-border bg-card">
      {/* Grid Size */}
      <div className="p-4">
        <SectionLabel>Grid Size</SectionLabel>
        <GridSizePicker />
      </div>

      <Separator />

      {/* Regions */}
      <div className="p-4">
        <SectionLabel>Regions</SectionLabel>
        <div className="flex flex-wrap gap-1.5">
          {state.regionDefs.map((def, idx) => (
            <button
              key={def.id}
              className={cn(
                'flex size-8 items-center justify-center rounded-md text-xs font-bold text-white transition-all',
                state.selectedRegion === def.id
                  ? 'ring-2 ring-white ring-offset-2 ring-offset-background scale-110'
                  : 'opacity-80 hover:opacity-100',
              )}
              style={{ backgroundColor: def.color }}
              onClick={() => dispatch({ type: 'SELECT_REGION', id: def.id })}
            >
              {idx + 1}
            </button>
          ))}
          <Button
            variant="outline"
            size="icon-xs"
            className="size-8"
            onClick={() => dispatch({ type: 'ADD_REGION' })}
          >
            <Plus className="size-3.5" />
          </Button>
        </div>
      </div>

      <Separator />

      {/* Constraints */}
      <div className="p-4">
        <SectionLabel>Constraints</SectionLabel>
        <div className="flex flex-col gap-2">
          {state.regionDefs.map((def, idx) => {
            const needsValue = ['sum', 'less_than', 'greater_than'].includes(def.constraint.type);
            return (
              <div
                key={def.id}
                className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-2.5 py-1.5"
              >
                <div
                  className="size-3 shrink-0 rounded-full"
                  style={{ backgroundColor: def.color }}
                />
                <span className="min-w-5 text-xs font-semibold text-foreground">
                  R{idx + 1}
                </span>
                <Select
                  value={def.constraint.type}
                  onValueChange={(v: string) =>
                    dispatch({
                      type: 'SET_CONSTRAINT_TYPE',
                      id: def.id,
                      constraintType: v as ConstraintType,
                    })
                  }
                >
                  <SelectTrigger size="sm" className="h-7 min-w-[110px] text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CONSTRAINT_TYPES.map(ct => (
                      <SelectItem key={ct.value} value={ct.value}>
                        {ct.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {needsValue && (
                  <Input
                    type="number"
                    min={0}
                    max={99}
                    value={def.constraint.value ?? 0}
                    onChange={e =>
                      dispatch({
                        type: 'SET_CONSTRAINT_VALUE',
                        id: def.id,
                        value: parseInt(e.target.value) || 0,
                      })
                    }
                    className="h-7 w-12 text-center text-xs"
                  />
                )}
                <Button
                  variant="ghost"
                  size="icon-xs"
                  className="ml-auto text-muted-foreground hover:text-destructive-foreground"
                  onClick={() => dispatch({ type: 'REMOVE_REGION', id: def.id })}
                >
                  <Trash2 className="size-3" />
                </Button>
              </div>
            );
          })}
          {state.regionDefs.length === 0 && (
            <p className="py-2 text-center text-xs text-muted-foreground">
              No regions yet. Click + above to add one.
            </p>
          )}
        </div>
      </div>

      <Separator />

      {/* Dominoes */}
      <div className="p-4">
        <div className="mb-2 flex items-center justify-between">
          <SectionLabel>Dominoes</SectionLabel>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="xs"
              className="text-muted-foreground"
              onClick={() => dispatch({ type: 'SET_ALL_DOMINOES', included: true })}
            >
              All
            </Button>
            <Button
              variant="ghost"
              size="xs"
              className="text-muted-foreground"
              onClick={() => dispatch({ type: 'SET_ALL_DOMINOES', included: false })}
            >
              None
            </Button>
          </div>
        </div>
        <DominoMatrix />
        <p
          className={cn(
            'mt-2 text-xs',
            cellsMatch ? 'text-emerald-400' : 'text-amber-400',
          )}
        >
          {dominoCount} dominoes = {dominoCount * 2} cells / {activeCellCount} active
        </p>
      </div>

      <Separator />

      {/* Solve / Reset */}
      <div className="p-4">
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={handleSolve}>
            <Sparkles className="size-3.5" />
            Solve
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              dispatch({ type: 'SET_SOLUTION', solution: null });
              dispatch({ type: 'SET_STATUS', status: 'Ready' });
            }}
          >
            Clear
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => dispatch({ type: 'RESET' })}
          >
            <RotateCcw className="size-3.5" />
            Reset
          </Button>
        </div>
        <div className="mt-3 rounded-md border border-border bg-muted/40 px-3 py-2 font-mono text-xs text-muted-foreground">
          {state.status}
        </div>
      </div>

      <Separator />

      {/* Import / Export */}
      <div className="p-4">
        <SectionLabel>Import / Export</SectionLabel>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="xs" onClick={handleExport}>
            <Download className="size-3" />
            Save
          </Button>
          <Button
            variant="outline"
            size="xs"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="size-3" />
            Load
          </Button>
          <Button variant="outline" size="xs" onClick={handleCopyJson}>
            <Copy className="size-3" />
            Copy
          </Button>
          <Button variant="outline" size="xs" onClick={handlePasteJson}>
            <ClipboardPaste className="size-3" />
            Paste
          </Button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          className="hidden"
          onChange={handleImportFile}
        />
      </div>
    </aside>
  );
}
