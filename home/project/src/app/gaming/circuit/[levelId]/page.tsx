import { CircuitClient } from './CircuitClient';

/**
 * @fileOverview Circuit Server Entry.
 * Optimized for static export with Next.js 15 async params.
 */

export async function generateStaticParams() {
    return [{ levelId: '1' }];
}

export default async function Page(props: { params: Promise<{ levelId: string }> }) {
    const params = await props.params;
    return <CircuitClient params={params} />;
}
