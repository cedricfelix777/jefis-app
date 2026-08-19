# 14 | RTDB Pulse Nodes

High-frequency synchronization nodes for sub-50ms latency. All nodes require `onValue` streams.

## 1. MULTIPLAYER GAMING (/games/{type}/{room})
- `gameState`: Full board/deck JSON object.
- `turn`: Current player UID.
- `status`: 'waiting' | 'playing' | 'finished'.
- `history`: List of last 5 moves for rewind logic.

## 2. LIVE AUCTION TICKERS (/auctions/{id})
- `currentBid`: Atomic integer (Incremented via `rtdbIncrement`).
- `timerEnd`: Unix timestamp (Dynamic extension logic).
- `viewerCount`: Number of active subscribers.
- `bids`: Map of `{ timestamp: { userId, amount } }`.

## 3. INTERACTION COUNTERS (/counters/{id})
- `likesCount`: Real-time like pulse.
- `viewsCount`: Real-time view tracking (Batched).
- `commentsCount`: Total engagement nodes.

## 4. ONLINE PRESENCE (/presence/{uid})
- `online`: Boolean state.
- `lastSeen`: Timestamp node.

## 5. AI CACHE (/ai_cache/{queryHash})
- `response`: String (Capped at 3 sentences).