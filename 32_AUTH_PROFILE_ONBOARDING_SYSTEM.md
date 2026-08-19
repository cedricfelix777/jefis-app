# 32 | Auth, Profile & Onboarding System (High-Fidelity)

This document provides the exhaustive specification for the Jefis Identity Pipeline, covering the visual design of Auth portals, the sequential Onboarding Wizard, and the "More Details" account management hub.

## 1. LOGIN PAGE VISUAL OUTLOOK & UI/UX
The Login node is the first tactile coordinate of the Jefis experience.
• **Surface**: Dark Zinc (`#09090B`) background with a subtle ambient #D9480F glow in the upper quadrant.
• **Geometry**: `rounded-[3rem]` (48px) for the primary auth card. `rounded-full` (999px) for all inputs and buttons.
• **Typography**: PT Sans (Headings), Courier Prime (Passcodes).

### A. Auth Components:
- **Header Node**: Jefis OG Logo (40px) centered above a high-contrast "Establish Identity" headline.
- **Input Fields**: Floating label architecture. 
  - *Inactive*: Muted border. 
  - *Active*: Deep Orange (#D9480F) 2px border with a soft outer glow.
- **Tactical Action Row**: 
  - Left: "Forgot Password?" (font-mono, primary color).
  - Center: Social Auth Row (Google, Apple, Phone OTP) using circular glassmorphic icons.
  - Right: Primary "Sign In" button (Full Pill, Deep Orange).
- **Navigation Ingress**: Persistent bottom bar: "Don't have an account? **Sign Up**" (links to `/signup`).

## 2. POST-SIGN-IN PROFILE ONBOARDING WIZARD (New Nodes)
Mandatory 3-step sequence for all new UIDs to ensure ecosystem data integrity.

### Step 1: Basic Identity
- **Visuals**: Center-aligned 120px avatar upload circle.
- **Logic**: 
  - Trigger crop overlay on image selection.
  - `@handle` validation: Real-time unique constraint check against `/users` collection.
  - Display Name input (max 30 chars).

### Step 2: Location & Role Preferences
- **Visuals**: 2x2 grid of interactive category chips.
- **Categories**: `Life & Events`, `Trade & Services`, `Fashion & Home`, `Electronics & Motors`.
- **Location Node**: Full-pill search box with Google Places autocomplete. Standardizes the user's `homeCity` coordinate.

### Step 3: Compliance Checkpoint (Terms & Disclaimer)
- **Visuals**: Scrollable legal viewport inside a 48px rounded container.
- **Functionality**: "I Agree" checkbox unlocks only after scrolling through terms. Tapping "Accept & Continue" logs `termsAccepted: true` and `termsAcceptedAt: timestamp` to `/users/{uid}` in Firestore before redirecting to the Marketplace feed.

## 3. "MORE DETAILS" & ACCOUNT MANAGEMENT HUB
The administrative center for existing members, accessed via **Profile -> Settings -> More Details**.

### A. Jefis Wallet Card:
- **Visuals**: Elevated Charcoal card (#18181B).
- **Nodes**: Current balance (Courier Prime), "Frozen Funds" sub-node for active auction escrows.
- **CTA**: "Open Wallet" (Full Pill) navigating to the financial dashboard.

### B. Account Switcher ("Add Account"):
- **Logic**: Multi-JWT session management. 
- **UI**: Horizontal list of logged-in avatars.
- **Behavior**: Tapping an avatar executes a non-destructive session swap. "+ Add Another" launches a clean Login modal without purging current tokens.

### C. Security & Privacy Node:
- **Toggles**: 
  - `Biometric Lock`: Enables local FaceID/Fingerprint check on app launch.
  - `Ecosystem Visibility`: Toggles between Public and Private account status.
- **Session Audit**: List of active hardware IDs and IP addresses currently synced to the UID.

### D. Sign Out Protocol:
- **Trigger**: "Sign Out" button at the bottom of the hub.
- **Confirmation**: Launches a bottom sheet: "Sign out of @handle? This will unmount all active media signals."
- **Execution**: 
  - Clear `013_APP_STATE` from local RAM.
  - Trigger `room.disconnect()` for any active LiveKit sessions.
  - Purge JWT and route to `/login`.

Maintain 100% technical fidelity with the Jefis DNA (48px radii, #D9480F accent). 🌿🚀🛡️✨