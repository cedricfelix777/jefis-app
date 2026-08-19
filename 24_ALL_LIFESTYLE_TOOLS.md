# 24 | Lifestyle Suite: Logic & Interconnections

## 1. BUDGET LEDGER
- **Inside**: TZS/USD normalization, income/expense categorization, and multi-currency Ledger.
- **Logic**: Real-time balance adjustment using atomic Firestore increments.
- **Interconnection**: Auto-logs "Expense" when an item is marked "Bought" in the Shopping List.

## 2. PRECISION SCHEDULER
- **Inside**: Local notification node with lead-time alarms (5m, 15m, 60m).
- **Interconnection**: Keyword Detection (e.g. "Meeting") prompts a "Create Smart Note" popup to bridge data nodes.
- **Offline**: Tasks stored in `IndexedDB` with `Web Alarms API` for browser-background alerts.

## 3. STRATEGIC PLANS
- **Inside**: Vision breakdown into tactical stages. Each stage has a `completed` state.
- **Logic**: Progress Bar maps the percentage of completed subdivisions.
- **Interconnection**: Links to "Business Progress" Node for commercial KPI validation.

## 4. SMART NOTES
- **Inside**: Folder-based knowledge archival. Rich text support.
- **Interconnection**: Scheduler suggest specific folders based on task name (e.g., "Strategy Meeting" -> "Business Notes" folder).

## 5. OPERATIONS NODE
- **Inside**: Inventory valuation and stock level tracking.
- **Logic**: Atomic `rtdbIncrement` for stock updates. Reorder alerts trigger when `stock <= threshold`.

## 6. SHOPPING LIST
- **Inside**: Multi-basket procurement. Item prioritization (High/Low).
- **Interconnection**: Procurement completion triggers an automated entry in the Budget Ledger.

## 7. BUSINESS PROGRESS
- **Inside**: Milestone tracking and revenue/expense trend lines.
- **Logic**: Visualizes data via `Recharts` for strategic performance audits.

## 8. INVESTMENT APPRAISAL
- **Inside**: Deterministic NPV, IRR, and PI formulas.
- **Logic**: Generates a "Strategic Accept/Reject" signal based on hurdle rate comparisons.

## OFFLINE ARCHITECTURE (LOCAL-FIRST):
- **Storage**: All 8 tools use `localStorage` or `IndexedDB` as the primary write node.
- **Sync**: A background service-worker pulse detects `navigator.onLine == true` and flushes local changes to the Firestore `lifestyle` collection using `writeBatch`.
- **UI**: Display a "Sync Pending" amber badge when local data is newer than the cloud node.