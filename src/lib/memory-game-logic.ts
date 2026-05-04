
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
    'bg-fuchsia-500'
];

export function getGridSize(round: number): number {
    return round >= 6 ? 4 : 3;
}

export function getFlashSpeed(round: number): number {
    if (round <= 5) return 600;
    if (round <= 10) return 450;
    if (round <= 15) return 300;
    return 200;
}

export function generateNextTile(gridSize: number): number {
    return Math.floor(Math.random() * (gridSize * gridSize));
}

export function playTileSound(index: number, gridSize: number) {
    if (typeof window === 'undefined') return;
    try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        // Frequency range 261.63Hz (C4) to 523.25Hz (C5)
        const minFreq = 261.63;
        const maxFreq = 523.25;
        const freqStep = (maxFreq - minFreq) / (gridSize * gridSize);
        const frequency = minFreq + (index * freqStep);

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(frequency, audioCtx.currentTime);
        
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.1);

        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.1);
    } catch (e) {
        console.error("Audio playback failed", e);
    }
}
