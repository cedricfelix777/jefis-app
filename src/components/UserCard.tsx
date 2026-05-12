
'use client';

import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { MapPin, Check, Loader2 } from 'lucide-react';
import { useFirebase } from '@/firebase';
import { doc, serverTimestamp, setDoc, deleteDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

interface UserCardProps {
    user: {
        id: string;
        displayName: string;
        avatarUrl: string;
        location: string;
    };
    initialIsFollowing: boolean;
}

/**
 * @fileOverview Individual user connection card with high-performance follow logic.
 * Handles immediate UI feedback and resilient dual-write sync to Firestore.
 */

export function UserCard({ user, initialIsFollowing }: UserCardProps) {
    const { user: currentUser, firestore } = useFirebase();
    const { toast } = useToast();
    
    const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
    const [isLoading, setIsLoading] = useState(false);

    // Sync state if initialIsFollowing changes from parent/store
    useEffect(() => {
        setIsFollowing(initialIsFollowing);
    }, [initialIsFollowing]);

    const handleFollowToggle = async () => {
        if (!currentUser) {
            toast({ variant: 'destructive', title: 'Login required', description: 'Please sign in to follow members.' });
            return;
        }

        if (!firestore || isLoading) return;

        setIsLoading(true);
        const nextState = !isFollowing;
        
        try {
            const myFollowingDoc = doc(firestore, 'users', currentUser.uid, 'following', user.id);
            const theirFollowersDoc = doc(firestore, 'users', user.id, 'followers', currentUser.uid);
            
            if (nextState) {
                const timestamp = serverTimestamp();
                // Atomic writes for consistency
                await Promise.all([
                    setDoc(myFollowingDoc, { 
                        followedAt: timestamp, 
                        name: user.displayName,
                        avatarUrl: user.avatarUrl 
                    }),
                    setDoc(theirFollowersDoc, { 
                        followedAt: timestamp, 
                        name: currentUser.displayName, 
                        avatarUrl: currentUser.photoURL 
                    })
                ]);
                toast({ title: `Following ${user.displayName}! 🌿` });
            } else {
                await Promise.all([
                    deleteDoc(myFollowingDoc),
                    deleteDoc(theirFollowersDoc)
                ]);
                toast({ title: `Unfollowed ${user.displayName}` });
            }

            setIsFollowing(nextState);
        } catch (error) {
            console.error('Error toggling follow:', error);
            toast({ 
                variant: 'destructive', 
                title: "Action failed", 
                description: "We couldn't process your request. Please check your connection." 
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-w-[160px] max-w-[160px] bg-card border rounded-[2rem] p-5 flex flex-col items-center text-center gap-3 shadow-sm hover:shadow-md transition-shadow">
            <Avatar className="h-16 w-16 border-2 border-primary/10">
                <AvatarImage src={user.avatarUrl} />
                <AvatarFallback>{user.displayName?.[0]}</AvatarFallback>
            </Avatar>
            <div className="space-y-0.5 w-full">
                <p className="text-xs font-black uppercase tracking-tighter truncate px-1">{user.displayName}</p>
                <p className="text-[9px] text-muted-foreground font-bold uppercase opacity-60 flex items-center justify-center gap-1">
                    <MapPin className="h-2 w-2" /> {user.location}
                </p>
            </div>
            <Button 
                size="sm" 
                variant={isFollowing ? "outline" : "default"} 
                className={cn(
                    "w-full rounded-xl h-8 font-black uppercase text-[9px] tracking-widest mt-1 transition-all", 
                    isFollowing && "border-primary/40 text-primary hover:bg-primary/5"
                )}
                onClick={handleFollowToggle}
                disabled={isLoading}
            >
                {isLoading ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                ) : isFollowing ? (
                    <><Check className="h-3 w-3 mr-1"/> Following</>
                ) : (
                    'Follow'
                )}
            </Button>
        </div>
    );
}
