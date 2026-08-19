# 24 | Lifestyle Suite: Logic & Interconnections

## 1. BUDGET LEDGER
- **Precision**: Multi-currency normalization (TZS/USD/KES) with high-fidelity exchange pulse.
- **Interconnection**: Auto-logs "Expense" entries when a Shopping List item is marked "Bought".
- **Visuals**: Real-time cashflow trends via Recharts.

## 2. PRECISION SCHEDULER
- **Alarms**: Local notification node with lead-time options (5m, 15m, 60m).
- **Interconnection**: Keyword Detection (e.g., "Meeting", "Plan") triggers a "Create Smart Note" popup to bridge data nodes.

## 3. STRATEGIC PLANS
- **Architecture**: Vision breakdown into tactical stages. Each stage has a `completed` state.
- **Logic**: Progress Bar maps the percentage of completed subdivisions.
- **Interconnection**: Links to "Operations Node" for commercial KPI validation.

## 4. SMART NOTES
- **Archival**: Folder-based knowledge storage with rich text and AES-256 encryption.
- **Interconnection**: Suggests specific folders based on active Scheduler tasks (e.g., "Board Meeting" -> "Strategy" folder).

## 5. OPERATIONS NODE
- **Tracking**: Inventory valuation and stock level auditing.
- **Logic**: Atomic `rtdbIncrement` for stock updates. Reorder alerts trigger when `stock <= threshold`.
- **Team**: Allows multi-user editing for business groups.

## 6. SHOPPING LIST
- **Procurement**: Multi-basket organization. Item prioritization (High/Medium/Low).
- **Interconnection**: Tapping "Bought" triggers an automated prompt to log the cost in the Budget Ledger.

## 7. BUSINESS PROGRESS
- **Analytics**: Milestone tracking with revenue/expense trend lines.
- **Logic**: Generates deterministic "Health Signals" (Optimal, Stable, Audit Required).

## 8. INVESTMENT APPRAISAL
- **Formulas**: Deterministic NPV, IRR, PI, and Payback Period calculations.
- **Logic**: Generates a "Strategic Accept/Reject" signal based on user Hurdle Rates.

## OFFLINE ARCHITECTURE:
- **Storage**: All 8 tools use `localStorage` or `IndexedDB` as the primary write node.
- **Sync**: Background service worker detects connectivity and flushes local changes to the Firestore `lifestyle` collection.
- **UI**: Displays an "Amber Signal" badge when local data is newer than the cloud archive.