import type { Placement, RegionDef } from './types';

export function solve(
  activeCells: [number, number][],
  dominoes: [number, number][],
  regionsGrid: number[][],
  regionDefs: RegionDef[],
): Placement[] | null {
  const cellKey = (r: number, c: number) => `${r},${c}`;
  const cellIndex: Record<string, number> = {};
  activeCells.forEach(([r, c], i) => (cellIndex[cellKey(r, c)] = i));
  const N = activeCells.length;

  // Adjacency
  const neighbors = activeCells.map(([r, c]) => {
    const nbrs: number[] = [];
    for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const k = cellKey(r + dr, c + dc);
      if (k in cellIndex) nbrs.push(cellIndex[k]);
    }
    return nbrs;
  });

  // Region info
  const cellRegion = activeCells.map(([r, c]) => regionsGrid[r][c]);
  const regionCellsMap: Record<number, number[]> = {};
  const regionDefMap: Record<number, RegionDef> = {};
  for (const def of regionDefs) {
    regionCellsMap[def.id] = [];
    regionDefMap[def.id] = def;
  }
  activeCells.forEach(([r, c], i) => {
    const rid = regionsGrid[r][c];
    if (rid >= 0 && regionCellsMap[rid]) regionCellsMap[rid].push(i);
  });

  // Enumerate placements
  interface PlacementCandidate {
    dIdx: number;
    cell1: number;
    cell2: number;
    v1: number;
    v2: number;
  }
  const placements: PlacementCandidate[] = [];
  for (let dIdx = 0; dIdx < dominoes.length; dIdx++) {
    const [a, b] = dominoes[dIdx];
    for (let ci = 0; ci < N; ci++) {
      for (const cj of neighbors[ci]) {
        if (cj <= ci) continue;
        placements.push({ dIdx, cell1: ci, cell2: cj, v1: a, v2: b });
        if (a !== b) {
          placements.push({ dIdx, cell1: ci, cell2: cj, v1: b, v2: a });
        }
      }
    }
  }

  // Index by cell
  const placementsByCell: number[][] = Array.from({ length: N }, () => []);
  for (let pi = 0; pi < placements.length; pi++) {
    const p = placements[pi];
    placementsByCell[p.cell1].push(pi);
    placementsByCell[p.cell2].push(pi);
  }

  // Solver state
  const cellValue = new Int8Array(N).fill(-1);
  const usedDomino = new Uint8Array(dominoes.length);
  const regionSum: Record<number, number> = {};
  const regionValues: Record<number, number[]> = {};
  const regionFilled: Record<number, number> = {};
  for (const def of regionDefs) {
    regionSum[def.id] = 0;
    regionValues[def.id] = [];
    regionFilled[def.id] = 0;
  }

  function checkRegion(rid: number): boolean {
    const def = regionDefMap[rid];
    if (!def) return true;
    const ct = def.constraint;
    const totalCells = regionCellsMap[rid].length;
    const filled = regionFilled[rid];
    const sum = regionSum[rid];
    const vals = regionValues[rid];
    const remaining = totalCells - filled;
    const complete = remaining === 0;

    switch (ct.type) {
      case 'none':
        return true;
      case 'sum': {
        const target = ct.value ?? 0;
        if (sum > target) return false;
        if (sum + remaining * 6 < target) return false;
        if (complete && sum !== target) return false;
        return true;
      }
      case 'equal': {
        if (vals.length === 0) return true;
        const first = vals[0];
        for (let i = 1; i < vals.length; i++)
          if (vals[i] !== first) return false;
        return true;
      }
      case 'not_equal': {
        const seen = new Set<number>();
        for (const v of vals) {
          if (seen.has(v)) return false;
          seen.add(v);
        }
        if (totalCells > 7) return false;
        return true;
      }
      case 'less_than': {
        const target = ct.value ?? 0;
        if (sum >= target) return false;
        return true;
      }
      case 'greater_than': {
        const target = ct.value ?? 0;
        if (complete && sum <= target) return false;
        if (sum + remaining * 6 <= target) return false;
        return true;
      }
    }
    return true;
  }

  function placeValues(ci: number, cj: number, v1: number, v2: number) {
    cellValue[ci] = v1;
    cellValue[cj] = v2;
    const r1 = cellRegion[ci], r2 = cellRegion[cj];
    regionSum[r1] += v1; regionValues[r1].push(v1); regionFilled[r1]++;
    regionSum[r2] += v2; regionValues[r2].push(v2); regionFilled[r2]++;
  }

  function unplaceValues(ci: number, cj: number, v1: number, v2: number) {
    cellValue[ci] = -1;
    cellValue[cj] = -1;
    const r1 = cellRegion[ci], r2 = cellRegion[cj];
    regionSum[r1] -= v1; regionValues[r1].pop(); regionFilled[r1]--;
    regionSum[r2] -= v2; regionValues[r2].pop(); regionFilled[r2]--;
  }

  const result: Placement[] = [];

  function backtrack(): boolean {
    let target = -1;
    for (let i = 0; i < N; i++) {
      if (cellValue[i] === -1) { target = i; break; }
    }
    if (target === -1) return true;

    for (const pi of placementsByCell[target]) {
      const p = placements[pi];
      if (cellValue[p.cell1] !== -1 || cellValue[p.cell2] !== -1) continue;
      if (usedDomino[p.dIdx]) continue;

      usedDomino[p.dIdx] = 1;
      placeValues(p.cell1, p.cell2, p.v1, p.v2);

      const r1 = cellRegion[p.cell1], r2 = cellRegion[p.cell2];
      if (checkRegion(r1) && checkRegion(r2)) {
        result.push({
          domino: [p.v1, p.v2],
          cells: [activeCells[p.cell1], activeCells[p.cell2]],
          values: [p.v1, p.v2],
        });
        if (backtrack()) return true;
        result.pop();
      }

      unplaceValues(p.cell1, p.cell2, p.v1, p.v2);
      usedDomino[p.dIdx] = 0;
    }
    return false;
  }

  return backtrack() ? result : null;
}
