# 22 | Ecosystem Systems: Exhaustive Logic Flows

## 1. IDENTITY & AUTHENTICATION
- **Anonymous Protocol**:
  - `signInAnonymously()` triggers a transient user node. 
  - Access: Full Marketplace browse, Public Group read.
  - Conversion: Converting to Phone/Google Auth must merge the existing `lifestyle` and `saved` archives into the permanent UID.
- **Verification Pulse**: Professional identities undergo an "Admin Audit" to earn the Blue Badge. Verified status unlocks "High-Velocity Listing" priority.

## 2. LIVE AUCTION HANDSHAKE
- **Step 1**: Host deploys `CreateAuctionSheet`.
- **Step 2**: RTDB initializes the bid ticker and timer.
- **Step 3**: LiveKit room established. Host publishes video; audience joins in `subscriber-only` mode ($0 bandwidth cost for listeners).
- **Step 4**: Bidding updates trigger the **Anti-Sniping** clock extension (+30s).

## 3. MULTIPLAYER HANDSHAKE (RTDB)
- **Room Creation**: Generates a 6-digit collision-resistant code.
- **Sync Pulse**: `onValue` listeners on both clients detect `player2` entry.
- **State Transition**: `waiting` -> `ready` (1500ms delay) -> `playing`.
- **Termination**: Upon `winnerId` being set, room state is soft-deleted after 60s.

## 4. NOTIFICATION PANEL LOGIC
- **Trigger**: Actions (Like, Comment, Bid) send an HTTPS pulse to `/api/send-notification`.
- **Distribution**: FCM sends the push alert. Simultaneously, a document is written to `users/{uid}/notifications`.
- **Panel Hydration**: The UI loads from the Firestore notification archive, ordered by `timestamp` (DESC). 
- **Badge Reset**: Tapping the bell icon updates `lastOpenedAt` to clear the unread counter.

## 5. MERCHANT SUBSCRIPTIONS
- **Flow**: User pays -> Firestore update `subscriptionPlan: 'pro'`.
- **Benefits**: Unlocks "Featured Listing" (Deep Orange border) and "Top-Tier Feed Positioning" via the Estel Discovery algorithm.