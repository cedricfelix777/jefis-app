# 31 | Central Creation Portal (Publish Hub Spec)

## 1. TRIGGER NODES
- **Primary**: Center `#D9480F` FAB on BottomBar.
- **Contextual**: Top-right `+` nodes in Market, Socialize, and Profile views.
- **Overlay**: Full-screen blurred modal (`backdrop-blur-md bg-black/80`). Standard bars are unmounted.

## 2. ACTION GRID (2x2)
1. **Market Listing**: Multi-category listing wizard.
2. **Social / Reel**: Media recorder/uploader (Stories vs Permanent).
3. **Live Auction**: LiveKit setup with starting bid and timer logic.
4. **Job Vacancy**: Professional recruitment form with eligibility criteria.

## 3. DYNAMIC TAXONOMY
- **Life & Events**: Date-Time pickers, Venue coordinates, Ticket inventory.
- **Trade & Services**: Rate inputs (`/hour`), Schedule selectors, Portfolio slots.
- **Fashion & Home**: Size chips, Condition pickers, Brand nodes.
- **Electronics & Motors**: Tech specs (RAM/Storage), Motor metrics (Mileage/Year).

## 4. FORM UI/UX
- **Visuals**: `font-mono` for pricing. 48px rounded containers.
- **Rendering**: Category selection triggers smooth accordion animation of attribute fields.
- **Submit**: Sticky bottom `rounded-full` button with `Loader2` state during sync.