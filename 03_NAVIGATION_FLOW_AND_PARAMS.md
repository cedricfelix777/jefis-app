# 03 | Navigation Flow and Parameters

## 1. PRIMARY ROUTES
| Route | Parameter(s) | TopBar | FAB | Nature |
| :--- | :--- | :--- | :--- | :--- |
| `/market` | `tab`, `auctionId` | Mounted | Mounted | Discovery Grid |
| `/reels` | `id` | Unmounted | Unmounted | 9:16 Loop |
| `/socialize`| `query` | Mounted | Mounted | GIS Social |
| `/messages` | `convoId` | Minimal | Mounted | P2P Signal |

## 2. SPECIALIZED NODES (Modals/Sheets)
- **Job Board**: Opens as BottomSheet (`borderRadius: 48px`). Parameter: `categoryFilter`.
- **Live Auction**: Opens as Full-Screen Overlay. Parameter: `roomId`.
- **Publish Portal**: 2x2 Action Grid. Path: `/publish`.

## 3. HARDWARE RECOVERY PROTOCOL
- **Video Disconnect**: Navigation away from `/reels` or `LiveAuction` must trigger `room.disconnect()` or `video.dispose()`.
- **Timer Purge**: Exiting `/gaming` must kill all active interval nodes.