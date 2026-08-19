# 06 | Exhaustive JS to Dart/Flutter SDK Mapping

| Web Node (JS/NPM) | Mobile Node (Flutter/Pub.dev) | Implementation Strategy |
| :--- | :--- | :--- |
| `firebase/firestore` | `cloud_firestore` | Full Parity: Use `withConverter` for typed nodes. |
| `firebase/database` | `firebase_database` | Full Parity: Use `onValue` for real-time pulse. |
| `framer-motion` | `flutter_animate` | Rebuild using `Animate()` wrapper. |
| `lucide-react` | `lucide_icons` | Direct Icon Map. |
| `hls.js` | `video_player` / `chewie` | Use HLS-compatible controller. |
| `geofire-common` | `geoflutterfire_plus` | Use for geohash generation and radius query. |
| `fabric.js` | `canvas` / `flutter_painter` | Manual Canvas drawing for Studio edits. |
| `zustand` | `App State` (FF) / `Riverpod` | Map stores to global state variables. |
| `fuse.js` | `fuzzy` / `string_similarity` | Client-side search matching logic. |