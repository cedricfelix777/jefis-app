# 02 | Exact Layout Positioning Map (High-Fidelity)

## 1. THE ROOT HUB (Bottom Bar)
The BottomBar is a persistent 5-node anchored node (Blur 15px) providing zone switches.
Radius: `3rem` top corners only. Blur: `15px`. Background: `RGBA(9, 9, 11, 0.95)`.

| Node ID | Icon | Label | Route | Behavior |
| :--- | :--- | :--- | :--- | :--- |
| `market` | `Home` | Market | `/market` | 4:3 Grid Node |
| `reels` | `Video` | Reels | `/reels` | 9:16 Full-Screen (Unmounts Bars) |
| `create` | `PlusCircle` | - | `/publish` | Center Tactical Node (Large Icon) |
| `social` | `Users` | Socialize | `/socialize` | GIS Community Feed |
| `msg` | `MessagesSquare` | Messages | `/messages` | Encrypted Signal Node |

## 2. CONTEXTUAL TOPBAR (Header)
The TopBar adapts its widget tree based on the active ecosystem coordinate.
Height: `80px`. Padding: `16px`. Shadow: `None` (Use 1px border-bottom).

### A. Widget Tree Layout (Market/Socialize Only):
- **Left Node**: `JefisLogo` (40px). Redirects to Market Root.
- **Center Node**: `GlobalSearchInput` (Full Pill). Search is HIDDEN on Reels and Messages.
- **Right Node (Utility Stack)**: 
  - `NotificationBell`: Opens Activity Sheet (48px Radius).
  - `LifestyleWidget`: Opens Strategy Drawer (2-column grid of 48px cards).
  - `NavigationHub`: `EllipsisVertical` icon for global system menu.

## 3. COMPONENT GEOMETRY
- **Primary Cards**: `borderRadius: 48px` (3rem).
- **Action Sheets & Bottom Sheets**: `borderRadius: 48px 48px 0 0`.
- **Buttons, Inputs, Toggles**: `borderRadius: 999px` (Full Pill).
- **Avatars**: `borderRadius: 24px` (Rounded Square).

## 4. VISIBILITY & UNMOUNT PROTOCOL
- **Unmount Top/BottomBars**: `/reels`, `/gaming/*`, `/auction/live`.
- **Mount Estel FAB**: Persistent on Market, Socialize, and Messages. Position: `bottom: 24px, right: 24px`.
- **Contextual Search**: Display ONLY on `/market` and `/socialize`.

## 5. LAYER DEPTH (Z-Index)
- **Level 1**: Header/BottomNav (Blur).
- **Level 2**: Popovers/Tickers.
- **Level 3**: Estel AI FAB (z: 130).
- **Level 4**: BottomSheets/Dialogs (z: 200+).

## 6. DRAWER SPECIFICATIONS
- **Strategy Drawer (Right)**: Width `320px`. Background `Zinc Dark`. Radius `48px 0 0 48px`.
- **Publish Portal (Bottom)**: Height `75%`. Radius `48px 48px 0 0`. 2x2 Grid of action nodes.