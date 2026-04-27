
'use client';

import { allReels } from "@/lib/reels-data";
import { Card, CardContent, CardHeader } from "./ui/card";
import Link from "next/link";
import { ScrollArea, ScrollBar } from "./ui/scroll-area";
import { PlayCircle, Video, Users, Bookmark } from "lucide-react";
import { useMemo } from "react";
import { cn } from "@/lib/utils";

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
                <h2 className="text-2xl font-headline font-bold flex items-center gap-3">
                    {icon}
                    {title}
                </h2>
                <Link href="/reels" className="text-xs font-black uppercase tracking-widest text-primary hover:underline">Watch All</Link>
            </div>
            
            <ScrollArea className="w-full">
                <div className="flex space-x-5 pb-6">
                    {reelsToShow.map(reel => (
                        <Link href="/reels" key={reel.id} className="w-48 sm:w-56 flex-shrink-0 group">
                            <Card className="overflow-hidden border-2 border-transparent group-hover:border-primary/20 transition-all rounded-[1.5rem] shadow-md hover:shadow-xl">
                                <CardHeader className="p-0 relative aspect-[9/16] w-full bg-black">
                                    <video
                                        src={reel.videoUrl}
                                        className="h-full w-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                                        playsInline
                                        muted
                                        loop
                                        onMouseOver={e => e.currentTarget.play()}
                                        onMouseOut={e => {
                                            e.currentTarget.pause();
                                            e.currentTarget.currentTime = 0;
                                        }}
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                                    
                                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                        <div className="h-14 w-14 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/20">
                                            <PlayCircle className="h-8 w-8 text-white" />
                                        </div>
                                    </div>

                                    {reel.product && (
                                        <div className="absolute top-3 left-3 bg-primary/90 text-white text-[10px] font-black uppercase tracking-tighter px-3 py-1 rounded-full shadow-lg">
                                            Business
                                        </div>
                                    )}
                                    <div className="absolute bottom-3 right-3 text-white/60">
                                        <Bookmark className="h-4 w-4" />
                                    </div>
                                </CardHeader>
                                <CardContent className="p-4 bg-card">
                                    <p className="text-sm font-bold truncate group-hover:text-primary transition-colors">{reel.caption}</p>
                                    <div className="flex items-center gap-2 mt-2">
                                        <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-black text-primary uppercase">
                                            {reel.user.name[0]}
                                        </div>
                                        <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest truncate">{reel.user.name}</p>
                                    </div>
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
