'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { doc, collection, onSnapshot, updateDoc, writeBatch, getDocs, serverTimestamp, addDoc, Unsubscribe } from 'firebase/firestore';
import { useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { servers } from '@/lib/webrtc';
import { Button } from '@/components/ui/button';
import { Mic, MicOff, PhoneOff, Video, VideoOff } from 'lucide-react';
import { Card } from './ui/card';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Skeleton } from './ui/skeleton';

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
  const callDocRef = useMemoFirebase(() => (firestore && callId ? doc(firestore, 'calls', callId) : null), [firestore, callId]);
  const { data: callDoc, isLoading } = useDoc<Call>(callDocRef);

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteStreamRef = useRef<MediaStream | null>(null);

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);

  const hangUp = useCallback(async (isUnmounting = false) => {
    if (pcRef.current) {
      pcRef.current.close();
      pcRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
      localStreamRef.current = null;
    }
    
    if (firestore && callId && !isUnmounting && callDoc?.status !== 'ended') {
        const currentCallDocRef = doc(firestore, 'calls', callId);
        updateDocumentNonBlocking(currentCallDocRef, { status: 'ended', endedAt: serverTimestamp() });

        const callerCandidates = collection(firestore, 'calls', callId, 'callerCandidates');
        const receiverCandidates = collection(firestore, 'calls', callId, 'receiverCandidates');
        
        try {
            const batch = writeBatch(firestore);
            const callerSnaps = await getDocs(callerCandidates);
            callerSnaps.forEach(doc => batch.delete(doc.ref));
            const receiverSnaps = await getDocs(receiverCandidates);
            receiverSnaps.forEach(doc => batch.delete(doc.ref));
            await batch.commit();
        } catch (error) {
            console.error("Error cleaning up candidates:", error);
        }
    }
    
    router.push('/messages');
  }, [firestore, callId, router, callDoc?.status]);


  useEffect(() => {
    if (!firestore || !user || !callId || !callDoc) return;

    // Initialize peer connection
    if (!pcRef.current) {
        pcRef.current = new RTCPeerConnection(servers);
    }
    
    // Setup media
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then(stream => {
        localStreamRef.current = stream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
        stream.getTracks().forEach(track => {
          if (pcRef.current?.getSenders().find(s => s.track?.kind === track.kind)) return;
          pcRef.current?.addTrack(track, stream);
        });
      }).catch(err => console.error("getUserMedia error:", err));

    pcRef.current.ontrack = event => {
      remoteStreamRef.current = event.streams[0];
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = event.streams[0];
      }
    };
    
    pcRef.current.onicecandidate = event => {
        if (event.candidate) {
            const isCaller = callDoc?.callerId === user.uid;
            const candidateCollection = collection(firestore, 'calls', callId, isCaller ? 'callerCandidates' : 'receiverCandidates');
            addDoc(candidateCollection, event.candidate.toJSON());
        }
    };

    // Caller creates offer
    if (callDoc.callerId === user.uid && callDoc.status === 'offered' && !callDoc.offer) {
      pcRef.current.createOffer().then(offer => {
        pcRef.current?.setLocalDescription(offer);
        updateDoc(doc(firestore, 'calls', callId), { offer: offer.toJSON() });
      });
    }

    // Receiver creates answer
    if (callDoc.receiverId === user.uid && callDoc.status === 'offered' && callDoc.offer && !callDoc.answer) {
      pcRef.current.setRemoteDescription(new RTCSessionDescription(callDoc.offer)).then(() => {
        pcRef.current?.createAnswer().then(answer => {
          pcRef.current?.setLocalDescription(answer);
          updateDoc(doc(firestore, 'calls', callId), { answer: answer.toJSON(), status: 'answered' });
        });
      });
    }

    // Connection established, set remote description for caller
    if (callDoc.callerId === user.uid && callDoc.status === 'answered' && callDoc.answer && pcRef.current.currentRemoteDescription?.type !== 'answer') {
        const answerDescription = new RTCSessionDescription(callDoc.answer);
        pcRef.current.setRemoteDescription(answerDescription);
    }

    if (callDoc.status === 'ended' || callDoc.status === 'rejected' || callDoc.status === 'missed') {
        hangUp();
    }
    
    // Listen for ICE candidates
    const isCaller = callDoc.callerId === user.uid;
    const remoteCandidatesCollection = collection(firestore, 'calls', callId, isCaller ? 'receiverCandidates' : 'callerCandidates');
    
    let unsubscribeCandidates: Unsubscribe;

    unsubscribeCandidates = onSnapshot(
        remoteCandidatesCollection, 
        (snapshot) => {
            snapshot.docChanges().forEach((change) => {
                if (change.type === "added") {
                    const candidate = new RTCIceCandidate(change.doc.data());
                    pcRef.current?.addIceCandidate(candidate);
                }
            });
        },
        (error) => {
            console.warn("ICE candidates listener handled an error gracefully:", error);
        }
    );

    return () => {
      if (typeof unsubscribeCandidates === 'function') {
        unsubscribeCandidates();
      }
    };
  }, [firestore, user, callId, callDoc, hangUp]);

  useEffect(() => {
    // This is the cleanup function that will be called when the component unmounts.
    return () => {
        hangUp(true);
    };
  }, [hangUp]);
  
  const toggleMic = () => {
    localStreamRef.current?.getAudioTracks().forEach(track => {
        track.enabled = !track.enabled;
        setIsMicMuted(!track.enabled);
    });
  }
  
   const toggleCamera = () => {
    localStreamRef.current?.getVideoTracks().forEach(track => {
        track.enabled = !track.enabled;
        setIsCameraOff(!track.enabled);
    });
  }

  const otherParticipant = user?.uid === callDoc?.callerId 
    ? { name: callDoc?.receiverName, avatar: callDoc?.receiverAvatar }
    : { name: callDoc?.callerName, avatar: callDoc?.callerAvatar };

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center p-4">
        <video ref={remoteVideoRef} autoPlay playsInline className="h-full w-full object-cover absolute top-0 left-0" />
        
        <div className="absolute top-5 left-1/2 -translate-x-1/2 z-20">
            {(isLoading || callDoc?.status === 'offered') && (
                <Card className="p-4 flex items-center gap-4 bg-background/80">
                    {isLoading ? <Skeleton className="h-10 w-10 rounded-full" /> : <Avatar><AvatarImage src={otherParticipant.avatar} /><AvatarFallback>{otherParticipant.name?.charAt(0)}</AvatarFallback></Avatar>}
                    <div>
                        <p className="font-semibold">{isLoading ? <Skeleton className="h-5 w-24"/> : otherParticipant.name}</p>
                        <p className="text-sm text-muted-foreground">{isLoading ? 'Connecting...' : 'Calling...'}</p>
                    </div>
                </Card>
            )}
        </div>

        <video ref={localVideoRef} autoPlay playsInline muted className="h-48 w-36 rounded-lg object-cover absolute top-5 right-5 z-20 border-2 border-white/50" />

        <div className="absolute bottom-10 z-20 flex items-center gap-4">
            <Button variant="secondary" size="lg" className="rounded-full h-16 w-16" onClick={toggleMic}>
                {isMicMuted ? <MicOff /> : <Mic />}
            </Button>
             <Button variant="secondary" size="lg" className="rounded-full h-16 w-16" onClick={toggleCamera}>
                {isCameraOff ? <VideoOff /> : <Video />}
            </Button>
            <Button variant="destructive" size="lg" className="rounded-full h-16 w-16" onClick={() => hangUp(false)}>
                <PhoneOff />
            </Button>
        </div>
    </div>
  );
}
