
'use client';

import { PackageOpen, ShoppingBag } from "lucide-react";
import { Button } from "./ui/button";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  title: string;
  description: string;
  showPublish?: boolean;
}

export function EmptyState({ title, description, showPublish = true }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 bg-muted/20 rounded-[3rem] border-2 border-dashed text-center space-y-6">
      <div className="relative">
        <PackageOpen className="h-20 w-20 text-muted-foreground opacity-40 animate-bounce-slow" />
        <div className="absolute inset-0 blur-2xl bg-primary/10 -z-10" />
      </div>
      
      <div className="space-y-2">
        <h3 className="text-2xl font-black italic uppercase tracking-tighter">{title}</h3>
        <p className="text-muted-foreground max-w-xs mx-auto text-sm font-medium">
          {description}
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-4">
        <Button variant="outline" className="rounded-full px-8 h-12 font-bold" asChild>
          <Link href="/">Browse All Categories</Link>
        </Button>
        {showPublish && (
          <Button className="rounded-full px-8 h-12 font-bold bg-primary shadow-lg shadow-primary/20" asChild>
            <Link href="/publish">Start Selling</Link>
          </Button>
        )}
      </div>

      <style jsx global>{`
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-15px); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 2s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
}
