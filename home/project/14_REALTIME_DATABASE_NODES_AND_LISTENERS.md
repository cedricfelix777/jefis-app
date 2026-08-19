# 14 | RTDB Pulse Nodes: High-Frequency Synchronization

The Realtime Database (RTDB) handles all high-velocity state changes to ensure sub-50ms latency. All nodes utilize `onValue` streams for immediate UI updates.

## 1. MULTIPLAYER GAMING (/games/{type}/{room})
- **`gameState`**: JSON object containing full board/deck/grid state. Updated atomically on valid move.
- **`turn`**: Current player UID (String). Triggers "Your Turn" haptic pulse.
- **`status`**: 'waiting' | 'ready' | 'playing' | 'finished'.
- **`history`**: Array of last 5 move objects for undo/rewind logic in solo modes.
- **`players`**: Map of `{ uid: { name, avatar, symbol, score, status } }`.
- **`gameChat`**: Ephemeral message queue purged upon `status == 'finished'`.

## 2. LIVE AUCTION TICKERS (/auctions/{id})
- **`currentBid`**: Atomic integer (Incremented via `rtdbIncrement`).
- **`highestBidderId`**: String. Used to display "You are the highest bidder" feedback.
- **`timerEnd`**: Unix timestamp. **Anti-Sniping Protocol**: Auto-extends by 30s if a bid occurs in the final 10s.
- **`viewerCount`**: Number of active LiveKit stream subscribers.
- **`bidHistory`**: Chronological map of `{ timestamp: { userId, amount } }` for real-time ticker tape.

## 3. INTERACTION COUNTERS (/counters/{id})
- **`likesCount`**: Real-time like pulse. Optimistic UI updates with RTDB sync before Firestore persistence.
- **`viewsCount`**: Real-time view tracking (Batched every 20s from client).
- **`commentsCount`**: Total engagement node count.

## 4. ONLINE PRESENCE (/presence/{uid})
- **`online`**: Boolean state.
- **`lastSeen`**: Server-side timestamp node.
- **`platform`**: 'web' | 'android' | 'ios'.
- **`heartbeat`**: Pinged every 30s to maintain active session node.

## 5. AI CACHE (/ai_cache/{queryHash})
- **`response`**: String (Capped at < 3 sentences).
- **`timestamp`**: Creation time for TTL purging.
- **`status`**: 'fresh' | 'cached'.

## 6. TALK ROOM SIGNALS (/talkRoomStates/{roomId})
- **`handRaised`**: Map of `{ uid: { name, timestamp } }` for speaker queue management.
- **`activeSpeakers`**: Array of UIDs for UI highlight ring triggers around avatars.
- **`micStatus`**: Map of `{ uid: boolean }` to display mute icons in the stage view.

## 7. CALL SIGNALING (/calls/{callId})
- **`status`**: 'offered' | 'answered' | 'rejected' | 'ended'.
- **`offer`**: RTCSessionDescription (JSON).
- **`answer`**: RTCSessionDescription (JSON).
- **`candidates`**: Collection of ICE candidates for P2P handshake.