
export type Mechanic = 'swap' | 'rotate';

export interface LevelConfig {
  id: number;
  gridSize: number;
  timeLimit: number;
  mechanic: Mechanic;
  imageUrl: string;
  title: string;
}

const getImageUrl = (id: number, category: string) => `https://picsum.photos/seed/puzzle-${id}-${category}/800/800`;

export const puzzleImages: LevelConfig[] = Array.from({ length: 50 }, (_, i) => {
  const id = i + 1;
  let gridSize = 2;
  let timeLimit = 180;
  let mechanic: Mechanic = 'swap';
  let category = 'scenic';
  let title = `Level ${id}`;

  // Grid Sizes
  if (id > 40) gridSize = 6;
  else if (id > 30) gridSize = 5;
  else if (id > 20) gridSize = 4;
  else if (id > 10) gridSize = 3;

  // Time Limits
  if (id > 30) timeLimit = 360;
  else if (id > 20) timeLimit = 300;
  else if (id > 10) timeLimit = 240;

  // Mechanics
  if (id >= 26) mechanic = 'rotate';

  // Categories & Titles
  if (id <= 10) {
    category = 'scenic';
    const scenicTitles = ['Sunset Ridge', 'Ocean Breeze', 'Alpine Peak', 'Forest Path', 'Golden Desert', 'Crystal Lake', 'Misty Valley', 'River Bend', 'Sunny Meadow', 'Starry Night'];
    title = scenicTitles[i];
  } else if (id <= 20) {
    category = 'abstract';
    title = `Abstract Pattern ${id - 10}`;
  } else if (id <= 30) {
    category = 'product';
    title = `Tech Item ${id - 20}`;
  } else if (id <= 40) {
    category = 'complex';
    title = `Fractal ${id - 30}`;
  } else {
    category = 'art';
    title = `Masterpiece ${id - 40}`;
  }

  return {
    id,
    gridSize,
    timeLimit,
    mechanic,
    imageUrl: getImageUrl(id, category),
    title
  };
});
