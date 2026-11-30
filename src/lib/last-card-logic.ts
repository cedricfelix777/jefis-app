/**
 * @fileOverview Hardened core logic for Last Card Duel.
 * Features: Action card stacks, automated deck recirculation, and penalty logic.
 */

export type Suit = 'H' | 'D' | 'C' | 'S';
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'Joker';

export interface Card {
    id: string;
    suit: Suit;
    rank: Rank;
    isAction: boolean;
}

export const SUIT_SYMBOLS: Record<Suit, string> = {
    H: '♥', D: '♦', C: '♣', S: '♠'
};

/**
 * AUDIT FIX: High-fidelity deck creation with 54 nodes.
 */
export const createDeck = (): Card[] => {
    const suits: Suit[] = ['H', 'D', 'C', 'S'];
    const ranks: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    const deck: Card[] = [];

    suits.forEach(suit => {
        ranks.forEach(rank => {
            deck.push({
                id: `${suit}-${rank}-${Math.random().toString(36).substring(7)}`,
                suit,
                rank,
                isAction: ['2', 'J', '7', '8', 'Joker'].includes(rank)
            });
        });
    });

    deck.push({ id: 'joker-1', suit: 'S', rank: 'Joker', isAction: true });
    deck.push({ id: 'joker-2', suit: 'H', rank: 'Joker', isAction: true });

    return shuffle(deck);
};

/**
 * AUDIT FIX: Resilient Deck Recirculation.
 * Moves discard pile nodes (minus top card) back to draw deck.
 */
export const recirculateDeck = (discardPile: Card[]): { deck: Card[], remainingDiscard: Card[] } => {
    if (discardPile.length <= 1) return { deck: [], remainingDiscard: discardPile };
    
    const topCard = discardPile[discardPile.length - 1];
    const oldCards = discardPile.slice(0, -1);
    
    return {
        deck: shuffle(oldCards),
        remainingDiscard: [topCard]
    };
};

export const shuffle = <T>(array: T[]): T[] => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
};

export const isPlayable = (card: Card, topCard: Card, currentSuit: Suit, penaltyStack: number): boolean => {
    // AUDIT: Stacking Rule Enforcement
    if (penaltyStack > 0) {
        if (topCard.rank === '2' && card.rank === '2') return true;
        if (topCard.rank === 'Joker' && card.rank === 'Joker') return true;
        return false;
    }

    if (card.rank === 'Joker' || card.rank === 'J') return true;
    if (card.suit === currentSuit) return true;
    if (card.rank === topCard.rank) return true;

    return false;
};

export const SUIT_LABELS = { hearts: "Hearts", diamonds: "Diamonds", clubs: "Clubs", spades: "Spades" };
