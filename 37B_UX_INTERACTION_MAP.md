# 37B | Jefis UX: Interaction Architecture & Gesture Map

This document defines the high-fidelity behavioral logic and transition recipes for the Jefis Ecosystem.

## 1. CORE INTERACTION PRINCIPLES
- **Sub-100ms Response**: Every tap must trigger a visual or haptic feedback pulse within 100ms.
- **Intent-Based Loading**: Prefetching logic initiated on hover (desktop) or touch-start (mobile) to eliminate navigation lag.
- **Hardware Recovery**: Strict unmounting of heavy media/canvas nodes when off-screen or in background tabs.

## 2. GESTURE DICTIONARY
- **Double-Tap (Universal)**: Increments RTDB `likesCount` on Reels and Posts with an `ElasticOut` heart animation.
- **Swipe-Right (Messages)**: Binds the selected message ID to the input node for an inline reply.
- **Long-Press (Messages)**: Triggers the horizontal emoji reaction bar (6 core options).
- **Vertical Snap (Reels)**: Mandatory snapping to 100vh viewport edges.
- **Edge Swipe**: Dismisses drawers and bottom sheets.

## 3. TRANSITION RECIPES (ANIMATION DNA)
- **Level 1 (Hub Switching)**: `Fade` + `Scale(0.98 -> 1.0)` - 300ms duration.
- **Level 2 (Detail Slide)**: `SlideLeft` (X: 100% -> 0%) - 400ms duration with `stiffness: 300`.
- **Level 3 (Portal/Overlay)**: `SlideUp` (Y: 100% -> 0%) with `backdrop-blur-md` synchronization.

## 4. PERFORMANCE PROTOCOLS (RAM & BATTERY)
- **Sliding Window (Reels)**:
  - `Index[N]`: Full playback node active.
  - `Index[N±1]`: Hydrated, metadata loaded, preload="auto".
  - `Index[N±2]`: Unmounted, shell only, preload="none".
- **Gaming Unmount**: Canvas contexts and WebGL viewports are explicitly destroyed upon `router.push()`.
- **Estel AI FAB**: Visibility logic hides the assistant during active Reel playback to free GPU cycles.

## 5. AUTHENTICATION & COMPLIANCE FLOW
- **Guest Access**: Immediate entry with session cookie set. Compliance wizard remains mandatory.
- **Compliance Gate**: Scroll-lock on Terms/Disclaimer requires user to reach the bottom node before the "Agree" signal is authorized.
- **Progressive Disclosure**: Detailed professional inputs are hidden until the "Trade & Services" or "Recruit" categories are selected.

## 6. SYSTEM PULSE (BACKGROUND SYNC)
- **View Batching**: Local view queue flushed to Firestore every 30s or on page unload.
- **Presence Node**: RTDB heartbeat pinged every 60s to maintain "Active Now" status.
- **Notification Badge**: Real-time atomic increment on bottom navigation nodes.
