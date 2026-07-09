# Jefis | Digital Lifestyle Ecosystem

This is a premium Digital Lifestyle Ecosystem designed for the **GLOBAL DIGITAL COMMUNITY**.

## 🔄 GitHub Synchronization Protocol
To synchronize your local node with the single Master Repository, execute the following:
```bash
# 1. Point your local workspace to your single Master GitHub URL
git remote set-url origin https://github.com/cedricfelix777/studio.git

# 2. Verify that both 'fetch' and 'push' point to the same master URL
git remote -v
```

## 🚀 Technical Architecture

### Core Stack
- **Framework**: [Next.js 15 (App Router)](https://nextjs.org/) - Performance-first routing and SSR.
- **Library**: [React 19](https://react.dev/) - Concurrent rendering and atomic hydration.
- **Language**: [TypeScript](https://www.typescriptlang.org/) - Type-safe logic across all nodes.
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) + [ShadCN UI](https://ui.shadcn.com/) - Modern, semantic design system.

### Intelligence & AI
- **Engine**: [Google Genkit](https://firebase.google.com/docs/genkit) - Server-side AI orchestration.
- **Model**: Gemini 3.1 Flash-Lite - Low-latency reasoning for Estel Assistant.
- **Search**: Vector-based semantic intent detection using Text Embedding 004.

### Backend Infrastructure (Firebase)
- **Database**: 
  - **Firestore**: Primary persistent node for listings and profiles.
  - **RTDB**: High-frequency sync for gaming, presence, and live counters.
- **Auth**: Firebase Identity with Google and Email providers.
- **Media**: 
  - **Storage**: Encrypted archival for member assets.
  - **Functions**: Cloud Transcoding Engine (MP4 -> HLS).

### Immersive Media
- **Streaming & Calling**: [LiveKit SFU](https://livekit.io/) - Mass-concurrency community talk rooms and high-fidelity video transmission.
- **Neural Studio**: [Google MediaPipe](https://mediapipe.dev/) - AR facial landmarking and sticker pinning.

## 🛠️ Feature Modules
1. **Marketplace Hub**: Unified commerce with GIS spatial bounding and multi-currency logic.
2. **Immersive Social**: Vertical reels with hardware recovery and ephemeral 24-hour stories.
3. **Lifestyle Suite**: Private productivity tools (Budgeting, Scheduler, Strategic Plans).
4. **Gaming Arena**: Tactical solo and multiplayer duels (Checkers, Last Card, Circuit Connect).
5. **Estel Assistant**: Conversational intelligence for discovery and ecosystem guidance.

## 🚀 Deployment Instructions

To go live, follow this **Production Protocol** from your app's root directory:

### 1. Global Toolchain Setup
Ensure you have the Firebase CLI installed globally on your machine:
```bash
npm install -g firebase-tools
```

### 2. Firebase Identity & Project Link
Open a terminal window and navigate to the project root to establish the link:
```bash
# Sign in to Google
firebase login

# Initialize your project nodes
firebase init
```
*Note: During initialization, select Hosting, Firestore, Functions, and Storage. Ensure you choose the correct Firebase project.*

### 3. Video Transcoding (Reels)
The adaptive bitrate engine is located in `/functions`. You must deploy it to handle MP4 processing:
```bash
cd functions
npm install
firebase deploy --only functions
```
*Note: Video transcoding requires the Firebase Blaze plan.*

### 4. Final Production Deployment
Execute the combined build and deployment command from the root directory:
```bash
npm run build && firebase deploy
```

---
**Verdict:** Jefis is engineered for the **GLOBAL DIGITAL COMMUNITY**. 🌿🚀🛡️✨
