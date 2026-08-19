# 29 | Socialize Hub Module (Tactical Spec)

Comprehensive specification for the Socialize Hub, its 3-Tier sub-structure, and real-time interaction nodes.

## 1. HUB ARCHITECTURE (3-Tier Structure)
The Socialize hub is controlled by a persistent high-fidelity segmented pill tab.
Route: `/socialize`. Unmounts: Top/Bottom bars remain mounted unless a sub-modal (Live Talk) is active.

### A. Segmented Tab Node:
- **Index 0: Connect**: Real-time communication discovery (Audio Rooms & Discussions).
- **Index 1: Discover**: Personalized infinite feed and member discovery.
- **Index 2: Community**: Permanent public groups and community signals.

## 2. THE CONNECT TAB (Live Nodes)
Focused on synchronous audio and ephemeral text discussions.
- **Live Talk Nodes (`talkRooms`)**: 
  - Cards displaying: Title, Active Speaker Avatars (Animated Glow), Listener Badge, "Join Node" CTA.
  - Logic: Tapping triggers full-screen LiveKit overlay.
- **Discussion Nodes (`chatrooms`)**: 
  - Cards displaying: Topic, 72h Ephemeral Timer (`expiresAt`), Participant Count.
  - Logic: Tapping opens threaded RTDB/Firestore message view.

## 3. THE DISCOVER TAB (Mixed Pulse)
Focused on personalized discovery and circle expansion.
- **Mixed Feed**: Hybrid list of user text "Framez," high-res photos, and short video clips.
- **New Member Carousel**: Dynamic horizontal row of members with 1-tap "Connect" (Follow) buttons.
- **Intent Shift**: Tapping a "Public Group" card within Discover instantly switches the active tab to **Community** with that group highlighted.

## 4. THE COMMUNITY TAB (Public Signals)
Focused on established, high-capacity community groups.
- **Groups UI**: Grid of large-radius cards (48px) with banner art and category badges.
- **Handshake Logic**: "Join Group" adds the user to the `participants` array in the `chats` collection and establishing the P2P signal node.
- **Privacy**: Public groups allow guests to "Read" but require full auth to "Publish" messages.

## 5. REACTION & LIKE PROTOCOL
- **Pulse Feedback**: Tapping 'Heart' triggers an immediate RTDB increment (+1) for visual feedback and a background Firestore write for persistence.
- **Social Endorsements**: Likes are displayed as "Signal Endorsements" to maintain the ecosystem's tactical tone.

## 6. PUBLISHER BRIDGE
- **Logic**: When creating social content in the Central Publish Modal, the audience selector (Everyone, Circle, Private) is pre-selected based on the user's last active Socialize coordinate.
- **Success Path**: On finalized publish, the router executes an immediate transition to `/socialize?tab=discover&postId={id}`.