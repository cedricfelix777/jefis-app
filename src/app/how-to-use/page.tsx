
'use client';

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Keyboard, Zap, MousePointer2, Smartphone, Gamepad2, ShoppingBag, Video, MessagesSquare } from 'lucide-react';
import Link from 'next/link';

const generalInstructions = [
    {
      title: "Navigation & Discovery",
      icon: <Smartphone className="h-5 w-5 text-primary" />,
      content: "Swipe left or right on the main feed to switch between Home, Reels, and Socialize. Use the top category bar to filter products like Phones, Cars, or Gadgets.",
    },
    {
      title: "Buying & Selling",
      icon: <ShoppingBag className="h-5 w-5 text-primary" />,
      content: "Tap 'Publish' then 'List an Item' to start selling. When buying, use the 'Message' or 'Call' buttons on a product page to connect directly with verified sellers.",
    },
    {
      title: "Interactive Reels",
      icon: <Video className="h-5 w-5 text-primary" />,
      content: "Watch immersive full-screen videos in the Reels tab. Double-tap the sides to seek 10s, use the Bookmark icon to save for later, and follow creators to see more.",
    },
    {
      title: "Smart Assistant (Estel)",
      icon: <Zap className="h-5 w-5 text-primary" />,
      content: "Chat with Estel for precision product searches using SQL Connect. She can find items within your budget, help draft your social bio, or give app tips.",
    },
  ];

export default function HowToUsePage() {
    return (
      <div className="container max-w-4xl mx-auto py-12 px-4 pb-24 space-y-12">
        <div className="text-center md:text-left">
            <h1 className="text-5xl font-black italic uppercase tracking-tighter text-primary">Master Simu Ze2</h1>
            <p className="text-lg text-muted-foreground mt-2 max-w-2xl">
                The high-performance guide to navigating our marketplace and social ecosystem.
            </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
            {/* Quick Start Guide */}
            <div className="space-y-6">
                <h2 className="text-2xl font-bold uppercase tracking-tight flex items-center gap-3">
                    <Zap className="h-6 w-6 text-primary fill-primary/10" />
                    Quick Start
                </h2>
                <div className="space-y-4">
                    {generalInstructions.map((item, idx) => (
                        <Card key={idx} className="border-primary/10 hover:shadow-md transition-shadow">
                            <CardHeader className="p-5 flex flex-row items-center gap-4 space-y-0">
                                <div className="h-10 w-10 rounded-full bg-primary/5 flex items-center justify-center shrink-0">
                                    {item.icon}
                                </div>
                                <div>
                                    <CardTitle className="text-base font-bold">{item.title}</CardTitle>
                                    <CardDescription className="text-xs mt-1 leading-relaxed">{item.content}</CardDescription>
                                </div>
                            </CardHeader>
                        </Card>
                    ))}
                </div>
            </div>

            {/* Power User Section */}
            <div className="space-y-8">
                <Card className="bg-slate-900 text-white border-none shadow-2xl overflow-hidden rounded-[2rem]">
                    <CardHeader className="p-8">
                        <CardTitle className="flex items-center gap-3 text-xl italic uppercase tracking-tighter">
                            <Keyboard className="h-6 w-6 text-primary" />
                            Keyboard Shortcuts
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="px-8 pb-8 space-y-3">
                        <div className="flex justify-between items-center py-2 border-b border-white/10 text-sm">
                            <span className="opacity-60">Search Focus</span>
                            <kbd className="bg-white/10 px-2 py-1 rounded font-mono text-primary font-bold">/</kbd>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-white/10 text-sm">
                            <span className="opacity-60">Go Home</span>
                            <kbd className="bg-white/10 px-2 py-1 rounded font-mono text-primary font-bold">H</kbd>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-white/10 text-sm">
                            <span className="opacity-60">Watch Reels</span>
                            <kbd className="bg-white/10 px-2 py-1 rounded font-mono text-primary font-bold">R</kbd>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-white/10 text-sm">
                            <span className="opacity-60">Open Messages</span>
                            <kbd className="bg-white/10 px-2 py-1 rounded font-mono text-primary font-bold">M</kbd>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-primary/5 border-2 border-dashed border-primary/20 rounded-[2rem]">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3 text-xl italic uppercase tracking-tighter text-primary">
                            <Gamepad2 className="h-6 w-6" />
                            Gaming Zone
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <p className="text-sm text-muted-foreground leading-relaxed">
                            Take a break with our multiplayer games. Earn <span className="font-bold text-primary">XP</span> in X and O, race friends in <span className="font-bold text-primary">Circuit Speed-Runs</span>, or challenge bots in <span className="font-bold text-primary">Checkers</span>.
                        </p>
                        <Button className="w-full rounded-xl" asChild>
                            <Link href="/gaming">Visit Gaming Zone</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>

        <div className="bg-muted/30 p-10 rounded-[3rem] border-2 border-dashed text-center">
            <h2 className="text-3xl font-black italic uppercase tracking-tighter mb-4">Mastered everything?</h2>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">Start exploring the community or list your first item today.</p>
            <div className="flex flex-wrap justify-center gap-4">
                <Button size="lg" className="rounded-full px-8 h-14 text-lg font-bold" asChild>
                    <Link href="/">Browse Items</Link>
                </Button>
                <Button size="lg" variant="outline" className="rounded-full px-8 h-14 text-lg font-bold" asChild>
                    <Link href="/publish">Publish Content</Link>
                </Button>
            </div>
        </div>
      </div>
    );
  }
