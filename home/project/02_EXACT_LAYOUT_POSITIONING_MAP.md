# 02 | Exact Layout Positioning Map (High-Fidelity)

## 1. THE ROOT HUB (Bottom Bar)
The BottomBar is a persistent 5-node anchored node (Blur 15px) providing zone switches.
- **Radius**: `3rem` (48px) top corners only.
- **Blur**: `15px` Backdrop Blur.
- **Background**: `RGBA(9, 9, 11, 0.95)`.
- **Height**: `72px` (Standard) | `88px` (with Safe Area).

| Node ID | Icon | Label | Route | Behavior |
| :--- | :--- | :--- | :--- | :--- |
| `market` | `Home` | Market | `/market` | 4:3 Grid Node. Persistent. |
| `reels` | `Video` | Reels | `/reels` | 9:16 Full-Screen. **Strictly Unmounts** bars. |
| `create` | `PlusCircle` | - | `/publish` | Center Tactical Node. 20% larger scale. |
| `social` | `Users` | Socialize | `/socialize` | 3-Tab GIS Feed (Connect|Discover|Community). |
| `msg` | `MessagesSquare` | Messages | `/messages` | 3-Tab Signal Node (Direct|Groups|Calls). |

## 2. CONTEXTUAL TOPBAR (Header)
The TopBar adapts its widget tree based on the active ecosystem coordinate.
- **Height**: `80px`.
- **Padding**: `16px`.
- **Shadow**: `None` (Use 1px border-bottom #ffffff10).
- **Z-Index**: `100`.

### A. Widget Tree Layout (Market/Socialize/Messages):
- **Left Node**: `JefisLogo` (40px) or `BackButton` (on sub-pages).
- **Center Node**: `GlobalSearchInput` (Full Pill). 
  - *Context*: Search is HIDDEN on Reels and in Active Chats.
  - *Messaging*: Search is STICKY below the TopBar.
- **Right Node (Utility Stack)**: 
  - `NotificationBell`: Opens Activity Sheet (48px Radius).
  - `LifestyleWidget`: Opens Strategy Drawer (2-column grid of 48px cards).
  - `CommandCenter`: Top-right avatar trigger for Hub (8 core nodes).

## 3. COMPONENT GEOMETRY & UX
- **Cards**: `borderRadius: 48px`. `shadow: 0 10px 40px rgba(0,0,0,0.1)`.
- **Avatars**: `borderRadius: 24px`. Border: `2px solid #D9480F` when active.
- **Message Bubbles**: `borderRadius: 24px`. 
- **Sent Bubbles**: Top-right corner radius `0px`. Color `#D9480F`.
- **Received Bubbles**: Top-left corner radius `0px`. Color `#18181B`.
- **Input Field**: Full Pill (`rounded-full`) anchored to bottom of viewport.

## 4. VISIBILITY & UNMOUNT PROTOCOL
- **Unmount Top/BottomBars**: `/reels`, `/gaming/*`, `/auction/live`, `/call/*`.
- **Mount Estel FAB**: Persistent on Market, Socialize, and Messages list. Position: `bottom: 24px, right: 24px`.
- **Contextual Search**: Display ONLY on `/market`, `/socialize`, and `/messages` list view.

## 5. LAYER DEPTH (Z-Index Map)
- **Level 0**: Feed Content (Z: 0).
- **Level 1**: Header/BottomNav/Tickers (Z: 100).
- **Level 2**: Floating Action Buttons (Z: 130).
- **Level 3**: Overlays & Call Modals (Z: 150).
- **Level 4**: BottomSheets/Dialogs/Command Center (Z: 200+).

## 6. DRAWER SPECIFICATIONS
- **Strategy Drawer (Right)**: Width `320px`. Background `Zinc Dark`. Radius `48px 0 0 48px`.
- **Publish Portal (Bottom)**: Height `75%`. Radius `48px 48px 0 0`. 2x2 Action Grid.
- **Message Action Drawer**: Height `40%`. Radius `48px 48px 0 0`. Horizontal Reaction Bar.