
# 16 | All Features: Detailed Architecture

## 1. UNIFIED MARKETPLACE (Hub 1)
- **Nature**: High-density commerce grid (4:3 ratio).
- **Core Components**:
  - `MarketplaceFeed`: SWR-cached vertical scroll.
  - `ProductCard`: 48px radius, Price-Overlay (top-left), Verified Badge (bottom-right).
  - `ExplorePill`: Tactical dropdown for Auctions and Job Board.
- **State Triggers**: Search query updates the `listings` query node; `LocationFilter` injects geohash bounds.

## 2. IMMERSIVE REELS (Hub 2)
- **Nature**: 9:16 full-screen vertical loops.
- **Performance Protocol**:
  - `SlidingWindow`: Preloads active + 2 next; unmounts active - 1.
  - `RTDBPulse`: Double-tap triggers `increment()` on RTDB path `/counters/{id}/likesCount`.
- **Styling**: Translucent floating UI nodes, blurred background poster during buffer.

## 3. SOCIALIZE HUB (Hub 3)
- **Nature**: Ephemeral community GIS feed.
- **Key Features**:
  - `StoriesBar`: Horizontal row of 24h Moments (Firestore `expiresAt` filter).
  - `CommunityTab`: Lists `following` and `followers` nodes with real-time sync.
  - `PublicGroups`: Discovery of permanent community chats.
- **Working Flow**: Discover -> Follow -> Interaction Pulse (Comments/Reactions).

## 4. ENCRYPTED MESSAGING (Hub 4)
- **Nature**: E2E Signal node for P2P and Groups.
- **Architecture**:
  - `ConversationList`: Ranked by `lastMessageTimestamp`.
  - `ChatThemeEngine`: Injects custom colors/backgrounds from `CHAT_THEMES` registry.
  - `WebRTCCalls`: offered/answered status flow in Firestore `calls` collection.

## 5. LIVE VIDEO AUCTIONS
- **Nature**: High-velocity real-time commerce.
- **Workflow**: 
  1. Broadcaster creates node in RTDB. 
  2. LiveKit SFU establishes media link. 
  3. Participants bid via RTDB atomic pulse.
- **UI**: Floating overlay with "Quick Bid" pills and live bid ticker.

## 6. LIFESTYLE SUITE (Private Sync)
- **Budgeting**: TZS/USD ledger with Recharts visualization.
- **Scheduler**: Local alarms + "Bridge-to-Notes" intent detection.
- **Operations Node**: Professional inventory and B2B progress tracking.
- **Appraisal Tool**: Deterministic NPV/IRR math node.
