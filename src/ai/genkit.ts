import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * Genkit instance initialization for Jefis.
 * Explicitly using @genkit-ai/google-genai for 1.x compatibility.
 * The model is defaulted to gemini-2.5-flash for high-performance response.
 */
export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: process.env.GOOGLE_GENAI_API_KEY,
    }),
  ],
  model: googleAI.model('gemini-2.5-flash'),
});
