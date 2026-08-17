# 🤖 Jefis AI Transfer Protocol: FlutterFlow & Gemini

Use the following high-fidelity prompt to instruct Gemini (or the FlutterFlow AI Assistant) to recreate the Jefis Ecosystem layout and logic. This prompt is engineered to preserve the "Tactical UI" and "Real-time Sync" coordinates of your web app.

---

## 🚀 The Brief Prompt for Gemini

"Act as a Senior Mobile UI/UX Architect and Firebase Expert. I want you to generate a detailed technical brief for a FlutterFlow project that recreates my 'Jefis Digital Lifestyle Ecosystem' web app. 

### 1. Visual Identity & UI Protocol (The Jefis Standard)
- **Primary Color**: `#D9480F` (Deep Orange) - High Intensity.
- **Background Node**: `#FDF2F0` (Light Beige) | **Dark Mode Node**: `#09090B` (Black/Zinc).
- **Typography**: 
  - **Headings**: `PT Sans`, Bold, Italic, Tracking-Tighter.
  - **Serif Accents**: `Noto Serif` for body italic quotes.
  - **Mono Node**: `Courier Prime` for coordinates and IDs.
- **Geometry**: 
  - **Hyper-Rounded**: All primary cards and sheets MUST use a `3rem` (48px) border radius.
  - **Button Radius**: `999px` (Full Pill) for CTAs.
- **Grid Logic**: 
  - **Marketplace**: 2-column high-density grid on mobile. Aspect Ratio: `4:3`.
  - **Reels**: Immersive full-screen vertical. Aspect Ratio: `9:16`.

### 2. Navigation Architecture
- **Global BottomNav**: 4 nodes (Market, Reels, Socialize, Messages).
- **Contextual TopBar Protocol**: 
  - Search bar visible in Market and Socialize.
  - **Purged (Hidden)** in Reels and Messages to maintain signal focus.
  - Includes a minimalist high-contrast Jefis Logo as a 'Home' anchor.

### 3. Core Functional Nodes
- **Discovery**: Geo-spatial radius search using Geohash (110m privacy truncation).
- **Gaming Arena**: Real-time multiplayer synchronization (RTDB) for Checkers and Card games.
- **Lifestyle Suite**: Private encrypted sub-collections for Budgeting, Strategic Plans, and Smart Notes.
- **Estel AI**: Floating action button (unmounted in Reels) bridging to Gemini 3.1 Flash-Lite reasoning.

### 4. Database Schema (Firebase)
- **Primary Collection**: `listings` (Marketplace), `socialPosts` (Community), `reels` (Video).
- **Sub-Collections**: User-specific `lifestyle/budgeting`, `lifestyle/plans_doc/plans`, and `lifestyle/notes_doc/notes`.
- **Real-time Pulse**: Use RTDB for `counters` (likes, views) and `presence` (online status).

### 5. Execution Directive
- **Zero Boilerplate**: Generate clean, optimized, production-ready Flutter widget trees.
- **Hardware Recovery**: Implement 'Dynamic Visibility' where off-screen media nodes are unmounted to preserve mobile RAM.
- **Atomic Writing**: Use non-blocking Firebase updates for an optimistic UI feel.

Please provide the FlutterFlow structure, widget hierarchy, and custom function definitions required to achieve sub-100ms interaction latency and 60FPS fluid motion."

---

## 🛡️ Key Considerations for FlutterFlow
When discussing this with Gemini, ensure it understands these 3 pillars:
1. **Geometric Integrity**: The `3rem` radius is the defining visual characteristic.
2. **Contextual Purge**: The UI must change significantly between Reels (Immersive) and Market (Density).
3. **Spatial GIS**: The app relies on geohashing for local discovery nodes.

**Verdict**: This prompt will ensure the AI respects the 'Jefis Standard' during the mobile build phase. 🌿🚀🛡️✨
