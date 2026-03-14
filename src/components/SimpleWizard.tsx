import { useCallback, useState } from 'react';
import { useStore, exportBoard, parseImport } from '../store';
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
import {
  ArrowLeft,
  ArrowRight,
  Plus,
  Trash2,
  Sparkles,
  Download,
  Upload,
  Check,
} from 'lucide-react';
import { CONSTRAINT_TYPES } from '../types';
import type { ConstraintType } from '../types';
import { GridSizePicker } from './GridSizePicker';
import { DominoMatrix } from './DominoMatrix';
import { PuzzleGrid } from './PuzzleGrid';
import { solve } from '../solver';

const STEPS = [
  { key: 'size', label: 'Grid Size' },
  { key: 'grid', label: 'Edit Grid' },
  { key: 'dominoes', label: 'Dominoes' },
  { key: 'regions', label: 'Regions' },
  { key: 'solve', label: 'Solve' },
] as const;

type StepKey = (typeof STEPS)[number]['key'];

interface SimpleWizardProps {
  onBack: () => void;
}

export function SimpleWizard({ onBack }: SimpleWizardProps) {
  const { dispatch } = useStore();
  const [stepIdx, setStepIdx] = useState(0);
  const step = STEPS[stepIdx].key;

  const canNext = stepIdx < STEPS.length - 1;
  const canPrev = stepIdx > 0;

  const next = () => {
    if (step === 'size') {
      dispatch({ type: 'SET_MODE', mode: 'grid' });
    }
    if (step === 'grid') {
      dispatch({ type: 'SET_MODE', mode: 'paint' });
    }
    if (step === 'dominoes') {
      dispatch({ type: 'SET_MODE', mode: 'paint' });
    }
    if (step === 'regions') {
      dispatch({ type: 'SET_MODE', mode: 'solve' });
    }
    setStepIdx(i => Math.min(i + 1, STEPS.length - 1));
  };
  const prev = () => {
    if (step === 'grid') dispatch({ type: 'SET_MODE', mode: 'grid' });
    if (step === 'dominoes') dispatch({ type: 'SET_MODE', mode: 'grid' });
    if (step === 'regions') dispatch({ type: 'SET_MODE', mode: 'paint' });
    if (step === 'solve') dispatch({ type: 'SET_MODE', mode: 'paint' });
    setStepIdx(i => Math.max(i - 1, 0));
  };

  return (
    <div className="dark flex h-screen flex-col overflow-hidden bg-background text-foreground">
      {/* Top bar */}
      <header className="flex h-12 shrink-0 items-center gap-4 border-b border-border px-5">
        <button
          onClick={onBack}
          className="text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          &larr; Home
        </button>
        <div className="h-4 w-px bg-border" />
        <h1 className="text-sm font-semibold tracking-tight">Pips Solver</h1>
        <div className="ml-auto flex items-center gap-1">
          {STEPS.map((s, i) => (
            <button
              key={s.key}
              onClick={() => setStepIdx(i)}
              className={cn(
                'flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs transition-all',
                i === stepIdx
                  ? 'bg-secondary font-medium text-foreground'
                  : i < stepIdx
                    ? 'text-muted-foreground hover:text-foreground'
                    : 'text-muted-foreground/50',
              )}
            >
              <span
                className={cn(
                  'flex size-4 items-center justify-center rounded-full text-[10px] font-bold',
                  i < stepIdx
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : i === stepIdx
                      ? 'bg-foreground text-background'
                      : 'bg-muted text-muted-foreground/50',
                )}
              >
                {i < stepIdx ? <Check className="size-2.5" /> : i + 1}
              </span>
              <span className="hidden sm:inline">{s.label}</span>
            </button>
          ))}
        </div>
      </header>

      {/* Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left panel */}
        <div className="flex w-96 min-w-96 flex-col border-r border-border bg-card">
          <div className="flex-1 overflow-y-auto p-6">
            <StepContent step={step} />
          </div>

          {/* Navigation */}
          <div className="flex items-center gap-2 border-t border-border px-6 py-3">
            <Button
              variant="outline"
              size="sm"
              disabled={!canPrev}
              onClick={prev}
            >
              <ArrowLeft className="size-3.5" />
              Back
            </Button>
            <Button
              size="sm"
              disabled={!canNext}
              onClick={next}
              className="ml-auto"
            >
              {step === 'regions' ? 'Solve' : 'Next'}
              <ArrowRight className="size-3.5" />
            </Button>
          </div>
        </div>

        {/* Grid preview */}
        <PuzzleGrid />
      </div>
    </div>
  );
}

function StepContent({ step }: { step: StepKey }) {
  switch (step) {
    case 'size':
      return <StepSize />;
    case 'grid':
      return <StepGrid />;
    case 'dominoes':
      return <StepDominoes />;
    case 'regions':
      return <StepRegions />;
    case 'solve':
      return <StepSolve />;
  }
}

/* ─── Step 1: Size ────────────────────────────────────── */
function StepSize() {
  const { dispatch } = useStore();

  const handleImport = () => {
    const el = document.createElement('input');
    el.type = 'file';
    el.accept = '.json';
    el.onchange = () => {
      const file = el.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = parseImport(reader.result as string);
          dispatch({ type: 'IMPORT_STATE', data });
        } catch { /* ignore */ }
      };
      reader.readAsText(file);
    };
    el.click();
  };

  return (
    <div>
      <StepHeading
        title="Choose grid size"
        description="Hover and click to set the board dimensions. You can also import a saved board."
      />
      <GridSizePicker />
      <div className="mt-6 flex gap-2">
        <Button variant="outline" size="xs" onClick={handleImport}>
          <Upload className="size-3" />
          Import board
        </Button>
      </div>
    </div>
  );
}

/* ─── Step 2: Edit Grid ───────────────────────────────── */
function StepGrid() {
  const { state } = useStore();
  const activeCells = state.grid.flat().filter(Boolean).length;
  const totalCells = state.rows * state.cols;

  return (
    <div>
      <StepHeading
        title="Edit the grid"
        description="Click cells on the grid to toggle them on/off. Remove cells that aren't part of the puzzle."
      />
      <div className="rounded-lg border border-border bg-muted/30 px-4 py-3">
        <div className="flex items-baseline justify-between">
          <span className="text-xs text-muted-foreground">Active cells</span>
          <span className="font-mono text-sm font-semibold text-foreground">
            {activeCells}
            <span className="text-muted-foreground"> / {totalCells}</span>
          </span>
        </div>
      </div>
      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        Most Pips puzzles use a full rectangular grid. Only remove cells if
        your puzzle has an irregular shape.
      </p>
    </div>
  );
}

/* ─── Step 3: Dominoes ────────────────────────────────── */
function StepDominoes() {
  const { state, dispatch } = useStore();
  const activeCellCount = state.grid.flat().filter(Boolean).length;
  const dominoCount = state.dominoes.filter(d => d.included).length;
  const cellsMatch = dominoCount * 2 === activeCellCount;

  return (
    <div>
      <StepHeading
        title="Select dominoes"
        description="Click or drag across the matrix to toggle dominoes on/off. Match the set from your puzzle."
      />
      <div className="mb-3 flex gap-1">
        <Button
          variant="outline"
          size="xs"
          onClick={() => dispatch({ type: 'SET_ALL_DOMINOES', included: true })}
        >
          All
        </Button>
        <Button
          variant="outline"
          size="xs"
          onClick={() => dispatch({ type: 'SET_ALL_DOMINOES', included: false })}
        >
          None
        </Button>
      </div>
      <DominoMatrix />
      <div
        className={cn(
          'mt-3 rounded-lg border px-4 py-3',
          cellsMatch
            ? 'border-emerald-500/30 bg-emerald-500/10'
            : 'border-amber-500/30 bg-amber-500/10',
        )}
      >
        <p
          className={cn(
            'text-xs font-medium',
            cellsMatch ? 'text-emerald-400' : 'text-amber-400',
          )}
        >
          {dominoCount} dominoes = {dominoCount * 2} cells
          {cellsMatch ? (
            <span className="ml-1 text-emerald-500">
              (matches {activeCellCount} active cells)
            </span>
          ) : (
            <span className="ml-1 text-amber-500">
              (need {activeCellCount} cells)
            </span>
          )}
        </p>
      </div>
    </div>
  );
}

/* ─── Step 4: Regions ─────────────────────────────────── */
function StepRegions() {
  const { state, dispatch } = useStore();

  return (
    <div>
      <StepHeading
        title="Define regions & constraints"
        description="Add regions, set their rules, then click cells on the grid to paint them."
      />

      {/* Region palette */}
      <div className="mb-4 flex flex-wrap gap-1.5">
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

      {/* Constraints */}
      <div className="flex flex-col gap-2">
        {state.regionDefs.map((def, idx) => {
          const needsValue = ['sum', 'less_than', 'greater_than'].includes(
            def.constraint.type,
          );
          return (
            <div
              key={def.id}
              className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-2.5 py-1.5"
            >
              <div
                className="size-3 shrink-0 rounded-full"
                style={{ backgroundColor: def.color }}
              />
              <span className="min-w-5 text-xs font-semibold">R{idx + 1}</span>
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
          <p className="py-4 text-center text-xs text-muted-foreground">
            Click <strong>+</strong> to add your first region, then paint it on
            the grid.
          </p>
        )}
      </div>
    </div>
  );
}

/* ─── Step 5: Solve ───────────────────────────────────── */
function StepSolve() {
  const { state, dispatch } = useStore();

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

  return (
    <div>
      <StepHeading
        title="Solve the puzzle"
        description="Everything's set up. Hit solve and watch the magic happen."
      />

      <div className="flex flex-col gap-3">
        <Button onClick={handleSolve} className="w-full">
          <Sparkles className="size-4" />
          Solve Puzzle
        </Button>

        <div className="rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-xs text-muted-foreground">
          {state.status}
        </div>

        {state.solution && (
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3">
            <p className="text-xs font-medium text-emerald-400">
              Found a solution with {state.solution.length} domino
              {state.solution.length !== 1 ? 's' : ''} placed.
            </p>
          </div>
        )}

        <div className="flex gap-2">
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
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="size-3.5" />
            Export
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ─── Shared ──────────────────────────────────────────── */
function StepHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mb-5">
      <h2 className="mb-1 text-lg font-semibold tracking-tight">{title}</h2>
      <p className="text-xs leading-relaxed text-muted-foreground">
        {description}
      </p>
    </div>
  );
}
