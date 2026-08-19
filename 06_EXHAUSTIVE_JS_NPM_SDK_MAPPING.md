# 06 | Exhaustive SDK Mapping (Web to Mobile)

| Web (JS/NPM) | Mobile (Dart/Pub.dev) | Function |
| :--- | :--- | :--- |
| `firebase` | `firebase_core` / `cloud_firestore` | Core Persistence |
| `firebase/database` | `firebase_database` | RTDB Pulse Nodes |
| `livekit-client` | `livekit_client` | Video Auctions |
| `geofire-common` | `geoflutterfire_plus` | GIS Spatial Sync |
| `hls.js` | `video_player` / `chewie` | Adaptive Reels |
| `lucide-react` | `lucide_icons` | Iconography |
| `framer-motion` | `flutter_animate` | Tactical Pulse |
| `fabric` | `painter` | Image Studio Nodes |
| `google-mediapipe` | `google_ml_kit` | Neural Face Studio |
| `agora-rtc-sdk-ng` | `agora_rtc_engine` | Live Audio Talk |

## 📦 Pubspec Snippet
```yaml
dependencies:
  firebase_core: ^3.0.0
  cloud_firestore: ^5.0.0
  firebase_database: ^11.0.0
  livekit_client: ^2.0.0
  geoflutterfire_plus: ^0.0.1
  video_player: ^2.8.0
  chewie: ^1.7.0
  lucide_icons: ^0.300.0
  flutter_animate: ^4.5.0
  agora_rtc_engine: ^6.3.0
  google_ml_kit: ^0.16.0
```