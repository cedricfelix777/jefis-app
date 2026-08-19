# 02 | Exact Layout Positioning Map (High-Fidelity)

## 1. THE ROOT HUB (Bottom Bar)
The BottomBar is a persistent 5-node anchored node (Blur 15px) providing zone switches.
Radius: `3rem` top corners only. Blur: `15px`. Background: `RGBA(9, 9, 11, 0.95)`.

| Node ID | Icon | Label | Route | Behavior |
| :--- | :--- | :--- | :--- | :--- |
| `market` | `Home` | Market | `/market` | 4:3 Grid Node |
| `reels` | `Video` | Reels | `/reels` | 9:16 Full-Screen (Unmounts Bars) |
| `create` | `PlusCircle` | - | `/publish` | Center Tactical Node (Large Icon) |
| `social` | `Users` | Socialize | `/socialize` | 3-Tab GIS Feed |
| `msg` | `MessagesSquare` | Messages | `/messages` | 3-Tab Signal Node |

## 2. CONTEXTUAL TOPBAR (Header)
The TopBar adapts its widget tree based on the active ecosystem coordinate.
Height: `80px`. Padding: `16px`. Shadow: `None` (Use 1px border-bottom).

### A. Widget Tree Layout (Market/Socialize/Messages):
- **Left Node**: `JefisLogo` (40px) or `BackButton` (on sub-pages).
- **Center Node**: `GlobalSearchInput` (Full Pill). 
  - *Context*: Search is HIDDEN on Reels.
  - *Messaging*: Search is STICKY below the TopBar.
- **Right Node (Utility Stack)**: 
  - `NotificationBell`: Opens Activity Sheet (48px Radius).
  - `LifestyleWidget`: Opens Strategy Drawer (2-column grid of 48px cards).
  - `CallActions`: (Only in Active Chat) Video/Audio icons.

## 3. MESSAGING UI GEOMETRY
- **Message Bubbles**: `borderRadius: 24px`.
- **Sent Bubbles**: Top-right corner radius `0px`. Color `#D9480F`.
- **Received Bubbles**: Top-left corner radius `0px`. Color `#18181B`.
- **Input Field**: Full Pill (`rounded-full`) anchored to bottom.

## 4. VISIBILITY & UNMOUNT PROTOCOL
- **Unmount Top/BottomBars**: `/reels`, `/gaming/*`, `/auction/live`, `/call/*`.
- **Mount Estel FAB**: Persistent on Market, Socialize, and Messages list. Position: `bottom: 24px, right: 24px`.
- **Contextual Search**: Display on `/market`, `/socialize`, and `/messages` list view.

## 5. LAYER DEPTH (Z-Index)
- **Level 1**: Header/BottomNav (Blur).
- **Level 2**: Popovers/Tickers.
- **Level 3**: Estel AI FAB (z: 130).
- **Level 4**: BottomSheets/Dialogs/Call Overlays (z: 200+).

## 6. DRAWER SPECIFICATIONS
- **Strategy Drawer (Right)**: Width `320px`. Background `Zinc Dark`. Radius `48px 0 0 48px`.
- **Publish Portal (Bottom)**: Height `75%`. Radius `48px 48px 0 0`. 2x2 Action Grid.
- **Message Action Drawer**: Height `40%`. Radius `48px 48px 0 0`. Horizontal Reaction Bar.