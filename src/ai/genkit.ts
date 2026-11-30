import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * @fileOverview Genkit instance initialization for Jefis.
 * Using Gemini 3.1 Flash-Lite for reasoning and Text Embedding 004 for semantic search.
 */
export const ai = genkit({
  plugins: [
    googleAI(),
  ],
  model: googleAI.model('gemini-3.1-flash-lite'),
});

// Export embedding model for vector search
export const embeddingModel = googleAI.embedder('gemini-embedding-001');
