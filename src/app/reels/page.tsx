

'use client';

import { ReelCard } from "@/components/reel-card";
import { allReels } from "@/lib/reels-data";
import { useMemo } from "react";

export default function ReelsPage() {
    const sortedReels = useMemo(() => {
        return [...allReels].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }, []);

    return (
        <div className="h-full w-full max-w-md mx-auto snap-y snap-mandatory overflow-y-scroll scrollbar-hide">
           {sortedReels.map(reel => (
               <div key={reel.id} className="h-full snap-center flex items-center justify-center">
                    <ReelCard reel={reel} />
               </div>
           ))}
        </div>
    )
}
