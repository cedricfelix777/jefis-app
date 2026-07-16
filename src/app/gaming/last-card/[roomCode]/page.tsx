import { LastCardClient } from './LastCardClient';

/**
 * @fileOverview Last Card Server Entry.
 * Manages static node coordinates for the card engine.
 */

export async function generateStaticParams() {
    return [{ roomCode: 'solo' }];
}

export default async function Page(props: { params: Promise<{ roomCode: string }> }) {
    const params = await props.params;
    return <LastCardClient params={params} />;
}
