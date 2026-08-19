# 16 | All Features: Detailed Architecture

## 1. UNIFIED MARKETPLACE
- **Grid**: 2-col mobile, 4:3 ratio. 48px radius.
- **Explore**: Contextual entry point for Jobs and Video Auctions.
- **Logic**: Geofire-based spatial discovery.

## 2. IMMERSIVE REELS
- **Viewport**: 9:16 Full-Screen. 
- **Performance**: 4-node sliding window unmounting protocol.

## 3. LIVE VIDEO AUCTIONS
- **Engine**: LiveKit SFU + RTDB Bidding Pulse.
- **UI**: Floating overlay with Quick-Bid pills.

## 4. JOB BOARD
- **Logic**: Eligibility verification node + TTL auto-expiry.
- **Workflow**: Multi-step creation -> Applicant Dashboard.

## 5. SOCIALIZE HUB
- **GIS Feed**: Geohash-ranked posts and stories.
- **Interactions**: Threaded comments with AI moderation.