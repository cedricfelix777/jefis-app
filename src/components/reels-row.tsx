'use client';

import { allReels } from "@/lib/reels-data";
import { Card, CardContent, CardHeader } from "./ui/card";
import Link from "next/link";
import { ScrollArea, ScrollBar } from "./ui/scroll-area";
import { PlayCircle, Video, Users } from "lucide-react";
import { useMemo } from "react";
import { cn } from "@/lib/utils";

/**
 * @fileOverview Refreshed Reels Row.
 * Features standard 9:16 vertical cards for consistent ecosystem previews.
 */
export function ReelsRow({ type }: { type: 'business' | 'social' }) {
    const reelsToShow = useMemo(() => {
        return allReels.filter(reel => reel.type === type).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);
    }, [type]);

    if (reelsToShow.length === 0) {
        return null;
    }
    
    const title = type === 'business' ? 'Business Spotlight' : 'Community Moments';
    const icon = type === 'business' ? <Video className="text-primary"/> : <Users className="text-primary" />;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between px-2">
                <h2 className="text-2xl font-headline font-bold flex items-center gap-3 italic uppercase tracking-tighter text-primary">
                    {icon}
                    {title}
                </h2>
                <Link href="/reels" className="text-[10px] font-black uppercase tracking-[0.2em] text-primary hover:underline">Watch All</Link>
            </div>
            
            <ScrollArea className="w-full whitespace-nowrap">
                <div className="flex gap-5 pb-6 px-1">
                    {reelsToShow.map(reel => (
                        <Link href="/reels" key={reel.id} className="w-[180px] flex-shrink-0 group">
                            <Card className="overflow-hidden border-2 border-transparent group-hover:border-primary/20 transition-all rounded-[1.8rem] shadow-md hover:shadow-xl bg-black">
                                <CardHeader className="p-0 relative aspect-[9/16] w-full">
                                    <video
                                        src={reel.videoUrl}
                                        className="h-full w-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                                        playsInline
                                        muted
                                        loop
                                        preload="metadata"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                        <PlayCircle className="h-10 w-10 text-white opacity-80" />
                                    </div>
                                    <div className="absolute bottom-4 left-4 right-4 pointer-events-none">
                                        <p className="text-white text-[10px] font-bold truncate drop-shadow-md">@{reel.user.name}</p>
                                    </div>
                                    {reel.product && (
                                        <div className="absolute top-3 left-3 bg-primary/90 text-white text-[8px] font-black uppercase tracking-widest px-3 py-1 rounded-full">
                                            Partner
                                        </div>
                                    )}
                                </CardHeader>
                            </Card>
                        </Link>
                    ))}
                </div>
                <ScrollBar orientation="horizontal" className="hidden" />
            </ScrollArea>
        </div>
    )
}