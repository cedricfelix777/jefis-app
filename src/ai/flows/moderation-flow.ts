// 'use server' disabled for static export

/**
 * @fileOverview AI Content Moderation Flow.
 * Checks for toxicity, scams, and community violations using Gemini 3.1 Flash-Lite.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

const ModerationInputSchema = z.object({
  text: z.string().describe('The content to be moderated.'),
  contentType: z.enum(['comment', 'post', 'bio']).default('comment'),
});

const ModerationOutputSchema = z.object({
  isSafe: z.boolean().describe('Whether the content is safe to publish.'),
  reason: z.string().optional().describe('Reason for flagging if unsafe.'),
  refinedText: z.string().optional().describe('A cleaned version of the text if minor issues were found.'),
});

const moderationFlow = ai.defineFlow(
  {
    name: 'moderationFlow',
    inputSchema: ModerationInputSchema,
    outputSchema: ModerationOutputSchema,
  },
  async (input) => {
    const response = await ai.generate({
      model: googleAI.model('gemini-3.1-flash-lite'),
      system: `You are the Jefis Safety Engine. Analyze content for:
      1. Toxicity or Hate Speech
      2. Fraud or Scams
      3. Illegal Activities
      4. Explicit Content
      
      If content is unsafe, set isSafe to false and provide a reason. 
      If content contains minor profanity, suggest a refinedText. 
      Be strict but fair.`,
      prompt: `Analyze this ${input.contentType}: "${input.text}"`,
      output: { schema: ModerationOutputSchema }
    });

    return response.output || { isSafe: true };
  }
);

export async function moderateContent(text: string, contentType: 'comment' | 'post' | 'bio' = 'comment') {
  return moderationFlow({ text, contentType });
}
