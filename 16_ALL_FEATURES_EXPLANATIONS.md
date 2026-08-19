# 16 | All Features: High-Fidelity Technical Breakdown

## 1. UNIFIED MARKETPLACE (Commerce Node)
- **Architecture**: 2-column mobile grid. 4:3 Aspect Ratio cards.
- **Key Components**:
  - **Price-Overlay**: Top-left monospace tag with backdrop blur (#09090B/0.8).
  - **Featured Node**: Primary border glow (#D9480F) with "Promoted" pulse.
  - **Quick-Message**: 1-tap message CTA linking directly to a private chat node.
- **B2B RFQ**: Professional Quotation request system attached to service/bulk listings.

## 2. IMMERSIVE REELS (Video Node)
- **Viewport**: 100vh full-screen. Total unmount of Hub bars.
- **Sliding Window**: RAM management hydrating only `Active ± 1` nodes.
- **Interactions**:
  - **Double-Tap**: Increments RTDB `likesCount` + `ElasticOut` scale animation.
  - **Right Action Column**: Translucent stack [Like, Comment, Share, AI-Assist].

## 3. SOCIALIZE HUB (Community Node)
- **3-Tier Structure**:
  - **Connect**: Real-time Talk Rooms (LiveKit) and 72h Discussion Nodes.
  - **Discover**: Interests-weighted mixed feed and New Member Carousel.
  - **Community**: Permanent Public Groups with banner art and member signals.
- **Stories**: 24-hour ephemeral image/video transmissions with a 5s auto-timer.

## 4. MESSAGING HUB (Signal Node)
- **3-Tier Structure**:
  - **Direct**: Encrypted 1-on-1 chat history.
  - **Groups**: Collaboration nodes with professional toolbox integration.
  - **Calls**: Log of incoming/outgoing WebRTC media signals.
- **P2P Calling**: Native LiveKit SFU pipeline for audio and video transmissions.
- **Interaction**: Swipe-right to reply; long-press for emoji reactions.

## 5. LIVE VIDEO AUCTIONS (Velocity Node)
- **Broadcaster**: LiveKit SFU (9:16 Vertical).
- **Spectator UI**:
  - **RTDB Bidding**: < 20ms feedback pulse on current high bid.
  - **Anti-Sniping**: Timer auto-extends by 30s if a bid occurs in the final 10s.

## 6. RECRUITMENT NODE (Job Board)
- **Eligibility Guard**: Automated check matching User Profile vs. Posting Criteria.
- **Application Node**: Encrypted document upload (PDF) with real-time sync.