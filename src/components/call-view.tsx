
'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { 
  doc, 
  onSnapshot, 
  updateDoc, 
  collection, 
  addDoc, 
  getDoc, 
  serverTimestamp 
} from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Mic, MicOff, PhoneOff, Video, VideoOff, Loader2, Zap, ShieldCheck, X } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { servers } from '@/lib/webrtc';

interface CallViewProps {
  callId: string;
}

/**
 * @fileOverview Native WebRTC P2P Call Node.
 * Replaces paid SDKs with direct browser APIs and Firestore signaling.
 * Optimized for 1-on-1 high-fidelity transmissions.
 */
export function CallView({ callId }: CallViewProps) {
  const router = useRouter();
  const { firestore, user } = useFirebase() || {};
  const { toast } = useToast();
  
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [callStatus, setCallStatus] = useState<'connecting' | 'active' | 'ended'>('connecting');

  const pc = useRef<RTCPeerConnection | null>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const localStream = useRef<MediaStream | null>(null);

  const callDocRef = useMemoFirebase(() => (firestore && callId ? doc(firestore, 'calls', callId) : null), [firestore, callId]);
  const { data: callDoc } = useDoc<any>(callDocRef);

  useEffect(() => {
    if (!firestore || !user || !callId) return;

    const setupWebRTC = async () => {
      pc.current = new RTCPeerConnection(servers);

      // 1. Get local media node
      try {
        localStream.current = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });

        if (localVideoRef.current) {
          localVideoRef.current.srcObject = localStream.current;
        }

        localStream.current.getTracks().forEach((track) => {
          pc.current?.addTrack(track, localStream.current!);
        });
      } catch (err) {
        toast({ variant: 'destructive', title: "Hardware Error", description: "Could not access camera or mic." });
        return;
      }

      // 2. Handle remote streams
      pc.current.ontrack = (event) => {
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = event.streams[0];
          setCallStatus('active');
        }
      };

      // 3. Signaling Logic
      const isCaller = user.uid === callDoc?.callerId;

      if (isCaller) {
        // Caller Node: Create Offer
        pc.current.onicecandidate = (event) => {
          if (event.candidate) {
            const candRef = collection(firestore, 'calls', callId, 'offerCandidates');
            addDoc(candRef, event.candidate.toJSON());
          }
        };

        const offerDescription = await pc.current.createOffer();
        await pc.current.setLocalDescription(offerDescription);

        await updateDoc(callDocRef!, {
          offer: {
            type: offerDescription.type,
            sdp: offerDescription.sdp,
          }
        });

        // Listen for Answer
        onSnapshot(callDocRef!, (snapshot) => {
          const data = snapshot.data();
          if (!pc.current?.currentRemoteDescription && data?.answer) {
            const answerDescription = new RTCSessionDescription(data.answer);
            pc.current?.setRemoteDescription(answerDescription);
          }
        });

        // Listen for Answer Candidates
        onSnapshot(collection(firestore, 'calls', callId, 'answerCandidates'), (snapshot) => {
          snapshot.docChanges().forEach((change) => {
            if (change.type === 'added') {
              pc.current?.addIceCandidate(new RTCIceCandidate(change.doc.data()));
            }
          });
        });
      } else {
        // Callee Node: Create Answer
        pc.current.onicecandidate = (event) => {
          if (event.candidate) {
            const candRef = collection(firestore, 'calls', callId, 'answerCandidates');
            addDoc(candRef, event.candidate.toJSON());
          }
        };

        const offerDescription = callDoc.offer;
        await pc.current.setRemoteDescription(new RTCSessionDescription(offerDescription));

        const answerDescription = await pc.current.createAnswer();
        await pc.current.setLocalDescription(answerDescription);

        await updateDoc(callDocRef!, {
          answer: {
            type: answerDescription.type,
            sdp: answerDescription.sdp,
          },
          status: 'answered'
        });

        // Listen for Offer Candidates
        onSnapshot(collection(firestore, 'calls', callId, 'offerCandidates'), (snapshot) => {
          snapshot.docChanges().forEach((change) => {
            if (change.type === 'added') {
              pc.current?.addIceCandidate(new RTCIceCandidate(change.doc.data()));
            }
          });
        });
      }
    };

    if (callDoc) setupWebRTC();

    return () => {
      localStream.current?.getTracks().forEach(t => t.stop());
      pc.current?.close();
    };
  }, [callDoc, firestore, user, callId, callDocRef]);

  const handleHangup = async () => {
    if (callDocRef) {
      await updateDoc(callDocRef, { status: 'ended', endedAt: serverTimestamp() });
    }
    router.push('/messages');
  };

  const toggleMic = () => {
    const enabled = !isMuted;
    localStream.current?.getAudioTracks().forEach(t => t.enabled = enabled);
    setIsMuted(!isMuted);
  };

  const toggleVideo = () => {
    const enabled = !isVideoOff;
    localStream.current?.getVideoTracks().forEach(t => t.enabled = enabled);
    setIsVideoOff(!isVideoOff);
  };

  if (!callDoc) return null;

  const otherParticipant = user?.uid === callDoc.callerId 
    ? { name: callDoc.receiverName, avatar: callDoc.receiverAvatar }
    : { name: callDoc.callerName, avatar: callDoc.callerAvatar };

  return (
    <div className="fixed inset-0 bg-[#050505] z-[1000] flex flex-col overflow-hidden font-sans animate-in fade-in duration-700">
        <header className="p-8 flex items-center justify-between z-50 bg-gradient-to-b from-black/80 to-transparent">
            <div className="flex items-center gap-4">
                <div className="relative">
                    <Avatar className="h-12 w-12 border-2 border-primary/20 shadow-xl">
                        <AvatarImage src={otherParticipant.avatar} className="object-cover" />
                        <AvatarFallback className="bg-zinc-800 text-white font-black italic">{otherParticipant.name?.[0]}</AvatarFallback>
                    </Avatar>
                    <div className="absolute -bottom-1 -right-1 bg-primary p-1 rounded-lg animate-pulse">
                        <Zap className="h-2.5 w-2.5 text-white fill-current" />
                    </div>
                </div>
                <div className="text-left">
                    <h2 className="text-white font-black italic uppercase tracking-tighter text-xl leading-none">{otherParticipant.name}</h2>
                    <div className="flex items-center gap-2 mt-1.5">
                        <ShieldCheck className="h-3 w-3 text-primary" />
                        <span className="text-[8px] font-black uppercase text-white/40 tracking-widest">
                            {callStatus === 'active' ? 'End-to-End Encrypted Node' : 'Initializing Signal...'}
                        </span>
                    </div>
                </div>
            </div>
            <Button variant="ghost" size="icon" className="rounded-full text-white bg-white/5 hover:bg-white/10" onClick={handleHangup}>
                <X className="h-6 w-6" />
            </Button>
        </header>

        <main className="flex-1 relative bg-black flex items-center justify-center">
            {/* Remote Feed */}
            <video 
                ref={remoteVideoRef} 
                autoPlay 
                playsInline 
                className="w-full h-full object-cover" 
            />
            
            {callStatus === 'connecting' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-zinc-900/50 backdrop-blur-sm">
                    <Loader2 className="h-10 w-10 animate-spin text-primary" />
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40">Establishing Handshake</p>
                </div>
            )}

            {/* Local Preview */}
            <div className="absolute bottom-32 right-6 w-32 aspect-[3/4] rounded-2xl overflow-hidden border-2 border-white/20 shadow-2xl z-50 bg-black ring-4 ring-black/20">
                <video 
                    ref={localVideoRef} 
                    autoPlay 
                    muted 
                    playsInline 
                    className={cn("h-full w-full object-cover", isVideoOff && "hidden")} 
                />
                {isVideoOff && (
                    <div className="h-full w-full flex items-center justify-center bg-zinc-800">
                        <VideoOff className="h-6 w-6 text-white/20" />
                    </div>
                )}
            </div>
        </main>

        <footer className="p-10 bg-zinc-900/90 backdrop-blur-2xl border-t border-white/5 flex flex-col items-center gap-6 pb-12">
            <div className="flex items-center gap-6">
                <Button 
                    variant={isMuted ? 'destructive' : 'outline'} 
                    size="icon" 
                    className="h-14 w-14 rounded-full border-white/10" 
                    onClick={toggleMic}
                >
                    {isMuted ? <MicOff /> : <Mic />}
                </Button>
                
                <Button 
                    variant="destructive" 
                    className="h-16 px-10 rounded-[1.8rem] font-black uppercase italic tracking-widest shadow-2xl gap-2 active:scale-95" 
                    onClick={handleHangup}
                >
                    <PhoneOff className="h-5 w-5" /> End Call
                </Button>

                <Button 
                    variant={isVideoOff ? 'destructive' : 'outline'} 
                    size="icon" 
                    className="h-14 w-14 rounded-full border-white/10" 
                    onClick={toggleVideo}
                >
                    {isVideoOff ? <VideoOff /> : <Video />}
                </Button>
            </div>
            <p className="text-[8px] font-black uppercase tracking-[0.4em] text-white/20">Jefis Secure P2P Node v2.1</p>
        </footer>
    </div>
  );
}
