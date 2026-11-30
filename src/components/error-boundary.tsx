"use client";

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { AlertTriangle, RefreshCcw, Home } from 'lucide-react';
import Link from 'next/link';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

/**
 * @fileOverview Global Error Boundary for Jefis Ecosystem.
 * Captures runtime crashes and provides a graceful recovery UI.
 */
export class GlobalErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Ecosystem Runtime Crash:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-background">
          <Card className="max-w-md w-full rounded-[2.5rem] shadow-2xl border-2 border-primary/20 text-center p-8">
            <CardHeader>
              <div className="h-16 w-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="h-8 w-8 text-primary" />
              </div>
              <CardTitle className="text-2xl font-black italic uppercase tracking-tighter">System Fragmented</CardTitle>
            <p className="text-xs font-mono text-red-400 break-words px-6 pb-2">{this.state.error?.message || this.state.error?.name || (typeof this.state.error === "object" && this.state.error !== null ? JSON.stringify(this.state.error) : String(this.state.error || "Unknown runtime error"))}</p></CardHeader>
            <CardContent className="space-y-6">
              <p className="text-sm text-muted-foreground font-medium italic">
                "An unexpected coordinate mismatch occurred. The ecosystem integrity has been maintained by the safety boundary."
              </p>
              <div className="flex gap-3">
                <Button className="flex-1 rounded-xl h-12 gap-2" onClick={() => window.location.reload()}>
                  <RefreshCcw className="h-4 w-4" /> Retry Node
                </Button>
                <Button variant="outline" className="flex-1 rounded-xl h-12 gap-2" asChild>
                  <Link href="/"><Home className="h-4 w-4" /> Hub</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}
