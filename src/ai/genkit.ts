import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * Genkit instance initialization.
 * The googleAI plugin automatically uses GOOGLE_GENAI_API_KEY from environment variables.
 * In Firebase App Hosting, this should be configured in the dashboard or .env.
 */
export const ai = genkit({
  plugins: [
    googleAI(),
  ],
});
