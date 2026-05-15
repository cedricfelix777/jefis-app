import { NextRequest, NextResponse } from 'next/server';
import { askEstel } from '@/ai/flows/assistant-flow';

/**
 * @fileOverview API Endpoint for Estel AI responses.
 * Mimics a Cloud Function implementation while staying integrated with the Next.js app.
 */

export async function POST(request: NextRequest) {
  try {
    const { message, chatHistory } = await request.json();

    if (!message) {
      return NextResponse.json({ error: "Missing 'message' parameter in request body." }, { status: 400 });
    }

    // Call the optimized assistant flow
    const result = await askEstel({
      message,
      history: chatHistory
    });

    return NextResponse.json({ reply: result.response });

  } catch (error) {
    console.error("Estel API Route Error:", error);
    return NextResponse.json({ error: "Failed to generate AI response seamlessly." }, { status: 500 });
  }
}
