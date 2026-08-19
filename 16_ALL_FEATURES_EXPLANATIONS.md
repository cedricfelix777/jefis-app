# 16 | All Features: Detailed Architecture

## 1. UNIFIED MARKETPLACE (Trade Node)
- **Grid**: 2-column mobile high-density (4:3 ratio).
- **Listing Card**: Featured items get `#D9480F` borders. Shadow `12px`. Radius `48px`.
- **Logic**: Geofire-based spatial discovery + Semantic Vector search via Gemini embeddings.

## 2. IMMERSIVE REELS (Media Node)
- **Viewport**: 9:16 Full-Screen vertical. Unmounts all bars.
- **Performance**: 4-node sliding window (Active ± 2 nodes hydrated). 
- **Auto-Play**: Trigger `video.play()` only when visibility > 80%.

## 3. LIVE VIDEO AUCTIONS (Velocity Node)
- **Engine**: LiveKit SFU + RTDB Bidding Pulse.
- **Anti-Sniping**: Auto-extend timer by 30s if bid occurs in final 10s.
- **Overlay**: Floating "Quick Bid" pills and vertical live ticker.

## 4. JOB BOARD (Recruitment Node)
- **Flow**: Multi-step creation -> Eligibility Audit -> Applicant Dashboard.
- **Eligibility**: Comparison node matching user profile vs job category.

## 5. SOCIALIZE HUB (Community Node)
- **GIS Feed**: Geohash-ranked posts and stories.
- **Discussions**: 72-hour ephemeral topic chatrooms.
- **Live Talk**: Real-time audio broadcasting.

## 6. LIFESTYLE SUITE (Productivity Node)
- **Logic**: Offline-first Ledger, Scheduler, and Smart Notes.
- **Interconnect**: Scheduler detect "Meeting" -> Prompt Smart Note creation.