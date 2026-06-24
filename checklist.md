## 🚀 FINAL DEPLOYMENT & PUBLISHING CHECKLIST

Before you push your Jefis Ecosystem node to production, complete these critical steps:

### 1. 🔑 SECRETS & ENVIRONMENT NODES
- [ ] **NEXT_PUBLIC_VAPID_KEY**: Generate a Web Push Key Pair in Firebase Console > Settings > Cloud Messaging and add to your hosting environment variables.
- [ ] **NEXT_PUBLIC_AGORA_APP_ID**: Obtain from Agora.io Console and add to env for Live Streaming features.
- [ ] **GEMINI_API_KEY**: Required for Estel AI Assistant and semantic search intent detection.
- [ ] **NEXT_PUBLIC_APP_URL**: Set this to your production domain (e.g., `https://jefis.app`).

### 2. 🔥 FIREBASE SERVICE ACTIVATION
- [ ] **Auth**: Enable **Email/Password** and **Google** sign-in providers.
- [ ] **Firestore**: Ensure "Production Mode" is active.
- [ ] **Storage**: Create a bucket for media uploads. Rules are already in `storage.rules`.
- [ ] **Realtime Database**: Essential for **Live Gaming** and **Presence**. Set to `us-central1` if possible.
- [ ] **Cloud Functions**: Deploy the Transcoding Engine: `firebase deploy --only functions`. (Requires Blaze Plan).

### 3. 🛡️ SECURITY & ARCHIVAL SYNC
- [ ] **Rules Deployment**: Run `firebase deploy --only firestore,storage,database`.
- [ ] **Composite Indexes**: The index creation links for Reels and Stories must be clicked and confirmed in the console, or deploy via `firebase deploy --only firestore:indexes`.
- [ ] **Content Moderation**: Verify that the content filter registry in `/admin/content-filter` is populated with initial keywords.

### 4. 🎨 BRANDING & IDENTITY
- [ ] **Logo Purge**: Replace `/public/logo.png` with your official square logo.
- [ ] **OG Image**: Replace `/public/og-image.png` (1200x630) for social link previews.
- [ ] **Manifest Verify**: Check `/public/manifest.json` for correct brand names and theme colors.

---

## 🛠️ TROUBLESHOOTING THE "REELS" SIGNAL

**Problem: Reels show "Synchronizing Signal" forever.**
- **Cause**: Cloud Functions are not deployed or you are on a Spark (Free) plan which doesn't support FFmpeg transcoding.
- **Solution**: Upgrade to Blaze (Pay-as-you-go) and run `npm run deploy:functions` in the functions folder.

**Problem: Search returns "Indexing in progress".**
- **Cause**: Firestore Vector Indexes take 10-30 minutes to build after the first deployment.
- **Solution**: Wait for the Google Cloud Console to show "Active" status for the `embedding` field index.

---

## ✅ VERDICT: READY TO HOST
Once the environment variables are set and the rules are deployed, you can execute your production build:
`npm run build && firebase deploy`

The **GLOBAL DIGITAL COMMUNITY** is waiting for your node. 🌿✨