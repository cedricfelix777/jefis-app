# Jefis | Digital Lifestyle Ecosystem

This is a premium Digital Lifestyle Ecosystem designed for the **GLOBAL DIGITAL COMMUNITY**.

## 🚀 Firebase Activation Checklist

To make all features work, ensure the following are enabled in your [Firebase Console](https://console.firebase.google.com/):

### 1. Authentication
- [ ] Enable **Email/Password** provider.
- [ ] Enable **Google** provider.

### 2. Firestore Database
- [ ] Initialize in **Production Mode**.
- [ ] Create Composite Indexes (See `docs/sdk-audit.md` for suggested nodes).

### 3. Realtime Database
- [ ] Enable for **Presence & Live Gaming**.

### 4. Cloud Storage
- [ ] Enable for **Media Uploads** (Images, Videos, Reels).

### 5. Cloud Messaging (FCM)
- [ ] **Generate Web Push (VAPID) key**:
    - Settings > Cloud Messaging > Web Push certificates > Generate Key Pair.
- [ ] Add the key to `.env` as `NEXT_PUBLIC_VAPID_KEY`.

## 🛠️ Tech Stack & SDKs
- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS + ShadCN UI
- **AI**: Google Genkit (Assistant: Estel)
- **Database**: Firestore (Primary) + RTDB (Live/Sync)
- **Media**: Firebase Storage + HLS.js (Transcoding)
- **Streaming**: Agora RTC Node
- **Neural Engine**: Google MediaPipe (AR)

## 💡 Key Features
- **Social interaction**: Robust messaging, 24h stories, and immersive 9:16 reels.
- **Unified Marketplace**: 4 Strategic categories (Electronics, Fashion, Trade, Life) with RFQ support.
- **Gaming Hub**: Tactical Checkers, Last Card, Pattern Recall, and Multiplayer X and O.
- **Lifestyle Suite**: Integrated Scheduler, Budgeting, and Strategic Business Operations.
- **Business Precision**: Estel AI for semantic database searches and social bio drafting.

*For a full audit of installed SDKs and their implementation status, refer to `docs/sdk-audit.md`.*