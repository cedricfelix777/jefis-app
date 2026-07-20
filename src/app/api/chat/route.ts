import { NextRequest, NextResponse } from 'next/server';
import { ai } from '@/ai/genkit';
import { queryProductDatabase } from '@/ai/tools/product-tools';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * @fileOverview Hardened Estel AI API Gateway.
 * Features: Cost Optimization, Input Firewalls, and Tool Call Interception.
 */

export async function POST(req: NextRequest) {
    try {
        // FAIL-SAFE: Handle empty or malformed payloads
        const body = await req.json().catch(() => null);
        
        if (!body || !body.message) {
            return NextResponse.json({ error: "Missing transmission payload." }, { status: 400 });
        }

        // HARD BUDGET: Input tokens approximation ceiling (~500 tokens / 2000 chars)
        if (body.message.length > 2000) {
            return NextResponse.json({ error: "Context window threshold exceeded." }, { status: 413 });
        }

        // EXECUTION: Sub-second reasoning with strict output limits
        const response = await ai.generate({
            model: googleAI.model('gemini-3.1-flash-lite'),
            // COMPACT SYSTEM: Minimize baseline static token usage
            system: "Mode: Succinct. Max 3 sentences. Access ONLY queryProductDatabase tool.",
            prompt: body.message,
            tools: [queryProductDatabase],
            config: {
                // HARD BUDGET: Save credits by restricting text word-count
                maxOutputTokens: 50,
                temperature: 0.2,
            }
        });

        // STAGE 2 & 3: Zero-Cost Code Interception Gateway
        // Inspect generated parts for unauthorized function calls
        const parts = response.message?.parts || [];
        for (const part of parts) {
            if (part.toolRequest) {
                // Instantly kill the thread if model attempts unauthorized utility access
                if (part.toolRequest.name !== 'queryProductDatabase') {
                    console.error(`Jefis Security: Unauthorized tool access attempt [${part.toolRequest.name}]`);
                    return NextResponse.json({ error: "Unauthorized tool access execution blocked." }, { status: 403 });
                }
            }
        }

        return NextResponse.json({ 
            reply: response.text || "Message acknowledged. 🌿",
            status: "synchronized"
        });

    } catch (error: any) {
        console.error("Estel AI API Gateway Node Failure:", error);
        return NextResponse.json({ 
            error: "Ecosystem synchronization error. Please check your signal." 
        }, { status: 500 });
    }
}
