# 16 | All Features: Detailed Architecture

## 1. UNIFIED MARKETPLACE (Trade Node)
- **Grid**: 2-column mobile high-density (4:3 ratio).
- **Listing Card**: Featured items get `#D9480F` borders. Shadow `12px`. Radius `48px`.
- **Logic**: Geofire-based spatial discovery + Semantic Vector search via Gemini embeddings.
- **Quotation (RFQ)**: B2B portal for specialized commercial inquiries attached to products.

## 2. IMMERSIVE REELS (Media Node)
- **Viewport**: 9:16 Full-Screen vertical. Unmounts all bars.
- **Performance**: 4-node sliding window (Active +/- 2 nodes hydrated). 
- **Auto-Play**: Trigger `video.play()` only when visibility > 80%.
- **Like Pulse**: Double-tap trigger on RTDB counter with scale animation.

## 3. LIVE VIDEO AUCTIONS (Velocity Node)
- **Engine**: LiveKit SFU + RTDB Bidding Pulse.
- **Anti-Sniping**: Auto-extend timer by 30s if bid occurs in final 10s.
- **Overlay**: Floating "Quick Bid" pills [+5K, +10K, +50K] and vertical live ticker.

## 4. JOB BOARD (Recruitment Node)
- **Flow**: Multi-step creation -> Eligibility Audit -> Applicant Dashboard.
- **TTL**: Auto-pruning of expired postings (7-day hard delete).
- **Eligibility**: Client-side check comparing `user.profession` vs `job.category`.

## 5. SOCIALIZE HUB (Community Node)
- **GIS Feed**: Geohash-ranked posts and stories.
- **Discussions**: 72-hour ephemeral topic chatrooms.
- **Live Talk**: Real-time audio broadcasting with role-based moderation (Host/Speaker/Listener).

## 6. LIFESTYLE SUITE (Productivity Node)
- **Ledger**: Multi-currency TZS/USD normalization.
- **Scheduler**: Lead-time alarms and Note-Bridge integration.
- **Smart Notes**: Folder-based knowledge archive with offline sync.
- **Appraisal**: NPV/IRR calculator with strategic "Accept/Reject" signal.

## 7. MESSAGES (Signal Node)
- **P2P**: End-to-end encrypted direct messaging.
- **Groups**: Public (Ecosystem searchable) vs Private nodes.
- **Calling**: WebRTC high-fidelity audio/video signals.