# Jefis | Firebase Studio Project

This is a premium Digital Lifestyle Ecosystem.

## 🚀 Firebase Activation Checklist

To make all features work, ensure the following are enabled in your [Firebase Console](https://console.firebase.google.com/):

### 1. Authentication
- [ ] Enable **Email/Password** provider.
- [ ] Enable **Google** provider.

### 2. Firestore Database
- [ ] Initialize in **Production Mode**.
- [ ] Location: Choose the one closest to your users.

### 3. Realtime Database
- [ ] Enable for **Live Gaming** and **Real-time Auctions**.

### 4. Cloud Storage
- [ ] Enable for **Media Uploads** (Images, Videos, Reels).

### 5. Cloud Messaging (FCM)
- [ ] Enable FCM API in the Google Cloud Console if prompted.
- [ ] **Generate Web Push (VAPID) key**:
    - Settings > Cloud Messaging > Web Push certificates > Generate Key Pair.
- [ ] Add the key to `.env` as `NEXT_PUBLIC_VAPID_KEY`.

## 🛠️ Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS + ShadCN UI
- **AI**: Google Genkit (Assistant: Estel)
- **Database**: Firestore (Primary) + RTDB (Live/Sync)
- **Media**: Firebase Storage + Optimized WebP/MP4 conversion

## 💡 Key Features
- **Social interaction**: Robust messaging and immersive reels for engagement.
- **Multi-Category Listings**: Advertising for all goods and services.
- **Gaming Hub**: Custom Checkers, Last Card, and Logo Crush.
- **Lifestyle Suite**: Integrated Scheduler, Budgeting, and Notes.
- **Business Precision**: Estel AI can perform complex database searches.
