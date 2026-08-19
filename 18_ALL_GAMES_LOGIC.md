# 18 | Gaming Zone: RTDB Logic & State Machine

## 1. TACTICAL CHECKERS
- **RTDB Node**: `/games/checkers/{roomCode}`
- **State Schema**: 
  - `board`: `Array<0|1|2|3|4>` (0:Empty, 1:P1, 2:P2, 3:P1King, 4:P2King).
  - `turn`: `String` (Player UID).
  - `status`: `String` ('waiting' | 'playing' | 'finished').
- **Logic**: Local Minimax for Solo; RTDB transaction for Multi. 
- **Rule**: Jumps are mandatory; multi-jumps maintain the current turn node.

## 2. LAST CARD DUEL
- **RTDB Node**: `/games/lastcard/{roomCode}`
- **State Schema**:
  - `deck`: `Array<CardObject>`.
  - `discardPile`: `Array<CardObject>`.
  - `playerHands`: `Map<UID, Array<CardObject>>`.
  - `penaltyStack`: `Number` (Accumulated 2s/Jokers).
- **Logic**: Match Suit or Rank. Power cards (2, 7, 8, J) trigger specific state shifts (Skip, Reverse, Wild).
- **Protocol**: Call "Last Card" at count 1 or receive automatic 2-card penalty node.

## 3. CIRCUIT CONNECT (Neural Grid)
- **Logic**: Procedural grid generation. BFS/DFS algorithm checks power flow from Source to Sink.
- **State**: Sync to Firestore `gameProgress` only on level completion.
- **Styling**: Neon Blue circuits (#3B82F6) on Zinc Dark (#09090B) background.

## 4. RECALL RACE (Pattern Sync)
- **Logic**: Sequential flash array. User must replicate the exact input node string.
- **Velocity**: Speed increases by 10% per tier.
- **Sync**: High-score pulse stored in `gameStats` Firestore node.