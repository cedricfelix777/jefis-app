# 20 | Feed Systems: Pagination & Ranking

## 1. MARKETPLACE FEED (Hub 1)
- **Pagination**: Firestore `limit(24)` + `startAfter(lastDoc)`.
- **Ranking**: [Sponsored (10)] -> [Featured (5)] -> [Recency (2)].
- **Search**: Hybrid. Vector Embedding for semantic intent + Geohash for proximity (5km/10km/50km).
- **Optimistic UI**: Instant card loading from local archive cache.

## 2. REELS FEED (Hub 2)
- **System**: Immersive Vertical Loop.
- **Sliding Window Protocol**: 
  - Load: [Active - 1], [Active], [Active + 1], [Active + 2].
  - Unmount: Any node where Index < Active - 1.
- **Hydration**: Preload metadata only for [Active + 1]; Full buffer for [Active].

## 3. SOCIAL DISCOVERY (Hub 3)
- **System**: Weighted Tokenization.
- **Scoring**: Handle match (10), Hashtag match (5), Caption match (2).
- **Persistence**: Cached in SocializeStore (Zustand/LocalState) to eliminate re-fetch lag.

## 4. STORIES BAR (Ephemeral Pulse)
- **System**: Firestore `collectionGroup('stories')`.
- **Time Firewall**: Filter where `expiresAt` > `now`.
- **Transition**: Linear progress bar (7s per story).