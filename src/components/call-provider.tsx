
'use client';

import { useUser } from '@/firebase';
import { IncomingCallProvider } from './incoming-call-provider';

export function CallProvider() {
    const { user } = useUser();

    // Only render the provider if a user is logged in
    if (!user) {
        return null;
    }

    return <IncomingCallProvider />;
}
