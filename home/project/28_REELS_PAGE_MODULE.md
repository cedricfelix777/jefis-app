# 28 | Immersive Reels Module (Tactical Spec)

Comprehensive specification for the Full-Screen Immersive Reels, UX performance, and Publisher Bridge.

## 1. IMMERSIVE VIEWPORT ARCHITECTURE
- **Outlook**: 100vh edge-to-edge immersive player.
- **Bar Visibility**: 
  - **Bottom Bar**: Strictly UNMOUNTED. No translucent or hidden states; the bar node must be purged from the widget tree to prevent accidental taps and maximize visual focus.
  - **Top Bar**: Minimalist translucent overlay (Blur: 10px). Contains ONLY the Jefis OG Logo (Left). 
  - **Exit Trigger**: Tapping the logo executes a `router.push('/')` transition, restoring the Hub bars instantly.

## 2. SCROLL & MEDIA LOGIC
- **Mechanics**: Vertical mandatory snap scrolling (`snap-y snap-mandatory`).
- **Sliding Window Protocol**: 
  - Only **Active ± 1** video nodes are hydrated in RAM.
  - Distant nodes use `preload="none"` and are explicitly disposed of when the intersection ratio falls below 0.1.
- **Autoplay Interaction**: 
  - **Enter Viewport**: Video starts at `currentTime = 0`, unmuted (if global setting allows) or muted-by-default with a "Tap to Unmute" signal.
  - **Double-Tap**: Triggers a `Heart` animation pulse at the tap coordinate and increments the RTDB `likesCount` node.

## 3. INTERACTION OVERLAY (Right Column)
Translucent circular buttons (`bg-black/40`, `backdrop-blur-md`) stacked vertically:
- **Like Node**: Animated Heart icon + RTDB Pulse counter.
- **Comment Node**: Triggers the `CommentPopupDrawer` (48px top-radius).
- **Share Node**: Invokes native OS `ShareSheet`.
- **Anchor Node (Contextual)**: 
  - If a Product is tagged: Shows a "View Product" pill with a miniature image.
  - If an Auction is active: Shows a "Live Bid" pulse button.
  - If a Job is tagged: Shows an "Apply Now" button.

## 4. PUBLISHER & DEEP LINK BRIDGE
- **Publish Handshake**: Upon finalized video upload in `/publish`, the system writes the document to the `reels` collection and immediately routes the user to `/reels?id={reelId}`.
- **Deep Link Execution**: 
  - URL Pattern: `jefis://reels/{id}` or `https://jefis.app/reels?id={id}`.
  - Behavior: The target video is prioritized for FCP (First Contentful Paint) while the discovery queue loads asynchronously in the background.

## 5. HARDWARE RECOVERY
- **Memory Wipe**: Navigating away from Reels MUST trigger `video.dispose()` and `controller.remove()` to prevent memory fragmentation on mobile devices.
- **GPU Suppression**: Ticker Tapes and background animations across other tabs are paused when `is_reel_playing == true`.
