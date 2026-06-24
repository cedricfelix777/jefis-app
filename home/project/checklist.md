## 🚀 FINAL DEPLOYMENT & PUBLISHING CHECKLIST

Before you push your Jefis Ecosystem node to production, complete these critical steps:

### 1. 🔑 SECRETS & ENVIRONMENT NODES
- [ ] **NEXT_PUBLIC_VAPID_KEY**: Generate a Web Push Key Pair in Firebase Console > Settings > Cloud Messaging and add to your hosting environment variables.
- [ ] **NEXT_PUBLIC_AGORA_APP_ID**: Obtain from Agora.io Console and add to env for Live Streaming features.
- [ ] **GEMINI_API_KEY**: Required for Estel AI Assistant and semantic search intent detection.
- [ ] **NEXT_PUBLIC_APP_URL**: Set this to your production domain (e.g., `https://jefis.app`).

### 2. 🔥 FIREBASE SERVICE ACTIVATION
- [ ] **CLI Setup**: Run `npm install -g firebase-tools`.
- [ ] **Initialize CLI**: Run `firebase login` and `firebase init` in the root directory. Link it to your specific Firebase project.
- [ ] **Auth**: Enable **Email/Password** and **Google** sign-in providers in the Firebase Console.
- [ ] **Firestore**: Ensure "Production Mode" is active.
- [ ] **Storage**: Create a bucket for media uploads. Rules are already in `storage.rules`.
- [ ] **Realtime Database**: Essential for **Live Gaming** and **Presence**. Set to `us-central1` if possible.
- [ ] **Cloud Functions**: Deploy the Transcoding Engine: `firebase deploy --only functions`. (Requires Blaze Plan).

### 3. 🛡️ SECURITY & ARCHIVAL SYNC
- [ ] **Rules Deployment**: Run `firebase deploy --only firestore,storage,database`.
- [ ] **Composite Indexes**: Confirm the Reels and Stories indexes are active in the console using the links provided in the dashboard.
- [ ] **Content Moderation**: Verify that the content filter registry in `/admin/content-filter` is populated.

---

## 🛠️ TROUBLESHOOTING THE "REELS" SIGNAL

**Problem: Reels show "Synchronizing Signal" forever.**
- **Cause**: Cloud Functions are not deployed or you are on a Spark (Free) plan which doesn't support FFmpeg transcoding.
- **Solution**: Upgrade to Blaze (Pay-as-you-go) and run `firebase deploy --only functions`.

**Problem: Search returns "Indexing in progress".**
- **Cause**: Firestore Vector Indexes take 10-30 minutes to build after the first deployment.
- **Solution**: Wait for the Google Cloud Console to show "Active" status for the `embedding` field index.

---

## ✅ VERDICT: READY TO HOST
Once the environment variables are set and the rules are deployed, execute your production build and deployment:

```bash
npm run build && firebase deploy
```

The **GLOBAL DIGITAL COMMUNITY** is waiting for your node. 🌿✨
