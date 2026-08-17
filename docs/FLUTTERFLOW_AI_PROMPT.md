# 🤖 Jefis AI Transfer Protocol: FlutterFlow & Gemini

Use the following high-fidelity prompt to instruct Gemini (or the FlutterFlow AI Assistant) to recreate the Jefis Ecosystem layout and logic. This prompt is engineered to preserve the "Tactical UI" and "Real-time Sync" coordinates of your web app.

---

## 🚀 The Brief Prompt for Gemini

"Act as a Senior Mobile UI/UX Architect and Firebase Expert. I want you to generate a detailed technical brief for a FlutterFlow project that recreates my 'Jefis Digital Lifestyle Ecosystem' web app. 

### 1. Visual Identity & UI Protocol
- **Design Language**: High-fidelity, premium, tactical aesthetic. 
- **Typography**: Heavy, italicized headings with 'tracking-tighter' spacing.
- **Layout Logic**: 
  - **Marketplace**: High-density 2-column grid on mobile (4:3 aspect ratio cards).
  - **Reels**: Immersive 9:16 full-screen vertical video loops with a minimalist floating logo node.
  - **Socialize**: 4-tab system (Global, Community, People, Groups) using virtualized lists.

### 2. Navigation Architecture
- **Global BottomNav**: 4 primary nodes (Market, Reels, Socialize, Messages).
- **Contextual TopBar**: 
  - Search bar visible in Market and Socialize.
  - Purged (Hidden) in Reels and individual Conversations to maintain signal focus.
  - Includes a 'Lifestyle Widget' (Popover) for secondary tool access.

### 3. Core Functional Nodes
- **Discovery**: Geo-spatial radius search (using Geohash) and semantic vector search integration.
- **Gaming Arena**: Real-time multiplayer synchronization (RTDB) for Checkers and Card games.
- **Lifestyle Suite**: Private encrypted sub-collections for Budgeting, Strategic Plans, and Smart Notes.
- **Estel AI**: Floating action button (unmounted in Reels) that bridges to a Chatbot UI powered by Gemini API.

### 4. Database Schema (Firebase)
- **Primary Collection**: `listings` (Marketplace), `socialPosts` (Community), `reels` (Video).
- **Sub-Collections**: User-specific `lifestyle/budgeting`, `lifestyle/plans`, and `lifestyle/notes`.
- **Real-time Pulse**: Use RTDB for `counters` (likes, views) and `presence` (online status).

Please provide the FlutterFlow structure, widget hierarchy, and custom function definitions required to achieve sub-100ms interaction latency and 60FPS fluid motion."

---

## 🛡️ Key Considerations for FlutterFlow
When discussing this with Gemini, ensure it understands these 3 pillars:
1. **Dynamic Visibility**: Elements must unmount (not just hide) to save mobile RAM.
2. **Atomic Writing**: Using non-blocking Firebase updates for optimistic UI feel.
3. **Spatial GIS**: The app relies on geohashing for local discovery nodes.

**Verdict**: This prompt will ensure the AI respects the 'Jefis Standard' during the mobile build phase. 🌿🚀🛡️✨
