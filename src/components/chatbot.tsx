"use client";

import { useState, useRef, useEffect, useMemo, type FormEvent } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Send, Bot, Loader2, Sparkles, History, Trash2, PlusCircle, AlertCircle, X } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { cn } from "@/lib/utils";
import { useFirebase } from "@/firebase";
import { useChatStore, type ChatMessage } from "@/lib/store";
import { useShallow } from 'zustand/react/shallow';
import { askEstel } from "@/ai/estel-client";
import { audioManager } from "@/lib/audio-manager";

/**
 * @fileOverview Refactored Estel AI Interface.
 * Optimized for Static Export: Replaced direct Genkit Node imports with the Estel Client helper.
 */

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

  const currentSession = useMemo(() => 
    sessions.find(s => s.id === currentSessionId), 
  [sessions, currentSessionId]);

  const messages = useMemo(() => 
    currentSession?.messages || [], 
  [currentSession]);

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

    setError(null);
    audioManager.vibrate(10);
    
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
      // Establish direct neural link via Estel Client
      const responseText = await askEstel(trimmedInput, messages);
      
      const botMessage: ChatMessage = { role: "bot", text: responseText };
      updateSession(sessionId, [...updatedMessages, botMessage]);
      audioManager.playSFX('pop');
    } catch (err: any) {
      console.error("Estel Sync Error:", err);
      setError("Estel is currently busy managing the global ecosystem. 🌿 Check your network signal.");
    } finally {
      setIsLoading(false);
    }
  };

  const startNewChat = () => {
    audioManager.playSFX('click');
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
          <h3 className="font-black italic uppercase text-[10px] tracking-widest text-muted-foreground">Ecosystem History</h3>
          <Button variant="ghost" size="icon" className="rounded-full" onClick={() => setShowHistory(false)}><X className="h-4 w-4"/></Button>
        </div>
        <ScrollArea className="h-[calc(100%-8rem)]">
          <div className="p-2 space-y-2">
            {sessions.map(session => (
              <div key={session.id} className="group relative">
                <Button 
                  variant={currentSessionId === session.id ? "secondary" : "ghost"} 
                  className={cn("w-full justify-start text-left truncate pr-8 rounded-xl h-11 font-bold", currentSessionId === session.id && "bg-primary/10 text-primary")}
                  onClick={() => { setCurrentSessionId(session.id); setShowHistory(false); }}
                >
                  <History className="h-3.5 w-3.5 mr-2 shrink-0 opacity-40" />
                  <span className="truncate text-xs">{session.title}</span>
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 opacity-0 group-hover:opacity-100 text-destructive hover:bg-red-50 rounded-lg"
                  onClick={() => deleteSession(session.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </ScrollArea>
        <div className="p-4 border-t">
          <Button className="w-full gap-2 rounded-xl font-black uppercase text-[10px] tracking-widest h-12" variant="outline" onClick={startNewChat}>
            <PlusCircle className="h-4 w-4" /> New Consultation
          </Button>
        </div>
      </div>

      <div className="flex-1 flex flex-col h-full">
        <div className="border-b p-2 flex items-center gap-2 bg-background/50">
            <Button variant="ghost" size="sm" onClick={() => setShowHistory(!showHistory)} className="rounded-lg gap-2 text-[10px] font-black uppercase">
                <History className="h-3.5 w-3.5" />
                Archive
            </Button>
            <div className="h-4 w-px bg-border mx-1" />
            <span className="text-[10px] font-black uppercase text-muted-foreground truncate tracking-widest italic">{currentSession?.title || "New Session Node"}</span>
        </div>

        <ScrollArea className="flex-1" ref={scrollAreaRef}>
          <div className="p-6 space-y-6 pb-24">
            {messages.length === 0 && (
              <div className="text-center text-muted-foreground pt-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="relative inline-block mb-6">
                  <div className="h-20 w-20 rounded-[2rem] bg-primary/10 flex items-center justify-center border-2 border-primary/20 shadow-inner">
                    <Bot className="h-10 w-10 text-primary" />
                  </div>
                  <Sparkles className="absolute -top-2 -right-2 h-7 w-7 text-yellow-400 animate-pulse" />
                </div>
                <h2 className="text-3xl font-black italic uppercase tracking-tighter text-primary leading-none">Estel Node</h2>
                <p className="max-w-xs mx-auto mt-3 text-sm font-medium leading-relaxed italic">
                  "Establishing intelligence link... How can I assist your workflow today?" 🌿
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
                  <Avatar className="w-8 h-8 border-2 border-primary/10 bg-primary/5 shadow-sm">
                    <AvatarFallback className="bg-transparent"><Bot className="w-4 h-4 text-primary" /></AvatarFallback>
                  </Avatar>
                )}
                <div
                  className={cn(
                    "p-4 rounded-[1.5rem] max-w-[85%] text-sm shadow-sm transition-all",
                    message.role === "user"
                      ? "bg-primary text-white rounded-tr-none font-bold italic tracking-tight"
                      : "bg-muted/40 text-foreground rounded-tl-none border border-border/50 leading-relaxed font-medium"
                  )}
                >
                  <p className="whitespace-pre-wrap">{message.text}</p>
                </div>
                {message.role === "user" && (
                  <Avatar className="w-8 h-8 border-2 border-primary/20 shadow-sm">
                    <AvatarFallback className="text-[10px] font-black italic bg-muted">{user?.displayName?.[0] || 'U'}</AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
            
            {isLoading && (
              <div className="flex items-start gap-3 animate-in fade-in duration-300">
                <Avatar className="w-8 h-8 border-2 border-primary/10 bg-primary/5">
                  <AvatarFallback className="bg-transparent"><Bot className="w-4 h-4 text-primary" /></AvatarFallback>
                </Avatar>
                <div className="p-4 rounded-2xl bg-muted/40 rounded-tl-none flex items-center gap-3 border border-dashed">
                  <Loader2 className="w-3 h-3 animate-spin text-primary" />
                  <span className="text-[9px] font-black uppercase tracking-widest opacity-60">Synchronizing neural link...</span>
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

        <div className="border-t p-4 bg-background/95 backdrop-blur-md pb-8">
          <form onSubmit={handleSubmit} className="flex gap-2 max-w-3xl mx-auto">
              <Input
                  id="chatbot-input"
                  name="message"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Inquire ecosystem nodes..."
                  autoComplete="off"
                  className="rounded-full bg-muted/40 border-none h-12 px-6 font-bold italic shadow-inner"
                  disabled={isLoading}
              />
              <Button 
                  type="submit" 
                  size="icon" 
                  className="rounded-full shrink-0 shadow-xl h-12 w-12 bg-primary hover:bg-primary/90 transition-transform active:scale-90"
                  disabled={!input.trim() || isLoading}
              >
                  {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5 text-white" />}
              </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
