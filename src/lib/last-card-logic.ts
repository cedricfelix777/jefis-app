/**
 * @fileOverview Refined core logic for Last Card.
 * Supports a full 54-card deck and official house rules.
 */

export type Suit = 'H' | 'D' | 'C' | 'S';
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'Joker';

export interface Card {
    id: string;
    suit: Suit;
    rank: Rank;
    isAction: boolean;
}

export const SUIT_LABELS: Record<Suit, string> = {
    H: 'Hearts',
    D: 'Diamonds',
    C: 'Clubs',
    S: 'Spades'
};

export const SUIT_SYMBOLS: Record<Suit, string> = {
    H: '♥',
    D: '♦',
    C: '♣',
    S: '♠'
};

/**
 * Creates a standard 54-card deck (52 cards + 2 Jokers)
 */
export const createDeck = (): Card[] => {
    const suits: Suit[] = ['H', 'D', 'C', 'S'];
    const ranks: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    const deck: Card[] = [];

    suits.forEach(suit => {
        ranks.forEach(rank => {
            deck.push({
                id: `${suit}-${rank}-${Math.random().toString(36).substring(2, 7)}`,
                suit,
                rank,
                isAction: ['2', 'J', '7', '8'].includes(rank)
            });
        });
    });

    // Add 2 Jokers
    deck.push({ id: `Joker-1-${Math.random()}`, suit: 'S', rank: 'Joker', isAction: true });
    deck.push({ id: `Joker-2-${Math.random()}`, suit: 'H', rank: 'Joker', isAction: true });

    return shuffle(deck);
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
    // If there is an active penalty
    if (penaltyStack > 0) {
        // Only 2s can stack on 2s
        if (topCard.rank === '2' && card.rank === '2') return true;
        // Joker penalties (5) cannot be stacked in this version
        return false;
    }

    // Joker is always playable if no penalty is active
    if (card.rank === 'Joker') return true;
    
    // Jack is a free-play wildcard
    if (card.rank === 'J') return true;

    // Normal matching
    if (card.suit === currentSuit) return true;
    if (card.rank === topCard.rank) return true;

    return false;
};
