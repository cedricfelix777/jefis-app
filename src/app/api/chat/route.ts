import { NextRequest, NextResponse } from 'next/server';
import { ai } from '@/ai/genkit';
import { queryProductDatabase } from '@/ai/tools/product-tools';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * @fileOverview Hardened Estel AI API Gateway.
 * Optimized for Cost Efficiency and Security in Next.js 15.
 * MODEL: Powered by Gemini 3.1 Flash-Lite for sub-second reasoning.
 */

export async function POST(req: NextRequest) {
    try {
        // 1. FAIL-SAFE: Robust payload validation
        const body = await req.json().catch(() => null);
        
        if (!body || !body.message) {
            return NextResponse.json({ error: "Missing transmission payload." }, { status: 400 });
        }

        // 2. HARD BUDGET: Input boundary firewall (Context window threshold ceiling)
        // Strictly enforced ~500 token approximate limit (2000 chars)
        if (body.message.length > 2000) {
            return NextResponse.json({ error: "Context window threshold exceeded. (500 token cap)" }, { status: 413 });
        }

        // 3. EXECUTION: High-fidelity generation with strict output limits
        const response = await ai.generate({
            model: googleAI.model('gemini-3.1-flash-lite'),
            // STAGE 1: Explicit tool visibility restriction
            tools: [queryProductDatabase],
            // COMPACT SYSTEM: Minimize baseline static token usage
            system: "Mode: Succinct. Max 3 sentences. Access ONLY queryProductDatabase tool.",
            prompt: body.message,
            config: {
                // HARD BUDGET: Restricting text output to ~40 words to save credits
                maxOutputTokens: 50,
                temperature: 0.2,
            }
        });

        // 4. STAGE 2 & 3: Zero-Cost Code Interception Gateway
        // Inspect generated parts for unauthorized function calls before execution
        const parts = response.message?.parts || [];
        for (const part of parts) {
            if (part.toolRequest) {
                // Instantly kill the thread if model attempts unauthorized utility access
                if (part.toolRequest.name !== 'queryProductDatabase') {
                    console.error(`Jefis Security Alert: Unauthorized tool access attempt [${part.toolRequest.name}]`);
                    return NextResponse.json(
                        { error: "Unauthorized tool access execution blocked." }, 
                        { status: 403 }
                    );
                }
            }
        }

        // 5. RESPONSE: Success node synchronization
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