# 17 | Icons, Pages & Functional Mapping (High-Fidelity)

## 1. GLOBAL NAVIGATION HUB (Bottom Bar)
Persistent 4-node anchored node providing high-speed zone switches.
- **Icon**: `Home` -> **Route**: `/market` (Marketplace Discovery).
- **Icon**: `Video` -> **Route**: `/reels` (Immersive Media).
- **Icon**: `Users` -> **Route**: `/socialize` (Community GIS).
- **Icon**: `MessagesSquare` -> **Route**: `/messages` (Inbox Node).

## 2. CONTEXTUAL UTILITY STACK (Top Bar)
Dynamic widget tree that adapts to the active coordinate.
- **Left**: `JefisLogo` (Home Redirect).
- **Center**: `GlobalSearchInput` (Full Pill, only on Market/Socialize).
- **Right**:
  - `Bell` -> `NotificationPanel` (Sheet/Popup).
  - `LayoutGrid` -> `LifestyleWidget` (Drawer).
  - `PlusCircle` -> `PublishPortal` (Creation Sheet).
  - `EllipsisVertical` -> `SystemPreferences` (Full Page).

## 3. RENDER PROPERTIES & TRANSITIONS
- **Full Page Nodes**: `/market`, `/reels`, `/socialize`, `/messages`, `/profile`, `/gaming`.
  - *Transition*: `SharedAxisTransition` (Horizontal, 300ms).
- **BottomSheet Nodes (48px Radius)**: `PublishPortal`, `CommentPanel`, `SearchFilters`, `ProfessionalToolbox`.
  - *Transition*: `SlideFromBottom` (400ms, `Curves.easeOutCubic`).
- **Popover/Dialog Nodes**: `LifestyleWidget`, `SafetyDisclaimer`, `TermsAgreement`.
  - *Transition*: `FadeThrough` or `ZoomIn`.

## 4. VISIBILITY & UNMOUNT PROTOCOL
- **Reels Viewport**: Unmounts TopBar, BottomNav, and Estel FAB.
- **Gaming Arena**: Unmounts TopBar, BottomNav, and Estel FAB.
- **Messages**: Hides SearchBar; keeps TopBar and BottomNav for signal access.
- **Marketplace**: Persistent TopBar and BottomNav for exploration.