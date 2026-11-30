"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function MemorySoloRedirect() {
    const router = useRouter();
    useEffect(() => {
        router.replace('/gaming/memory');
    }, [router]);
    return null;
}
