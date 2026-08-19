
# 14 | Realtime Database (RTDB) Pulse Nodes

RTDB is the high-velocity interaction layer of the Jefis Ecosystem. It handles all transient states with <50ms latency.

## 1. MULTIPLAYER ARENA (`/games/{type}/{roomCode}`)
Used for Checkers, Last Card, and X/O duels.
```json
{
  "gameState": {
    "board": ["X", null, "O", "..."],
    "turn": "user_uid_123",
    "status": "playing",
    "lastMoveAt": 1739456789
  },
  "players": {
    "uid1": { "name": "Babu", "symbol": "X", "online": true },
    "uid2": { "name": "Estel_Pro", "symbol": "O", "online": true }
  },
  "config": { "difficulty": "Hard", "timer": 15 }
}
```

## 2. LIVE AUCTION TICKER (`/auctions/{auctionId}`)
Real-time bidding pulse for Video Auctions.
```json
{
  "currentBid": 250000,
  "highestBidderId": "user_456",
  "highestBidderName": "Jefis_Trader",
  "timerEnd": 1739459999,
  "status": "active",
  "lastBidAt": { ".sv": "timestamp" }
}
```

## 3. COUNTER SYNC (`/counters/{targetId}`)
Decoupled counters to eliminate Firestore write costs.
- `likesCount`: Atomic increment node.
- `views`: Continuous view stream node.
- `commentsCount`: Total discussion nodes.

## 4. SPATIAL PULSE (`/active_spatial_nodes/{userId}`)
Ephemeral GIS presence.
```json
{
  "lat": -6.792,
  "lng": 39.208,
  "timestamp": 1739456789,
  "type": "member"
}
```

## 5. AUDIO ROOM STATES (`/talkRoomStates/{roomId}`)
- `handRaised`: `{ uid: { name, timestamp } }`
- `reactions`: `{ pulseId: { emoji, timestamp } }`
- `activeSpeaker`: `uid`
