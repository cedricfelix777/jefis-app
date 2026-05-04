/**
 * @fileOverview Advanced core logic for Checkers.
 * Supports mandatory jumps, multi-jumps (chain reactions), and King abilities.
 */

export type Player = 1 | 2; // 1: Red (Bottom), 2: Amber/Black (Top)
export type PieceType = 1 | 2 | 3 | 4; // 1: P1 Pawn, 2: P2 Pawn, 3: P1 King, 4: P2 King
export type Board = (PieceType | null)[];

export interface Move {
    from: number;
    to: number;
    captured?: number;
}

export function initializeBoard(): Board {
    const board: Board = Array(64).fill(null);
    for (let i = 0; i < 64; i++) {
        const row = Math.floor(i / 8);
        const col = i % 8;
        if ((row + col) % 2 !== 0) {
            if (row < 3) board[i] = 2;
            else if (row > 4) board[i] = 1;
        }
    }
    return board;
}

export function getPieceOwner(piece: PieceType): Player {
    return (piece === 1 || piece === 3) ? 1 : 2;
}

/**
 * Checks if a player has any jumps available on the board.
 */
export function hasJumpsAvailable(board: Board, player: Player): boolean {
    for (let i = 0; i < 64; i++) {
        const piece = board[i];
        if (piece && getPieceOwner(piece) === player) {
            if (getValidJumps(board, i).length > 0) return true;
        }
    }
    return false;
}

/**
 * Returns only capturing jumps for a specific piece.
 */
export function getValidJumps(board: Board, index: number): Move[] {
    const piece = board[index];
    if (!piece) return [];
    
    const owner = getPieceOwner(piece);
    const isKing = piece > 2;
    const { r, c } = { r: Math.floor(index / 8), c: index % 8 };
    const jumps: Move[] = [];

    // Jumps are 2 steps away
    const dirs = [
        { dr: -1, dc: -1 }, { dr: -1, dc: 1 },
        { dr: 1, dc: -1 }, { dr: 1, dc: 1 }
    ];

    for (const { dr, dc } of dirs) {
        // Regular pieces can only jump forward
        if (!isKing) {
            if (owner === 1 && dr > 0) continue;
            if (owner === 2 && dr < 0) continue;
        }

        const enemyRow = r + dr;
        const enemyCol = c + dc;
        const targetRow = r + dr * 2;
        const targetCol = c + dc * 2;

        if (targetRow < 0 || targetRow > 7 || targetCol < 0 || targetCol > 7) continue;

        const enemyIdx = enemyRow * 8 + enemyCol;
        const targetIdx = targetRow * 8 + targetCol;

        const enemyPiece = board[enemyIdx];
        if (enemyPiece && getPieceOwner(enemyPiece) !== owner && board[targetIdx] === null) {
            jumps.push({ from: index, to: targetIdx, captured: enemyIdx });
        }
    }
    return jumps;
}

/**
 * Returns valid moves for a piece, respecting the "Must Jump" rule.
 */
export function getValidMovesForPiece(board: Board, index: number, mustJump: boolean): Move[] {
    const piece = board[index];
    if (!piece) return [];
    
    const jumps = getValidJumps(board, index);
    if (jumps.length > 0) return jumps;
    if (mustJump) return []; // Piece cannot jump, but another one can

    // Simple moves (only if no jumps are available anywhere)
    const owner = getPieceOwner(piece);
    const isKing = piece > 2;
    const { r, c } = { r: Math.floor(index / 8), c: index % 8 };
    const moves: Move[] = [];

    const dirs = [
        { dr: -1, dc: -1 }, { dr: -1, dc: 1 },
        { dr: 1, dc: -1 }, { dr: 1, dc: 1 }
    ];

    for (const { dr, dc } of dirs) {
        if (!isKing) {
            if (owner === 1 && dr > 0) continue;
            if (owner === 2 && dr < 0) continue;
        }

        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr > 7 || nc < 0 || nc > 7) continue;

        const targetIdx = nr * 8 + nc;
        if (board[targetIdx] === null) {
            moves.push({ from: index, to: targetIdx });
        }
    }
    return moves;
}

/**
 * Helper for components that just need all valid moves for a piece.
 */
export function getValidMoves(board: Board, index: number): Move[] {
    const piece = board[index];
    if (!piece) return [];
    const player = getPieceOwner(piece);
    const mustJump = hasJumpsAvailable(board, player);
    return getValidMovesForPiece(board, index, mustJump);
}

/**
 * Applies a move and checks for promotion.
 */
export function applyMove(board: Board, move: Move): { newBoard: Board, promoted: boolean } {
    const newBoard = [...board];
    const piece = newBoard[move.from]!;
    let promoted = false;

    newBoard[move.to] = piece;
    newBoard[move.from] = null;
    if (move.captured !== undefined) newBoard[move.captured] = null;

    // Promotion check
    const row = Math.floor(move.to / 8);
    if (piece === 1 && row === 0) {
        newBoard[move.to] = 3;
        promoted = true;
    } else if (piece === 2 && row === 7) {
        newBoard[move.to] = 4;
        promoted = true;
    }

    return { newBoard, promoted };
}

/**
 * Enhanced AI logic considering multi-jumps and mandatory captures.
 */
export function getAiMove(board: Board, player: Player = 2, difficulty: 'easy' | 'medium' | 'hard' = 'medium'): Move | null {
    const mustJump = hasJumpsAvailable(board, player);
    const allValidMoves: Move[] = [];

    for (let i = 0; i < 64; i++) {
        const piece = board[i];
        if (piece && getPieceOwner(piece) === player) {
            allValidMoves.push(...getValidMovesForPiece(board, i, mustJump));
        }
    }

    if (allValidMoves.length === 0) return null;

    // Easy: Random move
    if (difficulty === 'easy') {
        return allValidMoves[Math.floor(Math.random() * allValidMoves.length)];
    }

    // Medium/Hard Heuristics:
    // 1. Prioritize jumps that lead to more jumps
    if (mustJump) {
        const jumpScoring = allValidMoves.map(m => {
            const { newBoard } = applyMove(board, m);
            const extraJumps = getValidJumps(newBoard, m.to);
            return { move: m, score: extraJumps.length };
        });
        jumpScoring.sort((a, b) => b.score - a.score);
        return jumpScoring[0].move;
    }

    // 2. King promotion moves
    const promotionMove = allValidMoves.find(m => {
        const row = Math.floor(m.to / 8);
        return (player === 2 && row === 7) || (player === 1 && row === 0);
    });
    if (promotionMove && (difficulty === 'hard' || difficulty === 'medium')) return promotionMove;

    // 3. Random valid move
    return allValidMoves[Math.floor(Math.random() * allValidMoves.length)];
}
