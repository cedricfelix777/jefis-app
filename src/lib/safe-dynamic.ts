import dynamic, { DynamicOptions, Loader } from 'next/dynamic';

/**
 * Creates a resilient component loader that automatically retries downloading 
 * dynamic JavaScript chunks if a network drop triggers a ChunkLoadError.
 */
export function createResilientLoader<T>(
  importFn: () => Promise<T>,
  retries = 3,
  interval = 1000
): () => Promise<T> {
  return async () => {
    for (let i = 0; i < retries; i++) {
      try {
        return await importFn();
      } catch (error: any) {
        // Identify ChunkLoadError nodes or similar network-related download failures
        const isChunkError = 
          error.name === 'ChunkLoadError' || 
          error.message?.includes('Loading chunk') || 
          error.message?.includes('Failed to fetch dynamically imported module');

        // If it's not a chunk error or it's the last attempt, throw it to the boundary
        if (!isChunkError || i === retries - 1) throw error;
        
        // Wait with exponential backoff before retrying chunk download
        await new Promise((resolve) => setTimeout(resolve, interval * Math.pow(2, i)));
      }
    }
    return importFn();
  };
}
