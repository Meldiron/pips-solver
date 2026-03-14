export type ConstraintType = 'none' | 'sum' | 'equal' | 'not_equal' | 'less_than' | 'greater_than';

export interface Constraint {
  type: ConstraintType;
  value?: number;
}

export interface RegionDef {
  id: number;
  color: string;
  constraint: Constraint;
}

export interface Domino {
  a: number;
  b: number;
  included: boolean;
}

export type Mode = 'grid' | 'paint' | 'solve';

export interface Placement {
  domino: [number, number];
  cells: [[number, number], [number, number]];
  values: [number, number];
}

export interface PuzzleState {
  rows: number;
  cols: number;
  grid: boolean[][];
  regions: number[][]; // -1 = unassigned
  regionDefs: RegionDef[];
  dominoes: Domino[];
  mode: Mode;
  selectedRegion: number;
  solution: Placement[] | null;
  nextRegionId: number;
  status: string;
}

export const REGION_COLORS = [
  '#f87171', '#60a5fa', '#4ade80', '#fbbf24', '#c084fc',
  '#22d3ee', '#fb7185', '#a8a29e', '#94a3b8', '#a3e635',
];

export const CONSTRAINT_TYPES: { value: ConstraintType; label: string }[] = [
  { value: 'none', label: 'No Rule' },
  { value: 'sum', label: 'Sum = N' },
  { value: 'equal', label: 'All Equal (=)' },
  { value: 'not_equal', label: 'All Different (\u2260)' },
  { value: 'less_than', label: 'Sum < N' },
  { value: 'greater_than', label: 'Sum > N' },
];

export interface BoardExport {
  rows: number;
  cols: number;
  grid: boolean[][];
  regions: number[][];
  regionDefs: RegionDef[];
  dominoes: { a: number; b: number; included: boolean }[];
  nextRegionId: number;
}
