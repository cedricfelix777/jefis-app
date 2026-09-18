
"use client";

import { useState, useRef, useEffect, type FormEvent } from "react";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Send, Bot, Loader2, Sparkles, History, Trash2, PlusCircle, AlertCircle, X } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { cn } from "@/lib/utils";
import { useFirebase } from "@/firebase";
import { useChatStore, type ChatMessage } from "@/lib/store";
import { useShallow } from 'zustand/react/shallow';

/**
 * @fileOverview Refactored Estel AI Interface.
 * Optimized for Static Export: Replaced Genkit Server Flows with client-side Gemini SDK.
 * This removes dependencies on Node.js 'fs' and 'grpc' in the browser bundle.
 */

// Initialize Client-Side AI Node
const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

const model = genAI?.getGenerativeModel({ 
    model: "gemini-1.5-flash",
    systemInstruction: "You are ESTEL AI, the intelligence core of Jefis Ecosystem. Respond in strictly < 3 sentences. Tone: Direct, technical, yet friendly."
});

export function Chatbot() {
  const [isMounted, setIsMounted] = useState(false);
  const { user } = useFirebase() || {};
  
  const { 
    sessions, 
    currentSessionId, 
    addSession, 
    updateSession, 
    deleteSession, 
    setCurrentSessionId 
  } = useChatStore(useShallow(state => ({
    sessions: state.sessions,
    currentSessionId: state.currentSessionId,
    addSession: state.addSession,
    updateSession: state.updateSession,
    deleteSession: state.deleteSession,
    setCurrentSessionId: state.setCurrentSessionId
  })));

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const currentSession = sessions.find(s => s.id === currentSessionId);
  const messages = currentSession?.messages || [];

  useEffect(() => {
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (viewport) {
          viewport.scrollTo({ top: viewport.scrollHeight, behavior: "smooth" });
      }
    }
  }, [messages, isLoading]);

  const handleSubmit = async (e?: FormEvent<HTMLFormElement>) => {
    e?.preventDefault();
    const trimmedInput = input.trim();
    
    if (!trimmedInput || isLoading) return;
    
    if (!genAI || !model) {
        setError("AI Configuration Mismatch: Missing NEXT_PUBLIC_GEMINI_API_KEY node.");
        return;
    }

    setError(null);
    let sessionId = currentSessionId;
    if (!sessionId) {
      sessionId = addSession(trimmedInput.substring(0, 30));
    }

    const newUserMessage: ChatMessage = { role: "user", text: trimmedInput };
    const updatedMessages = [...messages, newUserMessage];
    updateSession(sessionId, updatedMessages);
    
    setInput("");
    setIsLoading(true);

    try {
      // 1. Establish Multi-Turn Context Node
      const history = messages.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      }));

      const chat = model.startChat({ history });

      // 2. Transmit Signal & Await Response
      const result = await chat.sendMessage(trimmedInput);
      const responseText = result.response.text();
      
      const botMessage: ChatMessage = { role: "bot", text: responseText };
      updateSession(sessionId, [...updatedMessages, botMessage]);
    } catch (err: any) {
      console.error("Estel Sync Error:", err);
      setError("Estel is currently busy managing the global ecosystem. 🌿 Check your network signal.");
    } finally {
      setIsLoading(false);
    }
  };

  const startNewChat = () => {
    setCurrentSessionId(null);
    setShowHistory(false);
    setError(null);
  };

  if (!isMounted) return (
    <div className="h-full w-full flex items-center justify-center bg-background">
        <Loader2 className="animate-spin text-primary opacity-20" />
    </div>
  );

  return (
    <div className="h-full flex flex-row bg-background relative overflow-hidden">
      <div className={cn(
        "absolute inset-y-0 left-0 z-30 w-64 bg-muted/95 backdrop-blur-md border-r transition-transform duration-300 transform",
        showHistory ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-4 border-b flex items-center justify-between">
          <h3 className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Ecosystem History</h3>
          <Button variant="ghost" size="icon" onClick={() => setShowHistory(false)}><X className="h-4 w-4"/></Button>
        </div>
        <ScrollArea className="h-[calc(100%-8rem)]">
          <div className="p-2 space-y-2">
            {sessions.map(session => (
              <div key={session.id} className="group relative">
                <Button 
                  variant={currentSessionId === session.id ? "secondary" : "ghost"} 
                  className="w-full justify-start text-left truncate pr-8"
                  onClick={() => { setCurrentSessionId(session.id); setShowHistory(false); }}
                >
                  <History className="h-3 w-3 mr-2 shrink-0 opacity-50" />
                  <span className="truncate text-xs">{session.title}</span>
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6 opacity-0 group-hover:opacity-100 text-destructive"
                  onClick={() => deleteSession(session.id)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        </ScrollArea>
        <div className="p-4 border-t">
          <Button className="w-full gap-2 rounded-full font-black uppercase text-[10px] tracking-widest" variant="outline" onClick={startNewChat}>
            <PlusCircle className="h-4 w-4" /> New Consultation
          </Button>
        </div>
      </div>

      <div className="flex-1 flex flex-col h-full">
        <div className="border-b p-2 flex items-center gap-2 bg-background/50">
            <Button variant="ghost" size="sm" onClick={() => setShowHistory(!showHistory)} className="gap-2">
                <History className="h-4 w-4" />
                <span className="text-xs font-black uppercase tracking-tighter">Archive</span>
            </Button>
            <div className="h-4 w-px bg-border mx-1" />
            <span className="text-[10px] font-black uppercase text-muted-foreground truncate tracking-widest">{currentSession?.title || "New Consultation"}</span>
        </div>

        <ScrollArea className="flex-1" ref={scrollAreaRef}>
          <div className="p-6 space-y-6 pb-20">
            {messages.length === 0 && (
              <div className="text-center text-muted-foreground pt-16 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="relative inline-block">
                  <Bot className="mx-auto h-16 w-16 mb-4 text-primary" />
                  <Sparkles className="absolute -top-2 -right-2 h-6 w-6 text-yellow-400 animate-pulse" />
                </div>
                <h2 className="text-2xl font-headline font-bold text-foreground italic uppercase tracking-tighter text-primary">Jefis Intelligence</h2>
                <p className="max-w-xs mx-auto mt-2 text-sm font-medium leading-relaxed italic">
                  "I'm Estel, the intelligence core. I navigate the marketplace and manage your productivity suite." 🌿✨
                </p>
              </div>
            )}
            {messages.map((message, index) => (
              <div
                key={index}
                className={cn(
                  "flex items-start gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300",
                  message.role === "user" ? "justify-end" : ""
                )}
              >
                {message.role === "bot" && (
                  <Avatar className="w-8 h-8 border-2 border-primary/10 bg-primary/5 shadow-inner">
                    <AvatarFallback className="bg-transparent">
                      <Bot className="w-5 h-5 text-primary" />
                    </AvatarFallback>
                  </Avatar>
                )}
                <div
                  className={cn(
                    "p-4 rounded-[1.5rem] max-w-[85%] text-sm shadow-sm transition-all",
                    message.role === "user"
                      ? "bg-primary text-primary-foreground rounded-tr-none font-bold italic tracking-tight"
                      : "bg-muted/40 text-foreground rounded-tl-none border border-border/50 leading-relaxed font-medium"
                  )}
                >
                  <p className="whitespace-pre-wrap">{message.text}</p>
                </div>
                {message.role === "user" && (
                  <Avatar className="w-8 h-8 border-2 border-primary/20 shadow-sm">
                    <AvatarFallback className="text-[10px] font-black italic uppercase">{user?.displayName?.[0] || 'U'}</AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
            
            {isLoading && (
              <div className="flex items-start gap-3 animate-in fade-in duration-300">
                <Avatar className="w-8 h-8 border-2 border-primary/10 bg-primary/5">
                  <AvatarFallback className="bg-transparent">
                    <Bot className="w-5 h-5 text-primary" />
                  </AvatarFallback>
                </Avatar>
                <div className="p-4 rounded-2xl bg-muted/40 rounded-tl-none flex items-center gap-2 border border-dashed">
                  <Loader2 className="w-3 h-3 animate-spin text-primary" />
                  <span className="text-[9px] text-muted-foreground font-black uppercase tracking-widest">Estel is analyzing channels...</span>
                </div>
              </div>
            )}

            {error && (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-100 flex items-start gap-3 animate-in slide-in-from-bottom-2">
                    <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                    <p className="text-xs font-bold text-red-900 leading-relaxed italic">{error}</p>
                </div>
            )}
          </div>
        </ScrollArea>

        <div className="border-t p-4 bg-background/95 backdrop-blur-sm">
          <form onSubmit={handleSubmit} className="flex gap-2 max-w-3xl mx-auto">
              <Input
                  id="chatbot-input"
                  name="message"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask Estel about the marketplace..."
                  autoComplete="off"
                  className="rounded-full bg-muted/50 border-none h-11 px-6 font-medium shadow-inner"
                  disabled={isLoading}
              />
              <Button 
                  type="submit" 
                  size="icon" 
                  className="rounded-full shrink-0 shadow-lg h-11 w-11 bg-primary hover:bg-primary/90 transition-transform active:scale-90"
                  disabled={!input.trim() || isLoading}
              >
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4 text-primary-foreground" />}
              </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
