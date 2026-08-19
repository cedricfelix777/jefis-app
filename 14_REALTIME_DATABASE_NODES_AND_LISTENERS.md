# 14 | RTDB Pulse Nodes

## 1. AUCTIONS (`/auctions/{id}`)
- `currentBid`: Atomic Number.
- `timerEnd`: Unix Timestamp.
- `status`: 'active' | 'ended'.

## 2. GAMING (`/games/{type}/{room}`)
- `gameState`: Full board/deck JSON.
- `turn`: Player UID.
- `lastMoveAt`: Server Timestamp.

## 3. COUNTERS (`/counters/{id}`)
- `likesCount`, `views`, `commentsCount`.