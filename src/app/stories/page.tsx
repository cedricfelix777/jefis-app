'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { useStoriesEngine } from '@/hooks/useStoriesEngine';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { 
    X, 
    Heart, 
    MessageCircle, 
    Send, 
    Loader2,
    Sparkles,
    BookOpen,
    Clock
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { RelativeTime } from '@/components/relative-time';
import Image from 'next/image';

/**
 * @fileOverview High-Fidelity Stories Viewer.
 * Powered by the hardened useStoriesEngine with 24-hour verification.
 */

export default function StoriesPage() {
    const { user } = useFirebase() || {};
    const router = useRouter();
    
    const { storyGroups, isLoading, isEmpty } = useStoriesEngine();

    const [activeUserIdx, setActiveUserIdx] = useState<number | null>(null);
    const [activeStoryIdx, setActiveStoryIdx] = useState(0);

    if (isLoading) return (
        <div className="h-screen flex flex-col items-center justify-center bg-black gap-4">
            <Loader2 className="animate-spin text-primary h-12 w-12" />
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/20">Syncing Moments Archive</p>
        </div>
    );

    if (activeUserIdx === null) {
        return (
            <div className="container max-w-2xl mx-auto py-12 px-4 space-y-8 animate-in fade-in duration-700">
                <header className="flex flex-col gap-1">
                    <h1 className="text-4xl font-black italic uppercase tracking-tighter text-primary flex items-center gap-3">
                        <Sparkles className="h-8 w-8 text-primary/40" />
                        Moments
                    </h1>
                    <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Ecosystem Stories • 24h Clips</p>
                </header>

                <div className="flex gap-6 overflow-x-auto pb-8 scrollbar-hide">
                    {/* Post Story Button Node */}
                    <div className="flex flex-col items-center gap-3 shrink-0">
                        <Button 
                            className="h-20 w-20 rounded-[1.8rem] bg-primary shadow-xl border-4 border-background transition-transform active:scale-95" 
                            onClick={() => router.push('/publish/story')}
                        >
                            <PlusIcon className="h-8 w-8" />
                        </Button>
                        <span className="text-[10px] font-black uppercase tracking-tighter">Your Moment</span>
                    </div>

                    {storyGroups.map((group, idx) => (
                        <button 
                            key={group.userId} 
                            className="flex flex-col items-center gap-3 shrink-0 animate-in zoom-in-95"
                            onClick={() => { setActiveUserIdx(idx); setActiveStoryIdx(0); }}
                        >
                            <div className="relative p-1 rounded-[2rem] border-4 border-primary">
                                <Avatar className="h-20 w-20 rounded-[1.6rem] border-4 border-background">
                                    <AvatarImage src={group.userAvatar} className="object-cover" />
                                    <AvatarFallback>{group.userName[0]}</AvatarFallback>
                                </Avatar>
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-tighter truncate w-20 text-center">{group.userName}</span>
                        </button>
                    ))}
                </div>

                {isEmpty && (
                    <div className="py-32 text-center bg-muted/20 rounded-[3rem] border-2 border-dashed border-primary/10">
                        <BookOpen className="h-12 w-12 mx-auto opacity-10 mb-4" />
                        <h3 className="text-xl font-black italic uppercase tracking-tighter opacity-30">Airwaves Silent</h3>
                        <p className="text-xs text-muted-foreground font-medium max-w-xs mx-auto mt-2 italic">Be the first to share a moment today.</p>
                        <Button variant="link" className="mt-4 text-primary font-black uppercase italic tracking-tighter" onClick={() => router.push('/publish/story')}>Start Transmission</Button>
                    </div>
                )}
            </div>
        );
    }

    const currentGroup = storyGroups[activeUserIdx];
    const currentStory = currentGroup.stories[activeStoryIdx];

    return (
        <div className="fixed inset-0 z-[1000] bg-black flex items-center justify-center animate-in fade-in duration-300">
            <div className="relative h-full w-full max-w-lg bg-zinc-900 shadow-2xl flex flex-col overflow-hidden">
                {/* Progress Indicators */}
                <div className="absolute top-4 left-0 right-0 z-50 flex gap-1 px-4">
                    {currentGroup.stories.map((_, i) => (
                        <StoryProgress key={i} active={i === activeStoryIdx} completed={i < activeStoryIdx} onComplete={() => {
                            if (activeStoryIdx < currentGroup.stories.length - 1) {
                                setActiveStoryIdx(prev => prev + 1);
                            } else if (activeUserIdx < storyGroups.length - 1) {
                                setActiveUserIdx(prev => prev + 1);
                                setActiveStoryIdx(0);
                            } else {
                                setActiveUserIdx(null);
                            }
                        }} />
                    ))}
                </div>

                {/* Header Info */}
                <header className="absolute top-8 left-0 right-0 z-50 px-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 border-2 border-white shadow-lg">
                            <AvatarImage src={currentGroup.userAvatar} />
                            <AvatarFallback>{currentGroup.userName[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="text-white text-sm font-black italic uppercase tracking-tighter leading-none shadow-black drop-shadow-md">
                                {currentGroup.userName}
                            </p>
                            <p className="text-white/60 text-[9px] font-bold uppercase tracking-widest mt-0.5">
                                <RelativeTime date={currentStory.createdAt?.toDate?.() || new Date()} />
                            </p>
                        </div>
                    </div>
                    <Button variant="ghost" size="icon" className="text-white rounded-full hover:bg-white/10" onClick={() => setActiveUserIdx(null)}>
                        <X className="h-6 w-6" />
                    </Button>
                </header>

                {/* Media Body */}
                <div className="flex-1 relative bg-black">
                    {currentStory.mediaType === 'video' ? (
                        <video 
                            src={currentStory.mediaUrl} 
                            autoPlay 
                            playsInline 
                            className="h-full w-full object-cover" 
                        />
                    ) : (
                        <Image 
                            src={currentStory.mediaUrl} 
                            alt="Story" 
                            fill 
                            sizes="100vw"
                            className="object-cover" 
                        />
                    )}

                    {/* Interaction Gates */}
                    <div className="absolute inset-0 flex items-center justify-between px-2 z-20">
                        <button 
                            className="h-full w-1/4" 
                            onClick={() => {
                                if (activeStoryIdx > 0) setActiveStoryIdx(prev => prev - 1);
                                else if (activeUserIdx > 0) {
                                    setActiveUserIdx(prev => prev - 1);
                                    setActiveStoryIdx(storyGroups[activeUserIdx - 1].stories.length - 1);
                                }
                            }}
                        />
                        <button 
                            className="h-full w-3/4" 
                            onClick={() => {
                                if (activeStoryIdx < currentGroup.stories.length - 1) setActiveStoryIdx(prev => prev + 1);
                                else if (activeUserIdx < storyGroups.length - 1) {
                                    setActiveUserIdx(prev => prev + 1);
                                    setActiveStoryIdx(0);
                                } else setActiveUserIdx(null);
                            }}
                        />
                    </div>
                </div>

                {/* Interaction Node */}
                <footer className="p-6 bg-gradient-to-t from-black via-black/80 to-transparent z-40 space-y-6">
                    {currentStory.caption && (
                        <p className="text-white text-lg font-medium italic leading-relaxed text-center px-4 animate-in slide-in-from-bottom-2">
                            "{currentStory.caption}"
                        </p>
                    )}
                    
                    <div className="flex items-center gap-3">
                        <Input 
                            placeholder="Reply to moment..." 
                            className="rounded-full bg-white/10 border-white/20 text-white placeholder:text-white/40 h-12 px-6" 
                        />
                        <Button size="icon" className="h-12 w-12 rounded-full bg-primary text-white shadow-xl shrink-0">
                            <Send className="h-5 w-5" />
                        </Button>
                    </div>
                </footer>
            </div>
        </div>
    );
}

function PlusIcon(props: any) {
    return (
        <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
        </svg>
    );
}

function StoryProgress({ active, completed, onComplete }: { active: boolean, completed: boolean, onComplete: () => void }) {
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        if (!active) {
            setProgress(completed ? 100 : 0);
            return;
        }

        const duration = 5000; 
        const interval = 50; 
        const step = (interval / duration) * 100;

        const timer = setInterval(() => {
            setProgress(prev => {
                if (prev >= 100) {
                    clearInterval(timer);
                    onComplete();
                    return 100;
                }
                return prev + step;
            });
        }, interval);

        return () => clearInterval(timer);
    }, [active, completed, onComplete]);

    return (
        <div className="h-1 flex-1 bg-white/20 rounded-full overflow-hidden">
            <div 
                className="h-full bg-white transition-all duration-75" 
                style={{ width: `${progress}%` }} 
            />
        </div>
    );
}
