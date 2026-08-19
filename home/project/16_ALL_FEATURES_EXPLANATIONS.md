# 16 | All Features: High-Fidelity Technical Breakdown

## 1. UNIFIED MARKETPLACE (Commerce Node)
- **Architecture**: 2-column high-density mobile grid (4:3 Aspect Ratio). 5-column on desktop.
- **Key Components**:
  - **Price-Tag**: Top-left monospace tag (`font-mono`) with backdrop blur (#09090B/0.8).
  - **Featured Node**: Primary border glow (#D9480F) with "Promoted" pulse animation.
  - **Explore Dropdown**: Gateway to Video Auctions, Bidding Grids, and the Job Board.
- **Interaction**: 1-tap message CTA linking directly to a private chat node.

## 2. IMMERSIVE REELS (Video Node)
- **Viewport**: 100vh full-screen edge-to-edge. **Total unmount** of BottomBar and TopBar.
- **RAM Windowing**: Hydrates only `Active ± 1` nodes. Distant nodes use `preload="none"`.
- **Transcoding**: Cloud Functions generate HLS tiers (360p, 480p, 720p) for adaptive streaming.
- **Interactions**:
  - **Double-Tap**: Increments RTDB `likesCount` + `ElasticOut` scale animation pulse.
  - **Right Actions**: Like, Comment (Drawer), Share, Assist (Estel AI).

## 3. SOCIALIZE HUB (Community Node)
- **3-Tier Structure**:
  - **Connect**: Real-time Talk Rooms (LiveKit) and 72h Discussion Nodes.
  - **Discover**: Personalized infinite feed weighted by interests (Score: 10) and following (Score: 5).
  - **Community**: Permanent Public Groups with banner art and member presence signals.
- **Stories**: 24-hour ephemeral moments with automated progress bars (5s per node).

## 4. MESSAGING HUB (Signal Node)
- **3-Tier Structure**:
  - **Direct**: Encrypted 1-on-1 chats with read receipts and typing signals.
  - **Groups**: Professional collaboration nodes with integrated Toolbox (Agendas, Budgets).
  - **Calls**: Native LiveKit SFU pipeline for P2P video and audio transmissions.
- **Interaction**: Swipe-right to reply; long-press for emoji reaction bar (SlideUp).

## 5. LIVE VIDEO AUCTIONS (Velocity Node)
- **Broadcaster**: LiveKit SFU (9:16 Vertical).
- **Bidding Logic**: 
  - Sub-50ms RTDB bidding ticker.
  - **Anti-Sniping**: Timer auto-extends by 30s if a bid occurs in the final 10s.
- **Escrow**: winning bid archived to Firestore `winning_bids` for administrative audit.

## 6. RECRUITMENT NODE (Job Board)
- **Infrastructure**: Postings archived after 7 days (TTL).
- **Eligibility Guard**: Automated profile match (Age, Location, Education) rendering Green/Amber signals.
- **Submission**: Encrypted PDF document upload to secure Storage vault.

## 7. GAMING ARENA (Pulse Node)
- **Engine**: WebGL/Canvas with RTDB state synchronization.
- **Games**: Turn-based multiplayer duels with integrated Battle Comms.
- **Recovery**: Explicit teardown of animation loops and canvas contexts on route exit.

## 8. LIFESTYLE SUITE (Productivity Cluster)
- **8-Tool Cluster**: Budgeting, Scheduler, Plans, Notes, Ops, Shopping, Progress, Appraisal.
- **Interconnect**: Automatic data bridging (e.g., Shopping "Bought" -> Budget Expense).
- **Offline**: IndexedDB primary write node with background cloud sync pulses.