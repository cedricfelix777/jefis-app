# 27 | Marketplace Module (Tactical Spec)

## 1. AESTHETICS & VISUAL OUTLOOK
- **Palette**: Surface `Dark Zinc` (#09090B), Accent `Deep Orange` (#D9480F), Elevation `Charcoal` (#18181B).
- **Geometry**: Strictly `rounded-[3rem]` (48px) for all primary containers. `rounded-full` (999px) for pills and search bars.
- **Typography**: PT Sans (Tactical Headings), Courier Prime (Price Nodes).

## 2. BARS & NAVIGATION
- **Top Bar**: 
  - **Left**: Jefis Mark.
  - **Center**: GlobalSearchInput (Full-Pill).
  - **Right**: "Explore" Tactical Dropdown.
- **Bottom Bar**: Standard 5-node bar. **Behavior**: Smoothly hides on downward scroll; reappears on upward scroll.
- **Explore Dropdown Node**:
  - **Video Auctions**: Triggers immersive LiveKit overlay.
  - **Standard Auctions**: Navigates to grid with Reserve Meters.
  - **Job Board**: Recruitment portal entry with filtered scope.

## 3. FEED & LISTING CARDS (4:3 RATIO)
- **Scroll Mechanics**: Virtualized infinite scroll with `ListView.builder` for 60FPS fluid motion.
- **Standard Product Card**:
  - Top-Left: `font-mono` Price Overlay with backdrop blur.
  - Bottom-Left: Seller avatar with Verification Badge.
  - Bottom-Right: 1-tap "Message" CTA.
- **Promoted Listing**: #D9480F subtle border glow with "Featured" pill badge.
- **Job Card**: Company avatar, title, salary range, and "Apply" button.

## 4. CORE MARKET LOGIC
- **Discovery Node**: Weighted ranking: Recency (40%), Proximity (40%), Verified Status (20%).
- **Trade Sync**: Purchases/Inquiries trigger instant RTDB notification signals.