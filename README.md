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
*Note: During initialization, select Hosting, Firestore, Functions, and Storage. Ensure you choose the correct Firebase project.*

### 2. Prepare Production Build
Compile the ecosystem nodes for deployment:
```bash
npm run build
```

### 3. Deploy Logic & Security
Run the following command to deploy all security nodes, indexes, and static assets:
```bash
firebase deploy
```
*Note: This command will deploy your Hosting files, Firestore rules/indexes, Storage rules, and Realtime Database rules simultaneously.*

### 4. Video Transcoding (Reels)
The adaptive bitrate engine is located in `/functions`. You must deploy it to handle MP4 processing:
```bash
cd functions
npm install
firebase deploy --only functions
```
*Note: Video transcoding requires the Firebase Blaze plan.*

### 5. Environment Variables
Add these to your hosting provider (e.g., Firebase App Hosting or the Google Cloud Console):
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
