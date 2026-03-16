
'use client';

import { Chatbot } from '@/components/chatbot';
import { Bot, Info } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

/**
 * @fileOverview Full-page Chatbot experience for Estel.
 */

export default function ChatbotPage() {
  return (
    <div className="container max-w-4xl mx-auto py-8 px-4 pb-24 h-[calc(100vh-8rem)] flex flex-col">
      <div className="flex flex-col md:flex-row gap-8 h-full">
        {/* Sidebar Info */}
        <div className="hidden md:flex flex-col gap-6 w-1/3">
          <div>
            <h1 className="text-4xl font-headline font-bold text-primary flex items-center gap-3">
              <Bot className="h-10 w-10" />
              Estel
            </h1>
            <p className="text-muted-foreground mt-2">
              Your intelligent companion for Simu Ze2.
            </p>
          </div>

          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-4 space-y-4">
              <div className="flex items-start gap-3">
                <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-semibold">How Estel helps you:</p>
                  <ul className="list-disc list-inside mt-2 space-y-1 text-muted-foreground">
                    <li>Find specific products</li>
                    <li>Summarize conversations</li>
                    <li>Draft social posts</li>
                    <li>Budgeting advice</li>
                    <li>App navigation tips</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="mt-auto">
            <p className="text-xs text-muted-foreground italic">
              "My goal is to make your business and lifestyle management as smooth as possible." — Estel
            </p>
          </div>
        </div>

        {/* Chat Interface */}
        <div className="flex-1 border rounded-2xl overflow-hidden shadow-xl bg-card flex flex-col">
          <div className="md:hidden p-4 border-b bg-muted/30 flex items-center gap-2">
             <Bot className="h-6 w-6 text-primary" />
             <span className="font-bold">Chat with Estel</span>
          </div>
          <div className="flex-1 overflow-hidden">
            <Chatbot />
          </div>
        </div>
      </div>
    </div>
  );
}
