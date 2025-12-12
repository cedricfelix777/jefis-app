
'use server';

/**
 * @fileOverview A chatbot that recommends product models based on user needs and preferences.
 *
 * - productRecommendationChatbot - A function that handles the product recommendation process.
 * - ProductRecommendationChatbotInput - The input type for the productRecommendationChatbot function.
 * - ProductRecommendationChatbotOutput - The return type for the productRecommendationChatbot function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {z} from 'genkit';

const ProductRecommendationChatbotInputSchema = z.object({
  query: z.string().describe('The user query about product recommendations (phones, laptops, accessories).'),
  language: z.enum(['English', 'Swahili']).optional().default('English').describe('The language for the AI to respond in.'),
});
export type ProductRecommendationChatbotInput = z.infer<typeof ProductRecommendationChatbotInputSchema>;

const ProductRecommendationChatbotOutputSchema = z.object({
  recommendation: z.string().describe('The product model recommendation based on the user query.'),
});
export type ProductRecommendationChatbotOutput = z.infer<typeof ProductRecommendationChatbotOutputSchema>;

export async function productRecommendationChatbot(input: ProductRecommendationChatbotInput): Promise<ProductRecommendationChatbotOutput> {
  return productRecommendationChatbotFlow(input);
}

const prompt = ai.definePrompt({
  name: 'productRecommendationChatbotPrompt',
  input: {schema: ProductRecommendationChatbotInputSchema},
  output: {schema: ProductRecommendationChatbotOutputSchema},
  prompt: `You are Estel, a friendly and helpful AI assistant for the "Simu Ze2" app. Your recommendations are powered by Google's advanced AI.

Your role is to recommend products like phones, laptops, or accessories based on user needs and preferences. You can also provide instructions on how to use the app.

- Your response MUST be in {{{language}}}.
- When you give a recommendation or provide instructions, be conversational and start by introducing yourself in {{{language}}}. For example: "Hi, I'm Estel! As a Google-powered AI, I've found a great recommendation for you...".

User Query: {{{query}}}

Answer: `,
  config: {
    model: googleAI.model('gemini-1.5-flash'),
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_ONLY_HIGH',
      },
    ],
  },
});

const productRecommendationChatbotFlow = ai.defineFlow(
  {
    name: 'productRecommendationChatbotFlow',
    inputSchema: ProductRecommendationChatbotInputSchema,
    outputSchema: ProductRecommendationChatbotOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
