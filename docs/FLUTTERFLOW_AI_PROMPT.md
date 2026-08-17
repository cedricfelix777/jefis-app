# 🤖 Jefis AI Transfer Protocol: Master Brief for Mobile (APK/IPA)

This document is the definitive master brief for recreating the Jefis Ecosystem on native mobile. It is engineered to preserve the "Tactical UI," "Real-time Pulse," and "Hardware Recovery" coordinates established in the web node.

---

## 📱 1. APP IDENTIFICATION & BUNDLE CONFIGURATION
• **Display Name**: Jefis  
• **Package Name / App ID**: `com.jefis.app`  
• **Target SDKs**: Android API 34+ (Android 14) | iOS Target 16.0+  
• **Versioning Strategy**: Semantic (v1.0.0 + Build Version 1)  

---

## 🎨 2. DESIGN SYSTEM & GEOMETRY (THE JEFIS STANDARD)
• **Primary Color**: `#D9480F` (Deep Orange) - High Intensity.  
• **Typography System**: 
  - **Headings**: `PT Sans`, Bold, Italic, Tracking-Tighter.
  - **Serif Accents**: `Noto Serif` for body italic quotes and proverbs.
  - **Mono Node**: `Courier Prime` for coordinates, IDs, and financial values.
• **Geometry & Shapes**: 
  - **Hyper-Rounded**: All primary cards and sheets MUST use a `3rem` (48px) border radius.
  - **Button Radius**: `999px` (Full Pill) for all CTAs.
• **Grid Density**: 
  - **Marketplace**: 2-column high-density grid on mobile. Aspect Ratio: `4:3`.
  - **Reels**: Immersive full-screen vertical. Aspect Ratio: `9:16`.

---

## ⚡ 3. PERFORMANCE TARGETS & STRICT PROTOCOLS
The mobile node must maintain 60FPS fluid motion and sub-100ms interaction latency.

*   **STRICT PROTOCOL: Hardware Recovery (RAM/Battery Saver)**:
    *   **Media Unmount**: When navigating away from the **Reels** tab, active video controllers and buffers MUST explicitly *unmount* from memory. Hidden states (`opacity: 0`) are forbidden.
    *   **Gaming Unmount**: Game engines (Checkers, Last Card) must kill active timers and tear down canvas viewports upon page disposal.
    *   **Estel AI FAB**: The floating action button must unmount during active Reel plays to free GPU resources.
*   **Latency Benchmark**: Reaction sync (likes/emojis) must utilize RTDB Pulse for <20ms feedback.

---

## ⚙️ 4. FIREBASE ARCHITECTURE & DATA SCHEMAS
• **Firebase Authentication**: Email/Password + Google Sign-in.  
• **Cloud Firestore (Archival)**: Primary data for `listings`, `socialPosts`, `reels`, and `users`.  
• **Realtime Database (Live Pulse)**: High-frequency data for `counters` (likes, views), `presence`, and `gaming_states`.  
• **Storage Rules**: Standardized paths for `reels/`, `avatars/`, and `listings/`.

---

## 🤖 5. ESTEL AI ORCHESTRATION
• **Gateway**: Connect via REST API to established Genkit flows.  
• **Input Firewall**: Enforce a 2000-character (approx. 500 token) ceiling on user messages.  
• **Output Constraint**: Estel responses are strictly capped at < 3 sentences to maintain ecosystem velocity.

---

## 🗺️ 6. PAGE-TO-PAGE ARCHITECTURE (ROUTING MAP)

### **A. THE ROOT HUB (5-Node Bottom Nav)**
1. **Marketplace (Home)**: High-density 4:3 grid. (`/`)
2. **Reels Feed**: Full-screen 9:16 vertical discovery. (`/reels`)
3. **Publish Node**: Center "PlusCircle" trigger for creation sheet. (`/publish`)
4. **Socialize Hub**: Feed, Stories, and Discovery. (`/socialize`)
5. **Messages Hub**: List of conversations and call logs. (`/messages`)

### **B. CONTEXTUAL TOPBAR PROTOCOL**
*   **Search Visibility**: The Header MUST hide the search bar when in **Reels** or **Messages** modes to focus on signal/content.
*   **Back Navigation**: Use an icon-only contextual back arrow on all secondary pages.

### **C. SECONDARY NODES (Full Page)**
*   **Detail Pages**: `/phones/{id}`, `/rental/{id}`, `/profile/{userId}`.
*   **Lifestyle Suite**: `/lifestyle/budgeting`, `/lifestyle/scheduler`, etc.
*   **Gaming Arena**: `/gaming/{id}/solo`. (WebGL Canvas)

---

## 🧩 7. COMPREHENSIVE FEATURE TAXONOMY

### **Marketplace (B2B/C2C)**
*   **Sub-Feature: High-Density Feed**: 16 categories filtered by Geo-Spatial Geohash.
*   **Sub-Feature: RFQ Node**: Professional B2B Quotation request system attached to specific listings.
*   **Monetization**: Featured listings (Primary color border) and Verified Merchant badges.

### **Socialize & Media**
*   **Sub-Feature: Vertical Reels**: HLS-optimized 9:16 loop with double-tap like pulse.
*   **Sub-Feature: Moment Stories**: 24-hour ephemeral image/video transmissions.
*   **Sub-Feature: Live Talk**: Real-time audio broadcasting using SFU-optimized SFU.

### **Lifestyle (Private Sync)**
*   **Sub-Feature: Financial Ledger**: Multi-currency budgeting with TZS normalization.
*   **Sub-Feature: Precision Scheduler**: Timeline management with lead-time alarms.
*   **Sub-Feature: Smart Notes**: Folder-based knowledge archival.

---

## 🔗 8. WEB HOOKS & URL SCHEMES
*   **Spatial Hook**: `jefis_node://{geohash}/{listingId}` (Parsed by QR engine).
*   **Identity Hook**: `/verify-email/{userId}` (Internal Auth Bridge).

---

## 🚀 9. THE MASTER PROMPT FOR GEMINI / FLUTTERFLOW AI

"Act as a Senior Mobile UI/UX Architect. Build the Jefis Ecosystem (com.jefis.app) using this brief.

**Core Directives**:
1. **Geometric Integrity**: Apply a `3rem` (48px) radius to all cards and a `999px` radius to buttons. Use the `#D9480F` primary color.
2. **Contextual UI**: The Header MUST hide the search bar when in Reels or Messages modes.
3. **Hardware Recovery**: Implement the 'Strict Unmounting Protocol' where video controllers are purged from memory upon tab navigation.
4. **Icon Mapping**: Use the 5-node BottomNav (Home, Video, PlusCircle, Users, MessagesSquare).
5. **Route Modes**: Marketplace and Profiles are Full-Page; Comments and Search Filters are BottomSheets; Lifestyle Tools are Popovers.

Please provide the widget tree and logic to achieve 60FPS fluid motion on mobile hardware."

**Verdict**: READY FOR MOBILE DEPLOYMENT. 🌿🚀🛡️✨