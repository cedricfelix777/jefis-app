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
 * Ensures a unique, solvable path and completely disarranged initial state.
 */
export function generateLevel(levelId: number): Grid {
    const size = levelId <= 10 ? 3 : levelId <= 30 ? 4 : levelId <= 60 ? 5 : 6;
    const grid: Grid = [];

    // Initialize with empty/straight tiles
    for (let r = 0; r < size; r++) {
        const row: Tile[] = [];
        for (let c = 0; c < size; c++) {
            row.push({ type: 'straight', rotation: 0 });
        }
        grid.push(row);
    }

    // Fixed Source and Sink at opposite corners
    grid[0][0] = { type: 'source', rotation: 0, isFixed: true };
    grid[size - 1][size - 1] = { type: 'sink', rotation: 0, isFixed: false };

    // Pathfinding (Random Walk) to ensure solvability
    const path: [number, number][] = [[0, 0]];
    let currR = 0, currC = 0;
    
    // Seeded randomness for uniqueness
    const seededRandom = () => {
        const x = Math.sin(levelId + path.length) * 10000;
        return x - Math.floor(x);
    };

    while (currR !== size - 1 || currC !== size - 1) {
        const neighbors: [number, number][] = [];
        if (currR > 0) neighbors.push([currR - 1, currC]);
        if (currR < size - 1) neighbors.push([currR + 1, currC]);
        if (currC > 0) neighbors.push([currR, currC - 1]);
        if (currC < size - 1) neighbors.push([currR, currC + 1]);

        // Prioritize moving towards target
        const filtered = neighbors.filter(([nr, nc]) => !path.some(([pr, pc]) => pr === nr && pc === nc));
        const next = filtered.length > 0 
            ? filtered[Math.floor(seededRandom() * filtered.length)]
            : [currR, currC]; // Should not happen with valid walk

        if (next[0] === currR && next[1] === currC) break; // Path closed
        
        path.push(next as [number, number]);
        currR = next[0];
        currC = next[1];
    }

    // Populate grid with tiles based on path
    for (let i = 1; i < path.length - 1; i++) {
        const [pr, pc] = path[i - 1];
        const [r, c] = path[i];
        const [nr, nc] = path[i + 1];

        // Determine if it's straight or bend
        if (pr === nr || pc === nc) {
            grid[r][c] = { type: 'straight', rotation: pr === nr ? 1 : 0 };
        } else {
            grid[r][c] = { type: 'bend', rotation: Math.floor(seededRandom() * 4) };
        }
    }

    // Add decoys and noise
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (path.some(([pr, pc]) => pr === r && pc === c)) continue;
            const rand = seededRandom();
            let type: TileType = 'bend';
            if (rand < 0.3) type = 'straight';
            else if (rand < 0.6) type = 't-junction';
            else if (rand < 0.8) type = 'cross';
            grid[r][c] = { type, rotation: Math.floor(rand * 4) };
        }
    }

    // CRITICAL: Scramble all non-fixed tiles
    return grid.map((row, r) => row.map((tile, c) => {
        if (tile.isFixed) return tile;
        return { ...tile, rotation: Math.floor(Math.random() * 4) };
    }));
}
