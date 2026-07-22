'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from './button';
import { RefreshCw, AlertCircle, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
  children: ReactNode;
  className?: string;
}

interface State {
  hasError: boolean;
  error?: Error;
}

/**
 * @fileOverview Specialized React Error Boundary for Dynamic Chunks.
 * Captures ChunkLoadErrors and provides a layout-stable recovery node.
 */
export class ChunkErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    // Only intercept errors related to module loading
    const isChunkError = 
        error.name === 'ChunkLoadError' || 
        error.message?.includes('Loading chunk') ||
        error.message?.includes('Failed to fetch dynamically imported module');
        
    return { hasError: isChunkError, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Chunk Sync Failure:', error, errorInfo);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, error: undefined });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className={cn(
            "p-12 rounded-[3rem] border-4 border-dashed border-primary/10 bg-muted/20 text-center space-y-6 animate-in fade-in zoom-in duration-500",
            this.props.className
        )}>
          <div className="h-20 w-20 bg-background rounded-[2rem] flex items-center justify-center mx-auto shadow-xl">
             <AlertCircle className="h-10 w-10 text-primary opacity-40 animate-pulse" />
          </div>
          
          <div className="space-y-1">
            <h3 className="text-xl font-black italic uppercase tracking-tighter">Connection Fragmented</h3>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest opacity-60">The component node failed to synchronize.</p>
          </div>

          <Button 
            variant="outline" 
            onClick={this.handleRetry}
            className="rounded-full h-12 px-8 font-black uppercase italic tracking-widest border-primary/20 text-primary shadow-lg hover:bg-primary hover:text-white transition-all active:scale-95"
          >
            <RefreshCw className="mr-2 h-4 w-4" /> Tap to Re-sync
          </Button>

          <div className="flex items-center justify-center gap-2 opacity-20">
             <ShieldAlert className="h-3 w-3" />
             <span className="text-[8px] font-black uppercase tracking-[0.4em]">Resilience Protocol Active</span>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
