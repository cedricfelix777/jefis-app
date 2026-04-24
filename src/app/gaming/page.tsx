
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Gamepad2, ArrowRight, Scissors, Hash, Zap, Brain, Layers, Target, Grid3X3 } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function GamingZoneHub() {
    const games = [
        {
            id: 'checkers',
            title: 'Classic Checkers',
            description: 'Battle for the board in this high-stakes strategy game. Jumps are mandatory, no mercy!',
            icon: Grid3X3,
            href: '/gaming/checkers',
            color: 'text-red-500',
            bg: 'bg-red-500/5',
            border: 'border-red-500/20',
            isNew: true
        },
        {
            id: 'logo-crush',
            title: 'Logo Crush',
            description: 'The ultimate bubble-shooter challenge. Match brand icons, trigger combos, and clear the board!',
            icon: Target,
            href: '/gaming/logo-crush',
            color: 'text-indigo-500',
            bg: 'bg-indigo-500/5',
            border: 'border-indigo-500/20',
        },
        {
            id: 'last-card',
            title: 'Last Card',
            description: 'The tactical card battle. Stack penalties, skip turns, and be the first to clear your hand!',
            icon: Layers,
            href: '/gaming/last-card',
            color: 'text-emerald-500',
            bg: 'bg-emerald-500/5',
            border: 'border-emerald-500/20',
        },
        {
            id: 'pattern-recall',
            title: 'Pattern Recall',
            description: 'Test your focus. Repeat the sequence as the grid grows and speeds up!',
            icon: Brain,
            href: '/gaming/memory',
            color: 'text-pink-500',
            bg: 'bg-pink-500/5',
            border: 'border-pink-500/20',
        },
        {
            id: 'circuit',
            title: 'Circuit Connect',
            description: 'Rotate terminals to restore power. 100 levels + Multiplayer races!',
            icon: Zap,
            href: '/gaming/circuit',
            color: 'text-primary',
            bg: 'bg-primary/5',
            border: 'border-primary/20',
        },
        {
            id: 'rps',
            title: 'Rock Paper Scissors',
            description: 'The classic battle of wits. Play against a friend in real-time.',
            icon: Scissors,
            href: '/gaming/rps',
            color: 'text-amber-500',
            bg: 'bg-amber-500/5',
            border: 'border-amber-500/20'
        },
        {
            id: 'tictactoe',
            title: 'X and O (Tic-Tac-Toe)',
            description: 'Conquer the city levels against AI or challenge a friend to a match.',
            icon: Hash,
            href: '/gaming/tictactoe',
            color: 'text-blue-500',
            bg: 'bg-blue-500/5',
            border: 'border-blue-500/20'
        }
    ];

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">
            <div className="text-center mb-12">
                <div className="bg-primary/10 p-4 rounded-full inline-block mb-4">
                    <Gamepad2 className="h-12 w-12 text-primary" />
                </div>
                <h1 className="text-4xl font-headline font-bold text-primary mb-2">Gaming Zone</h1>
                <p className="text-muted-foreground">Choose a game and start the fun!</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                {games.map((game) => (
                    <Link key={game.id} href={game.href}>
                        <Card className={cn("h-full hover:shadow-xl transition-all hover:-translate-y-1 cursor-pointer group relative overflow-hidden", game.border)}>
                            {game.isNew && (
                                <div className="absolute top-0 right-0 bg-primary text-white text-[10px] font-black uppercase px-3 py-1 rounded-bl-xl z-10 animate-pulse">
                                    New Game
                                </div>
                            )}
                            <CardHeader>
                                <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110", game.bg, game.color)}>
                                    <game.icon className="h-6 w-6" />
                                </div>
                                <CardTitle className="text-2xl">{game.title}</CardTitle>
                                <CardDescription>{game.description}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className={cn("flex items-center font-bold text-sm uppercase tracking-wider", game.color)}>
                                    Play Now <ArrowRight className="ml-2 h-4 w-4" />
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>
        </div>
    );
}
