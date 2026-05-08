/**
 * @fileOverview Styling configurations for high-fidelity chat themes.
 * Each theme defines colors, border styles, and container effects.
 */

export interface ThemeStyles {
    id: string;
    name: string;
    container: string;
    bubbleMe: string;
    bubbleThem: string;
    header: string;
    textMain: string;
    textMuted: string;
    input: string;
    button: string;
}

export const CHAT_THEMES: Record<string, ThemeStyles> = {
    default: {
        id: 'default',
        name: 'Standard Studio',
        container: 'bg-background',
        bubbleMe: 'bg-primary text-primary-foreground',
        bubbleThem: 'bg-muted text-foreground',
        header: 'bg-background/95 backdrop-blur-md border-b',
        textMain: 'text-foreground',
        textMuted: 'text-muted-foreground',
        input: 'bg-muted/50',
        button: 'bg-primary'
    },
    sunset: {
        id: 'sunset',
        name: 'Sunset Glow',
        container: 'bg-gradient-to-br from-[#4a1d1d] via-[#2d1b2d] to-[#1a1a2e] bg-fixed',
        bubbleMe: 'bg-pink-500/20 backdrop-blur-xl border border-pink-400/50 text-pink-100 shadow-[0_0_15px_rgba(236,72,153,0.3)]',
        bubbleThem: 'bg-orange-500/10 backdrop-blur-xl border border-orange-400/30 text-orange-50 shadow-[0_0_10px_rgba(249,115,22,0.2)]',
        header: 'bg-black/40 backdrop-blur-2xl border-b border-white/10',
        textMain: 'text-orange-50',
        textMuted: 'text-pink-200/60',
        input: 'bg-white/5 border border-white/10 backdrop-blur-md',
        button: 'bg-pink-600 shadow-[0_0_20px_rgba(219,39,119,0.5)]'
    },
    cyber: {
        id: 'cyber',
        name: 'Cyber Tech',
        container: 'bg-[#050505] relative overflow-hidden',
        bubbleMe: 'bg-cyan-500/10 border-r-4 border-r-cyan-500 border border-cyan-500/30 text-cyan-400 font-mono shadow-[inset_0_0_10px_rgba(6,182,212,0.2)]',
        bubbleThem: 'bg-purple-500/10 border-l-4 border-l-purple-500 border border-purple-500/30 text-purple-400 font-mono',
        header: 'bg-black border-b-2 border-cyan-500/50 shadow-[0_0_20px_rgba(6,182,212,0.3)]',
        textMain: 'text-cyan-50',
        textMuted: 'text-cyan-500/50',
        input: 'bg-black border-2 border-cyan-900 focus:border-cyan-500 transition-colors',
        button: 'bg-cyan-600 animate-pulse'
    },
    paper: {
        id: 'paper',
        name: 'Nature Paper',
        container: 'bg-[#f4f1ea] bg-[url("https://www.transparenttextures.com/patterns/papyrus-dark.png")]',
        bubbleMe: 'bg-[#5c5a4d] text-[#f4f1ea] rounded-none border-b-4 border-[#3d3b33] shadow-md',
        bubbleThem: 'bg-white/80 text-[#2c2a23] rounded-none border-b-4 border-[#dcd7c9] shadow-sm',
        header: 'bg-[#e9e4d9] border-b-2 border-[#dcd7c9]',
        textMain: 'text-[#2c2a23] font-serif',
        textMuted: 'text-[#5c5a4d]/60',
        input: 'bg-white/50 border border-[#dcd7c9]',
        button: 'bg-[#5c5a4d]'
    },
    beast: {
        id: 'beast',
        name: 'Beast Stone',
        container: 'bg-[#1a1a1a] bg-[url("https://www.transparenttextures.com/patterns/dark-matter.png")]',
        bubbleMe: 'bg-gradient-to-br from-[#c9a050] to-[#8a6d3b] text-black font-black uppercase tracking-tighter italic border-2 border-[#ffd700]/30',
        bubbleThem: 'bg-[#2a2a2a] text-[#c9a050] border-2 border-[#c9a050]/20 font-bold',
        header: 'bg-black border-b-4 border-[#c9a050] shadow-2xl',
        textMain: 'text-[#f0e68c]',
        textMuted: 'text-[#c9a050]/40',
        input: 'bg-black/50 border-2 border-[#8a6d3b]',
        button: 'bg-[#c9a050] text-black'
    },
    cloud: {
        id: 'cloud',
        name: 'Soft Cloud',
        container: 'bg-gradient-to-t from-[#fdfcfb] to-[#e2d1c3]',
        bubbleMe: 'bg-white text-[#7b68ee] rounded-[2rem] shadow-xl shadow-purple-500/5 border border-purple-100 font-medium',
        bubbleThem: 'bg-[#f3f0ff] text-[#4b0082] rounded-[2rem] shadow-md border border-white',
        header: 'bg-white/60 backdrop-blur-xl border-b border-purple-50',
        textMain: 'text-[#4b0082]',
        textMuted: 'text-[#7b68ee]/60',
        input: 'bg-white border-2 border-purple-50 rounded-full',
        button: 'bg-purple-400 shadow-lg shadow-purple-200'
    },
    classic: {
        id: 'classic',
        name: 'Classic Dark',
        container: 'bg-[#0f0f0f]',
        bubbleMe: 'bg-[#1a1a1a] border-l-4 border-amber-500 text-amber-50 shadow-lg',
        bubbleThem: 'bg-[#151515] border-r-4 border-slate-700 text-slate-300',
        header: 'bg-black border-b border-amber-500/20',
        textMain: 'text-slate-100',
        textMuted: 'text-slate-500',
        input: 'bg-[#1a1a1a] border border-amber-500/10',
        button: 'bg-amber-600'
    }
};
