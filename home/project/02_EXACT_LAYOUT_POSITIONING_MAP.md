# 02 | Exact Layout Positioning Map (High-Fidelity)

## 1. GRID SYSTEM (Base 8)
- **Standard Padding**: 16px (Mobile) | 24px (Tablet)
- **Item Spacing**: 8px (Tight) | 16px (Standard)
- **Card Gaps**: 12px (Market Grid / High Density)

## 2. COMPONENT GEOMETRY (The Jefis Standard)
- **Primary Cards & Sheets**: `borderRadius: 48px` (3rem)
- **Buttons, Inputs & Toggles**: `borderRadius: 999px` (Full Pill)
- **Avatars**: `borderRadius: 24px` (Rounded Square Node)
- **Aspect Ratios**: 
  - Marketplace Grid: 4:3 (Density Optimized)
  - Reels Viewport: 9:16 (Immersive Full Screen)

## 3. CORE NAVIGATION TREE (Bottom Bar)
The BottomBar is a persistent 4-node anchored node providing high-speed zone switches.

| Node ID | Icon Name | Target Route | Feedback Protocol |
| :--- | :--- | :--- | :--- |
| `market_node` | `Home` | `/market` | 15ms Vibrate + Icon Scale (1.2x) |
| `reels_node` | `Video` | `/reels` | 15ms Vibrate + Stop BGM Audio |
| `social_node` | `Users` | `/socialize` | 15ms Vibrate + Tab Indicator Slide |
| `msg_node` | `MessagesSquare`| `/messages` | 15ms Vibrate + Pulse Badge Update |

**Implementation Strategy**: 
- Persistent except on **Reels** and **Gaming Arena** viewports.
- Uses `MainAxisAlignment.spaceAround` with `Blur(15px)` background.

## 4. CONTEXTUAL TOPBAR TREE (Collapsible)
The TopBar adapts its widget tree based on the active ecosystem coordinate.

### A. Widget Tree Layout:
1. **Left Node**: `JefisLogo` (Redirects to Market Root)
2. **Center Node**: `GlobalSearchInput` (Full Pill, available on Market/Socialize ONLY)
3. **Right Node (Utility Stack)**: 
   - `NotificationBell` (Opens Activity Sheet)
   - `LifestyleWidget` (Opens Strategy Drawer)
   - `PublishIcon` (`PlusCircle` - Launches Creation Portal)
   - `NavigationHub` (`EllipsisVertical` - Global System Menu)

### B. Search Bar Availability Map:
- **Available**: `/market`, `/socialize`, `/category/{id}`.
- **Unmounted (Hidden)**: `/reels`, `/messages`, `/gaming/*`.

## 5. LIFESTYLE SUITE LAYOUT (The Strategy Drawer)
- **Position**: Anchored to TopBar Utility stack. Opens as a `3rem` rounded BottomSheet or EndDrawer.
- **Components**:
  - **Arena Row**: Quick links to Checkers and Recall Race.
  - **Operations Row**: Ledger, Scheduler, and Smart Notes nodes.
  - **Footer**: "System Manual" (Protocol Documentation).

## 6. VISIBILITY LOGIC (Persistence Map)

| Page / Zone | TopBar Status | BottomBar Status | FAB (Estel AI) Status |
| :--- | :--- | :--- | :--- |
| `/market` | **Mounted** | **Mounted** | **Mounted** |
| `/reels` | **Unmounted** (Logo Only) | **Unmounted** | **Unmounted** |
| `/socialize` | **Mounted** | **Mounted** | **Mounted** |
| `/messages` | **Mounted** (Minimal) | **Mounted** | **Mounted** |
| `/gaming/*` | **Unmounted** | **Unmounted** | **Unmounted** |

## 7. ICON CLICK REACTIONS
- **Navigation Hub (3 Dots)**: Triggers `SharedAxisTransition` to show the full-screen system preferences (Theme, Language, Security).
- **Publish Button**: Triggers `SlideFromBottom` (400ms) revealing the category-specific listing nodes.
- **Sign-In Icon**: Visible in `NavigationHub` for Guests; replaced by `UserAvatar` for Members.
- **Icon Feedback**: Every ecosystem trigger MUST utilize `HapticFeedback.lightImpact()` to confirm successful node synchronization.

## 8. LAYER DEPTH (Z-Index)
- **Level 0**: Background Content (Feeds)
- **Level 1**: Sticky TopBar / BottomNav
- **Level 2**: Popovers / Tickers / Badges
- **Level 3**: Estel AI FAB (z: 130)
- **Level 4**: BottomSheets / Full-Screen Dialogs (z: 200+)
