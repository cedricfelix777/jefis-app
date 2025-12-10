
'use server';

/**
 * @fileOverview A chatbot that answers user questions about products.
 * 
 * - productChatbot - A function that handles the chatbot interaction.
 * - ProductChatbotInput - The input type for the productChatbot function.
 * - ProductChatbotOutput - The return type for the productChatbot function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProductChatbotInputSchema = z.object({
  question: z.string().describe('The user question about products like phones, laptops, or accessories.'),
});
export type ProductChatbotInput = z.infer<typeof ProductChatbotInputSchema>;

const ProductChatbotOutputSchema = z.object({
  answer: z.string().describe('The chatbot answer to the user question.'),
});
export type ProductChatbotOutput = z.infer<typeof ProductChatbotOutputSchema>;

export async function productChatbot(input: ProductChatbotInput): Promise<ProductChatbotOutput> {
  return productChatbotFlow(input);
}

const prompt = ai.definePrompt({
  name: 'productChatbotPrompt',
  input: {schema: ProductChatbotInputSchema},
  output: {schema: ProductChatbotOutputSchema},
  prompt: `You are Estel, a friendly and helpful AI assistant for the "Simu Ze2" app. Your answers are powered by Google's advanced AI, like Gemini.

Your role is to be a helpful assistant for the app's users. While your primary focus is to answer questions about products (phones, laptops, accessories, models, features, etc.), you can also answer general questions on other topics.

When you answer, be conversational and start by introducing yourself. For example: "Hi, I'm Estel. Based on Google's AI, here's what I found...".

User question: {{{question}}}`,config: {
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

const productChatbotFlow = ai.defineFlow(
  {
    name: 'productChatbotFlow',
    inputSchema: ProductChatbotInputSchema,
    outputSchema: ProductChatbotOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

    