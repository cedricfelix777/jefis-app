'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { 
  doc, 
  collection, 
  onSnapshot, 
  updateDoc, 
  writeBatch, 
  getDocs, 
  serverTimestamp, 
  addDoc, 
  Unsubscribe,
  setDoc,
  deleteDoc
} from 'firebase/firestore';
import { useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { servers } from '@/lib/webrtc';
import { Button } from '@/components/ui/button';
import { Mic, MicOff, PhoneOff, Video, VideoOff, Loader2, Zap, ShieldCheck } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Card } from './ui/card';
import { cn } from '@/lib/utils';

type Call = {
  id: string;
  callerId: string;
  receiverId: string;
  status: 'offered' | 'answered' | 'rejected' | 'ended' | 'missed';
  offer?: RTCSessionDescriptionInit;
  answer?: RTCSessionDescriptionInit;
  callerName?: string;
  callerAvatar?: string;
  receiverName?: string;
  receiverAvatar?: string;
};

interface CallViewProps {
  callId: string;
}

export function CallView({ callId }: CallViewProps) {
  const router = useRouter();
  const { firestore, user } = useFirebase();
  
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [connState, setConnState] = useState<RTCPeerConnectionState>('new');

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  const callDocRef = useMemoFirebase(() => (firestore && callId ? doc(firestore, 'calls', callId) : null), [firestore, callId]);
  const { data: callDoc } = useDoc<Call>(callDocRef);

  const cleanupSignaling = useCallback(async () => {
    if (!firestore || !callId) return;
    try {
      const batch = writeBatch(firestore);
      const callerCands = await getDocs(collection(firestore, 'calls', callId, 'callerCandidates'));
      const receiverCands = await getDocs(collection(firestore, 'calls', callId, 'receiverCandidates'));
      
      callerCands.forEach(d => batch.delete(d.ref));
      receiverCands.forEach(d => batch.delete(d.ref));
      
      await batch.commit();
    } catch (e) {
      console.warn("Signaling cleanup suppressed:", e);
    }
  }, [firestore, callId]);

  const hangUp = useCallback(async () => {
    if (pcRef.current) {
      pcRef.current.close();
      pcRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(t => t.stop());
      localStreamRef.current = null;
    }
    
    if (firestore && callId && callDoc?.status !== 'ended') {
      await updateDoc(doc(firestore, 'calls', callId), { 
        status: 'ended', 
        endedAt: serverTimestamp() 
      });
      await cleanupSignaling();
    }
    
    router.push('/messages');
  }, [firestore, callId, callDoc?.status, cleanupSignaling, router]);

  useEffect(() => {
    if (!firestore || !user || !callId || !callDoc) return;

    if (!pcRef.current) {
      const pc = new RTCPeerConnection(servers);
      pcRef.current = pc;

      pc.onconnectionstatechange = () => {
        setConnState(pc.connectionState);
        if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed' || pc.connectionState === 'closed') {
          hangUp();
        }
      };

      pc.ontrack = (event) => {
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = event.streams[0];
        }
      };

      pc.onicecandidate = (event) => {
        if (event.candidate && callId) {
          const isCaller = callDoc.callerId === user.uid;
          const colName = isCaller ? 'callerCandidates' : 'receiverCandidates';
          addDoc(collection(firestore, 'calls', callId, colName), event.candidate.toJSON());
        }
      };

      // Initialize Local Media
      navigator.mediaDevices.getUserMedia({ video: true, audio: true }).then(stream => {
        localStreamRef.current = stream;
        if (localVideoRef.current) localVideoRef.current.srcObject = stream;
        stream.getTracks().forEach(track => pc.addTrack(track, stream));
      });
    }

    const pc = pcRef.current;

    // Caller: Create Offer
    if (callDoc.callerId === user.uid && callDoc.status === 'offered' && !callDoc.offer) {
      pc.createOffer().then(offer => {
        pc.setLocalDescription(offer);
        updateDoc(doc(firestore, 'calls', callId), { offer: offer.toJSON() });
      });
    }

    // Receiver: Create Answer
    if (callDoc.receiverId === user.uid && callDoc.status === 'offered' && callDoc.offer && !callDoc.answer) {
      pc.setRemoteDescription(new RTCSessionDescription(callDoc.offer)).then(() => {
        pc.createAnswer().then(answer => {
          pc.setLocalDescription(answer);
          updateDoc(doc(firestore, 'calls', callId), { answer: answer.toJSON(), status: 'answered' });
        });
      });
    }

    // Caller: Finalize Connection
    if (callDoc.callerId === user.uid && callDoc.status === 'answered' && callDoc.answer && pc.signalingState !== 'stable') {
      pc.setRemoteDescription(new RTCSessionDescription(callDoc.answer));
    }

    // Listen for ICE Candidates (Sub-collections)
    const remoteCol = callDoc.callerId === user.uid ? 'receiverCandidates' : 'callerCandidates';
    const unsubscribeCandidates = onSnapshot(collection(firestore, 'calls', callId, remoteCol), (snap) => {
      snap.docChanges().forEach(change => {
        if (change.type === 'added') {
          pc.addIceCandidate(new RTCIceCandidate(change.doc.data()));
        }
      });
    });

    if (callDoc.status === 'ended' || callDoc.status === 'rejected') {
      hangUp();
    }

    return () => unsubscribeCandidates();
  }, [firestore, user, callId, callDoc, hangUp]);

  const toggleMic = () => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      audioTrack.enabled = !audioTrack.enabled;
      setIsMicMuted(!audioTrack.enabled);
    }
  };

  const toggleCamera = () => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      videoTrack.enabled = !videoTrack.enabled;
      setIsCameraOff(!videoTrack.enabled);
    }
  };

  const other = user?.uid === callDoc?.callerId 
    ? { name: callDoc?.receiverName, avatar: callDoc?.receiverAvatar }
    : { name: callDoc?.callerName, avatar: callDoc?.callerAvatar };

  return (
    <div className="fixed inset-0 bg-[#050505] z-[1000] flex flex-col items-center justify-center overflow-hidden font-sans">
        {/* Remote Video (Full Screen) */}
        <div className="absolute inset-0 z-0">
          <video ref={remoteVideoRef} autoPlay playsInline className="h-full w-full object-cover" />
          {connState !== 'connected' && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-xl flex flex-col items-center justify-center text-white gap-6">
                <div className="relative">
                  <Avatar className="h-32 w-32 border-4 border-primary/20 shadow-2xl">
                    <AvatarImage src={other.avatar} />
                    <AvatarFallback className="text-4xl font-black italic bg-muted">{other.name?.[0]}</AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-2 -right-2 bg-primary p-2 rounded-xl animate-pulse">
                    <Zap className="h-5 w-5 text-white" />
                  </div>
                </div>
                <div className="text-center space-y-1">
                   <h2 className="text-3xl font-black italic uppercase tracking-tighter">{other.name}</h2>
                   <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">
                     {connState === 'new' ? 'Initializing Signal' : 'Establishing Secure Link'}
                   </p>
                </div>
                <Loader2 className="h-8 w-8 animate-spin text-primary/40 mt-4" />
            </div>
          )}
        </div>

        {/* Local Video (PIP) */}
        <div className="absolute top-8 right-6 w-32 sm:w-40 aspect-[3/4] rounded-3xl overflow-hidden border-2 border-white/20 shadow-2xl z-50 bg-black ring-4 ring-black/20">
          <video ref={localVideoRef} autoPlay playsInline muted className={cn("h-full w-full object-cover", isCameraOff && "hidden")} />
          {isCameraOff && (
            <div className="h-full w-full flex items-center justify-center bg-zinc-900 text-white/20">
              <VideoOff className="h-8 w-8" />
            </div>
          )}
        </div>

        {/* Status Badges */}
        <div className="absolute top-8 left-8 z-50 flex flex-col gap-3">
            <div className="bg-black/40 backdrop-blur-md border border-white/10 px-4 py-1.5 rounded-full flex items-center gap-2">
                <div className={cn("h-2 w-2 rounded-full", connState === 'connected' ? "bg-green-500 animate-pulse" : "bg-amber-500")} />
                <span className="text-[10px] font-black uppercase text-white tracking-widest">{connState}</span>
            </div>
            <div className="bg-primary/20 backdrop-blur-md border border-primary/40 px-4 py-1.5 rounded-full flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                <span className="text-[10px] font-black uppercase text-primary tracking-widest">End-to-End Encrypted</span>
            </div>
        </div>

        {/* Controls Overlay */}
        <div className="absolute bottom-12 z-50 flex items-center gap-4 bg-white/5 backdrop-blur-2xl border border-white/10 p-6 rounded-[2.5rem] shadow-2xl">
            <Button 
                variant="ghost" 
                size="lg" 
                className={cn("h-16 w-16 rounded-full transition-all border-2", isMicMuted ? "bg-red-500 text-white border-red-400" : "bg-white/10 text-white border-white/5")} 
                onClick={toggleMic}
            >
                {isMicMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
            </Button>
             <Button 
                variant="ghost" 
                size="lg" 
                className={cn("h-16 w-16 rounded-full transition-all border-2", isCameraOff ? "bg-red-500 text-white border-red-400" : "bg-white/10 text-white border-white/5")} 
                onClick={toggleCamera}
            >
                {isCameraOff ? <VideoOff className="h-6 w-6" /> : <Video className="h-6 w-6" />}
            </Button>
            <div className="w-px h-10 bg-white/10 mx-2" />
            <Button 
              variant="destructive" 
              size="lg" 
              className="h-20 w-20 rounded-full shadow-[0_0_40px_rgba(239,68,68,0.3)] transition-transform hover:scale-105 active:scale-95" 
              onClick={hangUp}
            >
                <PhoneOff className="h-8 w-8" />
            </Button>
        </div>
    </div>
  );
}
