import { SwapPuzzleClient } from './SwapPuzzleClient';

/**
 * @fileOverview Swap Puzzle Server Entry.
 * Coordinates static parameter resolution for level mapping.
 */

export async function generateStaticParams() {
    return [{ levelId: '1' }];
}

export default async function Page(props: { params: Promise<{ levelId: string }> }) {
    const params = await props.params;
    return <SwapPuzzleClient params={params} />;
}
