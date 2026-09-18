// 'use server' disabled for static export

/**
 * @fileOverview AI flow for suggesting friendly social bios for the Jefis ecosystem.
 * Using Gemini 3.1 Flash-Lite via Google AI.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

const BioSuggestInputSchema = z.object({
  userActivity: z.string().describe('Summary of user activity, e.g., "Interested in luxury watches and published reels about cooking".'),
});
export type BioSuggestInput = z.infer<typeof BioSuggestInputSchema>;

const BioSuggestOutputSchema = z.object({
  suggestion: z.string(),
});
export type BioSuggestOutput = z.infer<typeof BioSuggestOutputSchema>;

const bioSuggestFlow = ai.defineFlow(
  {
    name: 'bioSuggestFlow',
    inputSchema: BioSuggestInputSchema,
    outputSchema: BioSuggestOutputSchema,
  },
  async (input) => {
    const response = await ai.generate({
      model: googleAI.model('gemini-3.1-flash-lite'),
      system: "You are Estel's creative writing assistant for Jefis. Write a warm, friendly, and short (max 150 chars) social bio for a user based on their activities. Use 1 or 2 emojis. Respond in strictly 1-2 sentences. Keep it casual and inviting.",
      prompt: `User Activity: ${input.userActivity}`,
    });

    return { suggestion: response.text || "Just another friendly soul exploring the Jefis ecosystem! 🌿✨" };
  }
);

export async function suggestBio(input: BioSuggestInput): Promise<BioSuggestOutput> {
  return bioSuggestFlow(input);
}