import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * Genkit instance initialization.
 * The googleAI plugin is explicitly configured with the API key from environment variables
 * to satisfy Google Cloud and Firebase permit requirements.
 */
export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: process.env.GOOGLE_GENAI_API_KEY,
    }),
  ],
});
