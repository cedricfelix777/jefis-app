# 16 | All Features: High-Fidelity Technical Breakdown

## 1. UNIFIED MARKETPLACE (Commerce Node)
- **Feed Features**: 
  - **Hybrid Search**: Combines Gemini Vector Embeddings for semantic intent and Geohashes for spatial proximity.
  - **Pagination**: limit(24) + Cursor-based `startAfter` to ensure sub-200ms load times.
- **Component Geometry**: 
  - **4:3 Card Node**: High-density grid optimized for mobile scrolling.
  - **Key Components**: Price-Overlay (Top Left), Featured Badge (Top Right), Verified Merchant Seal (Bottom Right), Atomic Interaction Counter (Bottom Left).
- **Comments System**: 
  - **Context**: Transaction-focused inquiries (e.g., "Available?", "Location?").
  - **Structure**: Flat list with admin-pinned answers.

## 2. IMMERSIVE REELS (Video Node)
- **Viewport**: Strict 9:16 Full-Screen vertical. Total unmount of all nav bars for immersive focus.
- **Performance**: **4-Node Sliding Window Protocol** (Active ± 2 nodes hydrated; others unmounted from RAM).
- **Interactions**:
  - **Double-Tap**: Triggers `RTDB.increment` on `likesCount` + `Curves.elasticOut` scale animation.
  - **Reels Music Ticker**: Horizontal marquee showing verified audio nodes.
  - **Action Stack**: Vertical column on the right for Like, Comment, Share, and "Estel Assist".

## 3. SOCIALIZE HUB (Community Node)
- **Socialize Feed**:
  - **Weighted Ranking**: Prioritizes content based on User Interests (Score: 10), Following Status (Score: 5), and Recency (Score: 2).
  - **Weighted Search**: Local Fuse.js indexing of handles, tags, and content nodes.
- **Components**:
  - **Social Post Card**: Supports multi-image carousels with "Snap-Start" alignment.
  - **Stories Bar**: Horizontal 24h ephemeral nodes with "Unseen Signal" border glow.
- **Comments System**: 
  - **Threaded Logic**: Supports 1-level nested replies.
  - **Quick Replies**: Contextual chips for instant community endorsement.

## 4. LIVE VIDEO AUCTIONS (Velocity Node)
- **Broadcaster Node**: LiveKit SFU (Publisher) with 9:16 vertical video track.
- **Spectator UI**:
  - **Bidding Pulse**: RTDB listener at `/auctions/{id}/currentBid`.
  - **Quick Bid Pills**: Standardized increments (+1K, +5K, +10K TZS).
  - **Anti-Sniping**: Auto-extend timer by 30s if bid occurs in final 10s.

## 5. NOTIFICATION PANEL (Activity Node)
- **Logic**: FCM (Push) + Firestore (Archive).
- **Features**: 
  - **Real-time Badge**: Updated via RTDB pulse in TopBar.
  - **Channel Priority**: High (Bids/Inquiries), Normal (Likes/Follows).
  - **Group Grouping**: Combines multiple likes on a single post into a single "Pulse Update".