
export type MemoryTile = {
    id: number;
    color: string;
    active: boolean;
};

export const GRID_COLORS = [
    'bg-red-500', 'bg-blue-500', 'bg-green-500', 
    'bg-yellow-500', 'bg-purple-500', 'bg-pink-500', 
    'bg-orange-500', 'bg-indigo-500', 'bg-teal-500',
    'bg-cyan-500', 'bg-lime-500', 'bg-rose-500',
    'bg-emerald-500', 'bg-sky-500', 'bg-violet-500',
    'bg-fuchsia-500', 'bg-amber-500', 'bg-slate-500',
    'bg-neutral-500', 'bg-stone-500', 'bg-red-400',
    'bg-blue-400', 'bg-green-400', 'bg-yellow-400', 'bg-purple-400'
];

export function getGridSize(round: number): number {
    if (round <= 5) return 3; // 3x3
    if (round <= 12) return 4; // 4x4
    return 5; // 5x5
}

export function getFlashSpeed(round: number): number {
    const base = 600;
    const speed = base - (round * 25);
    return Math.max(speed, 250); // Floor at 250ms
}

export function generateNextTile(gridSize: number): number {
    return Math.floor(Math.random() * (gridSize * gridSize));
}
