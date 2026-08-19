# 25 | Live Video Auction System (High-Velocity Node)

## 1. CORE ARCHITECTURE (SFU + PULSE)
The auction system utilizes a hybrid network topology to minimize latency while keeping serverless costs near $0.

- **Broadcaster Node (LiveKit SFU)**: High-fidelity 9:16 vertical video transmission.
- **Bidding Node (Firebase RTDB)**: Pulse synchronization for bids and timers.
- **Archival Node (Cloud Firestore)**: Permanent record of winning bids and transaction history.

## 2. REAL-TIME DATA SCHEMA (RTDB)
Path: `/auctions/{auctionId}/`
```json
{
  "currentBid": 75000,
  "highestBidderId": "user_abc_123",
  "highestBidderName": "Jefis_Member",
  "timerEnd": 1715600000000,
  "bidIncrement": 5000,
  "viewerCount": 42,
  "status": "active" | "sold" | "expired"
}
```

## 3. DETERMINISTIC BIDDING LOGIC
- **Minimum Step**: Users can only bid `currentBid + bidIncrement`.
- **Anti-Sniping Protocol**: If a bid pulse is detected within the final 10 seconds of the `timerEnd`, the system automatically increments `timerEnd` by +30 seconds. This prevents automated bot-sniping and ensures fair community participation.
- **Escrow Handshake**: Upon `timerEnd`, the system locks the `currentBid`. The winner's Jefis Wallet node is checked for liquidity before the "Sold" signal is broadcast.

## 4. UI WIDGET TREE (Overlay Stack)
- **Level 1**: Full-Screen LiveKit Video Feed (9:16).
- **Level 2 (Blur 15px)**: Floating Header with "LIVE" pulse and Viewer Counter.
- **Level 3**: Vertical Bid Ticker (Bottom-Left) showing recent increments.
- **Level 4**: Tactical Action Card (Bottom-Right):
  - **Quick Bid Pills**: [+5K | +10K | +50K] for 1-tap participation.
  - **Hammer Down Button**: Primary CTA for custom bid input.

## 5. HARDWARE RECOVERY PROTOCOL
- **Strict Unmount**: Navigating away from the auction node MUST execute `room.disconnect()` and purge all video buffers from device RAM instantly.
- **Idle Suppression**: Stop all UI animations (pulse/glow) if the app is backgrounded.