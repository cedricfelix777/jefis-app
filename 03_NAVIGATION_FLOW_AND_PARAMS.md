# 03 | Navigation Flow and Parameters

## 1. PRIMARY ROUTES
All routes use Page Parameters for state restoration and deep-linking.

| Route | Parameter(s) | TopBar | FAB | Nature |
| :--- | :--- | :--- | :--- | :--- |
| `/market` | `tab`, `category`, `auctionId` | Mounted | Mounted | Discovery Grid |
| `/reels` | `reelId` | Unmounted | Unmounted | 9:16 Loop |
| `/socialize`| `query`, `tab` | Mounted | Mounted | GIS Social |
| `/messages` | `conversationId` | Minimal | Mounted | P2P Signal |
| `/gaming` | `gameType` | Unmounted | Unmounted | Arena Hub |

## 2. SPECIALIZED NODES (Modals/Sheets)
- **Job Board**: Opens as BottomSheet. Parameter: `jobId` (optional), `scopeFilter`.
- **Live Auction**: Opens as Full-Screen Overlay. Parameter: `roomId`.
- **Publish Portal**: 2x2 Action Grid. Path: `/publish`.
- **Estel AI Console**: Floating sheet (z: 130). No direct route; persistent overlay.

## 3. HARDWARE RECOVERY PROTOCOL
- **Video Disconnect**: Navigation away from `/reels` or `LiveAuction` must trigger `room.disconnect()` or `video.dispose()`.
- **Timer Purge**: Exiting `/gaming` or `/reels` must kill all active interval nodes and animation controllers.
- **Memory Wipe**: Clear heavy image/video buffers when switching from `Market` to `Gaming`.

## 4. DEEP LINK SCHEMAS
- `jefis://market/item/{id}`
- `jefis://reels/{id}`
- `jefis://social/post/{id}`
- `jefis://auction/live/{id}`

## 5. TRANSITION RECIPES
- **Level 1 (Hubs)**: `Fade` or `None`.
- **Level 2 (Details)**: `SlideLeft` (300ms).
- **Level 3 (Portals)**: `SlideUp` (400ms).