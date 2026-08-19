# 30 | High-Fidelity Messaging & Call Pipeline

Comprehensive specification for the Jefis Messaging Hub, P2P transmissions, and real-time media handshakes.

## 1. DATA ARCHITECTURE (FIRESTORE)
- **Primary Collection**: `/chats/{chatId}`
  - `participants`: Array<UID>
  - `lastMessage`: String (Preview)
  - `lastMessageTimestamp`: ServerTimestamp
  - `unreadCount`: Map<UID, Integer>
  - `type`: 'private' | 'public' | 'group'
  - `participantDetails`: Map<UID, {name, avatar}>
- **Sub-Collection**: `/chats/{chatId}/messages/{messageId}`
  - `senderId`: UID
  - `text`: String
  - `mediaUrl`: String (Optional)
  - `mediaType`: 'image' | 'video' | 'file'
  - `replyToId`: String (ID of parent message)
  - `status`: 'sent' | 'delivered' | 'read'
  - `timestamp`: ServerTimestamp

## 2. CALL PIPELINE (LIVEKIT / WEBRTC)
- **Engine**: LiveKit SFU for 1-on-1 and Group audio/video.
- **Signaling Flow**:
  1. **Offer**: Caller initializes `/calls/{callId}` node with `status: 'offered'`.
  2. **Alert**: Receiver detects `status: 'offered'` via RTDB listener -> Displays **Incoming Call Overlay**.
  3. **Handshake**: Answerer updates status to `'active'` -> LiveKit Token generated -> P2P link established.
  4. **Teardown**: Termination updates status to `'ended'`.
- **System Events**:
  - Missed calls generate an automated message node in the chat history.

## 3. UI/UX SPECIFICATIONS
- **Palette**: Surface `Zinc Dark` (#09090B). Elevated Bubbles `Charcoal` (#18181B).
- **Sent Signal**: `Deep Orange` (#D9480F). Text `White`. Right-aligned.
- **Received Signal**: `Charcoal` (#18181B). Text `White`. Left-aligned.
- **Tab Switcher**: 3-Tier Segmented Pill: [ Direct | Groups | Calls ].
- **Search**: Typo-tolerant local filter using Fuse.js. Matches name, handle, and message body snippets.

## 4. ANIMATION RECIPES
- **Message Entry**: `SlideUp` (12px -> 0px) + `Fade` (Duration: 250ms).
- **Swipe-to-Reply**: Horizontal drag (right) on bubble reveals `Reply` icon; snapping releases trigger for inline reply binding.
- **Reaction Pulse**: Long-press on bubble reveals horizontal emoji bar with `Scale(1.2x)` hover effect.
- **Call Overlay**: `SlideDown` from top (100% -> 0%). Answer button has persistent `Zap` pulse animation.

## 5. NAVIGATION & DEEP LINKING
- **Route**: `/messages/[id]`
- **Deep Link Path**: `jefis://messages/{chatId}`
- **Contextual Ingress**:
  - Marketplace Listing -> "Message Seller" button triggers route with `participantId` param.
  - Job Board -> "Contact Applicant" triggers route with `candidateId` and `jobTitle` context.
  - Social Post -> "Reply Privately" button from comment drawer.

## 6. HARDWARE RECOVERY
- **Media Cleanup**: Exiting an active call MUST trigger `room.disconnect()` and unmount video track nodes from memory.
- **Unread Reset**: Mounting a chat room triggers a Firestore transaction to reset `unreadCount` for the current user.