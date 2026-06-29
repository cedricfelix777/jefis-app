'use client';

import { useEffect, useCallback, useRef } from 'react';
import { 
    Room, 
    RoomEvent, 
    VideoPresets, 
    Track, 
    Participant, 
    RemoteParticipant,
    LocalParticipant,
    DataPacket_Kind
} from 'livekit-client';
import { generateLiveKitToken } from '@/app/actions/livekit';
import { useAudioRoomStore } from '@/lib/audio-room-store';
import { useFirebase } from '@/firebase';
import { useToast } from './use-toast';

/**
 * @fileOverview React 19 Audio Engine Hook.
 * Glues LiveKit SFU events to the Zustand ecosystem store.
 */

export function useLiveKitRoom(roomId: string, initialRole: 'host' | 'speaker' | 'listener') {
    const { user } = useFirebase() || {};
    const { toast } = useToast();
    const roomRef = useRef<Room | null>(null);

    const setRole = useAudioRoomStore(state => state.setRole);
    const setIsMuted = useAudioRoomStore(state => state.setIsMuted);
    const setParticipants = useAudioRoomStore(state => state.setParticipants);
    const setActiveSpeakers = useAudioRoomStore(state => state.setActiveSpeakers);
    const updateAudioLevel = useAudioRoomStore(state => state.updateAudioLevel);

    const connect = useCallback(async () => {
        if (!user || !roomId) return;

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
                    audioPreset: VideoPresets.h90 // High fidelity audio
                }
            });

            roomRef.current = room;

            // 1. Event Listeners
            room
                .on(RoomEvent.ParticipantConnected, () => setParticipants([...room.participants.values()]))
                .on(RoomEvent.ParticipantDisconnected, () => setParticipants([...room.participants.values()]))
                .on(RoomEvent.ActiveSpeakersChanged, (speakers) => {
                    setActiveSpeakers(speakers.map(s => s.identity));
                })
                .on(RoomEvent.TrackSubscribed, (track, publication, participant) => {
                    if (track.kind === Track.Kind.Audio) {
                        track.attach();
                    }
                })
                .on(RoomEvent.DataReceived, (payload, participant) => {
                    const data = JSON.parse(new TextDecoder().decode(payload));
                    // Handle custom ecosystem signals
                });

            // 2. Connect to SFU
            await room.connect(serverUrl, token);
            setParticipants([...room.participants.values()]);
            setRole(initialRole);

            if (initialRole !== 'listener') {
                await room.localParticipant.setMicrophoneEnabled(true);
                setIsMuted(false);
            }

            toast({ title: "Neural Link Established 🎙️" });
        } catch (error) {
            console.error("LiveKit Sync Failure:", error);
            toast({ variant: 'destructive', title: "Signal Lost", description: "Could not connect to audio SFU." });
        }
    }, [user, roomId, initialRole, setParticipants, setActiveSpeakers, setRole, setIsMuted, toast]);

    const toggleMute = async () => {
        const lp = roomRef.current?.localParticipant;
        if (lp) {
            const enabled = !lp.isMicrophoneEnabled;
            await lp.setMicrophoneEnabled(enabled);
            setIsMuted(!enabled);
        }
    };

    const leave = async () => {
        await roomRef.current?.disconnect();
        roomRef.current = null;
    };

    useEffect(() => {
        connect();
        return () => { leave(); };
    }, [connect]);

    return { toggleMute, leave, room: roomRef.current };
}
