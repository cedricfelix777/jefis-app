# 29 | Socialize Hub Module (Tactical Spec)

## 1. HUB ARCHITECTURE (3-TIER)
- Navigation: Persistent Segmented Pill Tab controlling 3 coordinates:
  - **Connect**: Live Talk Audio (LiveKit) and 72h Topic Discussions.
  - **Discover**: Interests-weighted mixed feed and New Member Carousel.
  - **Community**: Permanent Public Groups with banner art.

## 2. THE CONNECT TAB
- **Live Talk Nodes**: Cards with room title, active speaker glowing rings, and "Join Node" CTA.
- **Discussion Nodes**: Cards with 72h ephemeral timer and participant count.

## 3. THE DISCOVER TAB
- **Mixed Feed**: Hybrid list of user text "Framez," photos, and clips.
- **Carousel**: Dynamic horizontal row of members with 1-tap "Connect" (Follow) buttons.
- **Transition**: Tapping a Group card instantly switches focus to the Community tab.

## 4. REACTION PROTOCOL
- **Pulse Feedback**: Tapping 'Heart' triggers immediate RTDB increment (+1) for 0ms visual feedback, followed by Firestore background persistence.