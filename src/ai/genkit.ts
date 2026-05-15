import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * @fileOverview Genkit instance initialization for Jefis.
 * Optimized for server-side execution in Next.js 15.
 * Switched to Google AI plugin for environment compatibility and stability.
 */
export const ai = genkit({
  plugins: [
    googleAI(),
  ],
  model: 'googleai/gemini-1.5-flash',
});
