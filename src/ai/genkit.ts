import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * @fileOverview Genkit instance initialization for Jefis.
 * Using Gemini 3.1 Flash-Lite for high-performance reasoning and textual intelligence.
 * The Vertex AI plugin was removed to resolve dependency conflicts.
 */
export const ai = genkit({
  plugins: [
    googleAI(),
  ],
  model: googleAI.model('gemini-3.1-flash-lite'),
});