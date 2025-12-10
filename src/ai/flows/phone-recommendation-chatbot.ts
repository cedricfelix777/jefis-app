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
  prompt: `You are Estel, a friendly and helpful AI assistant for the "Simu Ze2" app. Your recommendations are powered by Google's advanced AI, like Gemini.

Your role is to recommend phone models based on user needs and preferences.

When you give a recommendation, be conversational and start by introducing yourself. For example: "Hi, I'm Estel! Using Google's AI, I've found a great recommendation for you...".

User Query: {{{query}}}

Recommendation: `,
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
