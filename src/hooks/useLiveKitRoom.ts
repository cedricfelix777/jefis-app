"use client";

import { useEffect, useCallback, useRef } from 'react';
import { 
    Room, 
    RoomEvent, 
    VideoPresets, 
    Track, 
    Participant, 
} from 'livekit-client';
import { generateLiveKitToken } from '@/app/actions/livekit';
import { useAudioRoomStore } from '@/lib/audio-room-store';
import { useFirebase } from '@/firebase';
import { useToast } from './use-toast';

/**
 * @fileOverview Hardened LiveKit Audio Engine Hook.
 * Features: Clean unmount logic and window-based network reconnection handlers.
 */

export function useLiveKitRoom(roomId: string, initialRole: 'host' | 'speaker' | 'listener') {
    const { user } = useFirebase() || {};
    const { toast } = useToast();
    const roomRef = useRef<Room | null>(null);

    const setRole = useAudioRoomStore(state => state.setRole);
    const setIsMuted = useAudioRoomStore(state => state.setIsMuted);
    const setParticipants = useAudioRoomStore(state => state.setParticipants);
    const setActiveSpeakers = useAudioRoomStore(state => state.setActiveSpeakers);

    const leave = useCallback(async () => {
        if (roomRef.current) {
            // Clean unmount: disconnect and purge listeners
            roomRef.current.removeAllListeners();
            await roomRef.current.disconnect();
            roomRef.current = null;
        }
    }, []);

    const connect = useCallback(async () => {
        if (!user || !roomId) return;
        
        // Ensure previous node is purged
        await leave();

        try {
            const { token, serverUrl } = await generateLiveKitToken({
                roomName: roomId,
                participantName: user.displayName || 'Member',
                participantIdentity: user.uid,
                canPublish: initialRole !== 'listener',
                canSubscribe: true
            });

            const room = new Room({
                adaptiveStream: true,
                dynacast: true,
                publishDefaults: {
                    audioPreset: { maxBitrate: 20000 }
                }
            });

            roomRef.current = room;

            room
                .on(RoomEvent.ParticipantConnected, () => setParticipants([...room.remoteParticipants.values()]))
                .on(RoomEvent.ParticipantDisconnected, () => setParticipants([...room.remoteParticipants.values()]))
                .on(RoomEvent.ActiveSpeakersChanged, (speakers) => {
                    setActiveSpeakers(speakers.map(s => s.identity));
                })
                .on(RoomEvent.TrackSubscribed, (track) => {
                    if (track.kind === Track.Kind.Audio) {
                        track.attach();
                    }
                })
                .on(RoomEvent.Disconnected, () => {
                    setParticipants([]);
                    setActiveSpeakers([]);
                });

            await room.connect(serverUrl, token);
            setParticipants([...room.remoteParticipants.values()]);
            setRole(initialRole);

            if (initialRole !== 'listener') {
                await room.localParticipant.setMicrophoneEnabled(true);
                setIsMuted(false);
            }

            toast({ title: "Neural Link Established 🎙️" });
        } catch (error) {
            console.error("LiveKit Sync Failure:", error);
            toast({ variant: 'destructive', title: "Signal Lost", description: "Reconnecting..." });
        }
    }, [user, roomId, initialRole, setParticipants, setActiveSpeakers, setRole, setIsMuted, toast, leave]);

    const toggleMute = async () => {
        const lp = roomRef.current?.localParticipant;
        if (lp) {
            const enabled = !lp.isMicrophoneEnabled;
            await lp.setMicrophoneEnabled(enabled);
            setIsMuted(!enabled);
        }
    };

    useEffect(() => {
        connect();

        // High-Fidelity Reconnection Protocol
        const handleOnline = () => {
            toast({ title: "Network Restored", description: "Synchronizing audio node..." });
            connect();
        };

        window.addEventListener('online', handleOnline);
        return () => {
            window.removeEventListener('online', handleOnline);
            leave();
        };
    }, [connect, leave, toast]);

    return { toggleMute, leave, room: roomRef.current };
}