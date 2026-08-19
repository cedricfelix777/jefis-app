# 02 | Exact Layout Positioning Map

## 1. GRID SYSTEM (Base 8)
- **Standard Padding**: 16px (Mobile) | 24px (Tablet)
- **Item Spacing**: 8px (Tight) | 16px (Standard)
- **Card Gaps**: 12px (Market Grid)

## 2. COMPONENT GEOMETRY
- **Primary Cards**: `borderRadius: 48px` (3rem)
- **Action Sheets**: `borderRadius: 48px 48px 0 0`
- **Buttons / Inputs**: `borderRadius: 999px` (Full Pill)
- **Avatars**: `borderRadius: 24px` (Rounded Square Node)

## 3. ASPECT RATIOS
- **Marketplace Grid**: 4:3 (High Density)
- **Reels Viewport**: 9:16 (Immersive Full Screen)
- **Post Media**: 4:5 (Standard Social)
- **Story Node**: 9:16 (Vertical ephemeral)

## 4. LAYER DEPTH (Z-Index)
- **Level 0**: Background Content
- **Level 1**: Sticky TopBar / BottomNav
- **Level 2**: Popovers / Tickers
- **Level 3**: Estel AI FAB (z: 130)
- **Level 4**: BottomSheets / Dialogs (z: 200+)