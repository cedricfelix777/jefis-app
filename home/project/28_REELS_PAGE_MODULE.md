# 28 | Immersive Reels Module (Tactical Spec)

## 1. IMMERSIVE VIEWPORT ARCHITECTURE
- **Outlook**: 100vh edge-to-edge immersive player.
- **Bar Visibility**: 
  - **Bottom Bar**: Strictly UNMOUNTED. No translucent states.
  - **Top Bar**: Minimalist translucent logo node only.
  - **FAB**: Estel AI Assistant is unmounted to free GPU resources.

## 2. SCROLL & MEDIA LOGIC
- **Mechanics**: Vertical mandatory snap scrolling (`snap-y snap-mandatory`).
- **Sliding Window**: Active ± 1 video nodes are hydrated; others use `preload="none"`.
- **Autoplay**: Starts at `currentTime = 0`. Muted by default with "Tap to Unmute" signal.
- **Double-Tap**: Triggers `Heart` scale animation (0.1 to 1.8) and increments RTDB `likesCount`.

## 3. INTERACTION OVERLAY (RIGHT COLUMN)
- Stacked translucent circular buttons:
  - **Like**: Heart icon + RTDB pulse counter.
  - **Comment**: Triggers `CommentPopupDrawer` (48px top-radius).
  - **Share**: Invokes native OS `ShareSheet`.
  - **Contextual Node**: Shows "View Product" or "Apply Now" based on tagged asset.

## 4. HARDWARE RECOVERY
- Navigating away from Reels tab **MUST** trigger `video.dispose()` and clear local memory buffers to prevent RAM fragmentation.