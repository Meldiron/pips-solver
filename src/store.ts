import { createContext, useContext } from 'react';
import type { PuzzleState, Domino, RegionDef, Mode, Placement, ConstraintType, BoardExport } from './types';
import { REGION_COLORS } from './types';

// ── Helpers ────────────────────────────────────────────

function makeGrid(rows: number, cols: number, fill: boolean): boolean[][] {
  return Array.from({ length: rows }, () => Array(cols).fill(fill));
}

function makeRegions(rows: number, cols: number): number[][] {
  return Array.from({ length: rows }, () => Array(cols).fill(-1));
}

function makeDominoes(): Domino[] {
  const d: Domino[] = [];
  for (let a = 0; a <= 6; a++)
    for (let b = a; b <= 6; b++)
      d.push({ a, b, included: true });
  return d;
}

export function initialState(): PuzzleState {
  return {
    rows: 4,
    cols: 4,
    grid: makeGrid(4, 4, true),
    regions: makeRegions(4, 4),
    regionDefs: [],
    dominoes: makeDominoes(),
    mode: 'grid',
    selectedRegion: -1,
    solution: null,
    nextRegionId: 0,
    status: 'Ready',
  };
}

// ── Actions ────────────────────────────────────────────

export type Action =
  | { type: 'TOGGLE_CELL'; r: number; c: number }
  | { type: 'PAINT_CELL'; r: number; c: number }
  | { type: 'RESIZE'; rows: number; cols: number }
  | { type: 'ADD_REGION' }
  | { type: 'REMOVE_REGION'; id: number }
  | { type: 'SELECT_REGION'; id: number }
  | { type: 'SET_CONSTRAINT_TYPE'; id: number; constraintType: ConstraintType }
  | { type: 'SET_CONSTRAINT_VALUE'; id: number; value: number }
  | { type: 'TOGGLE_DOMINO'; index: number }
  | { type: 'SET_ALL_DOMINOES'; included: boolean }
  | { type: 'SET_MODE'; mode: Mode }
  | { type: 'SET_SOLUTION'; solution: Placement[] | null }
  | { type: 'SET_STATUS'; status: string }
  | { type: 'IMPORT_STATE'; data: BoardExport }
  | { type: 'RESET' };

export function reducer(state: PuzzleState, action: Action): PuzzleState {
  switch (action.type) {
    case 'TOGGLE_CELL': {
      const grid = state.grid.map(row => [...row]);
      const regions = state.regions.map(row => [...row]);
      grid[action.r][action.c] = !grid[action.r][action.c];
      if (!grid[action.r][action.c]) regions[action.r][action.c] = -1;
      return { ...state, grid, regions, solution: null };
    }

    case 'PAINT_CELL': {
      if (!state.grid[action.r][action.c]) return state;
      if (state.selectedRegion < 0) return state;
      const regions = state.regions.map(row => [...row]);
      regions[action.r][action.c] =
        regions[action.r][action.c] === state.selectedRegion ? -1 : state.selectedRegion;
      return { ...state, regions, solution: null };
    }

    case 'RESIZE': {
      const { rows, cols } = action;
      const grid: boolean[][] = [];
      const regions: number[][] = [];
      for (let r = 0; r < rows; r++) {
        grid[r] = [];
        regions[r] = [];
        for (let c = 0; c < cols; c++) {
          if (r < state.rows && c < state.cols) {
            grid[r][c] = state.grid[r][c];
            regions[r][c] = state.regions[r][c];
          } else {
            grid[r][c] = true;
            regions[r][c] = -1;
          }
        }
      }
      return { ...state, rows, cols, grid, regions, solution: null };
    }

    case 'ADD_REGION': {
      const id = state.nextRegionId;
      const colorIdx = state.regionDefs.length % REGION_COLORS.length;
      const def: RegionDef = {
        id,
        color: REGION_COLORS[colorIdx],
        constraint: { type: 'none' },
      };
      return {
        ...state,
        regionDefs: [...state.regionDefs, def],
        selectedRegion: id,
        nextRegionId: id + 1,
      };
    }

    case 'REMOVE_REGION': {
      const regions = state.regions.map(row =>
        row.map(v => (v === action.id ? -1 : v))
      );
      const regionDefs = state.regionDefs.filter(r => r.id !== action.id);
      const selectedRegion =
        state.selectedRegion === action.id
          ? regionDefs.length ? regionDefs[0].id : -1
          : state.selectedRegion;
      return { ...state, regionDefs, regions, selectedRegion, solution: null };
    }

    case 'SELECT_REGION':
      return { ...state, selectedRegion: action.id };

    case 'SET_CONSTRAINT_TYPE': {
      const regionDefs = state.regionDefs.map(r =>
        r.id === action.id
          ? { ...r, constraint: { ...r.constraint, type: action.constraintType } }
          : r
      );
      return { ...state, regionDefs, solution: null };
    }

    case 'SET_CONSTRAINT_VALUE': {
      const regionDefs = state.regionDefs.map(r =>
        r.id === action.id
          ? { ...r, constraint: { ...r.constraint, value: action.value } }
          : r
      );
      return { ...state, regionDefs, solution: null };
    }

    case 'TOGGLE_DOMINO': {
      const dominoes = state.dominoes.map((d, i) =>
        i === action.index ? { ...d, included: !d.included } : d
      );
      return { ...state, dominoes, solution: null };
    }

    case 'SET_ALL_DOMINOES': {
      const dominoes = state.dominoes.map(d => ({ ...d, included: action.included }));
      return { ...state, dominoes, solution: null };
    }

    case 'SET_MODE':
      return { ...state, mode: action.mode };

    case 'SET_SOLUTION':
      return { ...state, solution: action.solution };

    case 'SET_STATUS':
      return { ...state, status: action.status };

    case 'IMPORT_STATE': {
      const d = action.data;
      return {
        rows: d.rows,
        cols: d.cols,
        grid: d.grid,
        regions: d.regions,
        regionDefs: d.regionDefs,
        dominoes: d.dominoes,
        mode: 'grid',
        selectedRegion: d.regionDefs.length ? d.regionDefs[0].id : -1,
        solution: null,
        nextRegionId: d.nextRegionId,
        status: 'Imported',
      };
    }

    case 'RESET':
      return initialState();

    default:
      return state;
  }
}

// ── Import / Export ────────────────────────────────────

export function exportBoard(state: PuzzleState): BoardExport {
  return {
    rows: state.rows,
    cols: state.cols,
    grid: state.grid,
    regions: state.regions,
    regionDefs: state.regionDefs,
    dominoes: state.dominoes.map(d => ({ a: d.a, b: d.b, included: d.included })),
    nextRegionId: state.nextRegionId,
  };
}

export function parseImport(json: string): BoardExport {
  const d = JSON.parse(json);
  if (!d.rows || !d.cols || !d.grid || !d.regions || !d.regionDefs || !d.dominoes) {
    throw new Error('Invalid board format');
  }
  return d as BoardExport;
}

// ── Context ────────────────────────────────────────────

export const StoreContext = createContext<{
  state: PuzzleState;
  dispatch: React.Dispatch<Action>;
} | null>(null);

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreContext');
  return ctx;
}
