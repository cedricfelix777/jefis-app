# 10 | Animation Rebuild Recipes

## 1. REACTION PULSE (Heart/Like)
- **Trigger**: Double-tap on Media.
- **Recipe**: `ScaleTransition(0.0 to 1.5)` -> `FadeOut` (Duration: 800ms).
- **Physics**: `Curves.elasticOut` for "Tactical Snap" feel.
- **FF Config**: Duration: 800ms, Delay: 0, Initial Scale: 0.1, Target Scale: 1.8.

## 2. TICKER TAPE (Marquee)
- **Trigger**: Persistent Loop (Home/Socialize).
- **Recipe**: Linear translation on X-axis. `AnimationController` with `repeat`.
- **Optimization**: Use `requestAnimationFrame` behavior. Pause controller when `isReelPlaying == true`.

## 3. ESTEL FAB PULSE
- **Trigger**: Idle State.
- **Recipe**: `BoxShadow` spreading from 0 to 40px with 0.1 opacity.
- **Unmount Rule**: Controller MUST dispose on navigate to Reels.

## 4. PAGE TRANSITIONS
- **Root**: `FadeThrough` (Standard).
- **Secondary (Detail Pages)**: `SharedAxisTransition` (Horizontal, 300ms).
- **BottomSheet Creation**: `SlideFromBottom` (400ms, `Curves.easeOutCubic`).

## 5. REELS PHYSICS
- **Trigger**: Vertical Swipe.
- **Recipe**: `SnapScroll` with 100% viewport alignment. 
- **Recovery**: Purge `VideoPlayerController` for (activeIndex - 1) and (activeIndex + 2).