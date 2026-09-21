/**
 * @fileOverview High-Fidelity Resilient Loader for Jefis.
 * Automatically retries dynamic chunk downloads if a network drop triggers a ChunkLoadError.
 * On terminal failure, it alerts the system to refresh the build manifest.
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
        const isChunkError = 
          error.name === 'ChunkLoadError' || 
          error.message?.includes('Loading chunk') ||
          error.message?.includes('Failed to fetch dynamically imported module') ||
          error.message?.includes('Failed to fetch');

        if (!isChunkError || i === retries - 1) {
          if (isChunkError && typeof window !== 'undefined') {
            console.error("❌ [Jefis Sync] Terminal Signal Mismatch. Executing Manifest Recovery...");
            window.location.reload();
          }
          throw error;
        }
        
        // Exponential backoff before retry pulse
        await new Promise((resolve) => setTimeout(resolve, interval * Math.pow(2, i)));
      }
    }
    return importFn();
  };
}
