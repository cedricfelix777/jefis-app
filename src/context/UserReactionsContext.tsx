'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import { doc, getDoc, setDoc, updateDoc, increment, arrayUnion, arrayRemove } from "firebase/firestore";
import { ref, update as rtdbUpdate, increment as rtdbIncrement } from "firebase/database";
import { useFirebase } from "@/firebase";

interface UserReactionsContextType {
  likedItemIds: Set<string>;
  hasLiked: (itemId: string) => boolean;
  toggleLike: (itemId: string, collectionType: "listings" | "reels" | "socialPosts") => Promise<void>;
  isLoading: boolean;
}

const UserReactionsContext = createContext<UserReactionsContextType | undefined>(undefined);

/**
 * @fileOverview High-Performance User Reactions Engine.
 * Implements a memory-cached lookup set for likes to eliminate redundant Firestore reads.
 * Features optimistic UI updates for sub-1ms perceived latency.
 */
export function UserReactionsProvider({ children }: { children: React.ReactNode }) {
  const firebase = useFirebase();
  const user = firebase?.user;
  const db = firebase?.firestore;
  const rtdb = firebase?.database;

  const [likedItemIds, setLikedItemIds] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // 1. Initial Identity Sync: Read user's liked items ONCE when session starts
  useEffect(() => {
    if (!user || !db) {
      setLikedItemIds(new Set());
      setIsLoading(false);
      return;
    }

    async function fetchUserLikes() {
      try {
        // Reads single user document holding an array of liked item IDs
        const userLikesRef = doc(db, "users", user.uid, "userData", "likes");
        const docSnap = await getDoc(userLikesRef);

        if (docSnap.exists()) {
          const ids: string[] = docSnap.data().itemIds || [];
          setLikedItemIds(new Set(ids));
        } else {
          setLikedItemIds(new Set());
        }
      } catch (error) {
        console.error("[UserReactionsContext] Error fetching user likes:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchUserLikes();
  }, [user, db]);

  // 2. Sub-1ms Memory Check (0 Firestore Reads)
  const hasLiked = useCallback((itemId: string): boolean => {
    return likedItemIds.has(itemId);
  }, [likedItemIds]);

  // 3. Centralized Optimistic Toggle Node
  const toggleLike = useCallback(
    async (itemId: string, collectionType: "listings" | "reels" | "socialPosts") => {
      if (!user || !db || !rtdb) return;

      const isCurrentlyLiked = likedItemIds.has(itemId);

      // --- OPTIMISTIC LOCAL UPDATE (Sub-1ms) ---
      setLikedItemIds((prevSet) => {
        const nextSet = new Set(prevSet);
        if (isCurrentlyLiked) {
          nextSet.delete(itemId);
        } else {
          nextSet.add(itemId);
        }
        return nextSet;
      });

      // --- BACKGROUND PULSE & CLOUD SYNC ---
      try {
        const userLikesDocRef = doc(db, "users", user.uid, "userData", "likes");
        const parentDocRef = doc(db, collectionType, itemId);
        const rtdbPath = `counters/${itemId}/likesCount`;

        // Resolve standardized Firestore field names
        const firestoreLikeField = collectionType === 'reels' ? 'likesCount' : 'likes';
        
        const updateObj: any = { 
          [firestoreLikeField]: increment(isCurrentlyLiked ? -1 : 1) 
        };

        // Specific logic for social posts (maintaining likedBy array for feed algorithms)
        if (collectionType === 'socialPosts') {
          updateObj.likedBy = isCurrentlyLiked ? arrayRemove(user.uid) : arrayUnion(user.uid);
        }

        if (isCurrentlyLiked) {
          await Promise.all([
            // Update User Lookup Set
            setDoc(userLikesDocRef, { itemIds: arrayRemove(itemId) }, { merge: true }),
            // Update Parent Atomic Counter
            updateDoc(parentDocRef, updateObj),
            // Update RTDB Real-time Pulse
            rtdbUpdate(ref(rtdb), { [rtdbPath]: rtdbIncrement(-1) })
          ]);
        } else {
          await Promise.all([
            setDoc(userLikesDocRef, { itemIds: arrayUnion(itemId) }, { merge: true }),
            updateDoc(parentDocRef, updateObj),
            rtdbUpdate(ref(rtdb), { [rtdbPath]: rtdbIncrement(1) })
          ]);
        }
      } catch (error) {
        console.error("[UserReactionsContext] Error persisting like to ecosystem:", error);

        // REVERT OPTIMISTIC UPDATE ON NODE FAILURE
        setLikedItemIds((prevSet) => {
          const revertSet = new Set(prevSet);
          if (isCurrentlyLiked) {
            revertSet.add(itemId);
          } else {
            revertSet.delete(itemId);
          }
          return revertSet;
        });
      }
    },
    [user, db, rtdb, likedItemIds]
  );

  const value = useMemo(
    () => ({ likedItemIds, hasLiked, toggleLike, isLoading }),
    [likedItemIds, hasLiked, toggleLike, isLoading]
  );

  return (
    <UserReactionsContext.Provider value={value}>
      {children}
    </UserReactionsContext.Provider>
  );
}

export function useUserReactions() {
  const context = useContext(UserReactionsContext);
  if (!context) {
    throw new Error("useUserReactions must be used within a UserReactionsProvider");
  }
  return context;
}
