# 24 | Lifestyle Suite Specifications

## 1. BUDGET LEDGER
- **Logic**: Real-time TZS/USD normalization using `RATES_IN_TZS` map.
- **Data Model**: `entries/{id}`: {amount, type, currency, subdivision, category, date}.
- **Interconnection**: Procurement bridge from "Shopping List" automatically logs expenses to the Ledger.
- **Offline**: LocalStorage-first. Syncs to Firestore `budgeting` sub-collection on network pulse.

## 2. PRECISION SCHEDULER
- **Logic**: Local notification scheduling with Lead Time offsets.
- **Bridge**: "Bridge-to-Notes" logic. Detects "Meeting" or "Study" keywords in titles to prompt Smart Notes creation.
- **Offline**: Capacitor Local Notifications API ensures alarms trigger without internet signal.

## 3. STRATEGIC PLANS
- **Logic**: Breakdown of visions into `Strategy` sub-nodes. Progress tracked via percentage of completed flags.
- **UI Tree**: Progress bar (Linear) -> Strategy Cards (48px radius) -> Checkbox triggers.
- **Offline**: Full CRUD support via local cache; batched sync to `plans_doc` on reconnection.

## 4. SMART NOTES
- **Logic**: Folder-based knowledge archival. RTDB presence shows "typing..." in shared professional group notes.
- **Interconnection**: Scheduler events trigger "Start Note" suggestions 5 mins before start time.
- **Offline**: Notes are drafted locally and encrypted before cloud archival.

## 5. SHOPPING LIST (Procurement)
- **Logic**: High-velocity restock tracking. Total valuation logic calculates total list cost in real-time.
- **Interconnection**: Items marked "Bought" trigger an optional "Log to Budget" flow.
- **Offline**: Persistent local baskets allow list building in low-signal areas (e.g., warehouses/markets).

## 6. INVESTMENT APPRAISAL (Strategic Audit)
- **Logic**: Pure math node (NPV, IRR, PI). 
- **Math**: `NPV = SUM(CF / (1+r)^t) - Initial`. IRR solved via bisection method.
- **Offline**: 100% client-side execution. Results archived to Firestore `investments` node for professional history.

## 7. OPERATIONS NODE (Commercial Sync)
- **Logic**: B2B inventory tracking. Low-stock alerts triggered via local threshold check.
- **Interconnection**: Integrated with Group Messaging for "Team Inventory Sync".
- **Offline**: Stock adjustments cached locally; conflict resolution via `serverTimestamp`.
