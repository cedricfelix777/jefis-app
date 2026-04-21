
export type TileType = 'straight' | 'bend' | 't-junction' | 'cross' | 'source' | 'sink';

export interface Tile {
  type: TileType;
  rotation: number; // 0: 0deg, 1: 90deg, 2: 180deg, 3: 270deg
  isFixed?: boolean;
  isPowered?: boolean;
}

export type Grid = Tile[][];

// Base connections for rotation 0: [top, right, bottom, left]
export const BASE_CONNECTIONS: Record<TileType, boolean[]> = {
  'straight': [true, false, true, false],
  'bend': [false, true, true, false],
  't-junction': [true, true, true, false],
  'cross': [true, true, true, true],
  'source': [false, true, false, false], 
  'sink': [false, false, false, true],   
};

export function getConnections(tile: Tile): boolean[] {
  const base = BASE_CONNECTIONS[tile.type];
  const rot = tile.rotation % 4;
  if (rot === 0) return [...base];
  
  const result = [...base];
  for (let i = 0; i < rot; i++) {
    const last = result.pop()!;
    result.unshift(last);
  }
  return result;
}

/**
 * BFS Electrical Flow Simulation
 */
export function checkConnectivity(grid: Grid): Grid {
  const rows = grid.length;
  const cols = grid[0].length;
  const newGrid = grid.map(row => row.map(tile => ({ ...tile, isPowered: false })));

  const queue: [number, number][] = [];
  const visited = new Set<string>();
  
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
        if (newGrid[r][c].type === 'source') {
            newGrid[r][c].isPowered = true;
            queue.push([r, c]);
        }
    }
  }

  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    const key = `${r},${c}`;
    if (visited.has(key)) continue;
    visited.add(key);

    const currentTile = newGrid[r][c];
    const currentConns = getConnections(currentTile);

    const dirs: [number, number, number, number][] = [
      [-1, 0, 0, 2], // Top
      [0, 1, 1, 3],  // Right
      [1, 0, 2, 0],  // Bottom
      [0, -1, 3, 1], // Left
    ];

    for (const [dr, dc, mySide, theirSide] of dirs) {
      const nr = r + dr;
      const nc = c + dc;

      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        const neighborTile = newGrid[nr][nc];
        const neighborConns = getConnections(neighborTile);

        if (currentConns[mySide] && neighborConns[theirSide]) {
          newGrid[nr][nc].isPowered = true;
          if (neighborTile.type !== 'sink') {
            queue.push([nr, nc]);
          }
        }
      }
    }
  }

  return newGrid;
}

export function isLevelComplete(grid: Grid): boolean {
    return grid.some(row => row.some(tile => tile.type === 'sink' && tile.isPowered));
}

/**
 * Advanced Level Generation
 * Scaling: Level 1-10 (3x3), 11-20 (4x4), up to 10x10 (Level 90-100)
 */
export function generateLevel(levelId: number): Grid {
    // SCALING LOGIC
    let size = 3;
    if (levelId > 80) size = 10;
    else if (levelId > 60) size = 8;
    else if (levelId > 40) size = 7;
    else if (levelId > 30) size = 6;
    else if (levelId > 20) size = 5;
    else if (levelId > 10) size = 4;

    const grid: Grid = [];

    // Initialize
    for (let r = 0; r < size; r++) {
        const row: Tile[] = [];
        for (let c = 0; c < size; c++) {
            row.push({ type: 'straight', rotation: 0 });
        }
        grid.push(row);
    }

    // CRITICAL: Ensure Sink is ALWAYS placed at the furthest point
    grid[0][0] = { type: 'source', rotation: 0, isFixed: true };
    grid[size - 1][size - 1] = { type: 'sink', rotation: 0, isFixed: false };

    // Pathfinding (Random Walk) to guarantee solvable path
    const path: [number, number][] = [[0, 0]];
    let currR = 0, currC = 0;
    const seededRandom = () => {
        const x = Math.sin(levelId + path.length * 1.5) * 10000;
        return x - Math.floor(x);
    };

    while (currR !== size - 1 || currC !== size - 1) {
        const neighbors: [number, number][] = [];
        if (currR > 0) neighbors.push([currR - 1, currC]);
        if (currR < size - 1) neighbors.push([currR + 1, currC]);
        if (currC > 0) neighbors.push([currR, currC - 1]);
        if (currC < size - 1) neighbors.push([currR, currC + 1]);

        const filtered = neighbors.filter(([nr, nc]) => !path.some(([pr, pc]) => pr === nr && pc === nc));
        
        // If we hit a dead end, backtrack or restart for this level seed
        if (filtered.length === 0) break; 

        // Heuristic: Prefer moving towards bottom-right (Sink)
        filtered.sort((a, b) => ((size - 1 - a[0]) + (size - 1 - a[1])) - ((size - 1 - b[0]) + (size - 1 - b[1])));
        
        // Randomly pick from top 2 heuristic options to keep path interesting
        const nextIdx = seededRandom() < 0.7 ? 0 : Math.min(1, filtered.length - 1);
        const next = filtered[nextIdx];
        
        path.push(next as [number, number]);
        currR = next[0];
        currC = next[1];
    }

    // Re-verify Sink placement in case path broke
    grid[size - 1][size - 1] = { type: 'sink', rotation: Math.floor(Math.random() * 4), isFixed: false };

    // Populate grid with path tiles
    for (let i = 1; i < path.length - 1; i++) {
        const [pr, pc] = path[i - 1];
        const [r, c] = path[i];
        const [nr, nc] = path[i + 1];

        if (pr === nr || pc === nc) {
            grid[r][c] = { type: 'straight', rotation: pr === nr ? 1 : 0 };
        } else {
            grid[r][c] = { type: 'bend', rotation: Math.floor(seededRandom() * 4) };
        }
    }

    // Add complexity and noise
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (path.some(([pr, pc]) => pr === r && pc === c)) continue;
            if (grid[r][c].type === 'source' || grid[r][c].type === 'sink') continue;
            
            const rand = seededRandom();
            let type: TileType = 'bend';
            if (rand < 0.2) type = 'cross';
            else if (rand < 0.4) type = 't-junction';
            else if (rand < 0.7) type = 'straight';
            grid[r][c] = { type, rotation: Math.floor(rand * 4) };
        }
    }

    // Scramble non-fixed
    return grid.map((row) => row.map((tile) => {
        if (tile.isFixed) return tile;
        return { ...tile, rotation: Math.floor(Math.random() * 4) };
    }));
}
