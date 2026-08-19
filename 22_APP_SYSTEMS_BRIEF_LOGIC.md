# 22 | Ecosystem Systems: Brief Logic

## 1. IDENTITY & AUTH
- **Anonymous Entry**: `signInAnonymously()` triggers a transient user node.
- **Upgrade Path**: Converting Anonymous -> Permanent (Phone/Google) must merge existing Lifestyle archives.
- **Wallet**: Automatic zero-balance wallet creation for every node.

## 2. TRADE & SPATIAL
- **Geohash**: 110m privacy truncation for all location nodes.
- **Semantic Search**: Gemini-powered vector ranking for marketplace queries.
- **Bidding**: Atomic RTDB increments (< 20ms feedback).

## 3. MEDIA BROADCAST (LIVEKIT)
- **Live Talk**: Host publishes audio track; audience subscribes with `publish: false` for cost optimization.
- **Reels**: Sliding window (Active ± 2) maintains 60FPS scrolling.

## 4. MULTIPLAYER HANDSHAKE
- Room creation generates a 6-digit code.
- RTDB listener detects `player2` join and transitions status from `waiting` to `playing`.
- In-game chat signals are ephemeral and purged upon `room.status == 'finished'`.

## 5. OFFLINE PROTOCOL
- Lifestyle tools (Budgets, Notes) use IndexedDB for local-first entry.
- Background sync pulse triggers when `navigator.onLine == true`.