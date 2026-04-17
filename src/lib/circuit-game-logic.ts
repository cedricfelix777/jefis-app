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
  'bend': [true, true, false, false],
  't-junction': [true, true, true, false],
  'cross': [true, true, true, true],
  'source': [false, true, false, false], // Sources usually point right
  'sink': [false, false, false, true],   // Sinks usually point left
};

export function getConnections(tile: Tile): boolean[] {
  const base = BASE_CONNECTIONS[tile.type];
  const rot = tile.rotation % 4;
  if (rot === 0) return base;
  
  // Rotate the boolean array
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
  
  // Find source(s)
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

    // Neighbors: Top, Right, Bottom, Left
    const neighbors: [number, number, number, number][] = [
      [r - 1, c, 0, 2], // Top neighbor, check its Bottom (2) vs current Top (0)
      [r, c + 1, 1, 3], // Right neighbor, check its Left (3) vs current Right (1)
      [r + 1, c, 2, 0], // Bottom neighbor, check its Top (0) vs current Bottom (2)
      [r, c - 1, 3, 1], // Left neighbor, check its Right (1) vs current Left (3)
    ];

    for (const [nr, nc, mySide, theirSide] of neighbors) {
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        const neighborTile = newGrid[nr][nc];
        const neighborConns = getConnections(neighborTile);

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
    // Very simple progression for kids
    // Level 1-10: 3x3
    // Level 11-30: 4x4
    // Level 31-60: 5x5
    // Level 61+: 6x6 to 8x8
    
    let size = 3;
    if (levelId > 10) size = 4;
    if (levelId > 30) size = 5;
    if (levelId > 60) size = 6;
    if (levelId > 85) size = 7;

    const grid: Grid = [];
    
    // Initial fill
    for (let r = 0; r < size; r++) {
        const row: Tile[] = [];
        for (let c = 0; c < size; c++) {
            let type: TileType = 'straight';
            
            // Randomly choose types based on level
            const rand = Math.random();
            if (r === 0 && c === 0) {
              type = 'source';
            } else if (r === size - 1 && c === size - 1) {
              type = 'sink';
            } else {
              // Level based complexity
              if (levelId < 5) {
                type = Math.random() > 0.5 ? 'straight' : 'bend';
              } else if (levelId < 20) {
                const choices: TileType[] = ['straight', 'bend', 'straight', 'bend', 't-junction'];
                type = choices[Math.floor(Math.random() * choices.length)];
              } else {
                const choices: TileType[] = ['straight', 'bend', 't-junction', 'cross'];
                type = choices[Math.floor(Math.random() * choices.length)];
              }
            }
            
            row.push({
                type,
                rotation: Math.floor(Math.random() * 4),
                isFixed: (r === 0 && c === 0), // Only source is fixed to give a starting point
            });
        }
        grid.push(row);
    }

    // Basic scramble check: ensure at least some are rotated
    // (For level 1, we could even make it just 1-2 rotations away)
    if (levelId === 1) {
        // Force a simple 3x3 solveable path for level 1
        grid[0][0] = { type: 'source', rotation: 1, isFixed: true }; // points right
        grid[0][1] = { type: 'straight', rotation: 1 }; // Scrambled (should be 1 or 3)
        grid[0][2] = { type: 'bend', rotation: 0 }; // Scrambled
        grid[1][2] = { type: 'straight', rotation: 0 };
        grid[2][2] = { type: 'sink', rotation: 0 };
    }

    return grid;
}
