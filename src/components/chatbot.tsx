
"use client";

import { productChatbot } from "@/ai/flows/product-chatbot";
import { productRecommendationChatbot } from "@/ai/flows/product-recommendation-chatbot";
import { textToSpeech } from "@/ai/flows/text-to-speech";
import { useState, useRef, useEffect, type FormEvent } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Bot, Send, User as UserIcon, Mic, MicOff, Search } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { cn } from "@/lib/utils";
import { loggedInUser } from "@/lib/data";
import { ScrollArea } from "./ui/scroll-area";
import { useUser } from "@/firebase";
import { useLanguage } from "@/context/language-context";
import Link from "next/link";

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  audioDataUri?: string;
  originalQuery?: string;
}

// Extend the window interface to include webkitSpeechRecognition
declare global {
    interface Window {
        webkitSpeechRecognition: any;
    }
}

export function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { user } = useUser();
  const recognitionRef = useRef<any>(null);
  const { language } = useLanguage();

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = language === 'Swahili' ? 'sw-TZ' : 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        stopListening();
        // Automatically submit after voice input
        handleSubmit(undefined, transcript);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        stopListening();
      };
    }
  }, [language]);

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      setInput("");
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };


  const handleSubmit = async (e?: FormEvent<HTMLFormElement>, voiceInput?: string) => {
    e?.preventDefault();
    const currentInput = voiceInput || input;
    if (!currentInput.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: currentInput,
      isUser: true,
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
        let aiText: string;
        if (currentInput.toLowerCase().includes("recommend")) {
            const response = await productRecommendationChatbot({ query: currentInput, language });
            aiText = response.recommendation;
        } else {
            const response = await productChatbot({ question: currentInput, language });
            aiText = response.answer;
        }

        const { audioDataUri } = await textToSpeech({ text: aiText });
        
        const aiMessage: Message = {
            id: Date.now().toString() + "-ai",
            text: aiText || "Sorry, I couldn't find an answer.",
            isUser: false,
            audioDataUri: audioDataUri,
            originalQuery: currentInput,
        };
        setMessages((prev) => [...prev, aiMessage]);

    } catch (error) {
      console.error("AI Error:", error);
      const errorMessage: Message = {
        id: Date.now().toString() + "-error",
        text: "Sorry, something went wrong. Please try again.",
        isUser: false,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="h-[calc(100vh-18rem)] flex flex-col">
       <ScrollArea className="flex-1" ref={scrollAreaRef}>
        <CardContent className="p-6 space-y-6">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex items-start gap-4",
                  message.isUser ? "justify-end" : ""
                )}
              >
                {!message.isUser && (
                  <Avatar className="h-8 w-8 border">
                    <AvatarFallback><Bot className="h-5 w-5"/></AvatarFallback>
                  </Avatar>
                )}
                <div
                  className={cn(
                    "max-w-md",
                    message.isUser ? "" : "space-y-2"
                  )}
                >
                  <div
                    className={cn(
                      "rounded-lg p-3",
                      message.isUser
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    )}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.text}</p>
                    {message.audioDataUri && (
                        <audio src={message.audioDataUri} autoPlay className="hidden" />
                    )}
                  </div>

                  {!message.isUser && message.originalQuery && (
                     <Link href={`https://www.google.com/search?q=${encodeURIComponent(message.originalQuery)}`} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm" className="w-full">
                           <Search className="mr-2 h-4 w-4" />
                            Search on Google
                        </Button>
                     </Link>
                  )}
                </div>

                {message.isUser && (
                  <Avatar className="h-8 w-8 border">
                    <AvatarImage src={user?.photoURL || loggedInUser.avatarUrl} alt={user?.displayName || loggedInUser.name} />
                    <AvatarFallback><UserIcon className="h-5 w-5"/></AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex items-start gap-4">
                <Avatar className="h-8 w-8 border">
                  <AvatarFallback><Bot className="h-5 w-5"/></AvatarFallback>
                </Avatar>
                <div className="max-w-md rounded-lg p-3 bg-muted">
                  <div className="flex items-center space-x-2">
                      <span className="h-2 w-2 bg-foreground/50 rounded-full animate-pulse [animation-delay:-0.3s]"></span>
                      <span className="h-2 w-2 bg-foreground/50 rounded-full animate-pulse [animation-delay:-0.15s]"></span>
                      <span className="h-2 w-2 bg-foreground/50 rounded-full animate-pulse"></span>
                  </div>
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
            placeholder={isListening ? "Listening..." : "Ask Estel a question..."}
            disabled={isLoading || isListening}
            autoComplete="off"
          />
           <Button type="button" size="icon" variant={isListening ? "destructive" : "outline"} onClick={isListening ? stopListening : startListening} disabled={isLoading}>
                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                <span className="sr-only">{isListening ? 'Stop listening' : 'Start listening'}</span>
            </Button>
          <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
            <Send className="h-4 w-4" />
            <span className="sr-only">Send message</span>
          </Button>
        </form>
      </div>
    </Card>
  );
}
