import { NextRequest, NextResponse } from 'next/server';
import { detectSearchIntent, generateQueryEmbedding } from '@/ai/flows/search-intent-flow';
import * as admin from 'firebase-admin';

/**
 * @fileOverview Intelligent Search Endpoint Optimized for 1M DAU.
 * Features: Browser Cache-Control and Intent Sharding.
 */

function getDb() {
  if (!admin.apps.length) {
    admin.initializeApp();
  }
  return admin.firestore();
}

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
    
    const db = getDb();
    const listingsRef = db.collection('listings');
    
    // Firestore findNearest vector search (Requires Vector Index in Google Cloud Console)
    const vectorQuery = listingsRef.findNearest({
      vectorField: 'embedding',
      queryVector: embedding,
      distanceMeasure: 'COSINE',
      limit: 24 // Optimized for 4-column grid layout
    });

    const snapshot = await vectorQuery.get();
    const results = snapshot.docs.map(doc => {
        const data = doc.data();
        const { embedding, ...safeData } = data;
        return { id: doc.id, ...safeData };
    });

    // SCALING PROTOCOL: Edge Caching for frequent queries
    const response = NextResponse.json({ type: 'results', data: results });
    response.headers.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    
    return response;

  } catch (error) {
    console.error("Advanced Search Engine Error:", error);
    return NextResponse.json({ 
        type: 'error', 
        error: "Search synchronization pending. Try keywords." 
    }, { status: 500 });
  }
}
