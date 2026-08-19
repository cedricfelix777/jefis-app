# 24 | Lifestyle Suite Specifications

## 1. BUDGET LEDGER
- **Logic**: Real-time TZS/USD normalization using `RATES_IN_TZS` map.
- **Categories**: Cash, Bank, Assets, Other.

## 2. PRECISION SCHEDULER
- **Logic**: Local notification scheduling with Lead Time offsets.
- **Bridge**: Detects "Meeting" or "Study" keywords to prompt Smart Notes creation.

## 3. STRATEGIC PLANS
- **Logic**: Breakdown of visions into `Strategy` sub-nodes. Progress tracked via bitwise flags.
- **Sync**: Archived in Firestore `plans_doc` sub-collection.

## 4. SMART NOTES
- **Logic**: Folder-based knowledge archival. RTDB presence shows "typing..." in shared professional group notes.
- **Sync**: Auto-save on 500ms debounce.