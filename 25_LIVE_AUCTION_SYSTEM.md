# 25 | Live Video Auction System (High-Velocity Node)

## 1. CORE ARCHITECTURE
- **Broadcaster**: LiveKit SFU (9:16 vertical).
- **Bidding**: RTDB Pulse (/auctions/{id}).
- **Escrow**: Firestore archival of winning bids.

## 2. BIDDING LOGIC
- **Minimum Step**: Users must bid `currentBid + bidIncrement`.
- **Anti-Sniping**: Bid in final 10s -> Extend timer by 30s.