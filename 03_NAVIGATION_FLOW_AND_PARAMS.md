# 03 | Navigation Flow and Parameters

## 1. PRIMARY ROUTES
All routes use Page Parameters for state restoration and deep-linking.

| Route | Parameter(s) | TopBar | FAB | Nature |
| :--- | :--- | :--- | :--- | :--- |
| `/market` | `tab`, `category`, `auctionId` | Mounted | Mounted | Discovery Grid |
| `/reels` | `id` | Unmounted | Unmounted | 9:16 Loop |
| `/socialize`| `tab`, `postId`, `groupId` | Mounted | Mounted | 3-Tab Hub |
| `/messages` | `tab`, `chatId` | Mounted | Mounted | 3-Tab Signal |
| `/call` | `callId` | Unmounted | Unmounted | Media Transmission |

## 2. SPECIALIZED NODES (Modals/Sheets)
- **Job Board**: Opens via Explore dropdown. Parameter: `jobId`.
- **Live Auction**: Opens as Full-Screen Overlay. Parameter: `auctionId`.
- **Publish Portal**: 2x2 Action Grid. Path: `/publish`.
- **Estel AI Console**: Persistent floating sheet (z: 130).

## 3. HARDWARE RECOVERY PROTOCOL
- **Media Disconnect**: Navigation away from `/reels`, `/call`, or `LiveAuction` must trigger `room.disconnect()` or `video.dispose()`.
- **Unmount Protocol**: Strictly purge navigation bars during `/reels` and `/gaming` to maximize hardware focus.

## 4. DEEP LINK SCHEMAS
- `jefis://market/item/{id}`
- `jefis://reels/{id}`
- `jefis://social/post/{id}`
- `jefis://messages/{chatId}`
- `jefis://auction/live/{id}`

## 5. TRANSITION RECIPES
- **Level 1 (Hubs)**: `None` (Tab Switching logic).
- **Level 2 (Details)**: `SlideLeft` (300ms).
- **Level 3 (Portals/Calls)**: `SlideUp` (400ms).