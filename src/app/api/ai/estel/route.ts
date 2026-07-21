import { NextRequest, NextResponse } from 'next/server';
import { askEstel } from '@/ai/flows/assistant-flow';
import * as admin from 'firebase-admin';

/**
 * @fileOverview Intelligent AI Gateway for Estel.
 * Hardened with RTDB Caching to eliminate redundant LLM latency.
 */

function getServices() {
  if (!admin.apps.length) {
    admin.initializeApp();
  }
  return { 
    db: admin.database(),
    firestore: admin.firestore()
  };
}

// Simple deterministic hashing for cache keys
function generateCacheKey(text: string): string {
  let hash = 0;
  const cleanText = text.toLowerCase().trim();
  for (let i = 0; i < cleanText.length; i++) {
    const char = cleanText.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; 
  }
  return `ai_cache_v1_${Math.abs(hash)}`;
}

export async function POST(request: NextRequest) {
  try {
    const { message, chatHistory } = await request.json();

    if (!message) {
      return NextResponse.json({ error: "Missing 'message' parameter." }, { status: 400 });
    }

    const { db } = getServices();
    const cacheKey = generateCacheKey(message);
    const cacheRef = db.ref(`ai_cache/${cacheKey}`);

    // 1. Check Neural Cache Node (RTDB) - <20ms Latency
    const cachedSnapshot = await cacheRef.get();
    if (cachedSnapshot.exists()) {
      console.log('Jefis Signal: Intelligence retrieved from cache archive.');
      return NextResponse.json({ reply: cachedSnapshot.val(), cached: true });
    }

    // 2. Execute Neural Pulse (LLM) if cache miss
    const result = await askEstel({
      message,
      history: chatHistory
    });

    const reply = result.response;

    // 3. Archive to Cache (Background) - Do not cache "synchronizing" errors
    if (reply && !reply.includes("synchronizing")) {
      cacheRef.set(reply).catch(e => console.warn("Cache write skipped", e));
    }

    return NextResponse.json({ reply, cached: false });

  } catch (error) {
    console.error("Estel API Gateway Error:", error);
    return NextResponse.json({ error: "Failed to bridge with Estel." }, { status: 500 });
  }
}
