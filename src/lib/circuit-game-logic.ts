export type TileType = 'straight' | 'bend' | 't-junction' | 'cross' | 'source' | 'sink';

export interface Tile {
  type: TileType;
  rotation: number; // 0: 0deg, 1: 90deg, 2: 180deg, 3: 270deg
  isFixed?: boolean;
  isPowered?: boolean;
}

export type Grid = Tile[][];

// Base connections for rotation 0: [top, right, bottom, left]
// Source starts facing RIGHT, Sink starts facing LEFT (at rotation 0)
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
  if (rot === 0) return [...base];
  
  const result = [...base];
  for (let i = 0; i < rot; i++) {
    const last = result.pop()!;
    result.unshift(last);
  }
  return result;
}

/**
 * Uses Breadth-First Search (BFS) to simulate simultaneous electrical flow.
 * Electricity starts at the Source and propagates to adjacent tiles only if 
 * their connection points align perfectly.
 */
export function checkConnectivity(grid: Grid): Grid {
  const rows = grid.length;
  const cols = grid[0].length;
  const newGrid = grid.map(row => row.map(tile => ({ ...tile, isPowered: false })));

  const queue: [number, number][] = [];
  const visited = new Set<string>();
  
  // 1. Identify all sources to start the BFS
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
        if (newGrid[r][c].type === 'source') {
            newGrid[r][c].isPowered = true;
            queue.push([r, c]);
        }
    }
  }

  // 2. BFS Propagation
  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    const key = `${r},${c}`;
    
    // We've already processed this tile's output connections
    if (visited.has(key)) continue;
    visited.add(key);

    const currentTile = newGrid[r][c];
    const currentConns = getConnections(currentTile);

    // Directions: 0: Top, 1: Right, 2: Bottom, 3: Left
    const dirs: [number, number, number, number][] = [
      [-1, 0, 0, 2], // Top neighbor: current.Top (0) must meet neighbor.Bottom (2)
      [0, 1, 1, 3],  // Right neighbor: current.Right (1) must meet neighbor.Left (3)
      [1, 0, 2, 0],  // Bottom neighbor: current.Bottom (2) must meet neighbor.Top (0)
      [0, -1, 3, 1], // Left neighbor: current.Left (3) must meet neighbor.Right (1)
    ];

    for (const [dr, dc, mySide, theirSide] of dirs) {
      const nr = r + dr;
      const nc = c + dc;

      // Check bounds
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        const neighborTile = newGrid[nr][nc];
        const neighborConns = getConnections(neighborTile);

        // FLOW LOGIC: 
        // Current tile must have an opening ON mySide
        // AND Neighbor tile must have an opening ON theirSide
        if (currentConns[mySide] && neighborConns[theirSide]) {
          newGrid[nr][nc].isPowered = true;
          // If the neighbor is a sink, we don't propagate further from it (it's an endpoint)
          // but we do mark it powered. If not a sink, add to queue.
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
    for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[r].length; c++) {
            // Level is complete if a Sink is powered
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
                rotation: Math.floor(Math.random() * 4),
            });
        }
        grid.push(row);
    }

    // Fixed Source (Start) - Always faces into the grid
    grid[0][0] = { type: 'source', rotation: 0, isFixed: true }; 
    
    // Movable Sink (End) - User can rotate this to find the input point
    grid[size - 1][size - 1] = { type: 'sink', rotation: Math.floor(Math.random() * 4), isFixed: false };

    // Guaranteed Solution Path for early levels
    if (levelId <= 5) {
        // Very simple path for Level 1-5: Bottom-Right path
        // (0,0) source -> (0,1) -> (0,2) -> (1,2) -> (2,2) sink
        grid[0][1] = { type: 'straight', rotation: 1 }; // Needs to be 1 or 3 (Horizontal)
        grid[0][size-1] = { type: 'bend', rotation: 2 }; // Corner
        
        for (let r = 1; r < size - 1; r++) {
            grid[r][size-1] = { type: 'straight', rotation: 0 }; // Vertical
        }
        
        // Ensure sink is rotatable and solvable
        grid[size - 1][size - 1] = { type: 'sink', rotation: 1, isFixed: false }; 
    } else {
        // For higher levels, use more complex tile distribution
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                if ((r === 0 && c === 0) || (r === size - 1 && c === size - 1)) continue;
                
                const rand = Math.random();
                let type: TileType = 'bend';
                if (rand < 0.4) type = 'straight';
                else if (rand < 0.7) type = 'bend';
                else if (rand < 0.9) type = 't-junction';
                else if (levelId > 20) type = 'cross';
                
                grid[r][c] = { type, rotation: Math.floor(Math.random() * 4) };
            }
        }
    }

    return grid;
}