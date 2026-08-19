# 16 | All Features: Detailed Architecture

## 1. UNIFIED MARKETPLACE (Trade Node)
- **Grid**: 2-column mobile high-density (4:3 ratio).
- **Logic**: Geofire-based spatial discovery + Semantic Vector search.
- **Quotation (RFQ)**: B2B portal for specialized commercial inquiries.

## 2. IMMERSIVE REELS (Media Node)
- **Viewport**: 9:16 Full-Screen vertical.
- **Performance**: 4-node sliding window (Active +/- 2 nodes hydrated).
- **Like Pulse**: Double-tap trigger on RTDB counter.

## 3. LIVE VIDEO AUCTIONS (Velocity Node)
- **Engine**: LiveKit SFU + RTDB Bidding Pulse.
- **Anti-Sniping**: Auto-extend timer by 30s if bid occurs in final 10s.
- **Overlay**: Floating "Quick Bid" pills and live ticker.

## 4. JOB BOARD (Recruitment Node)
- **Flow**: Multi-step creation -> Eligibility Audit -> Applicant Dashboard.
- **TTL**: Auto-pruning of expired postings based on Firestore timestamp.

## 5. SOCIALIZE HUB (Community Node)
- **GIS Feed**: Geohash-ranked posts and stories.
- **Discussions**: 72-hour ephemeral topic chatrooms.
- **Live Talk**: Real-time audio broadcasting with role-based moderation.

## 6. LIFESTYLE SUITE (Productivity Node)
- **Ledger**: Multi-currency TZS/USD normalization.
- **Scheduler**: Lead-time alarms and Note-Bridge integration.
- **Smart Notes**: Folder-based knowledge archive with offline sync.