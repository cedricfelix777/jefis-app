# 🤖 Jefis AI Transfer Protocol: FlutterFlow & Gemini

This document is the definitive master brief for recreating the Jefis Ecosystem on native mobile (APK/IPA). It is engineered to preserve the "Tactical UI," "Real-time Pulse," and "Hardware Recovery" coordinates of the web node.

---

## 📱 1. APP IDENTIFICATION & BUNDLE CONFIGURATION
• **Display Name**: Jefis  
• **Package Name / App ID**: `com.jefis.app`  
• **Target SDKs**: Android API 34+ (Android 14) | iOS Target 16.0+  
• **Versioning Strategy**: Semantic (v1.0.0 + Build Version 1)  

---

## 🛡️ 2. NATIVE PERMISSIONS & PLATFORM CONFIGS
• **Android (AndroidManifest.xml)**:
  - `INTERNET`, `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`
  - `CAMERA`, `RECORD_AUDIO` (For Reels & Live Audio Rooms)
  - `READ_EXTERNAL_STORAGE` / `READ_MEDIA_IMAGES` (For user uploads & media)
• **iOS (Info.plist Required Keys)**:
  - `NSCameraUsageDescription`: "Jefis requires camera access to capture Reels and listing items."
  - `NSMicrophoneUsageDescription`: "Jefis requires microphone access for live audio broadcasts."
  - `NSLocationWhenInUseUsageDescription`: "Jefis needs location data to filter localized marketplace listings."
  - `NSPhotoLibraryUsageDescription`: "Jefis needs library access to upload photos."

---

## 🎨 3. VISUAL IDENTITY (THE JEFIS STANDARD)
• **Primary Color**: `#D9480F` (Deep Orange) - High Intensity.  
• **Typography**: 
  - Headings: `PT Sans`, Bold, Italic, Tracking-Tighter.
  - Serif Accents: `Noto Serif` for body italic quotes.
  - Mono Node: `Courier Prime` for coordinates and IDs.
• **Geometry**: 
  - **Hyper-Rounded**: All primary cards and sheets MUST use a `3rem` (48px) border radius.
  - **Button Radius**: `999px` (Full Pill) for CTAs.
• **Grid Logic**: 
  - **Marketplace**: 2-column high-density grid. Aspect Ratio: `4:3`.
  - **Reels**: Immersive full-screen vertical. Aspect Ratio: `9:16`.

---

## ⚙️ 4. ARCHITECTURE & INFRASTRUCTURE HANDSHAKE
• **Firebase Authentication**: Email/Password + Google Sign-in.  
• **Cloud Firestore (Archival Nodes)**: Primary data storage for `listings`, `socialPosts`, `reels`, and `users`.  
• **Realtime Database / RTDB (Live Pulse Nodes)**: Used for high-frequency data: `counters` (likes, views), `presence` (online status), and `gaming_states`.  
• **Genkit AI (Estel Assistant Bridge)**: Connect via REST API to established Genkit flows for semantic reasoning.  

---

## ⚡ 5. PERFORMANCE & HARDWARE RECOVERY
Strictly protect mobile hardware via **Dynamic Widget Unmounting**:
• **Media Unmount**: When navigating away from the **Reels** tab, active video controllers, preloaded buffers, and canvas overlays must explicitly *unmount* from memory. Hidden states (`opacity: 0`) are forbidden for heavy media.
• **Gaming & WebGL Unmount**: Game engines (Checkers, Last Card) must kill active timers, tear down canvas viewports, and unsubscribe from RTDB listeners upon page disposal.
• **Estel AI FAB**: The floating action button unmounts during active Reel plays to free GPU resources.
• **Native Gestures**: Horizontal swipe enabled on tab views, restricted on WebGL canvas game nodes.

---

## 🗺️ 6. PAGE-TO-PAGE ARCHITECTURE (ROUTING MAP)

### **A. THE ROOT HUB (Bottom Nav Control)**
1. **Marketplace (Home)**: High-density 4:3 grid of listings.
2. **Reels Feed**: Full-screen 9:16 vertical discovery. (Unmounts others on enter).
3. **Socialize Hub**: Feed, Stories, and Discovery. (Horizontal swipe between sub-tabs).
4. **Messages Hub**: List of conversations and call logs.

### **B. SECONDARY NODES (Push Navigation)**
1. **Detail Pages**: `/phones/{id}`, `/rental/{id}`, `/profile/{userId}`.
2. **Creation Studio**: `/publish` (Universal entry), `/publish/reel`, `/publish/post`.
3. **Lifestyle Suite**: `/lifestyle/budgeting`, `/lifestyle/scheduler`, `/lifestyle/notes`, `/lifestyle/plans`.
4. **Gaming Arena**: `/gaming`, `/gaming/{gameId}/solo`, `/gaming/{gameId}/{roomCode}`.
5. **Security & Admin**: `/admin` (Gated), `/settings`, `/security`.

---

## 🧩 7. COMPREHENSIVE FEATURE TAXONOMY

### **Feature 1: Unified Marketplace**
*   **Sub-Feature: High-Density Feed**: 16 categories filtered by Geo-Spatial Geohash.
*   **Sub-Feature: RFQ Node**: Professional B2B Quotation request system attached to specific listings.
*   **Sub-Feature: Seller Identity**: Verified badges and reputation pulse tracking.

### **Feature 2: Immersive Reels**
*   **Sub-Feature: HLS Player**: Adaptive bitrate streaming (360p, 480p, 720p).
*   **Sub-Feature: Business Bridge**: Links reels directly to marketplace product IDs.
*   **Sub-Feature: Interaction Pulse**: Double-tap to like, swipe-up to discover.

### **Feature 3: Socialize Hub**
*   **Sub-Feature: Moment Stories**: 24-hour ephemeral image/video transmissions.
*   **Sub-Feature: Topic Chatrooms**: 72-hour community discussions with category filters.
*   **Sub-Feature: Live Talk**: Real-time SFU-optimized audio broadcasting rooms.

### **Feature 4: Communication Vault**
*   **Sub-Feature: Encrypted Messaging**: Direct and Group transmissions with media support.
*   **Sub-Feature: P2P Calling**: WebRTC-based high-fidelity voice and video calls.
*   **Sub-Feature: Professional Toolbox**: Shared Agendas, Budgets, and Strategic Goals inside groups.

### **Feature 5: Lifestyle Suite (Private Sync)**
*   **Sub-Feature: Financial Ledger**: Multi-currency budgeting with TZS normalization and analytics.
*   **Sub-Feature: Precision Scheduler**: Timeline management with lead-time reminders.
*   **Sub-Feature: Smart Notes**: Folder-based knowledge archival.
*   **Sub-Feature: Strategic Plans**: Vision management with tactical subdivisions.
*   **Sub-Feature: Appraisal Tool**: Deterministic NPV/IRR calculator for business feasibility.
*   **Sub-Feature: Shopping List**: Procurement baskets with a bridge to the Scheduler.

### **Feature 6: Gaming Arena**
*   **Sub-Feature: Tactical Logic**: Native JS engines for Checkers and Card games.
*   **Sub-Feature: Multiplayer Sync**: RTDB-based room codes for real-time duels.
*   **Sub-Feature: Progression System**: 30-level campaign nodes with XP persistence.

---

## 🔄 8. CROSS-FEATURE INTERACTION LOGIC (THE "LIFE-SYNC" PROTOCOL)

1.  **Marketplace -> Messages**: "Chat with Seller" initializes a new Direct Message node.
2.  **Scheduler -> Notes**: Tasks containing keywords like "Meeting" trigger a "Draft Note" suggestion.
3.  **Scheduler -> Budgeting**: "Buy/Pay" tasks trigger a "Log Expense" bridge to the ledger.
4.  **Shopping List -> Scheduler**: Items in a basket can be pushed to the Scheduler to establish procurement alarms.
5.  **Publish -> Reels**: Business listings can be "Broadcast to Reels" to generate a video discovery node.
6.  **Admin -> Ecosystem**: Feature Toggles instantly kill/enable specific app nodes across all devices.

---

## 🚀 9. THE MASTER PROMPT FOR GEMINI / FLUTTERFLOW AI

"Act as a Senior Mobile UI/UX Architect and Firebase Expert. Generate a detailed technical brief and widget tree for a mobile project named 'Jefis' (com.jefis.app) that recreates my Digital Lifestyle Ecosystem.

**Core Directives**:
1. **Geometric Integrity**: Apply a `3rem` (48px) radius to all cards and a `999px` radius to buttons. Use the `#D9480F` primary color.
2. **Contextual Purge**: The UI must change significantly between Reels (Immersive/Logo-only) and Marketplace (Density/Search).
3. **Hardware Recovery**: Implement the 'Strict Unmounting Protocol' where video controllers and RTDB game listeners are purged from memory upon navigation.
4. **The Life-Sync Loop**: Enable deep integration between the Scheduler (Reminders), Notes (Archival), and Budgeting (Finance) features.
5. **Navigation**: Standardize on a 4-node BottomNav: Market (4:3 grids), Reels (9:16 video), Socialize (Community discovery), and Messages (Encrypted chat).

Please provide the widget hierarchy and custom function definitions required to achieve sub-100ms interaction latency and 60FPS fluid motion on mobile hardware."

**Verdict**: READY FOR MOBILE DEPLOYMENT. 🌿🚀🛡️✨