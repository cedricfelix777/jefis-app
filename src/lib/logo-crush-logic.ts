/**
 * @fileOverview Core logic for Logo Crush (Manual Speed Race mechanics).
 * Focuses on grid management and contiguous matching without AI opponents.
 */

import { Smartphone, Car, Shirt, Zap, Heart, Star, ShoppingCart, Home } from 'lucide-react';

export const BUBBLE_RADIUS = 18;
export const BUBBLE_DIAMETER = BUBBLE_RADIUS * 2;
export const GRID_MAX_WIDTH = 6; 
export const GRID_MAX_HEIGHT = 6;

export const ICON_SET = [
  { id: 'phone', icon: Smartphone, color: 'text-blue-500', bg: 'bg-blue-500/20' },
  { id: 'car', icon: Car, color: 'text-red-500', bg: 'bg-red-500/20' },
  { id: 'shirt', icon: Shirt, color: 'text-green-500', bg: 'bg-green-500/20' },
  { id: 'zap', icon: Zap, color: 'text-yellow-500', bg: 'bg-yellow-500/20' },
  { id: 'heart', icon: Heart, color: 'text-pink-500', bg: 'bg-pink-500/20' },
  { id: 'star', icon: Star, color: 'text-purple-500', bg: 'bg-purple-500/20' },
  { id: 'cart', icon: ShoppingCart, color: 'text-orange-500', bg: 'bg-orange-500/20' },
  { id: 'home', icon: Home, color: 'text-indigo-500', bg: 'bg-indigo-500/20' },
];

export type Bubble = {
  id: string;
  type: string;
  row: number;
  col: number;
};

export type Grid = (Bubble | null)[][];

export function generateLogoGrid(rows: number, cols: number): Grid {
  const grid: Grid = Array.from({ length: rows }, () => Array(cols).fill(null));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const typeIndex = Math.floor(Math.random() * ICON_SET.length);
      grid[r][c] = {
        id: `b-${r}-${c}-${Math.random()}`,
        type: ICON_SET[typeIndex].id,
        row: r,
        col: c
      };
    }
  }
  return grid;
}

export function findContiguousMatches(grid: Grid, row: number, col: number): Bubble[] {
  const target = grid[row][col];
  if (!target) return [];

  const cluster: Bubble[] = [];
  const visited = new Set<string>();
  const queue: [number, number][] = [[row, col]];

  const rows = grid.length;
  const cols = grid[0].length;

  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    const key = `${r},${c}`;
    if (visited.has(key)) continue;
    visited.add(key);

    const current = grid[r][c];
    if (current && current.type === target.type) {
      cluster.push(current);
      
      // 4-way adjacency
      [[r-1, c], [r+1, c], [r, c-1], [r, c+1]].forEach(([nr, nc]) => {
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc]) {
          queue.push([nr, nc]);
        }
      });
    }
  }

  return cluster;
}

export function gridToPixel(row: number, col: number) {
    return {
        x: col * BUBBLE_DIAMETER + BUBBLE_RADIUS + 20,
        y: row * BUBBLE_DIAMETER + BUBBLE_RADIUS + 20
    };
}

export function pixelToGrid(x: number, y: number) {
    return {
        row: Math.floor((y - 20) / BUBBLE_DIAMETER),
        col: Math.floor((x - 20) / BUBBLE_DIAMETER)
    };
}
