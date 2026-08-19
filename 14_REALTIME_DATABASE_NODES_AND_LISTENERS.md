# 14 | RTDB Pulse Nodes

High-frequency synchronization nodes for sub-50ms latency.

## 1. MULTIPLAYER GAMING (/games/{type}/{room})
- `gameState`: Full board/deck JSON object.
- `turn`: Current player UID.
- `lastMoveAt`: Server timestamp.
- `status`: 'waiting' | 'playing' | 'finished'.

## 2. LIVE AUCTION TICKERS (/auctions/{id})
- `currentBid`: Atomic integer (Incremented via `rtdbIncrement`).
- `highestBidder`: UID of the top node.
- `timerEnd`: Unix timestamp (Dynamic extension logic).
- `viewerCount`: Number of active subscribers.

## 3. INTERACTION COUNTERS (/counters/{id})
- `likesCount`: Real-time like pulse.
- `viewsCount`: Real-time view tracking (Batched).
- `commentsCount`: Total engagement nodes.

## 4. ONLINE PRESENCE (/presence/{uid})
- `online`: Boolean state.
- `lastSeen`: Timestamp node.
- `platform`: 'android' | 'ios'.

## LISTENERS:
- All gaming nodes require `onValue` streams.
- Counters utilize atomic increments to eliminate Firestore costs.