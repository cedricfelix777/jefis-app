# 02 | Exact Layout Positioning Map (High-Fidelity)

## 1. THE ROOT HUB (Bottom Bar)
The BottomBar is a persistent 5-node anchored node (Blur 15px) providing zone switches.

| Node ID | Icon | Label | Route | Behavior |
| :--- | :--- | :--- | :--- | :--- |
| `market` | `Home` | Market | `/market` | 4:3 Grid Node |
| `reels` | `Video` | Reels | `/reels` | 9:16 Full-Screen (Unmounts Bars) |
| `create` | `PlusCircle` | - | `/publish` | Center Tactical Node (Large Icon) |
| `social` | `Users` | Socialize | `/socialize` | GIS Community Feed |
| `msg` | `MessagesSquare` | Messages | `/messages` | Encrypted Signal Node |

## 2. CONTEXTUAL TOPBAR (Header)
The TopBar adapts its widget tree based on the active ecosystem coordinate.

### A. Widget Tree Layout (Market/Socialize Only):
- **Left Node**: `JefisLogo` (Redirects to Market Root).
- **Center Node**: `GlobalSearchInput` (Full Pill). Search is HIDDEN on Reels and Messages.
- **Right Node (Utility Stack)**: 
  - `NotificationBell`: Opens Activity Sheet.
  - `LifestyleWidget`: Opens Strategy Drawer (2-column grid of 48px cards).
  - `NavigationHub`: `EllipsisVertical` icon for global system menu.

## 3. COMPONENT GEOMETRY
- **Primary Cards**: `borderRadius: 48px` (3rem).
- **Action Sheets & Bottom Sheets**: `borderRadius: 48px 48px 0 0`.
- **Buttons, Inputs, Toggles**: `borderRadius: 999px` (Full Pill).
- **Avatars**: `borderRadius: 24px` (Rounded Square).

## 4. VISIBILITY & UNMOUNT PROTOCOL
- **Unmount Everything**: `/reels`, `/gaming/*`, `/auction/live`.
- **Mount Estel FAB**: Persistent on Market, Socialize, and Messages.

## 5. LAYER DEPTH (Z-Index)
- **Level 1**: Header/BottomNav (Blur).
- **Level 2**: Popovers/Tickers.
- **Level 3**: Estel AI FAB (z: 130).
- **Level 4**: BottomSheets/Dialogs (z: 200+).