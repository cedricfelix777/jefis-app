

import { ReelCard } from "@/components/reel-card";
import { businessReels } from "@/lib/reels-data";

export default function ReelsPage() {
    // This page now shows business reels.
    return (
        <div className="h-full w-full max-w-md mx-auto snap-y snap-mandatory overflow-y-scroll scrollbar-hide">
           {businessReels.map(reel => (
               <div key={reel.id} className="h-full snap-center flex items-center justify-center">
                    <ReelCard reel={reel} />
               </div>
           ))}
        </div>
    )
}
