/**
 * @fileOverview Core logic for Checkers (Draughts).
 * Handles move validation, forced jumps, multi-jumps, and King promotion.
 */

export type Player = 1 | 2; // 1: Red/Dark, 2: White/Light
export type PieceType = 1 | 2 | 3 | 4; // 1: P1, 2: P2, 3: King1, 4: King2
export type Board = (PieceType | null)[];

export interface Move {
    from: number;
    to: number;
    captured?: number;
}

export const BOARD_SIZE = 8;

/**
 * Initializes the board with pieces in starting positions.
 */
export function initializeBoard(): Board {
    const board: Board = Array(64).fill(null);
    for (let i = 0; i < 64; i++) {
        const row = Math.floor(i / 8);
        const col = i % 8;
        if ((row + col) % 2 !== 0) {
            if (row < 3) board[i] = 2; // Player 2 (Top)
            else if (row > 4) board[i] = 1; // Player 1 (Bottom)
        }
    }
    return board;
}

/**
 * Gets the row and column of an index.
 */
export function getPos(index: number) {
    return { r: Math.floor(index / 8), c: index % 8 };
}

/**
 * Checks if a player has any jumps available.
 */
export function hasJumpsAvailable(board: Board, player: Player): boolean {
    for (let i = 0; i < 64; i++) {
        if (board[i] && getPieceOwner(board[i]!) === player) {
            if (getValidJumps(board, i).length > 0) return true;
        }
    }
    return false;
}

/**
 * Gets the owner of a piece type.
 */
export function getPieceOwner(piece: PieceType): Player {
    return (piece === 1 || piece === 3) ? 1 : 2;
}

/**
 * Gets all valid moves (simple or jumps) for a piece.
 */
export function getValidMovesForPiece(board: Board, index: number, mustJump: boolean): Move[] {
    const jumps = getValidJumps(board, index);
    if (jumps.length > 0) return jumps;
    if (mustJump) return []; // If forced to jump, simple moves are invalid
    return getSimpleMoves(board, index);
}

/**
 * Gets simple diagonal moves.
 */
function getSimpleMoves(board: Board, index: number): Move[] {
    const piece = board[index];
    if (!piece) return [];
    
    const { r, c } = getPos(index);
    const owner = getPieceOwner(piece);
    const isKing = piece > 2;
    const moves: Move[] = [];

    const directions = [];
    if (owner === 1 || isKing) directions.push({ dr: -1, dc: -1 }, { dr: -1, dc: 1 });
    if (owner === 2 || isKing) directions.push({ dr: 1, dc: -1 }, { dr: 1, dc: 1 });

    for (const { dr, dc } of directions) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
            const targetIdx = nr * 8 + nc;
            if (board[targetIdx] === null) {
                moves.push({ from: index, to: targetIdx });
            }
        }
    }
    return moves;
}

/**
 * Gets jump moves.
 */
export function getValidJumps(board: Board, index: number): Move[] {
    const piece = board[index];
    if (!piece) return [];

    const { r, c } = getPos(index);
    const owner = getPieceOwner(piece);
    const isKing = piece > 2;
    const jumps: Move[] = [];

    const directions = [];
    if (owner === 1 || isKing) directions.push({ dr: -1, dc: -1 }, { dr: -1, dc: 1 });
    if (owner === 2 || isKing) directions.push({ dr: 1, dc: -1 }, { dr: 1, dc: 1 });

    for (const { dr, dc } of directions) {
        const midR = r + dr;
        const midC = c + dc;
        const endR = r + dr * 2;
        const endC = c + dc * 2;

        if (endR >= 0 && endR < 8 && endC >= 0 && endC < 8) {
            const midIdx = midR * 8 + midC;
            const endIdx = endR * 8 + endC;
            const midPiece = board[midIdx];

            if (midPiece && getPieceOwner(midPiece) !== owner && board[endIdx] === null) {
                jumps.push({ from: index, to: endIdx, captured: midIdx });
            }
        }
    }
    return jumps;
}

/**
 * Applies a move and returns the new board and if a promotion occurred.
 */
export function applyMove(board: Board, move: Move): { newBoard: Board, promoted: boolean } {
    const newBoard = [...board];
    const piece = newBoard[move.from]!;
    
    newBoard[move.to] = piece;
    newBoard[move.from] = null;

    if (move.captured !== undefined) {
        newBoard[move.captured] = null;
    }

    // King Promotion
    const { r } = getPos(move.to);
    let promoted = false;
    if (piece === 1 && r === 0) {
        newBoard[move.to] = 3;
        promoted = true;
    } else if (piece === 2 && r === 7) {
        newBoard[move.to] = 4;
        promoted = true;
    }

    return { newBoard, promoted };
}

/**
 * Gets all possible valid moves for a player.
 */
export function getAllValidMoves(board: Board, player: Player): Move[] {
    const mustJump = hasJumpsAvailable(board, player);
    let allMoves: Move[] = [];
    for (let i = 0; i < 64; i++) {
        if (board[i] && getPieceOwner(board[i]!) === player) {
            allMoves = allMoves.concat(getValidMovesForPiece(board, i, mustJump));
        }
    }
    return allMoves;
}

/**
 * Basic AI logic for Solo Mode.
 */
export function getAiMove(board: Board, player: Player, difficulty: 'easy' | 'medium' | 'hard'): Move | null {
    const moves = getAllValidMoves(board, player);
    if (moves.length === 0) return null;

    if (difficulty === 'easy') {
        return moves[Math.floor(Math.random() * moves.length)];
    }

    if (difficulty === 'medium') {
        // Prioritize moves that result in a jump (already prioritized by getAllValidMoves)
        // Then try to filter for moves that don't immediately get captured
        const safeMoves = moves.filter(m => {
            const { newBoard } = applyMove(board, m);
            return !hasJumpsAvailable(newBoard, player === 1 ? 2 : 1);
        });
        return safeMoves.length > 0 
            ? safeMoves[Math.floor(Math.random() * safeMoves.length)]
            : moves[Math.floor(Math.random() * moves.length)];
    }

    // Hard: Minimax depth 3
    return getBestMoveMinimax(board, player, 3);
}

function evaluateBoard(board: Board, player: Player): number {
    let score = 0;
    for (let i = 0; i < 64; i++) {
        const piece = board[i];
        if (!piece) continue;
        const owner = getPieceOwner(piece);
        const isKing = piece > 2;
        const val = isKing ? 15 : 10;
        
        // Add positional bonus for pieces moving forward
        const row = Math.floor(i / 8);
        const posBonus = (owner === 1) ? (7 - row) : row;
        
        score += (owner === player) ? (val + posBonus) : -(val + posBonus);
    }
    return score;
}

function minimax(board: Board, depth: number, isMaximizing: boolean, player: Player, alpha: number, beta: number): number {
    const currentPlayer = isMaximizing ? player : (player === 1 ? 2 : 1);
    const moves = getAllValidMoves(board, currentPlayer);

    if (depth === 0 || moves.length === 0) {
        return evaluateBoard(board, player);
    }

    if (isMaximizing) {
        let maxEval = -Infinity;
        for (const move of moves) {
            const { newBoard } = applyMove(board, move);
            const ev = minimax(newBoard, depth - 1, false, player, alpha, beta);
            maxEval = Math.max(maxEval, ev);
            alpha = Math.max(alpha, ev);
            if (beta <= alpha) break;
        }
        return maxEval;
    } else {
        let minEval = Infinity;
        for (const move of moves) {
            const { newBoard } = applyMove(board, move);
            const ev = minimax(newBoard, depth - 1, true, player, alpha, beta);
            minEval = Math.min(minEval, ev);
            beta = Math.min(beta, ev);
            if (beta <= alpha) break;
        }
        return minEval;
    }
}

function getBestMoveMinimax(board: Board, player: Player, depth: number): Move | null {
    const moves = getAllValidMoves(board, player);
    let bestMove = null;
    let bestVal = -Infinity;

    for (const move of moves) {
        const { newBoard } = applyMove(board, move);
        const val = minimax(newBoard, depth - 1, false, player, -Infinity, Infinity);
        if (val > bestVal) {
            bestVal = val;
            bestMove = move;
        }
    }
    return bestMove;
}
