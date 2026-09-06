import { SwapPuzzleClient } from './SwapPuzzleClient';

/**
 * @fileOverview Swap Puzzle Server Entry.
 * Handles static level coordinate generation.
 */

export async function generateStaticParams() {
  // Pre-render the first 5 levels for the static bundle
  return [
    { levelId: '1' },
    { levelId: '2' },
    { levelId: '3' },
    { levelId: '4' },
    { levelId: '5' }
  ];
}

export default async function Page(props: { params: Promise<{ levelId: string }> }) {
  const params = await props.params;
  return <SwapPuzzleClient params={params} />;
}
