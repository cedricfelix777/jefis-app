# Jefis | Digital Lifestyle Ecosystem

This is a premium Digital Lifestyle Ecosystem designed for the **GLOBAL DIGITAL COMMUNITY**.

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
*Note: This command compiles the ecosystem nodes and deploys Hosting, Firestore rules/indexes, and Storage rules simultaneously.*

## 🛠️ Troubleshooting the "Live" Barrier
If your app isn't showing up, ensure:
1. You have run `npm run build` before `firebase deploy`.
2. You have linked to the **correct** Firebase project during `init`.
3. If using a custom domain, allow 24 hours for DNS synchronization.

## 🛠️ Tech Stack & SDKs
- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS + ShadCN UI
- **AI**: Google Genkit (Assistant: Estel)
- **Database**: Firestore (Primary) + RTDB (Live/Sync)
- **Media**: Firebase Storage + HLS.js (Transcoding)
- **Streaming**: Agora RTC Node