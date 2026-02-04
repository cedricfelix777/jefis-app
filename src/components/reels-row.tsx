
'use client';

import { allReels } from "@/lib/reels-data";
import { Card, CardContent, CardHeader } from "./ui/card";
import Link from "next/link";
import { ScrollArea, ScrollBar } from "./ui/scroll-area";
import { PlayCircle, Video, Users } from "lucide-react";
import { useMemo } from "react";

export function ReelsRow({ type }: { type: 'business' | 'social' }) {
    const reelsToShow = useMemo(() => {
        return allReels.filter(reel => reel.type === type).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 3);
    }, [type]);

    if (reelsToShow.length === 0) {
        return null; // Don't render the component if there are no reels of the specified type
    }
    
    const title = type === 'business' ? 'Business Reels' : 'Social Reels';
    const icon = type === 'business' ? <Video className="text-primary"/> : <Users className="text-primary" />;

    return (
        <div className="space-y-4">
            <h2 className="text-2xl font-headline font-bold flex items-center gap-2">
                {icon}
                {title}
            </h2>
            <ScrollArea>
                <div className="flex space-x-4 pb-4">
                    {reelsToShow.map(reel => (
                        <Link href="/reels" key={reel.id} className="w-48 flex-shrink-0 group">
                            <Card className="overflow-hidden">
                                <CardHeader className="p-0 relative h-64 w-full">
                                    <video
                                        src={reel.videoUrl}
                                        className="h-full w-full object-cover"
                                        playsInline
                                        muted
                                        loop
                                        onMouseOver={e => e.currentTarget.play()}
                                        onMouseOut={e => e.currentTarget.pause()}
                                    />
                                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <PlayCircle className="h-12 w-12 text-white/80" />
                                    </div>
                                    {reel.product && <div className="absolute bottom-2 left-2 bg-primary/80 text-primary-foreground text-xs font-bold px-2 py-1 rounded-full">Business</div>}
                                </CardHeader>
                                <CardContent className="p-2">
                                    <p className="text-xs font-semibold truncate group-hover:text-primary">{reel.caption}</p>
                                    <p className="text-xs text-muted-foreground truncate">by {reel.user.name}</p>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
                <ScrollBar orientation="horizontal" />
            </ScrollArea>
        </div>
    )
}
