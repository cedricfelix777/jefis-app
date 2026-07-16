import { CheckersClient } from './CheckersClient';

/**
 * @fileOverview Checkers Server Entry.
 * Handles static parameter generation for the gaming arena.
 */

export async function generateStaticParams() {
    return [{ roomCode: 'solo' }];
}

export default async function Page(props: { params: Promise<{ roomCode: string }> }) {
    const params = await props.params;
    return <CheckersClient params={params} />;
}
