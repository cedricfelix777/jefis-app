
export type TileType = 'straight' | 'bend' | 't-junction' | 'cross' | 'source' | 'sink';

export interface Tile {
  type: TileType;
  rotation: number; // 0: 0deg, 1: 90deg, 2: 180deg, 3: 270deg
  isFixed?: boolean;
  isPowered?: boolean;
  goalRotation?: number; // Added to store the solution for hints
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
 * Validates if the level can reach the sink with its current "goal" rotations
 */
export function isSolvable(grid: Grid): boolean {
    const testGrid = grid.map(row => row.map(tile => ({ ...tile, rotation: tile.goalRotation || 0 })));
    const poweredGrid = checkConnectivity(testGrid);
    return isLevelComplete(poweredGrid);
}

/**
 * Procedural Level Generation with Guaranteed Solution
 */
export function generateLevel(levelId: number): Grid {
    let size = 4;
    if (levelId > 60) size = 6;
    else if (levelId > 30) size = 5;

    const grid: Grid = Array.from({ length: size }, () => 
        Array.from({ length: size }, () => ({ type: 'straight', rotation: 0, goalRotation: 0 }))
    );

    const source: [number, number] = [0, 0];
    const sink: [number, number] = [size - 1, size - 1];

    grid[source[0]][source[1]] = { type: 'source', rotation: 1, goalRotation: 1, isFixed: true };
    grid[sink[0]][sink[1]] = { type: 'sink', rotation: 3, goalRotation: 3, isFixed: false };

    // Random walk to build a path
    let curr: [number, number] = [source[0], source[1]];
    const path: [number, number][] = [curr];
    const visited = new Set<string>([`0,0`]);

    while (curr[0] !== sink[0] || curr[1] !== sink[1]) {
        const neighbors: [number, number][] = [
            [curr[0] - 1, curr[1]], [curr[0] + 1, curr[1]],
            [curr[0], curr[1] - 1], [curr[0], curr[1] + 1]
        ].filter(([nr, nc]) => 
            nr >= 0 && nr < size && nc >= 0 && nc < size && !visited.has(`${nr},${nc}`)
        ) as [number, number][];

        if (neighbors.length === 0) {
            // Dead end, restart generation for this levelId
            return generateLevel(levelId);
        }

        // Weighted random move towards sink
        neighbors.sort((a, b) => 
            ((sink[0] - a[0]) + (sink[1] - a[1])) - ((sink[0] - b[0]) + (sink[1] - b[1]))
        );
        const next = Math.random() < 0.8 ? neighbors[0] : neighbors[Math.floor(Math.random() * neighbors.length)];
        
        path.push(next);
        visited.add(`${next[0]},${next[1]}`);
        curr = next;
    }

    // Set correct shapes and goalRotations for path tiles
    for (let i = 1; i < path.length - 1; i++) {
        const prev = path[i - 1];
        const current = path[i];
        const next = path[i + 1];

        const dr1 = current[0] - prev[0];
        const dc1 = current[1] - prev[1];
        const dr2 = next[0] - current[0];
        const dc2 = next[1] - current[1];

        const r = current[0];
        const c = current[1];

        if (dr1 === dr2 && dc1 === dc2) {
            grid[r][c] = { type: 'straight', rotation: dr1 !== 0 ? 0 : 1, goalRotation: dr1 !== 0 ? 0 : 1 };
        } else {
            grid[r][c] = { type: 'bend', rotation: 0, goalRotation: 0 };
            // Determine bend rotation based on incoming/outgoing directions
            const inDir = dr1 !== 0 ? (dr1 > 0 ? 0 : 2) : (dc1 > 0 ? 3 : 1);
            const outDir = dr2 !== 0 ? (dr2 > 0 ? 2 : 0) : (dc2 > 0 ? 1 : 3);
            
            // Simplified logic: find rotation where connections match inDir and outDir
            for (let rot = 0; rot < 4; rot++) {
                const conns = getConnections({ type: 'bend', rotation: rot });
                if (conns[inDir] && conns[outDir]) {
                    grid[r][c].goalRotation = rot;
                    grid[r][c].rotation = rot;
                    break;
                }
            }
        }
    }

    // Randomize non-path tiles and scramble all rotations
    const pathSet = new Set(path.map(p => `${p[0]},${p[1]}`));
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (!pathSet.has(`${r},${c}`)) {
                const types: TileType[] = ['straight', 'bend', 't-junction', 'cross'];
                const type = types[Math.floor(Math.random() * types.length)];
                grid[r][c] = { type, rotation: Math.floor(Math.random() * 4), goalRotation: Math.floor(Math.random() * 4) };
            }
            
            // Scramble
            if (!grid[r][c].isFixed) {
                grid[r][c].rotation = Math.floor(Math.random() * 4);
            }
        }
    }

    return grid;
}
