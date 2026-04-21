
"use client";

import { useState, useRef, useEffect, type FormEvent } from "react";
import { askEstel } from "@/ai/flows/assistant-flow";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Send, Bot, User as UserIcon, Loader2, Sparkles, History } from "lucide-react";
import { ScrollArea } from "./ui/scroll-area";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { cn } from "@/lib/utils";

type Message = {
  role: "user" | "bot";
  text: string;
};

export function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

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

    const userMessage: Message = { role: "user", text: trimmedInput };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      // Build history for Gemini
      const history = messages.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        content: [{ text: msg.text }]
      }));

      const response = await askEstel({ 
        message: trimmedInput,
        history: history as any
      });
      
      const botMessage: Message = {
        role: "bot",
        text: response.response,
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error("Chatbot Error:", error);
      const errorMessage: Message = {
        role: "bot",
        text: "Estel is taking a quick breather! 🌿 Please try again in a moment.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    toast({ title: "Memory Wiped ✨", description: "Estel is ready for a fresh start." });
  };

  return (
    <div className="h-full flex flex-col bg-background relative">
       <ScrollArea className="flex-1" ref={scrollAreaRef}>
        <div className="p-6 space-y-6">
          {messages.length === 0 && (
            <div className="text-center text-muted-foreground pt-16 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="relative inline-block">
                <Bot className="mx-auto h-16 w-16 mb-4 text-primary" />
                <Sparkles className="absolute -top-2 -right-2 h-6 w-6 text-yellow-500 animate-pulse" />
              </div>
              <h2 className="text-2xl font-headline font-bold text-foreground">Hello, I'm Estel</h2>
              <p className="max-w-xs mx-auto mt-2 text-sm">
                Your intelligent companion for market deals and lifestyle management. I now remember our session and site my sources! 🌿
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
                    ? "bg-primary text-primary-foreground rounded-tr-none"
                    : "bg-muted text-foreground rounded-tl-none border border-border/50"
                )}
              >
                <p className="whitespace-pre-wrap leading-relaxed prose prose-sm prose-primary dark:prose-invert">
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
                <span className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Estel is thinking...</span>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="border-t p-4 bg-background/95 backdrop-blur-sm">
        <div className="flex items-center gap-2 max-w-3xl mx-auto">
            <Button variant="ghost" size="icon" className="rounded-full shrink-0 h-10 w-10 text-muted-foreground" onClick={() => setMessages([])}>
                <History className="h-4 w-4" />
            </Button>
            <form onSubmit={handleSubmit} className="flex-1 flex gap-2">
                <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask Estel anything..."
                    autoComplete="off"
                    className="rounded-full bg-muted/50 border-none focus-visible:ring-1 h-11"
                    disabled={isLoading}
                />
                <Button 
                    type="submit" 
                    size="icon" 
                    className="rounded-full shrink-0 shadow-lg h-11 w-11"
                    disabled={!input.trim() || isLoading}
                >
                    <Send className="h-4 w-4" />
                </Button>
            </form>
        </div>
      </div>
    </div>
  );
}

function toast({ title, description }: any) {
    console.log(title, description);
}
