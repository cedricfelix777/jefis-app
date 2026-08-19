# 25 | Live Video Auction System (High-Velocity Node)

## 1. MEDIA ARCHITECTURE
- **Broadcaster**: LiveKit SFU (9:16 Vertical Viewport). Host publishes video/audio tracks.
- **Spectator UI**: Unified unmounting of hub bars. Immersive 100vh overlay with translucent interaction layers.
- **Stability**: Adaptive bitrate tiers (720p to 360p) managed by LiveKit to ensure 60FPS on low-tier hardware.

## 2. BIDDING LOGIC (RTDB PULSE)
- **Path**: `/auctions/{id}` in Realtime Database.
- **Atomic Bid**: Users increment `currentBid` using `ServerValue.increment()`.
- **Min. Step**: Enforced via client logic: `newBid >= currentBid + bidIncrement`.
- **Anti-Sniping**: If a bid occurs in the final 10 seconds of the auction, the `timerEnd` is automatically extended by 30 seconds to prevent "last-second stealing".

## 3. UI/UX COMPONENTS
- **Bid Ticker**: Horizontal marquee of recent bids with avatar pulses.
- **Live Badge**: Red pulsating icon with active viewer counter.
- **Action Column**: Stacked buttons for [Quick Bid (+1K), Custom Bid, Assist, Share].
- **Winner Reveal**: Full-screen "Hammer Down" animation pulse with primary #D9480F confetti.

## 4. POST-AUCTION FLOW
- **Winner Handshake**: Successful winning bid is moved from RTDB to Firestore `auctions/{id}/winning_bid`.
- **Escrow**: Integrated balance lock in Jefis Wallet until item verification is confirmed by both parties.