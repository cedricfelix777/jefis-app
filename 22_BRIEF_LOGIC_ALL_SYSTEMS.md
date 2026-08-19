# 22 | Ecosystem Systems: Exhaustive Logic Flows

## 1. IDENTITY & AUTHENTICATION
- **Anonymous Entry**: `signInAnonymously()` creates a transient user node.
- **Upgrade Path**: Converting to Phone/Google triggers a data merge of existing `lifestyle` and `saved` nodes into the permanent UID.
- **Reputation Node**: Transactions and social reports impact a user's hidden trust score, affecting feed ranking.

## 2. CALL SIGNALING (LIVEKIT)
- **Step 1**: Caller creates a document in `/calls` with `status: 'offered'`.
- **Step 2**: Receiver's app detects the node via snapshot listener -> triggers **SlideDown Call Modal**.
- **Step 3**: Answerer updates status to `'active'` -> Both nodes request LiveKit tokens via `/api/livekit/token`.
- **Step 4**: Hardware recovery: Video tracks are disposed of immediately on status `'ended'`.

## 3. LIVE AUCTION HANDSHAKE
- **Step 1**: Host deploys `CreateAuctionSheet`. RTDB initializes ticker and timer.
- **Step 2**: LiveKit room established. Host publishes video; audience joins as `subscriber-only`.
- **Step 3**: Bidding pulse updates the RTDB `currentBid` node atomically.

## 4. MULTIPLAYER HANDSHAKE (RTDB)
- **Room Creation**: Generates a 6-digit code.
- **Sync Pulse**: `onValue` listeners detect `player2` entry.
- **Termination**: Upon `winnerId` being set, room state is soft-deleted after 60s to save database footprint.

## 5. NOTIFICATION PANEL LOGIC
- **Distribution**: Actions (Like, Message, Bid) trigger an FCM push via Cloud Functions.
- **Persistence**: Simultaneously, a document is written to `users/{uid}/notifications` for the permanent Activity Feed.
- **Badge Pulse**: RTDB `unreadCount` node provides the instant red dot signal on the BottomBar.