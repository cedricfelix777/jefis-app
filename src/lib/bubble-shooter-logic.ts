/**
 * @fileOverview High-Fidelity Bubble Shooter Engine.
 * Implements Honeycomb Grid math and recursive BFS for cluster popping.
 */

export type BubbleColor = 'red' | 'blue' | 'green' | 'yellow' | 'purple' | 'orange';
export const COLORS: BubbleColor[] = ['red', 'blue', 'green', 'yellow', 'purple', 'orange'];

export interface Bubble {
    id: string;
    x: number;
    y: number;
    color: BubbleColor;
    isPopping?: boolean;
    isFalling?: boolean;
}

export const GRID_CONFIG = {
    radius: 18,
    cols: 10,
    rows: 12,
    rowHeight: 32, // sin(60) * diameter approx
};

/**
 * Converts grid coordinates to pixel coordinates for the canvas node.
 */
export function gridToPixel(r: number, c: number) {
    const x = c * (GRID_CONFIG.radius * 2) + (r % 2 === 0 ? GRID_CONFIG.radius : GRID_CONFIG.radius * 2);
    const y = r * GRID_CONFIG.rowHeight + GRID_CONFIG.radius;
    return { x, y };
}

/**
 * Finds all adjacent bubbles of the same color.
 */
export function findCluster(grid: (Bubble | null)[][], row: number, col: number, color: BubbleColor): {r: number, c: number}[] {
    const cluster: {r: number, c: number}[] = [];
    const queue: [number, number][] = [[row, col]];
    const visited = new Set<string>();

    while (queue.length > 0) {
        const [r, c] = queue.shift()!;
        const key = `${r},${c}`;
        if (visited.has(key)) continue;
        visited.add(key);

        if (grid[r]?.[c]?.color === color) {
            cluster.push({ r, c });
            getNeighbors(r, c).forEach(n => queue.push([n.r, n.c]));
        }
    }
    return cluster;
}

function getNeighbors(r: number, c: number) {
    const offset = r % 2 === 0 ? 0 : 1;
    return [
        { r, c: c - 1 }, { r, c: c + 1 }, // Sides
        { r: r - 1, c: c - 1 + offset }, { r: r - 1, c: c + offset }, // Top
        { r: r + 1, c: c - 1 + offset }, { r: r + 1, c: c + offset }  // Bottom
    ];
}

/**
 * Deterministic physics pulse for bubble trajectory.
 */
export function calculateBounce(x: number, y: number, vx: number, vy: number, width: number) {
    let nextX = x + vx;
    let nextY = y + vy;
    let nextVx = vx;

    if (nextX < GRID_CONFIG.radius || nextX > width - GRID_CONFIG.radius) {
        nextVx = -vx;
        nextX = x + nextVx;
    }

    return { x: nextX, y: nextY, vx: nextVx, vy };
}
