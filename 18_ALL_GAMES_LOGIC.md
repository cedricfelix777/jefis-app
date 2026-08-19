# 18 | Gaming Zone Logic & specifications

## 1. TACTICAL CHECKERS
- **Logic**: Local minimax for solo; RTDB for multiplayer.
- **Sync**: Moves updated in RTDB `gameState` node.
- **Styling**: Red vs Gold pieces. Nature-based dynamic backgrounds.

## 2. LAST CARD DUEL
- **Logic**: Deck created in cloud, dealt to participants. Penalty stack (2s and Jokers) tracked in RTDB.
- **Sync**: `currentTurn` identity pulse.
- **Styling**: White card nodes on Deep Green (#0A2E1D) background.

## 3. CIRCUIT CONNECT
- **Logic**: Procedural grid generation. BFS algorithm checks connectivity.
- **Sync**: Local progress synced to `gameStats` Firestore node.
- **Styling**: Neon Blue circuits on Dark Zinc background.