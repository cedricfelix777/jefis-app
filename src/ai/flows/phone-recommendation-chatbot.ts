'use server';

/**
 * @fileOverview A chatbot that recommends phone models based on user needs and preferences.
 *
 * - phoneRecommendationChatbot - A function that handles the phone recommendation process.
 * - PhoneRecommendationChatbotInput - The input type for the phoneRecommendationChatbot function.
 * - PhoneRecommendationChatbotOutput - The return type for the phoneRecommendationChatbot function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PhoneRecommendationChatbotInputSchema = z.object({
  query: z.string().describe('The user query about phone recommendations.'),
});
export type PhoneRecommendationChatbotInput = z.infer<typeof PhoneRecommendationChatbotInputSchema>;

const PhoneRecommendationChatbotOutputSchema = z.object({
  recommendation: z.string().describe('The phone model recommendation based on the user query.'),
});
export type PhoneRecommendationChatbotOutput = z.infer<typeof PhoneRecommendationChatbotOutputSchema>;

export async function phoneRecommendationChatbot(input: PhoneRecommendationChatbotInput): Promise<PhoneRecommendationChatbotOutput> {
  return phoneRecommendationChatbotFlow(input);
}

const prompt = ai.definePrompt({
  name: 'phoneRecommendationChatbotPrompt',
  input: {schema: PhoneRecommendationChatbotInputSchema},
  output: {schema: PhoneRecommendationChatbotOutputSchema},
  prompt: `You are a helpful chatbot that recommends phone models based on user needs and preferences.\n\nUser Query: {{{query}}}\n\nRecommendation: `,
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
});

const phoneRecommendationChatbotFlow = ai.defineFlow(
  {
    name: 'phoneRecommendationChatbotFlow',
    inputSchema: PhoneRecommendationChatbotInputSchema,
    outputSchema: PhoneRecommendationChatbotOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

