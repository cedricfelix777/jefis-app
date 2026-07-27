'use client';

import { useState, useEffect, useCallback } from 'react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  serverTimestamp, 
  increment, 
  doc, 
  updateDoc,
  Timestamp,
  getDocs,
  limit
} from 'firebase/firestore';
import { useFirebase } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { audioManager } from '@/lib/audio-manager';

export type CommentNode = {
  id: string;
  parentId: string | null;
  text: string;
  userId: string;
  userName: string;
  userAvatar: string;
  likes: number;
  replyCount: number;
  createdAt: any;
  isOptimistic?: boolean;
  depth: number;
};

/**
 * @fileOverview High-Fidelity Comment Synchronization Hook.
 * Implements Level 0 Root Fetching and Lazy Nested Hydration.
 */
export function useCommentEngine(postId: string, collectionName: string = 'socialPosts') {
  const { firestore, user } = useFirebase() || {};
  const { toast } = useToast();
  
  const [rootComments, setRootComments] = useState<CommentNode[]>([]);
  const [repliesMap, setRepliesMap] = useState<Record<string, CommentNode[]>>({});
  const [isLoading, setIsLoading] = useState(true);

  // 1. Root Node Pulse: Listen for Top-Level Comments
  useEffect(() => {
    if (!firestore || !postId) return;

    const commentsRef = collection(firestore, collectionName, postId, 'comments');
    const q = query(commentsRef, where('parentId', '==', null), orderBy('createdAt', 'desc'), limit(50));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        depth: 0
      } as CommentNode));
      setRootComments(docs);
      setIsLoading(false);
    }, (error) => {
      console.error("Comment Hub Error:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [firestore, postId, collectionName]);

  // 2. Lazy Hydration: Fetch replies for a specific parent
  const fetchReplies = useCallback(async (parentId: string) => {
    if (!firestore || !postId) return;

    const commentsRef = collection(firestore, collectionName, postId, 'comments');
    const q = query(commentsRef, where('parentId', '==', parentId), orderBy('createdAt', 'asc'));
    
    try {
      const snap = await getDocs(q);
      const docs = snap.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        depth: 1
      } as CommentNode));
      
      setRepliesMap(prev => ({ ...prev, [parentId]: docs }));
    } catch (e) {
      toast({ variant: 'destructive', title: "Signal Error", description: "Could not retrieve thread." });
    }
  }, [firestore, postId, collectionName, toast]);

  // 3. Transmission Node: Send Comment or Reply
  const sendComment = async (text: string, parentId: string | null = null, replyToUser?: string) => {
    if (!user || !firestore || !postId || !text.trim()) return;

    audioManager.vibrate(20);
    const commentsRef = collection(firestore, collectionName, postId, 'comments');
    
    const finalContent = replyToUser ? `@${replyToUser} ${text}` : text;
    
    // OPTIMISTIC PULSE
    const tempId = `temp-${Date.now()}`;
    const optimisticNode: CommentNode = {
      id: tempId,
      parentId,
      text: finalContent,
      userId: user.uid,
      userName: user.displayName || 'Member',
      userAvatar: user.photoURL || '',
      likes: 0,
      replyCount: 0,
      createdAt: new Date(),
      isOptimistic: true,
      depth: parentId ? 1 : 0
    };

    if (!parentId) {
      setRootComments(prev => [optimisticNode, ...prev]);
    } else {
      setRepliesMap(prev => ({
        ...prev,
        [parentId]: [...(prev[parentId] || []), optimisticNode]
      }));
    }

    try {
      await addDoc(commentsRef, {
        parentId,
        text: finalContent,
        userId: user.uid,
        userName: user.displayName || 'Member',
        userAvatar: user.photoURL || '',
        likes: 0,
        replyCount: 0,
        createdAt: serverTimestamp()
      });

      // Atomic Update: Increment reply count if it's a child node
      if (parentId) {
        const parentDocRef = doc(firestore, collectionName, postId, 'comments', parentId);
        await updateDoc(parentDocRef, { replyCount: increment(1) });
      }

      // Sync global count on the post
      await updateDoc(doc(firestore, collectionName, postId), { commentsCount: increment(1) });
      
    } catch (e) {
      toast({ variant: 'destructive', title: "Transmission Failed" });
      // Rollback optimistic state
      if (!parentId) setRootComments(prev => prev.filter(c => c.id !== tempId));
      else setRepliesMap(prev => ({ ...prev, [parentId]: prev[parentId].filter(c => c.id !== tempId) }));
    }
  };

  const toggleLike = async (commentId: string) => {
    if (!firestore || !postId) return;
    audioManager.vibrate(10);
    const commentRef = doc(firestore, collectionName, postId, 'comments', commentId);
    await updateDoc(commentRef, { likes: increment(1) });
  };

  return {
    rootComments,
    repliesMap,
    isLoading,
    fetchReplies,
    sendComment,
    toggleLike
  };
}
