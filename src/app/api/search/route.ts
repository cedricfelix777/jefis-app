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

    // 1. Detect Intent
    const intentResult = await detectSearchIntent(userQuery);

    if (intentResult.intent !== 'marketplace') {
      return NextResponse.json({ 
        type: 'redirect', 
        path: intentResult.redirectPath,
        message: `Redirecting to ${intentResult.intent.replace('_', ' ')}`
      });
    }

    // 2. Perform Vector Search (if it's a marketplace query)
    const embedding = await generateQueryEmbedding(userQuery);
    
    // Using Firestore Vector Search (requires Vector Index in Console)
    const listingsRef = db.collection('listings');
    const vectorQuery = listingsRef.findNearest({
      vectorField: 'embedding',
      queryVector: embedding,
      distanceMeasure: 'COSINE',
      limit: 20
    });

    const snapshot = await vectorQuery.get();
    const results = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data(), embedding: undefined }));

    return NextResponse.json({ type: 'results', data: results });

  } catch (error) {
    console.error("Advanced Search Error:", error);
    return NextResponse.json({ error: "Search engine synchronization failure" }, { status: 500 });
  }
}
