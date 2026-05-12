"use client";

import { useState, useRef, useEffect, type FormEvent } from "react";
import { askEstel } from "@/ai/flows/assistant-flow";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Send, Bot, User as UserIcon, Loader2, Sparkles, History, Trash2, PlusCircle, ChevronLeft } from "lucide-react";
import { ScrollArea } from "./ui/scroll-area";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { cn } from "@/lib/utils";
import { useDoc, useFirebase, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { useChatStore, type ChatMessage } from "@/lib/store";

export function Chatbot() {
  const [isMounted, setIsMounted] = useState(false);
  const { user, firestore } = useFirebase();
  const { 
    sessions, 
    currentSessionId, 
    addSession, 
    updateSession, 
    deleteSession, 
    setCurrentSessionId 
  } = useChatStore();

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const currentSession = sessions.find(s => s.id === currentSessionId);
  const messages = currentSession?.messages || [];

  const userDocRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'users', user.uid);
  }, [user, firestore]);

  const { data: profile } = useDoc<any>(userDocRef);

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

    let sessionId = currentSessionId;
    if (!sessionId) {
      sessionId = addSession(trimmedInput.substring(0, 30) + "...");
    }

    const newUserMessage: ChatMessage = { role: "user", text: trimmedInput };
    const updatedMessages = [...messages, newUserMessage];
    updateSession(sessionId, updatedMessages);
    
    setInput("");
    setIsLoading(true);

    try {
      const history = updatedMessages.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        content: [{ text: msg.text }]
      }));

      const privacySettings = profile ? {
        isPrivate: profile.is_private || false,
        showBirthday: profile.privacy_settings?.show_birthday ?? true,
        showLocation: profile.privacy_settings?.show_location ?? true,
        showStatus: profile.privacy_settings?.show_status ?? true
      } : undefined;

      const response = await askEstel({ 
        message: trimmedInput,
        history: history as any,
        privacySettings
      });
      
      const botMessage: ChatMessage = {
        role: "bot",
        text: response.response,
      };
      
      updateSession(sessionId, [...updatedMessages, botMessage]);
    } catch (error) {
      console.error("Chatbot Error:", error);
      const errorMessage: ChatMessage = {
        role: "bot",
        text: "Estel is taking a quick breather! 🌿 Please try again in a moment.",
      };
      updateSession(sessionId, [...updatedMessages, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const startNewChat = () => {
    setCurrentSessionId(null);
    setShowHistory(false);
  };

  // Prevent hydration mismatch for persisted store state
  if (!isMounted) return (
    <div className="h-full w-full flex items-center justify-center bg-background">
        <Loader2 className="animate-spin text-primary opacity-20" />
    </div>
  );

  return (
    <div className="h-full flex flex-row bg-background relative overflow-hidden">
      {/* History Sidebar */}
      <div className={cn(
        "absolute inset-y-0 left-0 z-30 w-64 bg-muted/95 backdrop-blur-md border-r transition-transform duration-300 transform",
        showHistory ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-4 border-b flex items-center justify-between">
          <h3 className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Ecosystem History</h3>
          <Button variant="ghost" size="icon" onClick={() => setShowHistory(false)}><ChevronLeft className="h-4 w-4"/></Button>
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
          <Button className="w-full gap-2 rounded-full" variant="outline" onClick={startNewChat}>
            <PlusCircle className="h-4 w-4" /> New Vision
          </Button>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full">
        <div className="border-b p-2 flex items-center gap-2 bg-background/50">
            <Button variant="ghost" size="sm" onClick={() => setShowHistory(!showHistory)} className="gap-2">
                <History className="h-4 w-4" />
                <span className="text-xs font-bold uppercase">Archive</span>
            </Button>
            <div className="h-4 w-px bg-border mx-1" />
            <span className="text-xs font-bold text-muted-foreground truncate">{currentSession?.title || "New Consultation"}</span>
        </div>

        <ScrollArea className="flex-1" ref={scrollAreaRef}>
          <div className="p-6 space-y-6">
            {messages.length === 0 && (
              <div className="text-center text-muted-foreground pt-16 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="relative inline-block">
                  <Bot className="mx-auto h-16 w-16 mb-4 text-primary" />
                  <Sparkles className="absolute -top-2 -right-2 h-6 w-6 text-yellow-400 animate-pulse" />
                </div>
                <h2 className="text-2xl font-headline font-bold text-foreground italic uppercase tracking-tighter">Welcome to Jefis</h2>
                <p className="max-w-xs mx-auto mt-2 text-sm font-medium">
                  Hello, I'm Estel, the sophisticated guide to your digital ecosystem. How can I assist you today? 🌿✨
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
                  <Avatar className="w-8 h-8 border border-primary/20 bg-primary/5">
                    <AvatarFallback className="bg-transparent">
                      <Bot className="w-5 h-5 text-primary" />
                    </AvatarFallback>
                  </Avatar>
                )}
                <div
                  className={cn(
                    "p-3 rounded-2xl max-w-[85%] text-sm shadow-sm",
                    message.role === "user"
                      ? "bg-primary text-primary-foreground rounded-tr-none font-bold"
                      : "bg-muted text-foreground rounded-tl-none border border-border/50 leading-relaxed"
                  )}
                >
                  <p className="whitespace-pre-wrap">
                      {message.text}
                  </p>
                </div>
                {message.role === "user" && (
                  <Avatar className="w-8 h-8 border">
                    <AvatarFallback>
                      <UserIcon className="w-5 h-5" />
                    </AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex items-start gap-3 animate-in fade-in duration-300">
                <Avatar className="w-8 h-8 border border-primary/20 bg-primary/5">
                  <AvatarFallback className="bg-transparent">
                    <Bot className="w-5 h-5 text-primary" />
                  </AvatarFallback>
                </Avatar>
                <div className="p-4 rounded-2xl bg-muted rounded-tl-none flex items-center gap-2">
                  <Loader2 className="w-3 h-3 animate-spin text-primary" />
                  <span className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Estel is analyzing ecosystem data...</span>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="border-t p-4 bg-background/95 backdrop-blur-sm">
          <form onSubmit={handleSubmit} className="flex gap-2 max-w-3xl mx-auto">
              <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Consult with Estel..."
                  autoComplete="off"
                  className="rounded-full bg-muted/50 border-none focus-visible:ring-1 h-11 px-6 font-medium"
                  disabled={isLoading}
              />
              <Button 
                  type="submit" 
                  size="icon" 
                  className="rounded-full shrink-0 shadow-lg h-11 w-11 bg-primary hover:bg-primary/90"
                  disabled={!input.trim() || isLoading}
              >
                  <Send className="h-4 w-4 text-primary-foreground" />
              </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
