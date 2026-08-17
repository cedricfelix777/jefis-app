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
1. **Marketplace (Home)**: High-density 4:3 grid of listings. (`/`)
2. **Reels Feed**: Full-screen 9:16 vertical discovery. (`/?tab=reels`)
3. **Socialize Hub**: Feed, Stories, and Discovery. (`/?tab=socialize`)
4. **Messages Hub**: List of conversations and call logs. (`/?tab=messages`)

### **B. SECONDARY NODES (Push Navigation)**
1. **Detail Pages**: `/phones/{id}`, `/rental/{id}`, `/profile/{userId}`. (Full Page)
2. **Creation Studio**: `/publish` (Sheet/Popup Entry), then specific forms.
3. **Lifestyle Suite**: `/lifestyle/budgeting`, `/lifestyle/scheduler`, etc. (Full Page)
4. **Gaming Arena**: `/gaming`, `/gaming/{id}/solo`. (Full Page / WebGL Canvas)
5. **Security & Admin**: `/admin` (Gated), `/settings`, `/security`. (Full Page)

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

### **Feature 5: Lifestyle Suite (Private Sync)**
*   **Sub-Feature: Financial Ledger**: Multi-currency budgeting with TZS normalization and analytics.
*   **Sub-Feature: Precision Scheduler**: Timeline management with lead-time reminders.
*   **Sub-Feature: Smart Notes**: Folder-based knowledge archival.
*   **Sub-Feature: Strategic Plans**: Vision management with tactical subdivisions.

---

## 🔘 8. ICONOGRAPHY & FUNCTIONAL MAPPING

### **A. Primary Bottom Navigation (The Anchor Nodes)**
| Icon | Lucide Ref | Function | Destination |
|:---|:---|:---|:---|
| **Market** | `Home` | Marketplace Discovery | `/` (Tab: Market) |
| **Reels** | `Video` | Immersive Media Loop | `/?tab=reels` |
| **Publish** | `PlusCircle` | Content Creation Entry | `/publish` (Popup) |
| **Socialize**| `Users` | Community & Networking | `/?tab=socialize` |
| **Inbox** | `MessagesSquare`| Private Transmissions | `/?tab=messages` |

### **B. Global Header / Utility Nodes**
| Icon | Lucide Ref | Function | Interaction Mode |
|:---|:---|:---|:---|
| **Search** | `Search` | Debounced Fuzzy Search | Inline / Auto-filter |
| **Filter** | `SlidersHorizontal`| Regional Location Filter | BottomSheet / Drawer |
| **Alerts** | `Bell` | Activity Center (Likes/Follows)| Full Page |
| **Tools** | `LayoutGrid` | Lifestyle Suite Selector | Popover / Portal |
| **Menu** | `EllipsisVertical`| Appearance & Global Sync | Dropdown / Menu |
| **Profile** | `User` | Identity & Account Switching | Right Drawer |

---

## 🔗 9. KEY NAVIGATION LINKS & URL SCHEMES

### **A. Inter-Page Navigation Logic**
*   **Product Card -> Detail**: Tap any grid item -> `/phones/{id}`. (Full Page)
*   **Avatar -> Profile**: Tap any member avatar -> `/profile/{userId}`. (Full Page)
*   **Chat Row -> Conversation**: Tap message item -> `/messages/{chatId}`. (Full Page)
*   **Story Node -> Viewer**: Tap Story circle -> Fixed Full-Screen Overlay.
*   **QR Trigger -> Scanner**: Tap `QrCode` icon -> Active Camera Node.

### **B. Deep-Link & Web Hook Protocol**
*   **Ecosystem URL**: `https://jefis.app/`
*   **Spatial Hook**: `jefis_node://{geohash}/{listingId}` (Parsed by QR engine).
*   **Direct Message Hook**: `/messages/new?userId={targetId}`.
*   **Verification Callback**: `/verify-email/{userId}` (Internal Auth Bridge).

---

## 🌓 10. TAB ARCHETYPES & NATURE

1.  **Market (Grid)**: Pure commerce. High-density, scrollable, informational focus.
2.  **Reels (Immersive)**: Visual entertainment. Full-screen, gesture-heavy, lean-back nature.
3.  **Socialize (Feed)**: Community pulse. Mixed media, networking, topical discussions.
4.  **Messages (Vault)**: Private utility. Text-heavy, organized, encrypted nature.

---

## 🚀 11. THE MASTER PROMPT FOR GEMINI / FLUTTERFLOW AI

"Act as a Senior Mobile UI/UX Architect. Build the Jefis Ecosystem (com.jefis.app) using this brief.

**Core Directives**:
1. **Geometric Integrity**: Apply a `3rem` (48px) radius to all cards and a `999px` radius to buttons. Use the `#D9480F` primary color.
2. **Contextual UI**: The Header MUST hide the search bar when in Reels or Messages modes.
3. **Hardware Recovery**: Implement the 'Strict Unmounting Protocol' where video controllers are purged from memory upon tab navigation.
4. **Icon Mapping**: Use the 5-node BottomNav (Home, Video, PlusCircle, Users, MessagesSquare) and the Header Utility nodes as defined in the Iconography section.
5. **Route Modes**: Marketplace and Profiles are Full-Page; Comments and Search Filters are BottomSheets; Lifestyle Tools are Popovers.

Please provide the widget tree and Dart logic to achieve 60FPS fluid motion on mobile hardware."

**Verdict**: READY FOR MOBILE DEPLOYMENT. 🌿🚀🛡️✨