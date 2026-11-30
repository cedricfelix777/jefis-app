import { ai } from "@/ai/genkit";
import { z } from "zod";

const AssistantInputSchema = z.object({
  message: z.string().optional(),
  history: z.array(z.any()).optional(),
});

const AssistantOutputSchema = z.object({
  response: z.string().optional(),
});

export const assistantFlow = ai.defineFlow(
  {
    name: "assistantFlow",
    inputSchema: AssistantInputSchema,
    outputSchema: AssistantOutputSchema,
  },
  async (input) => {
    try {
      const userPrompt = input.message || "Hello";
      const response = await ai.generate({
        prompt: userPrompt,
      });
      return { response: response.text };
    } catch (error: any) {
      console.error("Assistant flow error:", error);
      return { response: "I encountered an error processing your request." };
    }
  }
);
