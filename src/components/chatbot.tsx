
"use client";

import { useState, useRef, useEffect, type FormEvent } from "react";
import { productChatbot } from "@/ai/flows/product-chatbot";
import { textToSpeech } from "@/ai/flows/text-to-speech";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Send, Bot, User as UserIcon, Loader2, Search, Volume2 } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { ScrollArea } from "./ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { cn } from "@/lib/utils";

type Message = {
  role: "user" | "bot";
  text: string;
  audioDataUri?: string;
};

export function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  const handlePlayAudio = (audioDataUri: string) => {
    const audio = new Audio(audioDataUri);
    audio.play();
  };

  const handleSubmit = async (e?: FormEvent<HTMLFormElement>) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await productChatbot({ question: input, language: 'English' });
      const { audioDataUri } = await textToSpeech({ text: response.answer });

      const botMessage: Message = {
        role: "bot",
        text: response.answer,
        audioDataUri: audioDataUri,
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error("Chatbot error:", error);
      const errorMessage: Message = {
        role: "bot",
        text: "I'm having trouble accessing my knowledge base at the moment. This can happen due to a temporary network issue.\n\n**How to fix it:**\n*   Please try your question again in a moment.\n*   Ensure you have a stable internet connection.\n\nIf the problem continues, our team is already working on it to ensure I can provide accurate answers.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSearch = (query: string) => {
    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
    window.open(searchUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <Card className="h-[calc(100vh-18rem)] flex flex-col">
       <ScrollArea className="flex-1" ref={scrollAreaRef}>
        <CardContent className="p-6 space-y-6">
          {messages.length === 0 && (
            <div className="text-center text-muted-foreground pt-16">
              <Bot className="mx-auto h-16 w-16 mb-4" />
              <h2 className="text-xl font-semibold">Hello, I'm Estel</h2>
              <p>Your Google-powered AI assistant. Ask me anything!</p>
            </div>
          )}
          {messages.map((message, index) => (
            <div
              key={index}
              className={cn(
                "flex items-start gap-3",
                message.role === "user" ? "justify-end" : ""
              )}
            >
              {message.role === "bot" && (
                <Avatar className="w-8 h-8 border">
                  <AvatarFallback>
                    <Bot className="w-5 h-5" />
                  </AvatarFallback>
                </Avatar>
              )}
              <div
                className={cn(
                  "p-3 rounded-lg max-w-md",
                  message.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted"
                )}
              >
                <p className="text-sm whitespace-pre-wrap">{message.text}</p>
                 {message.role === "bot" && (
                  <div className="mt-2 pt-2 border-t border-muted-foreground/20 flex items-center gap-2">
                    {message.audioDataUri && (
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handlePlayAudio(message.audioDataUri!)}>
                        <Volume2 className="w-4 h-4" />
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" className="h-7" onClick={() => handleGoogleSearch(messages[index-1]?.text || input)}>
                      <Search className="w-4 h-4 mr-2" />
                      Search on Google
                    </Button>
                  </div>
                 )}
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
            <div className="flex items-start gap-3">
              <Avatar className="w-8 h-8 border">
                <AvatarFallback>
                  <Bot className="w-5 h-5" />
                </AvatarFallback>
              </Avatar>
              <div className="p-3 rounded-lg bg-muted flex items-center">
                <Loader2 className="w-5 h-5 animate-spin" />
              </div>
            </div>
          )}
        </CardContent>
      </ScrollArea>
      <div className="border-t p-4 bg-background">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question..."
            autoComplete="off"
            disabled={isLoading}
          />
          <Button type="submit" size="icon" disabled={!input.trim() || isLoading}>
            <Send className="h-4 w-4" />
            <span className="sr-only">Send</span>
          </Button>
        </form>
      </div>
    </Card>
  );
}
