# 30 | High-Fidelity Messaging & Call Pipeline

## 1. DATA ARCHITECTURE
- **Sync**: Real-time binding with `/chats` and `/messages` collections.
- **Unread Node**: Atomic map in `/chats/{id}`: `unreadCount: { uid: int }`.
- **Typo-Tolerant Search**: Debounced local filter using Fuse.js (Name, Handle, Message snippets).

## 2. CALL PIPELINE (LIVEKIT)
- **Workflow**: Offer -> Answer -> Handshake -> P2P Transmission.
- **UI**: SlideDown call modal (y: -100% to 0%) with pulse animation on "Answer".
- **Logs**: Archived as system messages in chat history: "Missed Audio Call".

## 3. UI/UX LAYOUT
- **Bubbles**: 24px radius. Sent (#D9480F), Received (#18181B).
- **Input**: Full-Pill with paperclip attachment node and emoji quick-bar.
- **Transitions**: Spring upward slide-in (`y: 12 -> 0`) for new incoming messages.

## 4. INTERACTION GESTURES
- **Swipe-to-Reply**: Swipe right on bubble to bind message ID to input node.
- **Reaction Pulse**: Long-press to reveal horizontal reaction bar (6 core emojis).