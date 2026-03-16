import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * Genkit instance initialization.
 * The googleAI plugin is explicitly configured with the API key from environment variables.
 * In Firebase App Hosting, this should be configured in the dashboard or .env.
 */
export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: process.env.GOOGLE_GENAI_API_KEY,
    }),
  ],
});
