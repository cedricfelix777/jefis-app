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
  getDoc,
  getDocs,
  limit,
  startAfter,
  DocumentData,
  QueryDocumentSnapshot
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
 * Optimized with Cursor-Based Pagination (limit 15) and Preview Denormalization.
 */
export function useCommentEngine(postId: string, collectionName: string = 'socialPosts') {
  const { firestore, user } = useFirebase() || {};
  const { toast } = useToast();
  
  const [rootComments, setRootComments] = useState<CommentNode[]>([]);
  const [repliesMap, setRepliesMap] = useState<Record<string, CommentNode[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [lastVisible, setLastVisible] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState(true);

  // 1. Initial Root Pulse (Batch 1: 15 nodes)
  useEffect(() => {
    if (!firestore || !postId) return;

    const commentsRef = collection(firestore, collectionName, postId, 'comments');
    const q = query(
      commentsRef, 
      where('parentId', '==', null), 
      orderBy('createdAt', 'desc'), 
      limit(15)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (snapshot.empty) {
        setHasMore(false);
        setIsLoading(false);
        return;
      }

      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        depth: 0
      } as CommentNode));

      setRootComments(docs);
      setLastVisible(snapshot.docs[snapshot.docs.length - 1]);
      setHasMore(snapshot.docs.length === 15);
      setIsLoading(false);
    }, (error) => {
      console.error("Comment Hub Error:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [firestore, postId, collectionName]);

  // 2. Pagination Node: Fetch Older Comments
  const fetchMore = useCallback(async () => {
    if (!firestore || !postId || !lastVisible || !hasMore || isLoadingMore) return;

    setIsLoadingMore(true);
    const commentsRef = collection(firestore, collectionName, postId, 'comments');
    const q = query(
      commentsRef,
      where('parentId', '==', null),
      orderBy('createdAt', 'desc'),
      startAfter(lastVisible),
      limit(15)
    );

    try {
      const snapshot = await getDocs(q);
      const newDocs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        depth: 0
      } as CommentNode));

      setRootComments(prev => [...prev, ...newDocs]);
      setLastVisible(snapshot.docs[snapshot.docs.length - 1] || null);
      setHasMore(snapshot.docs.length === 15);
    } catch (e) {
      toast({ variant: 'destructive', title: "Sync Failed", description: "Could not retrieve older nodes." });
    } finally {
      setIsLoadingMore(false);
    }
  }, [firestore, postId, collectionName, lastVisible, hasMore, isLoadingMore, toast]);

  // 3. Lazy Hydration: Fetch nested replies
  const fetchReplies = useCallback(async (parentId: string) => {
    if (!firestore || !postId) return;

    const commentsRef = collection(firestore, collectionName, postId, 'comments');
    const q = query(commentsRef, where('parentId', '==', parentId), orderBy('createdAt', 'asc'), limit(50));
    
    try {
      const snap = await getDocs(q);
      const docs = snap.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        depth: 1
      } as CommentNode));
      
      setRepliesMap(prev => ({ ...prev, [parentId]: docs }));
    } catch (e) {
      toast({ variant: 'destructive', title: "Signal Error" });
    }
  }, [firestore, postId, collectionName, toast]);

  // 4. Transmission Node with Denormalization Pulse
  const sendComment = async (text: string, parentId: string | null = null, replyToUser?: string) => {
    if (!user || !firestore || !postId || !text.trim()) return;

    audioManager.vibrate(20);
    const commentsRef = collection(firestore, collectionName, postId, 'comments');
    const parentDocRef = doc(firestore, collectionName, postId);
    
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
      // Step A: Archive comment to subcollection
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

      // Step B: Denormalization Protocol
      // If root comment, update 'previewComments' on parent for zero-read display
      if (!parentId) {
        const parentSnap = await getDoc(parentDocRef);
        const currentPreviews = parentSnap.data()?.previewComments || [];
        const newPreview = { 
            userName: user.displayName || 'Member', 
            text: text.length > 60 ? text.substring(0, 60) + '...' : text, 
            createdAt: new Date().toISOString() 
        };
        
        await updateDoc(parentDocRef, { 
            previewComments: [newPreview, ...currentPreviews].slice(0, 2),
            commentsCount: increment(1) 
        });
      } else {
        // Increment reply count for nested node
        const replyParentRef = doc(firestore, collectionName, postId, 'comments', parentId);
        await updateDoc(replyParentRef, { replyCount: increment(1) });
        await updateDoc(parentDocRef, { commentsCount: increment(1) });
      }
      
    } catch (e) {
      toast({ variant: 'destructive', title: "Transmission Failed" });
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
    isLoadingMore,
    hasMore,
    fetchMore,
    fetchReplies,
    sendComment,
    toggleLike
  };
}
