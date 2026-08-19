# 03 | Navigation Flow and Parameters

## 1. THE ROOT HUB (5-Node Bottom Navigation)
The BottomBar is the persistent navigational anchor. Every switch utilizes `HapticFeedback.lightImpact()` to confirm successful node synchronization.

| Route | Parameter(s) | TopBar Status | Estel FAB Status | Nature |
| :--- | :--- | :--- | :--- | :--- |
| `/market` | `category` (String), `city` (String) | **Mounted** | **Mounted** | 4:3 Grid Discovery |
| `/reels` | `reelId` (String, anchor) | **Unmounted** | **Unmounted** | 9:16 Immersive Loop |
| `/socialize` | `tab` ('global' | 'community') | **Mounted** | **Mounted** | Social GIS Feed |
| `/messages` | `filter` ('direct' | 'groups') | **Mounted** (Minimal) | **Mounted** | Encrypted Signal Node |
| `/publish` | `type` (String) | **Unmounted** | **Unmounted** | BottomSheet Creation Portal |

## 2. SECONDARY ROUTES (Push & Transition Logic)
Secondary pages utilize the `SlideFromRight` transition (300ms) to maintain mobile OS familiarity.

### A. Trade & Listing Nodes
- `/phones/[id]`: Detail Page. **Pass**: `listingId`. **TopBar**: Back-Button Only.
- `/rental/[id]`: Detail Page. **Pass**: `listingId`. **TopBar**: Back-Button Only.
- `/category/[categorySlug]`: Faceted Grid. **Pass**: `categorySlug`, `subCategory`.

### B. Identity Nodes
- `/profile/[userId]`: Member Identity. **Pass**: `userId`. **TopBar**: Back-Button + Actions.
- `/notifications`: Activity Hub. **Pass**: None. **TopBar**: Back-Button Only.

### C. Gaming & Lifestyle Nodes
- `/gaming/[gameId]`: Local WebGL/Canvas viewport. **Unmounts BottomBar & TopBar**.
- `/lifestyle/[tool]`: (budgeting | scheduler | notes | plans). Opens as **Full Page** or **BottomSheet** depending on context.

## 3. COMPONENT RENDER PROPERTIES (FlutterFlow Implementation)
- **Full Page**: Market, Reels, Socialize, Messages, Profile, Gaming Arena.
- **BottomSheet (Radius 48px)**: Publish Portal, Comment Panel, Search Filters, System Manual.
- **AlertDialog/Modal**: Safety Disclaimer, Terms Agreement, Delete Confirmation.

## 4. STRICT UNMOUNTING PROTOCOL (Hardware Recovery)
To maintain 60FPS on mobile hardware, the following nodes MUST be purged from memory rather than hidden:
1. **Reels Viewport**: When switching to Market/Socialize, kill the VideoController and Clear Cache.
2. **Gaming Engine**: Upon exiting a match, dispose of the GameLoop and unsubscribe from RTDB Pulse.
3. **Estel FAB**: Explicitly unmount when the `isReelPlaying` state is TRUE.

## 5. URL SCHEMES & DEEP LINKS
- `jefis_node://{geohash}/{listingId}`: Scanned by QR engine to route to a specific spatial product node.
- `jefis_app://chat/{chatId}`: Push notification target to open a specific encrypted transmission.
- `jefis_app://verify-email/{userId}`: Auth redirect node.