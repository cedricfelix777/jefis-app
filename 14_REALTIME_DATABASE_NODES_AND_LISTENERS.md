# 14 | RTDB Nodes and Listeners

## 1. MULTIPLAYER GAMING (`/games/{gameType}/{roomCode}`)
- **Structure**: `gameState`, `turn`, `status`, `playersJoined`.
- **Listener**: Listen while index route active. `onDisconnect` handles room disposal.

## 2. COUNTER SYNC (`/counters/{targetId}`)
- **Fields**: `likesCount`, `views`, `commentsCount`.
- **Logic**: Use `increment()` atomic operator. UI updates in <20ms.

## 3. SPATIAL NODES (`/active_spatial_nodes/{userId}`)
- **Fields**: `lat`, `lng`, `timestamp`.
- **Logic**: Ephemeral presence. Refreshes every 60s if app in foreground.