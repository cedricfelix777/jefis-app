# Jefis | Digital Lifestyle Ecosystem

This is a premium Digital Lifestyle Ecosystem designed for the **GLOBAL DIGITAL COMMUNITY**.

## 🚀 Deployment Instructions

To go live, follow this **Production Protocol** from your app's root directory:

### 1. Firebase CLI Initialization
Open a terminal window and navigate to the project root:
```bash
# Sign in to Google
firebase login

# Initialize your project nodes
firebase init
```
*Note: During initialization, select Hosting, Firestore, Functions, and Storage.*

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
Add these to your hosting provider (e.g., Firebase App Hosting):
- `NEXT_PUBLIC_VAPID_KEY` (FCM)
- `NEXT_PUBLIC_AGORA_APP_ID` (Live Streaming)
- `GEMINI_API_KEY` (Estel AI)
- `NEXT_PUBLIC_APP_URL` (e.g., https://jefis.app)

## 🛠️ Tech Stack & SDKs
- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS + ShadCN UI
- **AI**: Google Genkit (Assistant: Estel)
- **Database**: Firestore (Primary) + RTDB (Live/Sync)
- **Media**: Firebase Storage + HLS.js (Transcoding)
- **Streaming**: Agora RTC Node
