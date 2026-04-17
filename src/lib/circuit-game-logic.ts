export type TileType = 'straight' | 'bend' | 't-junction' | 'cross' | 'source' | 'sink';

export interface Tile {
  type: TileType;
  rotation: number; // 0: 0deg, 1: 90deg, 2: 180deg, 3: 270deg
  isFixed?: boolean;
  isPowered?: boolean;
}

export type Grid = Tile[][];

// Base connections for rotation 0: [top, right, bottom, left]
// Source starts facing RIGHT, Sink starts facing LEFT
export const BASE_CONNECTIONS: Record<TileType, boolean[]> = {
  'straight': [true, false, true, false],
  'bend': [true, true, false, false],
  't-junction': [true, true, true, false],
  'cross': [true, true, true, true],
  'source': [false, true, false, false], 
  'sink': [false, false, false, true],   
};

export function getConnections(tile: Tile): boolean[] {
  const base = BASE_CONNECTIONS[tile.type];
  const rot = tile.rotation % 4;
  if (rot === 0) return base;
  
  const result = [...base];
  for (let i = 0; i < rot; i++) {
    const last = result.pop()!;
    result.unshift(last);
  }
  return result;
}

export function checkConnectivity(grid: Grid): Grid {
  const rows = grid.length;
  const cols = grid[0].length;
  const newGrid = grid.map(row => row.map(tile => ({ ...tile, isPowered: false })));

  const queue: [number, number][] = [];
  
  // Find all sources
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
        if (newGrid[r][c].type === 'source') {
            newGrid[r][c].isPowered = true;
            queue.push([r, c]);
        }
    }
  }
  
  const visited = new Set<string>();

  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    const key = `${r},${c}`;
    if (visited.has(key)) continue;
    visited.add(key);

    const currentTile = newGrid[r][c];
    const currentConns = getConnections(currentTile);

    // Check 4 directions: Top, Right, Bottom, Left
    const dirs: [number, number, number, number][] = [
      [-1, 0, 0, 2], // Top neighbor (side 0), they must have side 2 open
      [0, 1, 1, 3],  // Right neighbor (side 1), they must have side 3 open
      [1, 0, 2, 0],  // Bottom neighbor (side 2), they must have side 0 open
      [0, -1, 3, 1], // Left neighbor (side 3), they must have side 1 open
    ];

    for (const [dr, dc, mySide, theirSide] of dirs) {
      const nr = r + dr;
      const nc = c + dc;

      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        const neighborTile = newGrid[nr][nc];
        const neighborConns = getConnections(neighborTile);

        // If I have an exit on this side AND neighbor has an entry on their corresponding side
        if (currentConns[mySide] && neighborConns[theirSide]) {
          newGrid[nr][nc].isPowered = true;
          queue.push([nr, nc]);
        }
      }
    }
  }

  return newGrid;
}

export function isLevelComplete(grid: Grid): boolean {
    for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[r].length; c++) {
            if (grid[r][c].type === 'sink' && grid[r][c].isPowered) {
                return true;
            }
        }
    }
    return false;
}

export function generateLevel(levelId: number): Grid {
    let size = 3;
    if (levelId > 10) size = 4;
    if (levelId > 30) size = 5;
    if (levelId > 60) size = 6;
    if (levelId > 85) size = 7;

    const grid: Grid = [];
    for (let r = 0; r < size; r++) {
        const row: Tile[] = [];
        for (let c = 0; c < size; c++) {
            row.push({
                type: 'straight',
                rotation: 0,
            });
        }
        grid.push(row);
    }

    // Fixed Source and Sink positions
    grid[0][0] = { type: 'source', rotation: 0, isFixed: true }; // Source points Right
    grid[size - 1][size - 1] = { type: 'sink', rotation: 0, isFixed: true }; // Sink points Left

    // Generate a guaranteed path for early levels (1-10)
    // For simplicity, we create a basic path for Level 1
    if (levelId < 5) {
        // Path: (0,0) -> (0,1) -> (0,2) -> (1,2) -> (2,2)
        grid[0][1] = { type: 'straight', rotation: 1 }; // Scrambled to 90deg
        grid[0][2] = { type: 'bend', rotation: 2 };     // Solution needs rot 2 (Bottom-Left)
        grid[1][2] = { type: 'straight', rotation: 0 }; // Solution needs rot 0 (Top-Bottom)
        
        // Fill rest with random stuff
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                if (grid[r][c].type === 'straight' && !(r === 0 && c === 1) && !(r === 1 && c === 2)) {
                    grid[r][c] = { type: Math.random() > 0.5 ? 'straight' : 'bend', rotation: Math.floor(Math.random() * 4) };
                }
            }
        }
    } else {
        // Procedural scramble for higher levels
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                if (grid[r][c].isFixed) continue;
                const types: TileType[] = ['straight', 'bend', 'bend', 't-junction'];
                if (levelId > 20) types.push('cross');
                grid[r][c] = {
                    type: types[Math.floor(Math.random() * types.length)],
                    rotation: Math.floor(Math.random() * 4)
                };
            }
        }
    }

    return grid;
}
