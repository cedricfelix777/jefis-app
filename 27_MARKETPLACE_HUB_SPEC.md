# 27 | Marketplace Hub: Design & Tactical Specs

## 1. THE EXPLORE NODE (Dropdown Menu)
The "Explore" tactical pill in the header is the gateway to high-velocity trade nodes.
- **Video Auction**: Triggers `LiveVideoAuction` modal. Uses LiveKit SFU for zero-latency broadcasting.
- **Auctions**: Navigates to `/auctions` standard bidding grid.
- **Job Board**: Navigates to the recruitment portal with automated eligibility check.

## 2. VISUAL DNA & OUTLOOK
- **Theme**: Deep Orange primary (#D9480F) with Zinc Dark (#09090B) surfaces.
- **Geometry**: 48px card radius. Full-pill buttons. 24px avatars.
- **Typography**: PT Sans for headers. Courier Prime for price nodes.

## 3. FEED SCROLLING BEHAVIOR
- **Technique**: Infinite scroll with Firestore cursor-based pagination.
- **Density**: 4:3 Aspect ratio cards. 2 columns on mobile, 5 on desktop.
- **Optimization**: "Windowing" node—renders only items in viewport ± 2 rows to conserve RAM.

## 4. THE LISTING CARD NODE
- **Top Left**: Monospace Price Overlay with backdrop blur.
- **Top Right**: "Featured" pulse badge (Monetization node).
- **Bottom Left**: Seller avatar with Verification Badge signal.
- **Bottom Right**: Direct Message tactical trigger icon.

## 5. CORE MARKET LOGIC
- **Trade Sync**: Purchases/Inquiries trigger an instant notification signal via FCM.
- **Discovery**: Weighted ranking based on Recency (40%), Proximity (40%), and Verified Status (20%).