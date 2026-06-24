# Jefis | Digital Lifestyle Ecosystem

This is a premium Digital Lifestyle Ecosystem designed for the **GLOBAL DIGITAL COMMUNITY**.

## 🚀 Deployment Instructions

To go live, you must follow the **Production Protocol**:

### 1. Firebase CLI Setup
Ensure you have the Firebase CLI installed and are logged in:
```bash
npm install -g firebase-tools
firebase login
firebase init # Link to your existing Firebase project
```

### 2. Deploy Logic & Security
Run the following command to deploy all security nodes and indexes:
```bash
firebase deploy --only firestore,storage,database
```

### 3. Video Transcoding (Reels)
The adaptive bitrate engine is located in `/functions`. You must deploy it to handle MP4 processing:
```bash
cd functions
npm install
firebase deploy --only functions
```
*Note: Video transcoding requires the Firebase Blaze plan.*

### 4. Environment Variables
Add these to your hosting provider (e.g., Firebase App Hosting, Vercel, or Netlify):
- `NEXT_PUBLIC_VAPID_KEY`
- `NEXT_PUBLIC_AGORA_APP_ID`
- `GEMINI_API_KEY`
- `NEXT_PUBLIC_APP_URL`

## 🛠️ Tech Stack & SDKs
- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS + ShadCN UI
- **AI**: Google Genkit (Assistant: Estel)
- **Database**: Firestore (Primary) + RTDB (Live/Sync)
- **Media**: Firebase Storage + HLS.js (Transcoding)
- **Streaming**: Agora RTC Node

## 💡 Key Features
- **Social interaction**: Robust messaging, 24h stories, and immersive 9:16 reels.
- **Unified Marketplace**: 4 Strategic categories (Electronics, Fashion, Trade, Life) with RFQ support.
- **Gaming Hub**: 7 Tactical games including Checkers, Last Card, and X and O.
- **Lifestyle Suite**: Integrated Scheduler, Budgeting, and Strategic Business Operations.
- **Business Precision**: Estel AI for semantic database searches and social bio drafting.

*For a full audit of installed SDKs and their implementation status, refer to `docs/sdk-audit.md`.*