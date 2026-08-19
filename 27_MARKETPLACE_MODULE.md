# 27 | Marketplace Module (Tactical Spec)

Comprehensive specification for the Marketplace Hub, Explore Action Node, and Listing Architecture.

## 1. AESTHETICS & VISUAL OUTLOOK
- **Palette**:
  - **Surface**: Dark Zinc (`#09090B`) for background nodes.
  - **Accent**: Deep Orange (`#D9480F`) for primary signals and icons.
  - **Elevation**: Charcoal (`#18181B`) for elevated cards and sheets.
  - **Type**: Noto Serif / PT Sans in Muted Gray (`#A1A1AA`).
- **Geometry**:
  - **Radius**: Strictly `rounded-[3rem]` (48px) for all primary containers.
  - **Actions**: `rounded-full` (999px) for all tactical pills and buttons.

## 2. BARS & NAVIGATION
- **Top Bar**: Jefis brand mark (Left), GlobalSearchInput Full-Pill (Center), and "Explore" Tactical Pill Dropdown (Right).
- **Bottom Bar**: Persistent 5-node bar. Behavioral Rule: Smoothly hides on downward scroll; reappears on upward scroll.
- **Explore Dropdown Node**: High-velocity trigger hosting:
  - **Live Video Auctions**: LiveKit stream overlay with sub-50ms RTDB bidding ticker.
  - **Standard Auctions**: Bid-history list with current high-bid and reserve meters.
  - **Job Board**: Recruitment portal entry point with filtered scope ('national' | 'international').

## 3. FEED SCROLLING & LISTING CARDS
- **Mechanics**: Virtualized infinite scrolling with optimistic image lazy-loading and skeleton shimmer states.
- **Card Types (4:3 Aspect Ratio)**:
  - **Standard Product Card**: Image carousel, price tag in `font-mono`, seller verification badge, and 1-tap message CTA.
  - **Promoted Listing Card**: Highlighted `#D9480F` subtle border glow with "Promoted" pill badge and priority ranking.
  - **Live Auction Card**: Animated live pulse badge, active viewer counter, and quick-bid increment button.
  - **Job Listing Card**: Company avatar, title, salary range in `font-mono`, scope tag, and 1-tap "Apply" button.

## 4. CORE MARKET LOGIC
- **Comments System**: Flat discussion node for transaction-focused inquiries (e.g., "Condition?", "Location?").
- **Like System**: RTDB Pulse node providing instant <20ms endorsement feedback.
- **Discovery Node**: Weighted ranking based on Recency (40%), Proximity (40%), and Verified Status (20%).