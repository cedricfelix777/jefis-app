
"use client";

import { useState, useRef, useEffect, type FormEvent } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Send, Search } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { ScrollArea } from "./ui/scroll-area";
import { useLanguage } from "@/context/language-context";

export function Chatbot() {
  const [input, setInput] = useState("");
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { language } = useLanguage();

  const handleSubmit = async (e?: FormEvent<HTMLFormElement>) => {
    e?.preventDefault();
    if (!input.trim()) return;

    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(input)}`;
    window.open(searchUrl, '_blank', 'noopener,noreferrer');
    setInput("");
  };

  return (
    <Card className="h-[calc(100vh-18rem)] flex flex-col">
       <ScrollArea className="flex-1" ref={scrollAreaRef}>
        <CardContent className="p-6 space-y-6 flex items-center justify-center h-full">
            <div className="text-center text-muted-foreground">
                <Search className="mx-auto h-16 w-16 mb-4" />
                <h2 className="text-xl font-semibold">Web Search</h2>
                <p>Enter a query below to search Google.</p>
            </div>
        </CardContent>
      </ScrollArea>
      <div className="border-t p-4 bg-background">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={"Enter your search query..."}
            autoComplete="off"
          />
          <Button type="submit" size="icon" disabled={!input.trim()}>
            <Search className="h-4 w-4" />
            <span className="sr-only">Search on Google</span>
          </Button>
        </form>
      </div>
    </Card>
  );
}
