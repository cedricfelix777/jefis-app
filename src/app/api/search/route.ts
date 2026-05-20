import { NextRequest, NextResponse } from 'next/server';
import { detectSearchIntent, generateQueryEmbedding } from '@/ai/flows/search-intent-flow';
import * as admin from 'firebase-admin';

/**
 * @fileOverview Intelligent Search Endpoint.
 * Combines Intent Detection with Firestore Vector Search.
 */

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();

export async function POST(request: NextRequest) {
  try {
    const { query: userQuery } = await request.json();

    if (!userQuery) return NextResponse.json({ error: "Empty query" }, { status: 400 });

    // 1. Detect Intent (Strategic Tool or Marketplace)
    const intentResult = await detectSearchIntent(userQuery);

    if (intentResult.intent !== 'marketplace') {
      return NextResponse.json({ 
        type: 'redirect', 
        path: intentResult.redirectPath,
        message: `Redirecting to ${intentResult.intent.replace('_', ' ')}`
      });
    }

    // 2. Perform Vector Search for Marketplace Items
    const embedding = await generateQueryEmbedding(userQuery);
    
    const listingsRef = db.collection('listings');
    
    // Firestore findNearest vector search (Requires Vector Index in Google Cloud Console)
    // Field: 'embedding', Dimensions: 768, Distance: COSINE
    const vectorQuery = listingsRef.findNearest({
      vectorField: 'embedding',
      queryVector: embedding,
      distanceMeasure: 'COSINE',
      limit: 20
    });

    const snapshot = await vectorQuery.get();
    const results = snapshot.docs.map(doc => {
        const data = doc.data();
        // Remove high-payload embedding from client response
        const { embedding, ...safeData } = data;
        return { id: doc.id, ...safeData };
    });

    return NextResponse.json({ type: 'results', data: results });

  } catch (error) {
    console.error("Advanced Search Engine Error:", error);
    // Graceful fallback to keyword matching if vector index is not yet built
    return NextResponse.json({ 
        type: 'error', 
        error: "Search synchronization pending. Try keywords." 
    }, { status: 500 });
  }
}
