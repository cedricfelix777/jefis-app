# 14 | RTDB Pulse Nodes

High-frequency synchronization nodes for sub-50ms latency. All nodes utilize `onValue` streams for real-time UI updates.

## 1. MULTIPLAYER GAMING (/games/{type}/{room})
- `gameState`: JSON object containing full board/deck/grid state.
- `turn`: Current player UID (String).
- `status`: 'waiting' | 'ready' | 'playing' | 'finished'.
- `history`: Array of last 5 move objects for undo/rewind logic.
- `players`: Map of `{ uid: { name, avatar, symbol, score, status } }`.

## 2. LIVE AUCTION TICKERS (/auctions/{id})
- `currentBid`: Atomic integer (Incremented via `rtdbIncrement`).
- `highestBidder`: Map of `{ uid, name, avatar }`.
- `timerEnd`: Unix timestamp. Auto-extends by 30s if bid occurs in final 10s.
- `viewerCount`: Number of active stream subscribers.
- `bidHistory`: Chronological map of `{ timestamp: { userId, amount } }`.

## 3. INTERACTION COUNTERS (/counters/{id})
- `likesCount`: Real-time like pulse. Optimistic UI updates with RTDB sync.
- `viewsCount`: Real-time view tracking (Batched every 20s from client).
- `commentsCount`: Total engagament node count.

## 4. ONLINE PRESENCE (/presence/{uid})
- `online`: Boolean state.
- `lastSeen`: Server-side timestamp node.
- `platform`: 'web' | 'android' | 'ios'.

## 5. AI CACHE (/ai_cache/{queryHash})
- `response`: String (Capped at < 3 sentences).
- `timestamp`: Creation time for TTL purging.

## 6. TALK ROOM SIGNALS (/talkRoomStates/{roomId})
- `handRaised`: Map of `{ uid: { name, timestamp } }` for speaker queue.
- `activeSpeakers`: Array of UIDs for UI highlight ring triggers.