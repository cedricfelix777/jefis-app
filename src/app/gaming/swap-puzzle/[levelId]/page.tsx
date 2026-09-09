import { SwapPuzzleClient } from './SwapPuzzleClient';

/**
 * @fileOverview Swap Puzzle Server Entry.
 */

export async function generateStaticParams() {
  return [
    { levelId: '1' },
    { levelId: '2' },
    { levelId: '3' },
    { levelId: '4' },
    { levelId: '5' }
  ];
}

export default async function Page({ params }: { params: Promise<{ levelId: string }> }) {
  const resolvedParams = await params;
  return <SwapPuzzleClient params={resolvedParams} />;
}