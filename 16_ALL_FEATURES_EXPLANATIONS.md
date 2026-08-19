# 16 | All Features: High-Fidelity Technical Breakdown

## 1. UNIFIED MARKETPLACE (Commerce Node)
- **High-Density Feed**: 2 columns on mobile, 5 on desktop. 4:3 Aspect Ratio cards.
- **Key Components**:
  - **Price-Overlay**: Top-left monospace tag with backdrop blur.
  - **Verification Badge**: Bottom-left signal for audited merchants.
  - **Quick-Message**: Bottom-right floating icon for instant P2P signal.
- **Search Logic**: Combined Vector Embeddings (Semantic) + Geohash (Spatial) ranker.
- **Comments**: Flat-list inquiry system ("Availability?", "Location?") with owner-reply highlighting.

## 2. IMMERSIVE REELS (Video Node)
- **Sliding Window Protocol**: Only Active ± 2 nodes are hydrated in RAM. All others are unmounted to prevent hardware lock.
- **Interactions**:
  - **Double-Tap**: Triggers `rtdbIncrement` + `Curves.elasticOut` scale animation.
  - **Music Ticker**: Horizontal marquee of audio metadata.
  - **Action Column**: Vertical stack [Like, Comment, Share, AI-Assist].

## 3. SOCIALIZE HUB (Community Node)
- **Weighted Ranking**: Feed sorted by Interests (x10), Following (x5), and Recency (x2).
- **Stories**: 24-hour ephemeral nodes with a 5s auto-progression timer and "Unseen Signal" glow.
- **Search**: Fuzzy local search via Fuse.js for handles, tags, and content nodes.
- **Comments**: Threaded logic (1-level nest) with @mention quick-replies.

## 4. LIVE VIDEO AUCTIONS (Velocity Node)
- **Broadcaster**: LiveKit SFU (9:16 Vertical).
- **Spectator UI**:
  - **RTDB Bidding**: < 20ms feedback on `/auctions/{id}/currentBid`.
  - **Quick-Bid Pills**: Standardized increments (+1K, +5K, +10K TZS).
  - **Anti-Sniping**: Timer auto-extends by 30s if bid occurs in final 10s.

## 5. RECRUITMENT NODE (Job Board)
- **Eligibility Guard**: Automated check matching User Profile vs. Posting Criteria (Age, Education, Location).
- **Application Node**: Dynamic file upload (PDF/DOCX) with 5MB ceiling and real-time progress pulse.
- **Poster Dashboard**: Exclusive view for recruiters to review talent and download encrypted documents.

## 6. NOTIFICATION HUB (Activity Node)
- **Hybrid Sync**: FCM (Push Alerts) + Firestore (Archive) + RTDB (Real-time Badge Pulse).
- **Priority Channels**: High (Bids, Applications, DMs), Normal (Likes, Follows).