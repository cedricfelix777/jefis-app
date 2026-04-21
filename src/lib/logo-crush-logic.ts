
/**
 * @fileOverview Core logic for Logo Crush (Bubble Shooter mechanics).
 * Handles coordinate systems, cluster detection, and procedural levels.
 */

import { Smartphone, Car, Shirt, Zap, Heart, Star, ShoppingCart, Home, Briefcase, Globe } from 'lucide-react';

export const BUBBLE_RADIUS = 18;
export const BUBBLE_DIAMETER = BUBBLE_RADIUS * 2;
export const GRID_WIDTH = 8; // Number of bubbles per row
export const GRID_HEIGHT = 12;

export const ICON_SET = [
  { id: 'phone', icon: Smartphone, color: 'text-blue-500', bg: 'bg-blue-500/20', theme: 'sky' },
  { id: 'car', icon: Car, color: 'text-red-500', bg: 'bg-red-500/20', theme: 'sunset' },
  { id: 'shirt', icon: Shirt, color: 'text-green-500', bg: 'bg-green-500/20', theme: 'forest' },
  { id: 'zap', icon: Zap, color: 'text-yellow-500', bg: 'bg-yellow-500/20', theme: 'lightning' },
  { id: 'heart', icon: Heart, color: 'text-pink-500', bg: 'bg-pink-500/20', theme: 'love' },
  { id: 'star', icon: Star, color: 'text-purple-500', bg: 'bg-purple-500/20', theme: 'cosmic' },
  { id: 'cart', icon: ShoppingCart, color: 'text-orange-500', bg: 'bg-orange-500/20', theme: 'market' },
  { id: 'home', icon: Home, color: 'text-indigo-500', bg: 'bg-indigo-500/20', theme: 'ocean' },
];

export type Bubble = {
  id: string;
  type: string;
  x: number;
  y: number;
  row: number;
  col: number;
  isFalling?: boolean;
};

/**
 * Converts grid coordinates to pixel coordinates for a staggered hexagonal grid.
 */
export function gridToPixel(row: number, col: number) {
  const xOffset = (row % 2 === 0) ? 0 : BUBBLE_RADIUS;
  return {
    x: col * BUBBLE_DIAMETER + BUBBLE_RADIUS + xOffset,
    y: row * (BUBBLE_DIAMETER * 0.85) + BUBBLE_RADIUS
  };
}

/**
 * Converts pixel coordinates back to nearest grid coordinates.
 */
export function pixelToGrid(x: number, y: number) {
  const row = Math.round((y - BUBBLE_RADIUS) / (BUBBLE_DIAMETER * 0.85));
  const xOffset = (row % 2 === 0) ? 0 : BUBBLE_RADIUS;
  const col = Math.round((x - BUBBLE_RADIUS - xOffset) / BUBBLE_DIAMETER);
  return { row, col };
}

/**
 * Procedurally generates a level based on difficulty and level ID.
 * Level 1 is simple (2 types, 3 rows), progression is tougher but solvability is high.
 */
export function generateLevel(levelId: number) {
  const seed = levelId * 1337;
  const pseudoRandom = (i: number) => {
    const x = Math.sin(seed + i) * 10000;
    return x - Math.floor(x);
  };

  // SCALE: Start very simple, increase rows and types
  const rowsToFill = Math.min(3 + Math.floor(levelId / 15), 9);
  const typesCount = Math.min(2 + Math.floor(levelId / 20), 8);
  
  const grid: (Bubble | null)[][] = Array.from({ length: GRID_HEIGHT }, () => Array(GRID_WIDTH).fill(null));

  for (let r = 0; r < rowsToFill; r++) {
    for (let c = 0; c < GRID_WIDTH; c++) {
      // Level 1 has 0% gaps (solid block), higher levels have more complexity
      const gapChance = levelId === 1 ? 0 : Math.min(0.2, levelId * 0.005);
      
      if (pseudoRandom(r * GRID_WIDTH + c) > gapChance) { 
        const typeIndex = Math.floor(pseudoRandom(r + c * 7) * typesCount);
        const { x, y } = gridToPixel(r, c);
        grid[r][c] = {
          id: `b-${r}-${c}-${Date.now()}`,
          type: ICON_SET[typeIndex].id,
          row: r,
          col: c,
          x,
          y
        };
      }
    }
  }

  return grid;
}

/**
 * Finds all adjacent bubbles of the same type (DFS).
 */
export function findMatchCluster(grid: (Bubble | null)[][], row: number, col: number) {
  const target = grid[row][col];
  if (!target) return [];

  const cluster: Bubble[] = [];
  const visited = new Set<string>();
  const queue: [number, number][] = [[row, col]];

  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    const key = `${r},${c}`;
    if (visited.has(key)) continue;
    visited.add(key);

    const current = grid[r][c];
    if (current && current.type === target.type) {
      cluster.push(current);
      getNeighbors(r, c).forEach(([nr, nc]) => {
        if (grid[nr]?.[nc]) queue.push([nr, nc]);
      });
    }
  }

  return cluster;
}

/**
 * Identifies bubbles that are no longer connected to the top row.
 */
export function findFallingBubbles(grid: (Bubble | null)[][]) {
  const connected = new Set<string>();
  const queue: [number, number][] = [];

  // Start BFS from all bubbles in the top row
  for (let c = 0; c < GRID_WIDTH; c++) {
    if (grid[0][c]) {
      queue.push([0, c]);
    }
  }

  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    const key = `${r},${c}`;
    if (connected.has(key)) continue;
    connected.add(key);

    getNeighbors(r, c).forEach(([nr, nc]) => {
      if (grid[nr]?.[nc]) queue.push([nr, nc]);
    });
  }

  const falling: Bubble[] = [];
  for (let r = 0; r < GRID_HEIGHT; r++) {
    for (let c = 0; c < GRID_WIDTH; c++) {
      const b = grid[r][c];
      if (b && !connected.has(`${r},${c}`)) {
        falling.push(b);
      }
    }
  }

  return falling;
}

function getNeighbors(r: number, c: number): [number, number][] {
  const neighbors: [number, number][] = [
    [r, c - 1], [r, c + 1], // Same row
    [r - 1, c], [r + 1, c], // Verticals
  ];

  // Staggered offsets
  if (r % 2 === 0) {
    neighbors.push([r - 1, c - 1], [r + 1, c - 1]);
  } else {
    neighbors.push([r - 1, c + 1], [r + 1, c + 1]);
  }

  return neighbors.filter(([nr, nc]) => nr >= 0 && nr < GRID_HEIGHT && nc >= 0 && nc < GRID_WIDTH);
}
