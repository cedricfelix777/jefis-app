# 10 | Animation Rebuild Recipes

## 1. REACTION PULSE (Heart/Like)
- **Trigger**: Double-tap on Media.
- **Recipe**: `ScaleTransition(0.0 to 1.5) -> FadeOut` (Duration: 800ms).
- **Physics**: `Curves.elasticOut`.

## 2. TICKER TAPE (Marquee)
- **Trigger**: Persistent Loop.
- **Recipe**: Linear translation on X-axis. `AnimationController` with `repeat`.
- **Optimization**: Use `requestAnimationFrame` behavior (60FPS).

## 3. ESTEL FAB PULSE
- **Trigger**: Idle State.
- **Recipe**: `BoxShadow` spreading from 0 to 40px with 0.1 opacity.
- **Unmount Rule**: Controller MUST dispose on navigate to Reels.

## 4. PAGE TRANSITIONS
- **Root**: `FadeThrough` (Standard).
- **Secondary**: `SharedAxisTransition` (Horizontal).