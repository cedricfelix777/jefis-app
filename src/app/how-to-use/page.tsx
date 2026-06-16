
'use client';

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
    Keyboard, 
    Zap, 
    Smartphone, 
    Gamepad2, 
    ShoppingBag, 
    Video, 
    MessagesSquare, 
    Users, 
    Wallet, 
    CalendarCheck2, 
    FileText, 
    LayoutList,
    Sparkles,
    ShieldCheck,
    CheckCircle2
} from 'lucide-react';
import Link from 'next/link';

const generalInstructions = [
    {
      title: "Navigation & Discovery",
      icon: <Smartphone className="h-5 w-5 text-primary" />,
      content: "Swipe left or right on the main feed to switch between Home, Reels, and Socialize. Jefis is designed for seamless exploration of the entire ecosystem.",
    },
    {
      title: "Buying & Selling",
      icon: <ShoppingBag className="h-5 w-5 text-primary" />,
      content: "List any product or service by tapping 'Publish'. Use Jefis Tags to highlight special offers and reach verified buyers directly.",
    },
    {
      title: "Interactive Reels & Chat",
      icon: <Video className="h-5 w-5 text-primary" />,
      content: "Watch immersive reels in the Reels tab or join category-based Discussions in the Socialize tab. Jefis supports text, photo, and file sharing for a full social experience.",
    },
    {
      title: "AI Assistant (Estel)",
      icon: <Zap className="h-5 w-5 text-primary" />,
      content: "Estel is your ecosystem brain. She can perform SQL searches for products, manage your lifestyle tools, and give expert privacy advice.",
    },
  ];

const lifestyleInstructions = [
    {
      title: "Budgeting & Finance",
      icon: <Wallet className="h-5 w-5 text-green-600" />,
      content: "Log project costs or daily spending across TZS, USD, and KES. Our high-precision engine handles conversions instantly. Use categories to separate Business from Leisure for better insights.",
    },
    {
      title: "Precision Scheduler",
      icon: <CalendarCheck2 className="h-5 w-5 text-blue-600" />,
      content: "Add tasks to your calendar and set 'Lead Time' for reminders. Choose between 'Gentle Notifications' or 'Alarms'. Life-Sync will prompt you to create notes if it detects keywords like 'Meeting' or 'Study'.",
    },
    {
      title: "Smart Notes & Archiving",
      icon: <FileText className="h-5 w-5 text-purple-600" />,
      content: "Capture ideas in cloud-synced folders. Notes are automatically suggested based on your scheduled sessions. Use the 'Bible Study' folder for structured spiritual journaling.",
    },
    {
      title: "Strategic Goals (Plans)",
      icon: <LayoutList className="h-5 w-5 text-primary" />,
      content: "Manage big visions by breaking them into manageable phases. Mark strategies as complete to track execution. Use the 'Strategic Audit' flow to validate and approve your results once goals are fulfilled.",
    },
];

export default function HowToUsePage() {
    return (
      <div className="container max-w-4xl mx-auto py-12 px-4 pb-24 space-y-16">
        <div className="text-center md:text-left">
            <h1 className="text-5xl font-black italic uppercase tracking-tighter text-primary">Master Jefis</h1>
            <p className="text-lg text-muted-foreground mt-2 max-w-2xl">
                The high-performance guide to navigating our Digital Lifestyle Ecosystem.
            </p>
        </div>

        {/* Section 1: Ecosystem Basics */}
        <section className="space-y-8">
            <h2 className="text-2xl font-black italic uppercase tracking-widest flex items-center gap-3">
                <Sparkles className="h-6 w-6 text-primary fill-primary/10" />
                Ecosystem Basics
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
                {generalInstructions.map((item, idx) => (
                    <Card key={idx} className="border-primary/10 hover:shadow-md transition-shadow rounded-[2rem]">
                        <CardHeader className="p-6 flex flex-row items-center gap-4 space-y-0">
                            <div className="h-12 w-12 rounded-2xl bg-primary/5 flex items-center justify-center shrink-0">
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
        </section>

        {/* Section 2: Lifestyle Mastery */}
        <section className="space-y-8">
            <h2 className="text-2xl font-black italic uppercase tracking-widest flex items-center gap-3">
                <Zap className="h-6 w-6 text-primary" />
                Lifestyle Productivity
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
                {lifestyleInstructions.map((item, idx) => (
                    <Card key={idx} className="border-muted/30 hover:border-primary/20 transition-all rounded-[2rem] bg-muted/5">
                        <CardHeader className="p-6 flex flex-row items-start gap-4 space-y-0">
                            <div className="h-12 w-12 rounded-2xl bg-background flex items-center justify-center shrink-0 shadow-sm">
                                {item.icon}
                            </div>
                            <div>
                                <CardTitle className="text-base font-bold">{item.title}</CardTitle>
                                <CardDescription className="text-xs mt-1.5 leading-relaxed font-medium">{item.content}</CardDescription>
                            </div>
                        </CardHeader>
                    </Card>
                ))}
            </div>
            <div className="bg-green-50 p-6 rounded-[2.5rem] border border-green-100 flex items-start gap-4">
                <ShieldCheck className="h-6 w-6 text-green-600 shrink-0" />
                <div className="space-y-1">
                    <p className="text-sm font-black uppercase text-green-900">Privacy First Data Sync</p>
                    <p className="text-xs text-green-800/70 font-medium">All lifestyle data—budgets, notes, and schedules—is private to you. It is encrypted and synced only to your personal Jefis cloud storage. 🌿</p>
                </div>
            </div>
        </section>

        {/* Power User Section */}
        <div className="grid md:grid-cols-2 gap-8 pt-8">
            <div className="space-y-8">
                <Card className="bg-slate-900 text-white border-none shadow-2xl overflow-hidden rounded-[2.5rem]">
                    <CardHeader className="p-8">
                        <CardTitle className="flex items-center gap-3 text-xl italic uppercase tracking-tighter">
                            <Keyboard className="h-6 w-6 text-primary" />
                            Keyboard Shortcuts
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="px-8 pb-8 space-y-3">
                        <ShortcutItem label="Global Search" kbd="/" />
                        <ShortcutItem label="Home Hub" kbd="H" />
                        <ShortcutItem label="Watch Reels" kbd="R" />
                        <ShortcutItem label="AI Assistant" kbd="A" />
                        <ShortcutItem label="Messages" kbd="M" />
                    </CardContent>
                </Card>
            </div>

            <div className="space-y-8">
                <Card className="bg-primary/5 border-2 border-dashed border-primary/20 rounded-[2.5rem] h-full flex flex-col justify-center p-8">
                    <CardHeader className="p-0 mb-6">
                        <CardTitle className="flex items-center gap-3 text-xl italic uppercase tracking-tighter text-primary">
                            <Gamepad2 className="h-6 w-6" />
                            Gaming Zone
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0 space-y-4">
                        <p className="text-sm text-muted-foreground leading-relaxed font-medium">
                            Take a break with our tactical games. Conquer AI levels in <span className="font-bold text-primary italic">Checkers</span>, test focus in <span className="font-bold text-primary italic">Recall Race</span>, or challenge a friend in <span className="font-bold text-primary italic">Last Card Duel</span>.
                        </p>
                        <Button className="w-full rounded-xl h-12 font-bold" asChild>
                            <Link href="/gaming">Enter Gaming Hub</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>

        <div className="bg-muted/30 p-12 rounded-[3.5rem] border-2 border-dashed text-center space-y-8">
            <div className="space-y-2">
                <h2 className="text-3xl font-black italic uppercase tracking-tighter">Start Exploring</h2>
                <p className="text-muted-foreground max-w-md mx-auto font-medium">Ready to interact with the GLOBAL DIGITAL COMMUNITY or plan your next business move?</p>
            </div>
            <div className="flex flex-wrap justify-center gap-4">
                <Button size="lg" className="rounded-full px-10 h-14 text-lg font-black uppercase italic tracking-tighter" asChild>
                    <Link href="/">Ecosystem Hub</Link>
                </Button>
                <Button size="lg" variant="outline" className="rounded-full px-10 h-14 text-lg font-black uppercase italic tracking-tighter" asChild>
                    <Link href="/socialize">Socialize</Link>
                </Button>
            </div>
        </div>
      </div>
    );
}

function ShortcutItem({ label, kbd }: { label: string, kbd: string }) {
    return (
        <div className="flex justify-between items-center py-2 border-b border-white/10 text-sm">
            <span className="opacity-60 font-bold uppercase text-[10px] tracking-widest">{label}</span>
            <kbd className="bg-white/10 px-3 py-1 rounded-lg font-mono text-primary font-black shadow-inner">{kbd}</kbd>
        </div>
    );
}
