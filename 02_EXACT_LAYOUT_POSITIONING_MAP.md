# 02 | Exact Layout Positioning Map (High-Fidelity)

## 1. THE 4-HUB ROOT (Bottom Bar)
- **Market Node**: `/market` (Icon: `Home`) - 4:3 High-Density Grid.
- **Reels Node**: `/reels` (Icon: `Video`) - 9:16 Full-Screen (Unmounts TopBar).
- **Social Node**: `/socialize` (Icon: `Users`) - GIS Community Feed.
- **Msg Node**: `/messages` (Icon: `MessagesSquare`) - Encrypted Signals.

## 2. CONTEXTUAL TOPBAR (Header)
- **Market/Socialize**: 
  - Left: `JefisLogo`
  - Center: `GlobalSearchInput` (Full Pill)
  - Right: `NotificationBell`, `LifestyleWidget`, `ExplorePill` (Tactical Dropdown)
- **Explore Pill Dropdown**: 
  - Item 1: `Video Auction` (Trigger: LiveVideoAuction Node)
  - Item 2: `Job Board` (Trigger: JobPostingModule Node)
  - Item 3: `Auctions` (Standard Bidding)

## 3. LIFESTYLE SUITE (Drawer)
- **Position**: Anchored to TopBar Utility stack. 
- **Layout**: 2-column grid of 48px rounded cards for [Ledger, Scheduler, Notes, Plans, Business Progress, Shopping, Appraisal, Gaming].

## 4. COMPONENT GEOMETRY
- **Primary Cards**: `borderRadius: 48px`
- **Action Sheets**: `borderRadius: 48px 48px 0 0`
- **Buttons**: `borderRadius: 999px` (Full Pill)

## 5. VISIBILITY & UNMOUNT PROTOCOL
- **Unmount TopBar & BottomBar**: `/reels`, `/gaming/*`, `/auction/live`.
- **Unmount Estel FAB**: `/reels`, `/auction/live`.