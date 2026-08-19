# 33 | Global Navigation Hub (Command Center)

Comprehensive specification for the Jefis Global Navigation Hub, Top Bar Pop-Out Drawer, and specialized inner screen nodes.

## 1. POSITIONING & TRIGGER MECHANICS
- **Coordinate**: Fixed at the top-right corner of the global header across all hubs (Market, Socialize, Wallet, Profile).
- **Visual Identity**:
  - **Node**: 40px Circular Avatar or 3-bar "Tactical Menu" trigger.
  - **Surface**: Charcoal container (`#18181B`) with a 1px border.
  - **Signal**: Active `#D9480F` border pulse and red notification dot for unread alerts.

## 2. DRAWER SYSTEM & PHYSICS
- **Mechanism**: Right-to-Left slide-over drawer occupying 85% of viewport width.
- **Physics**: Spring animation node (`stiffness: 300, damping: 30`).
- **Backdrop**: Dynamic 15px blur (`backdrop-blur-md bg-black/80`).
- **Dismissal**: Edge-swipe (Right) or clicking the blurred backdrop node.

## 3. CORE ITEMS & CLICK BEHAVIOR

### A. ECOSYSTEM FEED
- **Logic**: Closes drawer -> Routes to `/ecosystem-feed`.
- **UX**: Unified stream of system announcements, verified merchant highlights, and community pulses. 
- **Style**: #D9480F tags with `font-mono` timestamps.

### B. SAVED ARCHIVES
- **Logic**: Opens `/archives` full-screen modal with 3 sub-tabs.
- **Sub-Tabs**: [ Bookmarked Listings | Saved Reels | Pinned Posts ].
- **UX**: Masonry grid with 1-tap unbookmark node.

### C. TRANSLATION SYSTEM
- **Logic**: Launches Bottom Sheet for real-time localization.
- **Toggle**: "Auto-Translate Feed Posts" switch (enables zero-latency translation on chat/listings).
- **Nodes**: English, Swahili, French, Arabic.

### D. APPEARANCE (THEME ENGINE)
- **Logic**: Opens visual theme engine sheet.
- **Options**: [ Dark Zinc (#09090B) | AMOLED Black | System ].
- **Accent Selector**: [ #D9480F | Emerald | Sapphire ].
- **Scale**: font-size slider [ Compact | Standard | Accessible ].

### E. ADMIN CENTER (ROLE-GATED)
- **Auth Guard**: Strictly checks `isAdmin: true` claim.
- **Logic**: High-velocity route to `/admin-center`.
- **Dashboard**: Moderation queue, flagging logs, and transaction velocity in `font-mono`.

### F. CONFIGURATION (APP SETTINGS)
- **Logic**: Routes to `/settings/general`.
- **Nodes**: Data Saver (Media Compression), Cache Cleaner (with size meter), and Auto-Play preferences.

### G. PRIVACY CENTER
- **Logic**: Routes to `/settings/privacy`.
- **Toggles**: Ghost Mode (Presence Hide), Private Wallet Balance, and Blocked User Node Management.

### H. EDIT MY VIBE (STUDIO)
- **Logic**: Launches `/profile/edit-vibe` modal overlay.
- **UX**: Status Pill selector ("In Gaming Mode", "Open for Business") and interest-tag sync for discovery algorithms.

## 4. HARDWARE RECOVERY
- **Node Cleanup**: Closing the drawer must explicitly dispose of any background blurring context to free GPU memory.
- **Prefetching**: Hovering over Hub items triggers prefetching of the target route coordinates.
