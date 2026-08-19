# 06 | Exhaustive JS to Dart/Flutter SDK Mapping

| Web Node (JS/NPM) | Mobile Node (Flutter/Pub.dev) | Implementation Strategy |
| :--- | :--- | :--- |
| `firebase/firestore` | `cloud_firestore` | **High Fidelity**: Use `withConverter` for typed data nodes. |
| `firebase/database` | `firebase_database` | **Pulse Sync**: Listen to game states and counters via `onValue`. |
| `firebase/auth` | `firebase_auth` | **Identity**: Standard Google/Email/Phone provider nodes. |
| `framer-motion` | `flutter_animate` | **Tactical Motion**: Wrap widgets in `Animate()` with spring curves. |
| `lucide-react` | `lucide_icons` | **Iconography**: Direct mapping of Home, Zap, Briefcase, etc. |
| `hls.js` | `video_player` / `chewie` | **Reel Delivery**: Use HLS-compatible controllers for adaptive streaming. |
| `geofire-common` | `geoflutterfire_plus` | **Spatial Node**: Generate geohashes and execute radius queries. |
| `zustand` | `FF App State` / `Riverpod` | **Persistence**: Persist Auth and Lifestyle settings to local disk. |
| `fuse.js` | `fuzzy` / `string_similarity` | **Search**: Client-side fuzzy matching for contacts and history. |
| `fabric.js` | `flutter_painter` | **Studio Node**: Rebuild Image Editor using Canvas and Paint layers. |

## 📦 Pubspec.yaml Dependencies Snippet
Add these to your FlutterFlow Custom Code / Pubspec section:

```yaml
dependencies:
  firebase_core: ^3.0.0
  cloud_firestore: ^5.0.0
  firebase_database: ^11.0.0
  firebase_auth: ^5.0.0
  firebase_storage: ^12.0.0
  flutter_animate: ^4.5.0
  lucide_icons: ^0.300.0
  chewie: ^1.8.0
  video_player: ^2.8.0
  geoflutterfire_plus: ^0.0.1
  google_fonts: ^6.2.0
  haptic_feedback: ^0.5.1
  flutter_blurhash: ^0.8.0
```

## 📐 Font Integration (Google Fonts)
- **Headings**: `PT Sans` (Bold/Italic)
- **Context**: `Noto Serif` (Italic)
- **Monospace**: `Courier Prime`