import { NextRequest, NextResponse } from 'next/server';
import { ai, embeddingModel } from '@/ai/genkit';
import * as admin from 'firebase-admin';
import { geohashQueryBounds } from 'geofire-common';

/**
 * @fileOverview Social Search Engine: Inverted Index (Vector) + Geo-Spatial.
 * Ranks results by text relevance and optional proximity.
 */

function getDb() {
  if (!admin.apps.length) admin.initializeApp();
  return admin.firestore();
}

export async function POST(request: NextRequest) {
  try {
    const { query: userQuery, center, radiusKm = 10 } = await request.json();
    const db = getDb();
    const postsRef = db.collection('socialPosts');

    // 1. Text Relevance via Vector Embedding
    const queryVector = await ai.embed({
      embedder: embeddingModel,
      content: userQuery,
    });

    let firestoreQuery: any = postsRef;

    // 2. Localized Social Feed: Geo-Spatial Bounding Box
    if (center && radiusKm) {
      const radiusInM = radiusKm * 1000;
      const bounds = geohashQueryBounds([center.lat, center.lng], radiusInM);
      
      // Note: For complex hybrid queries (Vector + Geo), we typically perform 
      // the vector search first and filter locally or use composite indexes.
      firestoreQuery = postsRef.where('geohash', '>=', bounds[0][0]).where('geohash', '<=', bounds[0][1]);
    }

    // 3. Rank by Vector Distance (Cosine Similarity)
    const vectorQuery = firestoreQuery.findNearest({
      vectorField: 'embedding',
      queryVector: queryVector,
      distanceMeasure: 'COSINE',
      limit: 20
    });

    const snapshot = await vectorQuery.get();
    const results = snapshot.docs.map(doc => {
      const data = doc.data();
      const { embedding, ...safeData } = data;
      return { id: doc.id, ...safeData };
    });

    return NextResponse.json({ type: 'social_results', data: results });

  } catch (error) {
    console.error("Social Search Error:", error);
    return NextResponse.json({ error: "Search synchronization interrupted." }, { status: 500 });
  }
}
