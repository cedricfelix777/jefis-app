'use client';

import dynamic from 'next/dynamic';
import React, { ComponentType } from 'react';

/**
 * @fileOverview High-Fidelity Safe Dynamic Loader.
 * Wraps Next.js dynamic() with an automated retry protocol for ChunkLoadErrors.
 * Implements exponential backoff: 1s -> 2s -> 4s.
 */

export function safeDynamic<T extends ComponentType<any>>(
  loader: () => Promise<T | { default: T }>,
  options?: Parameters<typeof dynamic>[1]
) {
  const resilientLoader = async () => {
    let retries = 0;
    const maxRetries = 3;

    const attempt = async (): Promise<T | { default: T }> => {
      try {
        return await loader();
      } catch (error: any) {
        // Identify ChunkLoadError nodes
        const isChunkError = 
          error.name === 'ChunkLoadError' || 
          error.message?.includes('Loading chunk') || 
          error.message?.includes('Failed to fetch dynamically imported module');

        if (isChunkError && retries < maxRetries) {
          retries++;
          const delay = Math.pow(2, retries) * 1000;
          console.warn(`Ecosystem Signal: Chunk failed to load. Retrying node (Attempt ${retries}/${maxRetries}) in ${delay}ms...`);
          
          await new Promise((resolve) => setTimeout(resolve, delay));
          return attempt();
        }
        throw error;
      }
    };

    return attempt();
  };

  return dynamic(resilientLoader, options);
}
