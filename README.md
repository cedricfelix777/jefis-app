# Simu Ze2 | Firebase Studio Project

This is a premium NextJS marketplace and social ecosystem.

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
- [ ] Enable FCM API.
- [ ] Generate **Web Push (VAPID)** key.
- [ ] Add the key to `.env` as `NEXT_PUBLIC_VAPID_KEY`.

## 🛠️ Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS + ShadCN UI
- **AI**: Google Genkit (Assistant: Estel)
- **Database**: Firestore (Primary) + RTDB (Live/Sync)
- **Media**: Firebase Storage + Optimized WebP/MP4 conversion

## 💡 Key Features
- **SQL Connect**: Estel AI can perform complex database searches.
- **Jefis Tags**: Dynamic digital labels for business listings.
- **Immersive Reels**: Vertical video feed with bookmarking.
- **Gaming Zone**: Multiplayer real-time games via RTDB.
- **Lifestyle Suite**: Integrated Scheduler, Budgeting, and Notes.
