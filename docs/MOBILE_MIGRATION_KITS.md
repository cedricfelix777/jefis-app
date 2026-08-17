# 📱 Jefis Mobile Migration Protocol

Use these kits to rapidly port the Jefis Ecosystem from Web to Native Mobile.

---

## 🚀 ULTRA_REACT_NATIVE_2DAY_KIT (Production Engine)
*Target: 48-hour build using shared TypeScript logic.*

### 1. Logic Node Extraction (Copy-Paste)
The following files in `src/lib/` are pure TypeScript and can be imported directly into React Native:
- **Financial Engine**: `src/lib/investment-logic.ts` (NPV, IRR, PI formulas).
- **Gaming Engines**: `src/lib/checkers-logic.ts`, `src/lib/last-card-logic.ts`, `src/lib/circuit-game-logic.ts`.
- **Spatial Logic**: `src/lib/spatial-logic.ts` (Geohash and coordinate truncation).
- **Validation**: `src/lib/types/*.ts` (Zod schemas for data integrity).

### 2. Service Synchronization
- **Firebase Config**: Lift `src/firebase/config.ts` directly.
- **Zustand Stores**: Replicate the structure of `src/lib/store.ts` for global state (Auth, Interaction, AI).
- **Tailwind Tokens**: Map your `tailwind.config.ts` colors and radius values to `NativeWind` or a `StyleSheet` theme file.

### 3. Native Hardware Bridge
- Replace `MediaCapture.tsx` with `expo-camera` or `react-native-vision-camera`.
- Replace `audio-manager.ts` with `expo-av`.
- Map `vibrate()` calls in `audio-manager.ts` to `Haptics` from Expo.

---

## ⚡ ULTRA_FLUTTERFLOW_4HR_KIT (Max Automation)
*Target: 4-hour assembly using Visual Development.*

### 1. Database Schema Mapping
- **Firestore**: Use `docs/backend.json` to define your Collections (Users, Listings, SocialPosts) and Fields in the FlutterFlow CMS.
- **Security**: Upload `firestore.rules` and `database.rules.json` directly to the Firebase Console to maintain parity.

### 2. AI Intelligence (Estel)
- **API Nodes**: Expose your Genkit flows (`src/ai/flows/*.ts`) as Cloud Functions or HTTPS endpoints.
- **FF Integration**: Connect these via **FlutterFlow API Connector**.
- **Payloads**: Use the JSON schemas defined in `src/ai/flows/assistant-flow.ts` to map inputs/outputs.

### 3. Visual Assets & Navigation
- **Icons**: Map `lucide-react` icons used in `BottomNav.tsx` to Flutter's FontAwesome or Material icon sets.
- **Images**: Use `src/app/lib/placeholder-images.json` for initial content seeding in the FF image library.
- **Themes**: Map the HSL values from `src/app/globals.css` to the **FlutterFlow Theme Settings**.

---

**Verdict:** Your web codebase is already architected for mobile. The separation of **Logic (`lib/`)** from **View (`components/`)** allows you to treat the web app as a "Headless Content Node" for your mobile expansion. 🌿🚀🛡️✨